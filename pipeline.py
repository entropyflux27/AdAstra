#!/usr/bin/env python3
"""Curate, score, and export category answers using Wikimedia popularity data."""

import argparse
import json
import math
import re
import sys
import time
import unicodedata
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict, Iterable, List, Optional, Sequence, Tuple
from urllib.parse import quote

import pandas as pd
import requests
from wordfreq import zipf_frequency


WIKIPEDIA_API = "https://{language}.wikipedia.org/w/api.php"
PAGEVIEWS_API = (
    "https://wikimedia.org/api/rest_v1/metrics/pageviews/"
    "per-article/{project}/all-access/user/{article}/daily/{start}/{end}"
)
USER_AGENT = "AnswerRarityPipeline/1.0 (educational use)"
RETRYABLE_STATUSES = {500, 502, 503, 504}


class PipelineError(Exception):
    """Raised when a source, input file, or output cannot be processed."""


class MediaWikiRateLimitError(PipelineError):
    """Raised after Wikimedia continues to rate-limit a request."""


def normalize_answer(value: object) -> str:
    """Lowercase an answer, strip punctuation, and collapse whitespace."""
    text = unicodedata.normalize("NFKC", str(value)).casefold().strip()
    text = re.sub(r"[^\w\s]", "", text, flags=re.UNICODE)
    text = text.replace("_", " ")
    return re.sub(r"\s+", " ", text).strip()


def clean_answers(
    raw_answers: Iterable[object], aliases: Optional[Dict[str, str]] = None
) -> List[str]:
    """Normalize answers, apply optional alias-to-canonical mappings, and dedupe."""
    alias_map = {
        normalize_answer(alias): normalize_answer(canonical)
        for alias, canonical in (aliases or {}).items()
    }
    cleaned = []
    seen = set()
    for raw in raw_answers:
        answer = normalize_answer(raw)
        answer = alias_map.get(answer, answer)
        if answer and answer not in seen:
            seen.add(answer)
            cleaned.append(answer)
    return cleaned


def _retry_delay(response: requests.Response, attempt: int) -> float:
    """Return a bounded delay honoring Retry-After when Wikimedia provides it."""
    retry_after = response.headers.get("Retry-After")
    try:
        return min(60.0, max(0.0, float(retry_after))) if retry_after else min(
            2**attempt, 30.0
        )
    except ValueError:
        return min(2**attempt, 30.0)


def _get_json(
    session: requests.Session,
    url: str,
    params: Optional[dict] = None,
    retries: int = 4,
) -> Optional[dict]:
    """Fetch JSON with bounded retries for transient errors and rate limits."""
    for attempt in range(retries + 1):
        try:
            response = session.get(
                url,
                params=params,
                headers={"User-Agent": USER_AGENT},
                timeout=(8, 30),
            )
        except requests.RequestException as error:
            if attempt == retries:
                raise PipelineError("Wikimedia request failed: {}".format(error)) from error
            time.sleep(min(2**attempt, 30))
            continue

        if response.status_code == 404:
            return None
        if response.status_code == 429:
            if attempt == retries:
                raise MediaWikiRateLimitError(
                    "Wikimedia rate limit persisted after {} retries.".format(retries)
                )
            time.sleep(_retry_delay(response, attempt))
            continue
        if response.status_code in RETRYABLE_STATUSES and attempt < retries:
            time.sleep(min(2**attempt, 30))
            continue
        try:
            response.raise_for_status()
        except requests.HTTPError as error:
            raise PipelineError(
                "Wikimedia returned HTTP {} for {}.".format(
                    response.status_code, response.url
                )
            ) from error
        try:
            payload = response.json()
        except ValueError as error:
            raise PipelineError("Wikimedia returned invalid JSON.") from error
        if isinstance(payload, dict) and payload.get("error"):
            detail = payload["error"]
            raise PipelineError(
                "Wikimedia API error {}: {}".format(
                    detail.get("code", "unknown"), detail.get("info", "no details")
                )
            )
        return payload
    raise PipelineError("Wikimedia request could not be completed.")


def fetch_wikipedia_category(
    category: str,
    language: str,
    session: requests.Session,
    limit: int,
) -> List[str]:
    """Fetch article titles from a Wikipedia category, following continuation."""
    title = category.strip()
    if not title.lower().startswith("category:"):
        title = "Category:" + title
    url = WIKIPEDIA_API.format(language=language)
    params = {
        "action": "query",
        "list": "categorymembers",
        "cmtitle": title,
        "cmnamespace": 0,
        "cmlimit": "max",
        "format": "json",
        "formatversion": 2,
    }
    answers = []
    continuation = {}
    while len(answers) < limit:
        payload = _get_json(session, url, dict(params, **continuation))
        if not payload:
            break
        members = payload.get("query", {}).get("categorymembers", [])
        answers.extend(item["title"] for item in members if item.get("title"))
        continuation = payload.get("continue", {})
        if not continuation or not members:
            break
    return answers[:limit]


def search_wikipedia(
    category: str,
    language: str,
    session: requests.Session,
    limit: int,
) -> List[str]:
    """Search Wikipedia for relevant article titles if a category is unavailable."""
    url = WIKIPEDIA_API.format(language=language)
    params = {
        "action": "query",
        "list": "search",
        "srsearch": category,
        "srnamespace": 0,
        "srlimit": "max",
        "format": "json",
        "formatversion": 2,
    }
    answers = []
    continuation = {}
    while len(answers) < limit:
        payload = _get_json(session, url, dict(params, **continuation))
        if not payload:
            break
        results = payload.get("query", {}).get("search", [])
        answers.extend(item["title"] for item in results if item.get("title"))
        continuation = payload.get("continue", {})
        if not continuation or not results:
            break
    return answers[:limit]


def fetch_raw_answers(
    category: str,
    language: str,
    session: requests.Session,
    limit: int,
    input_path: Optional[Path] = None,
    input_column: Optional[str] = None,
    raw_answers: Optional[Sequence[str]] = None,
) -> Tuple[List[str], str]:
    """Load supplied answers or fetch a category list from Wikipedia."""
    answers = list(raw_answers or [])
    sources = []
    if input_path:
        suffix = input_path.suffix.casefold()
        if suffix == ".csv":
            try:
                frame = pd.read_csv(input_path, dtype=str, keep_default_na=False)
            except (OSError, ValueError, pd.errors.ParserError) as error:
                raise PipelineError("Could not read CSV {}: {}".format(input_path, error)) from error
            if frame.empty and len(frame.columns) == 0:
                raise PipelineError("CSV has no columns: {}".format(input_path))
            column = input_column or ("answer" if "answer" in frame.columns else frame.columns[0])
            if column not in frame.columns:
                raise PipelineError(
                    "CSV column {!r} was not found. Available columns: {}.".format(
                        column, ", ".join(map(str, frame.columns))
                    )
                )
            answers.extend(frame[column].tolist())
        elif suffix == ".json":
            try:
                payload = json.loads(input_path.read_text(encoding="utf-8"))
            except (OSError, json.JSONDecodeError) as error:
                raise PipelineError("Could not read JSON {}: {}".format(input_path, error)) from error
            if isinstance(payload, dict):
                payload = payload.get("answers", [])
            if not isinstance(payload, list):
                raise PipelineError("JSON input must be an array or an object with an answers array.")
            answers.extend(
                item.get("answer", "") if isinstance(item, dict) else item
                for item in payload
            )
        else:
            try:
                answers.extend(input_path.read_text(encoding="utf-8").splitlines())
            except OSError as error:
                raise PipelineError("Could not read {}: {}".format(input_path, error)) from error
        sources.append(str(input_path))

    if raw_answers:
        sources.append("command-line answers")
    if answers:
        return answers[:limit], " + ".join(sources)

    titles = fetch_wikipedia_category(category, language, session, limit)
    if titles:
        return titles, "Wikipedia category"
    titles = search_wikipedia(category, language, session, limit)
    if titles:
        return titles, "Wikipedia search"
    raise PipelineError(
        "No answers found for {!r}. Supply --input or repeat --answer.".format(category)
    )


def pageview_window(today: Optional[datetime] = None) -> Tuple[str, str]:
    """Return Wikimedia's date keys for the most recent 365 complete UTC days."""
    reference = today or datetime.now(timezone.utc)
    end_date = reference.astimezone(timezone.utc).date() - timedelta(days=1)
    start_date = end_date - timedelta(days=364)
    return (
        start_date.strftime("%Y%m%d"),
        end_date.strftime("%Y%m%d"),
    )


def fetch_pageviews(
    answer: str,
    language: str,
    session: requests.Session,
    start: str,
    end: str,
) -> int:
    """Fetch an article's total Wikimedia pageviews over a date range."""
    article = quote(answer.replace(" ", "_"), safe="")
    url = PAGEVIEWS_API.format(
        project="{}.wikipedia.org".format(language),
        article=article,
        start=start,
        end=end,
    )
    payload = _get_json(session, url)
    if not payload:
        return 0
    items = payload.get("items", [])
    return sum(max(0, int(item.get("views", 0))) for item in items)


def rarity_components(
    answers: Sequence[str],
    pageviews: Dict[str, int],
    language: str = "en",
) -> List[dict]:
    """Combine wordfreq and pageview rarity, then normalize scores to 0–100."""
    zipf_values = {
        answer: max(0.0, float(zipf_frequency(answer, language)))
        for answer in answers
    }
    max_views = max((pageviews.get(answer, 0) for answer in answers), default=0)
    raw_scores = {}
    for answer in answers:
        zipf = zipf_values[answer]
        language_rarity = 1.0 - min(zipf, 7.0) / 7.0
        views = max(0, pageviews.get(answer, 0))
        pageview_rarity = (
            1.0 - math.log1p(views) / math.log1p(max_views)
            if max_views > 0
            else 0.5
        )
        raw_scores[answer] = 0.55 * language_rarity + 0.45 * pageview_rarity

    low = min(raw_scores.values(), default=0.0)
    high = max(raw_scores.values(), default=0.0)
    records = []
    for answer in answers:
        raw_score = raw_scores[answer]
        normalized = (
            100.0 * (raw_score - low) / (high - low)
            if high > low
            else 50.0
        )
        zipf = zipf_values[answer]
        guessability = max(0.0, min(100.0, 100.0 - abs(zipf - 3.0) * 20.0))
        records.append(
            {
                "answer": answer,
                "frequency_zipf": round(zipf, 3),
                "pageviews_365d": pageviews.get(answer, 0),
                "rarity_score": round(normalized, 2),
                "guessability_score": round(guessability, 2),
                "krillion_score": round(0.7 * normalized + 0.3 * guessability, 2),
            }
        )
    return records


def assign_tiers(records: Sequence[dict]) -> List[dict]:
    """Assign relative rarity tiers and mark one rarity/guessability-balanced pick."""
    ranked = sorted(
        (dict(record) for record in records),
        key=lambda item: (-item["rarity_score"], item["answer"]),
    )
    total = len(ranked)
    for index, record in enumerate(ranked):
        percentile = 100.0 * (total - index) / total if total else 0.0
        if percentile >= 90:
            tier = "Ultra-Rare"
        elif percentile >= 75:
            tier = "Rare"
        elif percentile >= 50:
            tier = "Uncommon"
        else:
            tier = "Common"
        record["rarity_tier"] = tier
        record["tier"] = tier
        record["krillion"] = False

    if ranked:
        finalist_count = max(1, math.ceil(total * 0.25))
        pick = max(
            ranked[:finalist_count],
            key=lambda item: (item["krillion_score"], item["answer"]),
        )
        pick["tier"] = "Krillion"
        pick["krillion"] = True
    return ranked


def build_dataset(
    category: str,
    raw_answers: Sequence[object],
    aliases: Optional[Dict[str, str]],
    pageviews: Dict[str, int],
    language: str,
    source: str,
) -> dict:
    """Run clean, score, and tier steps and return a serializable dataset."""
    cleaned = clean_answers(raw_answers, aliases)
    if not cleaned:
        raise PipelineError("The supplied source contains no usable answers.")
    scored = rarity_components(cleaned, pageviews, language)
    ranked = assign_tiers(scored)
    return {
        "category": category,
        "language": language,
        "source": source,
        "pageview_window": {
            "start": pageview_window()[0],
            "end": pageview_window()[1],
        },
        "answer_count": len(ranked),
        "answers": ranked,
    }


def load_aliases(path: Optional[Path]) -> Dict[str, str]:
    """Load a JSON object mapping alternate spellings to canonical answers."""
    if path is None:
        return {}
    try:
        aliases = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise PipelineError("Could not read aliases {}: {}".format(path, error)) from error
    if not isinstance(aliases, dict):
        raise PipelineError("Alias JSON must contain an object of alias-to-answer pairs.")
    return aliases


def run_pipeline(args: argparse.Namespace) -> Path:
    """Fetch, clean, score, tier, and export one category."""
    if args.max_answers < 1:
        raise PipelineError("--max-answers must be at least 1.")
    if args.request_delay < 0:
        raise PipelineError("--request-delay cannot be negative.")
    if not re.fullmatch(r"[a-z-]+", args.language):
        raise PipelineError("--language must contain lowercase letters and hyphens.")

    aliases = load_aliases(args.aliases)
    session = requests.Session()
    raw, source = fetch_raw_answers(
        args.category,
        args.language,
        session,
        args.max_answers,
        args.input,
        args.input_column,
        args.answer,
    )
    cleaned = clean_answers(raw, aliases)
    if not cleaned:
        raise PipelineError("No usable answers remain after cleaning.")
    alias_map = {
        normalize_answer(alias): normalize_answer(canonical)
        for alias, canonical in aliases.items()
    }
    canonical_titles = {
        normalize_answer(canonical): str(canonical).strip()
        for canonical in aliases.values()
        if normalize_answer(canonical)
    }
    pageview_titles = {}
    for source_answer in raw:
        normalized = normalize_answer(source_answer)
        canonical = alias_map.get(normalized, normalized)
        pageview_titles.setdefault(
            canonical,
            canonical_titles.get(canonical, str(source_answer).strip()),
        )
    start, end = pageview_window()
    views = {}
    for index, answer in enumerate(cleaned[: args.max_answers]):
        views[answer] = fetch_pageviews(
            pageview_titles.get(answer, answer),
            args.language,
            session,
            start,
            end,
        )
        if args.request_delay and index + 1 < len(cleaned):
            time.sleep(args.request_delay)

    dataset = build_dataset(
        args.category,
        cleaned,
        aliases,
        views,
        args.language,
        source,
    )
    dataset["pageview_window"] = {"start": start, "end": end}
    output = args.output
    try:
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(
            json.dumps(dataset, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
    except OSError as error:
        raise PipelineError("Could not write {}: {}".format(output, error)) from error
    return output


def make_parser() -> argparse.ArgumentParser:
    """Create the command-line interface."""
    parser = argparse.ArgumentParser(
        description="Build a category answer list ranked by rarity and guessability."
    )
    parser.add_argument("--category", default="Types of Pasta", help="Wikipedia category or search query.")
    parser.add_argument("--output", type=Path, default=Path("answers.json"), help="Output JSON path.")
    parser.add_argument("--input", type=Path, help="CSV, JSON, or newline-delimited answer file.")
    parser.add_argument("--input-column", help="Answer column name for CSV input.")
    parser.add_argument("--answer", action="append", help="Supply a raw answer; repeat for more answers.")
    parser.add_argument("--aliases", type=Path, help="JSON file mapping aliases to canonical answers.")
    parser.add_argument("--language", default="en", help="Wikipedia language code (default: en).")
    parser.add_argument("--max-answers", type=int, default=100, help="Maximum fetched/processed answers.")
    parser.add_argument("--request-delay", type=float, default=0.1, help="Seconds between pageview requests.")
    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    """Run the CLI and return a process exit code."""
    parser = make_parser()
    args = parser.parse_args(argv)
    try:
        output = run_pipeline(args)
    except PipelineError as error:
        print("Error: {}".format(error), file=sys.stderr)
        return 1
    print("Wrote {} curated answers to {}.".format(args.category, output))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
