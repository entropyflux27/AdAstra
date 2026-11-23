(() => {
  "use strict";

  const RARE_LETTERS = new Set("qzxjkvwy");
  const CASUAL_TRICKY_LETTERS = new Set("qxzj");
  const DIGIT_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
  const RARITY_TIERS = {
    common: { label: "COMMON", rangeBonus: 0, scoreBonus: 0, chargeBonus: 0 },
    uncommon: { label: "UNCOMMON", rangeBonus: 35, scoreBonus: 10, chargeBonus: 6 },
    rare: { label: "RARE", rangeBonus: 90, scoreBonus: 25, chargeBonus: 13 },
    ultraRare: { label: "ULTRA-RARE", rangeBonus: 170, scoreBonus: 50, chargeBonus: 22 }
  };
  const PROFILE_STORAGE_KEY = "astralchain.profile.v1";
  const PROGRESS_STORAGE_KEY = "astralchain.progress.v1";
  const THEME_STORAGE_KEY = "astralchain.theme.v1";
  const THEMES = new Set(["nebula", "starlight", "starship", "aurora", "cyberpunk", "ember", "futurist"]);
  const MODES = {
    hardcore: { name: "Hardcore", timeLimit: 15 },
    regular: { name: "Regular", timeLimit: 45 },
    zen: { name: "Zen", timeLimit: null }
  };
  const answerLists = globalThis.ADASTRA_ANSWER_LISTS;
  if (!answerLists || Object.keys(answerLists).length !== 15) {
    throw new Error("Category answer lists did not load. Check the category scripts in index.html.");
  }
  const FREE_CATEGORIES = [
    { name: "Space", hint: "Things that drift through the dark.", words: answerLists["Space object"].join(",") },
    { name: "Animal", hint: "Four legs, fins, feathers, or fangs.", words: answerLists["Animal"].join(",") },
    { name: "Action verb", hint: "A thing someone can do.", words: answerLists["Action verb"].join(",") },
    { name: "Element / material", hint: "What the universe is made of.", words: answerLists["Element / material"].join(",") },
    { name: "Food / drink", hint: "A little fuel for the long voyage.", words: answerLists["Food / drink"].join(",") },
    { name: "Geography", hint: "Landmarks, landscapes, and places on Earth.", words: answerLists["Geography"].join(",") },
    { name: "Bible", hint: "People, places, and ideas from the Bible.", words: answerLists["Bible"].join(",") },
    { name: "Technology", hint: "Devices, software, and digital ideas.", words: answerLists["Technology"].join(",") },
    { name: "Music", hint: "Songs, instruments, composers, and groups.", words: answerLists["Music"].join(",") },
    { name: "Sports", hint: "Games, teams, athletes, and competition.", words: answerLists["Sports"].join(",") }
  ];
  const LOCKED_CATEGORIES = [
    { name: "Movies & TV", hint: "Films, series, and screen culture.", price: 200, words: answerLists["Movies & TV"].join(",") },
    { name: "Gaming", hint: "Video games, tabletop games, and play.", price: 300, words: answerLists["Gaming"].join(",") },
    { name: "Weaponry", hint: "Weapons, defensive systems, and fortified sites.", price: 220, words: answerLists["Weaponry"].join(",") },
    { name: "Literature", hint: "Books, authors, series, and literary forms.", price: 240, words: answerLists["Literature"].join(",") },
    { name: "Vehicles & Aviation", hint: "Machines built to travel by land, sea, air, and space.", price: 280, words: answerLists["Vehicles & Aviation"].join(",") }
  ];
  const CATEGORIES = [...FREE_CATEGORIES, ...LOCKED_CATEGORIES];
  const AVATARS = [
    { id: "star", name: "Little Star", price: 0 },
    { id: "planet", name: "Ringed Planet", price: 450 },
    { id: "spaceship", name: "Starship", price: 850 },
    { id: "comet", name: "Comet", price: 650 },
    { id: "satellite", name: "Satellite", price: 1200 },
    { id: "nebula", name: "Nebula", price: 1600 }
  ];
  const AVATAR_SHAPES = {
    star: [
      ["ellipse", { cx: "16", cy: "16", rx: "13", ry: "6", transform: "rotate(-32 16 16)" }],
      ["path", { d: "m16 4 3.1 8.9L28 16l-8.9 3.1L16 28l-3.1-8.9L4 16l8.9-3.1z", fill: "currentColor" }],
      ["circle", { cx: "26", cy: "6", r: "1.5", fill: "currentColor" }]
    ],
    planet: [
      ["circle", { cx: "16", cy: "16", r: "7.5" }],
      ["ellipse", { cx: "16", cy: "16", rx: "14", ry: "5", transform: "rotate(-24 16 16)" }],
      ["path", { d: "M9.8 11.7a7.5 7.5 0 0 0 12.4 8.6" }]
    ],
    spaceship: [
      ["path", { d: "M16 3.5c4.8 4 7.2 9.2 7.2 15.5L16 24l-7.2-5C8.8 12.7 11.2 7.5 16 3.5Z" }],
      ["path", { d: "m10 15-5 3v5l7-2m10-6 5 3v5l-7-2" }],
      ["path", { d: "M13 25.5 16 29l3-3.5" }],
      ["circle", { cx: "16", cy: "13", r: "2.3" }]
    ],
    comet: [
      ["path", { d: "M7 25 3 29m8-10L4 22m9-7L5 15" }],
      ["path", { d: "M15.5 5.2a8 8 0 1 1 11.3 11.3L19 24.3 7.7 13z" }],
      ["circle", { cx: "20.5", cy: "11.5", r: "1.6", fill: "currentColor" }]
    ],
    satellite: [
      ["rect", { x: "12", y: "12", width: "8", height: "8", rx: "1" }],
      ["path", { d: "m12 14-7-4v12l7-4m8-4 7-4v12l-7-4M16 12V7m0 13v5" }],
      ["path", { d: "M13 7a3 3 0 0 1 6 0M13 25a3 3 0 0 0 6 0" }]
    ],
    nebula: [
      ["path", { d: "M5 18c-2.7-3.2.2-7.2 4.2-6.4 1.2-5 8-7 11.2-3.2 5.4-1.3 8.6 4.7 5.6 8.4 2.4 4.5-2.2 8.5-6.1 6.4-3.5 4-9.2 2.5-9.7-1.2C6.5 22 3.2 20.7 5 18Z" }],
      ["path", { d: "M10 17c2.4-2.6 5.1-3.7 8.5-3.2M12 20c2-.8 4.1-.9 6.2-.3" }],
      ["circle", { cx: "25.5", cy: "6", r: "1.2", fill: "currentColor" }],
      ["circle", { cx: "5", cy: "7", r: ".9", fill: "currentColor" }]
    ]
  };
  const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
  function createAvatarIcon(avatarId) {
    const svg = document.createElementNS(SVG_NAMESPACE, "svg");
    svg.setAttribute("viewBox", "0 0 32 32");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.5");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    (AVATAR_SHAPES[avatarId] || AVATAR_SHAPES.star).forEach(([tagName, attributes]) => {
      const shape = document.createElementNS(SVG_NAMESPACE, tagName);
      Object.entries(attributes).forEach(([name, value]) => shape.setAttribute(name, value));
      svg.append(shape);
    });
    return svg;
  }
  const ACHIEVEMENTS = [
    { id: "first-voyage", title: "First Light", description: "Complete your first seven-jump voyage.", reward: 20 },
    { id: "high-score", title: "Starlight Scout", description: "Reach 900 points in one voyage.", reward: 35 },
    { id: "long-word", title: "Wordsmith", description: "Transmit an answer with at least 12 letters.", reward: 30 },
    { id: "beacons", title: "Beacon Keeper", description: "Claim five beacon stars across your voyages.", reward: 35 },
    { id: "daily", title: "Daily Voyager", description: "Complete a Daily Signal voyage.", reward: 25 },
    { id: "streak", title: "Steady Orbit", description: "Complete voyages on three consecutive days.", reward: 50 }
  ];
  const CATEGORY_MATCH_GUIDANCE = new Map([
    ["Space", "a space object or astronomy term"],
    ["Animal", "an animal"],
    ["Action verb", "an action word"],
    ["Element / material", "an element or material"],
    ["Food / drink", "a food or drink"],
    ["Geography", "a geographic place or feature"],
    ["Weaponry", "a weapon, defensive system, or fortified site"],
    ["Gaming", "a gaming term or game"],
    ["Bible", "a Bible-related person, place, or term"],
    ["Technology", "a technology term or invention"],
    ["Music", "an instrument, music term, composer, or group"],
    ["Sports", "a sport, event, or sports term"],
    ["Movies & TV", "a film, series, or screen-related term"],
    ["Literature", "a book, author, series, or literary term"],
    ["Vehicles & Aviation", "a vehicle, aircraft, vessel, or aviation term"]
  ]);
  const KNOWN_WORDS = new Set(CATEGORIES.flatMap(category => category.words.split(",").map(normalizeAnswer).filter(Boolean)));
  const CATEGORY_WORD_COUNTS = new Map();
  const CATEGORY_WORD_INDEXES = new Map();
  CATEGORIES.forEach(category => {
    new Set(category.words.split(",").map(normalizeAnswer).filter(word => /^[a-z]{3,}$/.test(word)))
      .forEach(word => CATEGORY_WORD_COUNTS.set(word, (CATEGORY_WORD_COUNTS.get(word) || 0) + 1));
  });
  const STAR_TYPES = [
    { name: "Drifter", color: "#b8c5d5", multiplier: 1, chance: .57 },
    { name: "Pulsar", color: "#9b5de5", multiplier: 2, chance: .19 },
    { name: "Nebula", color: "#00d8cd", multiplier: 2, chance: .16 },
    { name: "Black hole", color: "#bb86fc", multiplier: 3, chance: .08 }
  ];
  const WORD_BANK = new Set([
    ...KNOWN_WORDS, "abandon","ability","about","above","abroad","absence","absolute","absorb","abstract","academy","accept","accident","accompany","account","achieve","acoustic","acquire","across","adapt","address","adjust","admit","advance","advice","affair","affect","afford","afraid","agenda","agree","ahead","alarm","album","alert","alien","alive","allow","almost","alone","along","alter","always","amount","anchor","ancient","angle","answer","anyone","anyway","apart","apology","appear","approve","arch","area","argue","arise","armed","around","arrange","arrest","artist","aspect","assist","attack","attempt","attend","author","autumn","avoid","awake","award","aware","back","badger","baker","bamboo","barely","bark","barn","barrel","basic","basket","battle","beach","beauty","because","become","before","begin","behave","behind","belief","believe","belong","below","benefit","beside","better","between","beyond","bicycle","birth","bitter","black","blanket","blessing","blind","block","blood","board","boast","body","bonus","border","borrow","bottle","bottom","brain","branch","brave","breadth","break","breeze","brick","bridge","bright","bring","broad","broken","brother","brown","brush","bubble","budget","buffalo","bundle","burden","business","button","cabin","cable","calculate","camera","camp","canal","cancel","candle","capable","capital","captain","carbon","career","careful","carpet","castle","casual","cause","caution","ceiling","center","century","certain","chain","chair","chance","change","chapter","character","charity","charm","cheap","check","cheerful","chest","chief","choice","choose","church","circle","citizen","city","claim","class","clean","clear","clerk","clever","client","climate","clock","cloud","coast","collect","college","color","comfort","command","common","company","compare","complete","complex","concern","concert","conduct","connect","consider","contain","control","copy","corner","correct","cost","cotton","council","country","couple","course","cousin","cover","craft","credit","crime","crisis","cross","crowd","culture","current","custom","damage","danger","data","daughter","dawn","debate","decade","deep","degree","demand","dentist","depend","describe","design","detail","develop","device","diamond","different","dinner","direct","dirty","disappear","distance","divide","doctor","dollar","double","dozen","drama","dream","dress","drink","during","eager","early","easily","eastern","economy","educate","effect","effort","eight","either","elder","electric","elegant","eleven","emotion","employ","empty","enable","encounter","engine","enjoy","enough","enter","entire","entry","equal","escape","estate","even","event","exact","example","excellent","except","exchange","exist","expect","expensive","experience","expert","explain","extra","eye","face","fact","factor","fair","faith","family","famous","fantasy","farmer","fashion","fault","favor","favorite","feature","fellow","female","fence","festival","fever","field","fierce","figure","final","finance","finger","finish","fire","first","flame","flat","flight","floor","flower","focus","forest","forget","forward","frame","freedom","fresh","friend","front","fruit","future","garden","general","gentle","gift","girl","glad","glass","global","glove","goal","good","government","grain","grand","grass","great","green","ground","group","growth","guide","habit","half","hand","handle","handsome","happen","happy","harbor","hard","hardly","health","heart","heavy","hello","history","holiday","honest","honor","hospital","hotel","hour","house","human","hundred","hungry","husband","idea","image","important","include","income","increase","indeed","independent","industry","inform","inside","instead","interest","international","interview","introduce","invent","invite","island","issue","item","itself","jacket","january","journey","judge","justice","kangaroo","kitchen","knee","knife","knowledge","labor","language","large","later","laugh","layer","leader","learn","leather","legal","length","letter","level","library","light","limit","little","local","location","machine","magazine","manager","market","marriage","material","matter","meaning","measure","media","medical","member","memory","message","middle","million","minute","mirror","modern","moment","money","morning","mother","mountain","music","mystery","nation","natural","nature","nearby","necessary","network","never","night","normal","north","number","object","observe","ocean","office","often","opinion","opposite","orange","order","ordinary","organize","original","outside","page","palace","parent","particular","partner","party","patient","pattern","people","perfect","perhaps","period","personal","picture","piece","place","planet","plant","pleasant","please","plenty","pocket","popular","position","possible","power","practice","prepare","present","president","pretty","price","private","problem","produce","product","program","project","promise","protect","provide","public","purpose","quality","quarter","question","quick","quiet","quite","quote","radio","raise","random","rather","reach","reason","receive","recent","record","reduce","region","regular","related","remain","remove","repair","repeat","reply","report","represent","request","require","research","resource","respect","respond","result","return","rich","right","river","road","rock","room","rough","round","routine","royal","rule","safety","same","sample","satisfy","science","season","second","section","secure","seem","select","sense","series","serious","service","settle","seven","several","shadow","shape","share","sharp","shelter","shoulder","simple","since","single","sister","skill","small","smooth","social","society","somebody","someone","something","sometimes","source","south","special","speech","speed","spend","spirit","square","station","status","steady","story","straight","strange","street","strong","student","success","suggest","summer","supply","support","sure","system","table","talent","target","teacher","technology","temperature","theater","theory","there","thing","thirty","thought","thousand","through","together","tomorrow","tongue","total","toward","trade","tradition","traffic","training","treasure","treatment","trouble","truth","twenty","under","understand","unique","until","unusual","update","useful","usually","value","various","vehicle","version","village","vision","voice","volume","voyage","weather","welcome","western","whether","whole","window","winter","wonderful","world","would","yellow","yesterday","young","youth","zero","zone"
  ]);
  const EVERYDAY_WORDS = new Set("act,animal,apple,arm,arrow,ask,ball,band,bark,base,basket,bear,beat,bed,bee,bend,bike,bird,bit,blade,boat,book,bow,box,boy,branch,bread,bug,build,bus,call,calm,car,card,care,carry,cat,catch,cell,chain,chair,change,charge,check,child,choose,city,clay,clean,climb,clock,close,cloud,club,coat,code,cold,come,common,cook,copy,corner,cost,cow,crab,craft,create,crew,cry,cup,cut,dance,dark,data,date,day,deal,deep,deer,dice,dirt,dish,dog,door,draw,dream,drink,drive,drop,dry,duck,dust,earn,earth,east,eat,echo,edge,egg,empty,end,enter,event,face,fact,fall,farm,fast,fear,feed,feel,field,film,find,fire,fish,fit,flag,flat,fly,food,foot,forest,form,free,friend,frog,front,fruit,full,game,gas,gate,gear,gift,girl,give,glad,glass,glow,goal,goat,gold,good,grab,grass,gray,green,group,grow,guard,guess,guide,guitar,gym,hair,half,hand,hang,happy,hard,hat,have,head,hear,heart,heat,help,hide,high,hill,hit,hold,hole,home,hope,horse,hot,house,human,hunt,hurt,ice,idea,image,inch,iron,item,jam,jazz,join,joke,jump,keep,kick,kind,king,kit,knee,knife,know,lake,land,last,late,laugh,leaf,learn,leave,leg,level,life,lift,light,like,line,link,list,live,load,lock,look,lose,love,low,make,man,map,mark,match,meal,mean,meet,melt,metal,milk,mind,mine,minute,miss,model,moon,more,move,movie,mud,music,name,narrow,nation,nature,near,neck,need,net,new,next,nice,night,north,note,number,oak,ocean,offer,oil,old,open,order,other,ounce,outside,oven,owner,page,paint,pair,paper,park,part,party,pass,past,path,peace,pen,people,pet,phone,piano,pick,picture,pie,pig,pile,pink,pitch,place,plan,plant,play,plenty,plug,poem,point,pop,post,pot,power,press,price,pride,print,prize,program,proof,pull,pump,pun,pure,push,queen,quick,quiet,quite,quiz,race,radio,rain,raise,read,ready,real,reason,red,rest,rice,rich,ride,ring,rise,river,road,rock,roll,room,root,rope,rose,round,row,rule,run,safe,sail,salt,same,sand,save,school,score,sea,search,seat,see,seed,seek,seem,send,serve,set,seven,shape,share,sheep,sheet,shelf,shine,ship,shirt,shoe,shoot,shop,short,show,sick,side,sign,silk,silver,sing,sit,six,size,skill,skin,sky,slide,slow,small,smell,smile,snow,soft,song,sound,south,space,speak,speed,spell,spend,spin,spirit,split,spot,square,star,start,stay,steam,steel,step,stick,still,stone,stop,store,storm,story,street,strong,study,sugar,suit,sun,sure,sweet,swim,swing,table,tail,take,talk,tall,tank,tap,task,taste,team,tear,teach,team,teen,tell,ten,term,test,text,then,thing,think,throw,tide,time,tiny,tip,tire,today,toe,tool,top,touch,town,toy,track,trade,train,travel,tree,trip,true,try,tune,turn,twelve,twenty,under,unit,unite,until,up,use,user,usual,value,view,village,visit,voice,wait,walk,wall,want,war,warm,wash,watch,water,wave,way,wear,week,well,west,wet,what,when,where,which,while,white,whole,wide,win,wind,wing,winter,wire,wise,wish,with,wood,word,work,world,worry,write,wrong,year,yellow,yes,yet,you,young,zero,zone");
  "africa,album,angel,animal,apple,arcade,asteroid,banana,baseball,bible,bread,brown,bus,canada,car,cat,cheese,chicken,computer,comet,country,cup,dance,david,desert,dolphin,earth,elephant,emotion,energy,europa,family,football,forest,galaxy,geography,grape,green,hammer,heaven,india,internet,jesus,jupiter,keyboard,laptop,lemon,lion,magnet,marble,mars,mercy,meteor,milk,moon,mountain,music,neptune,noah,ocean,orange,paris,phone,piano,planet,pluto,rabbit,rain,river,robot,rocket,salad,satellite,school,shield,ship,shoes,silver,snow,space,star,stone,sun,sword,technology,tiger,tomato,train,tree,turtle,venus,video,water,whale,wolf,world,yak,yogurt,zebra,beaver,bison,camel,cheetah,cobra,coyote,crab,crow,deer,donkey,duck,eagle,elk,emu,fish,fox,frog,gecko,goat,goose,hamster,hare,hawk,horse,iguana,jaguar,kangaroo,koala,leopard,lizard,llama,lobster,moose,mouse,mule,newt,octopus,otter,owl,oyster,panda,parrot,peacock,penguin,pig,pigeon,quail,raccoon,rat,raven,reindeer,rhino,robin,salmon,seal,shark,sheep,skunk,sloth,snake,sparrow,squid,squirrel,starfish,swan,tapir,toad,toucan,trout,tuna,turkey,walrus,wasp,weasel,wombat,wren".split(",").forEach(word => EVERYDAY_WORDS.add(word));
  const PHONOTACTIC_BLOCKLIST = /(?:qwr|qzx|zxq|jzx|vvv|www|yyy|jjj|qqq|zzz|xxx|kkk|wvv|qj|jq|qz|zq|xq|qx|qk|kq)/i;
  const $ = id => document.getElementById(id);
  const ui = {
    canvas: $("galaxy-map"), mapFrame: $("map-frame"), input: $("word-input"), category: $("category-name"), hint: $("category-hint"),
    letter: $("required-letter"), startLetter: $("start-letter"), startModal: $("start-modal"), startButton: $("start-button"),
    helpModal: $("help-modal"), resultModal: $("result-modal"), quitModal: $("quit-modal"), quitButton: $("quit-button"),
    jumpButton: $("jump-button"), feedback: $("input-feedback"),
    suggestion: $("word-suggestion"),
    chargeFill: $("charge-fill"), chargeValue: $("charge-value"), chargeLabel: $("charge-label"), range: $("range-value"),
    rarity: $("rarity-tier"),
    letterCount: $("letter-count"), rareCount: $("rare-count"), yield: $("yield-value"), turn: $("turn-number"),
    orbitTurn: $("orbit-turn"), progress: $("progress-fill"), score: $("score-value"), chain: $("chain-list"),
    status: $("system-status"), coords: $("coordinates"), mapState: $("map-state"), destination: $("destination-status"),
    starCount: $("star-count"), seed: $("seed-display"), mapToast: $("map-toast"), soundToggle: $("sound-toggle"),
    timerHud: $("timer-hud"), timerValue: $("timer-value"), timerFill: $("timer-fill"),
    timerStatus: $("timer-status"), tabSwitchCount: $("tab-switch-count")
  };
  const ctx = ui.canvas.getContext("2d", { alpha: false });
  const state = {
    seed: Math.floor(Math.random() * 9000) + 1000, stars: [], particles: [], shocks: [], chain: [],
    usedWords: new Set(), usedStartLetters: new Set(), turn: 0, score: 0, currentStar: null, targetStar: null, preview: null,
    submittedWord: "", charging: false, started: false, ended: false, muted: false, audio: null,
    cameraX: 0, cameraY: 0, cameraTargetX: 0, cameraTargetY: 0, zoom: .58, zoomTarget: .58, shake: 0, lastTime: 0,
    width: 0, height: 0, dpr: 1, toastTimer: null, animatingJump: false, beam: null,
    categoryOrder: [], selectedCategories: [...FREE_CATEGORIES], previewOpening: null, mode: "regular", timeLimit: 45, timerRemaining: 45,
    timerActive: false, timerPaused: false, tabHidden: false, tabSwitches: 0,
    lastTimerTick: 0, lastTimerDisplay: -1, timerNotice: "", timerNoticeTimer: null, timedOut: false,
    chosenCategory: null, soundReady: false, profile: null, progress: null, theme: "nebula", profileError: "", progressError: "", dailyChallenge: false,
    categoriesBeforeDaily: null, quitPending: false
  };
  let rngState = 1;
  let resizeObserver;

  function availableCategories() {
    const unlocked = new Set(state.progress?.ownedCategories || []);
    return CATEGORIES.filter(category => FREE_CATEGORIES.includes(category) || unlocked.has(category.name));
  }

  function localDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function wordLengthBand(word) {
    if (word.length <= 4) return "short";
    if (word.length <= 7) return "medium";
    if (word.length <= 10) return "long";
    return "epic";
  }

  function utcDateKey(date = new Date()) {
    return date.toISOString().slice(0, 10);
  }

  function stableHash(value) {
    let hash = 2166136261;
    for (const character of value) {
      hash ^= character.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function dailyOpening(date = utcDateKey()) {
    const seed = stableHash(`astralchain:${date}`);
    const category = FREE_CATEGORIES[seed % FREE_CATEGORIES.length];
    const reachableStarts = new Set(FREE_CATEGORIES.flatMap(categoryWords).map(word => word[0]));
    const letters = [...new Set(categoryWords(category)
      .filter(word => !CASUAL_TRICKY_LETTERS.has(word[0])
        && !CASUAL_TRICKY_LETTERS.has(word.slice(-1))
        && reachableStarts.has(word.slice(-1)))
      .map(word => word[0]))].sort();
    const letter = letters[stableHash(`${date}:letter`) % Math.max(letters.length, 1)] || "a";
    return { category, letter, date, seed: 1000 + (seed % 9000) };
  }

  function renderDailyPrompt() {
    const opening = dailyOpening();
    $("daily-date").textContent = `UTC / ${opening.date}`;
    $("daily-category").textContent = "FIRST SECTOR SEALED";
  }

  function dayCountLabel(count) {
    return `${count} ${count === 1 ? "day" : "days"}`;
  }

  function makeAccountCode() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const randomBytes = new Uint8Array(12);
    if (window.crypto?.getRandomValues) window.crypto.getRandomValues(randomBytes);
    else randomBytes.forEach((_, index) => { randomBytes[index] = Math.floor(Math.random() * 256); });
    const characters = [...randomBytes].map(byte => alphabet[byte % alphabet.length]);
    return `AC-${characters.slice(0, 4).join("")}-${characters.slice(4, 8).join("")}-${characters.slice(8).join("")}`;
  }

  function readProfileData() {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) {
        const profile = JSON.parse(saved);
        if (typeof profile?.id !== "string" || typeof profile?.callsign !== "string") {
          throw new Error("The saved profile has an invalid format.");
        }
        state.profile = {
          id: profile.id,
          callsign: profile.callsign.slice(0, 18),
          createdAt: typeof profile.createdAt === "string" ? profile.createdAt : new Date().toISOString(),
          lastActiveDate: typeof profile.lastActiveDate === "string" ? profile.lastActiveDate : "",
          streak: Math.max(0, Number(profile.streak) || 0),
          bestStreak: Math.max(0, Number(profile.bestStreak) || 0),
          completedVoyages: Math.max(0, Number(profile.completedVoyages) || 0),
          bestScore: Math.max(0, Number(profile.bestScore) || 0),
          totalScore: Math.max(0, Number(profile.totalScore) || 0),
          totalJumps: Math.max(0, Number(profile.totalJumps) || 0),
          totalBeacons: Math.max(0, Number(profile.totalBeacons) || 0),
          theme: THEMES.has(profile.theme) ? profile.theme : "nebula"
        };
      }
    } catch (error) {
      state.profileError = "Could not read the saved pilot profile. Create a new profile to replace it.";
    }

    let theme = state.profile?.theme || "nebula";
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (THEMES.has(savedTheme)) theme = savedTheme;
    } catch (error) {
      state.profileError = "Browser storage is unavailable. Changes may not persist after closing this page.";
    }
    applyTheme(theme, false);
    updateProfileHud();
  }

  function readProgressData() {
    const defaults = {
      credits: 0,
      ownedAvatars: ["star"],
      avatar: "star",
      ownedCategories: [],
      achievements: [],
      completedVoyages: state.profile?.completedVoyages || 0,
      bestScore: state.profile?.bestScore || 0,
      totalScore: state.profile?.totalScore || 0,
      totalJumps: state.profile?.totalJumps || 0,
      totalBeacons: state.profile?.totalBeacons || 0,
      longestWord: 0,
      dailyVoyages: 0,
      streak: state.profile?.streak || 0,
      bestStreak: state.profile?.bestStreak || 0,
      lastActiveDate: state.profile?.lastActiveDate || ""
    };
    try {
      const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (saved) {
        const progress = JSON.parse(saved);
        const ownedAvatars = Array.isArray(progress.ownedAvatars)
          ? progress.ownedAvatars.filter(id => AVATARS.some(avatar => avatar.id === id))
          : [];
        state.progress = {
          ...defaults,
          credits: Math.max(0, Math.floor(Number(progress.credits) || 0)),
          ownedAvatars: [...new Set(["star", ...ownedAvatars])],
          avatar: typeof progress.avatar === "string" && ownedAvatars.includes(progress.avatar) ? progress.avatar : "star",
          ownedCategories: Array.isArray(progress.ownedCategories)
            ? [...new Set(progress.ownedCategories.filter(name => LOCKED_CATEGORIES.some(category => category.name === name)))]
            : [],
          achievements: Array.isArray(progress.achievements)
            ? [...new Set(progress.achievements.filter(id => ACHIEVEMENTS.some(achievement => achievement.id === id)))]
            : [],
          completedVoyages: Math.max(0, Math.floor(Number(progress.completedVoyages) || 0)),
          bestScore: Math.max(0, Math.floor(Number(progress.bestScore) || 0)),
          totalScore: Math.max(0, Math.floor(Number(progress.totalScore) || 0)),
          totalJumps: Math.max(0, Math.floor(Number(progress.totalJumps) || 0)),
          totalBeacons: Math.max(0, Math.floor(Number(progress.totalBeacons) || 0)),
          longestWord: Math.max(0, Math.floor(Number(progress.longestWord) || 0)),
          dailyVoyages: Math.max(0, Math.floor(Number(progress.dailyVoyages) || 0)),
          streak: Math.max(0, Math.floor(Number(progress.streak) || 0)),
          bestStreak: Math.max(0, Math.floor(Number(progress.bestStreak) || 0)),
          lastActiveDate: typeof progress.lastActiveDate === "string" ? progress.lastActiveDate : defaults.lastActiveDate
        };
      } else {
        state.progress = defaults;
      }
    } catch (error) {
      state.progress = defaults;
      state.progressError = "Could not read local game progress. A fresh wallet and inventory are ready.";
    }
    updateProfileHud();
    updateProgressHud();
  }

  function persistProgress() {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state.progress));
      state.progressError = "";
      return true;
    } catch (error) {
      state.progressError = "Could not save your credits or inventory. Check browser storage settings and try again.";
      return false;
    }
  }

  function persistProfile() {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(state.profile));
      state.profileError = "";
      return true;
    } catch (error) {
      state.profileError = "Could not save your profile in this browser. Check storage settings and try again.";
      return false;
    }
  }

  function updateProfileHud() {
    const streak = state.progress?.streak || state.profile?.streak || 0;
    $("streak-count").textContent = String(streak);
    $("streak-unit").textContent = streak === 1 ? " DAY" : " DAYS";
    $("profile-callout").textContent = state.profile ? `PILOT / ${state.profile.callsign.toUpperCase()}` : "GUEST PILOT";
  }

  function updateProgressHud() {
    if (!state.progress) return;
    $("credits-total").textContent = String(state.progress.credits);
    const avatar = AVATARS.find(item => item.id === state.progress.avatar) || AVATARS[0];
    $("avatar-glyph").replaceChildren(createAvatarIcon(avatar.id));
    $("avatar-glyph").setAttribute("aria-label", `Equipped avatar: ${avatar.name}`);
  }

  function renderProfile() {
    const profile = state.profile;
    $("callsign-input").value = profile?.callsign || "";
    $("account-code").textContent = profile?.id || "GENERATED WHEN SAVED";
    $("profile-voyages").textContent = String(state.progress?.completedVoyages || profile?.completedVoyages || 0);
    $("profile-best").textContent = String(state.progress?.bestScore || profile?.bestScore || 0);
    $("profile-streak").textContent = String(state.progress?.streak || profile?.streak || 0);
    $("profile-beacons").textContent = String(state.progress?.totalBeacons || profile?.totalBeacons || 0);
    $("profile-credits").textContent = String(state.progress?.credits || 0);
    $("profile-save").querySelector("span").textContent = profile ? "SAVE PROFILE" : "CREATE LOCAL ACCOUNT";
    $("profile-copy").disabled = !profile;
    $("profile-feedback").textContent = state.profileError || state.progressError || (profile
      ? `Profile saved on this device. Best streak: ${dayCountLabel(profile.bestStreak)}.`
      : "No network or password required. Save the code if you want to keep a note of it.");
  }

  function renderShop(message = "") {
    if (!state.progress) return;
    $("shop-credits").textContent = String(state.progress.credits);
    const avatarGrid = $("avatar-shop");
    avatarGrid.replaceChildren();
    AVATARS.forEach(avatar => {
      const owned = state.progress.ownedAvatars.includes(avatar.id);
      const equipped = state.progress.avatar === avatar.id;
      const card = document.createElement("article");
      card.className = `shop-item${equipped ? " is-equipped" : ""}`;
      const icon = document.createElement("span");
      icon.className = "shop-item-icon";
      icon.append(createAvatarIcon(avatar.id));
      const title = document.createElement("strong");
      title.textContent = avatar.name;
      const cost = document.createElement("small");
      cost.textContent = avatar.price ? `${avatar.price} CREDITS` : "STARTER";
      const action = document.createElement("button");
      action.type = "button";
      action.className = "shop-item-action";
      action.textContent = equipped ? "EQUIPPED" : owned ? "EQUIP" : `BUY · ${avatar.price} CR`;
      action.disabled = equipped;
      action.addEventListener("click", () => purchaseAvatar(avatar));
      card.append(icon, title, cost, action);
      avatarGrid.append(card);
    });

    const categoryGrid = $("category-shop");
    categoryGrid.replaceChildren();
    LOCKED_CATEGORIES.forEach(category => {
      const owned = state.progress.ownedCategories.includes(category.name);
      const card = document.createElement("article");
      card.className = `shop-item category-shop-item${owned ? " is-equipped" : ""}`;
      const title = document.createElement("strong");
      title.textContent = category.name;
      const description = document.createElement("small");
      description.textContent = owned ? "READY FOR YOUR FLIGHT PLAN" : category.hint;
      const action = document.createElement("button");
      action.type = "button";
      action.className = "shop-item-action";
      action.textContent = owned ? "UNLOCKED" : `UNLOCK · ${category.price} CR`;
      action.disabled = owned;
      action.addEventListener("click", () => purchaseCategory(category));
      card.append(title, description, action);
      categoryGrid.append(card);
    });
    $("shop-feedback").textContent = message || state.progressError || "Credits and purchases are saved locally on this device.";
  }

  function purchaseAvatar(avatar) {
    if (state.progress.ownedAvatars.includes(avatar.id)) {
      state.progress.avatar = avatar.id;
      const saved = persistProgress();
      updateProgressHud();
      renderShop(saved ? `${avatar.name} equipped.` : `${avatar.name} equipped for this session; local saving failed.`);
      return;
    }
    if (state.progress.credits < avatar.price) {
      renderShop(`You need ${avatar.price - state.progress.credits} more credits for ${avatar.name}.`);
      return;
    }
    state.progress.credits -= avatar.price;
    state.progress.ownedAvatars.push(avatar.id);
    state.progress.avatar = avatar.id;
    const saved = persistProgress();
    updateProgressHud();
    renderShop(saved ? `${avatar.name} purchased and equipped.` : `${avatar.name} equipped for this session; local saving failed.`);
  }

  function purchaseCategory(category) {
    if (state.progress.ownedCategories.includes(category.name)) return;
    if (state.progress.credits < category.price) {
      renderShop(`You need ${category.price - state.progress.credits} more credits to unlock ${category.name}.`);
      return;
    }
    state.progress.credits -= category.price;
    state.progress.ownedCategories.push(category.name);
    if (!state.started) {
      if (!state.selectedCategories.includes(category)) state.selectedCategories.push(category);
      renderCategoryPicker();
      updateSetupOptions(true);
      savePreferences();
    }
    const saved = persistProgress();
    updateProgressHud();
    renderShop(saved
      ? `${category.name} unlocked and ready for your flight plan.`
      : `${category.name} unlocked for this session; local saving failed.`);
  }

  function renderAchievements() {
    const grid = $("achievement-grid");
    grid.replaceChildren();
    ACHIEVEMENTS.forEach(achievement => {
      const unlocked = state.progress.achievements.includes(achievement.id);
      const card = document.createElement("article");
      card.className = `achievement-card${unlocked ? " is-unlocked" : ""}`;
      const badge = document.createElement("span");
      badge.className = "achievement-badge";
      badge.textContent = unlocked ? "✦" : "◇";
      badge.setAttribute("aria-hidden", "true");
      const title = document.createElement("strong");
      title.textContent = achievement.title;
      const description = document.createElement("small");
      description.textContent = achievement.description;
      const reward = document.createElement("span");
      reward.className = "achievement-reward";
      reward.textContent = unlocked ? "UNLOCKED" : `+${achievement.reward} CREDITS`;
      card.append(badge, title, description, reward);
      grid.append(card);
    });
    $("achievement-summary").textContent = `${state.progress.achievements.length} / ${ACHIEVEMENTS.length} UNLOCKED`;
  }

  function openShop() {
    renderShop();
    setModal($("shop-modal"), true);
  }

  function openAchievements() {
    renderAchievements();
    setModal($("achievements-modal"), true);
  }

  function readPreferences() {
    state.selectedCategories = availableCategories();
    try {
      const saved = localStorage.getItem("astralchain.preferences.v1");
      if (saved) {
        const preferences = JSON.parse(saved);
        if (Array.isArray(preferences.categories)) {
          state.selectedCategories = availableCategories().filter(category => preferences.categories.includes(category.name));
        }
        if (Object.hasOwn(MODES, preferences.mode)) state.mode = preferences.mode;
        else if (Number(preferences.timeLimit) === 30) state.mode = "hardcore";
        state.timeLimit = MODES[state.mode].timeLimit;
      }
    } catch (error) {
      $("setup-feedback").textContent = "Could not read mission settings. Defaults are ready.";
    }

    renderCategoryPicker();
    $("select-all-categories").addEventListener("click", () => {
      state.dailyChallenge = false;
      state.selectedCategories = availableCategories();
      updateSetupOptions(true);
      savePreferences();
    });
    $("deselect-all-categories").addEventListener("click", () => {
      state.dailyChallenge = false;
      state.selectedCategories = [];
      updateSetupOptions(false);
      savePreferences();
    });
    document.querySelectorAll("[data-mode-choice]").forEach(button => {
      button.addEventListener("click", () => {
        state.mode = button.dataset.modeChoice;
        state.timeLimit = MODES[state.mode].timeLimit;
        updateSetupOptions(true);
        savePreferences();
      });
    });
    updateSetupOptions(true);
    renderDailyPrompt();
  }

  function renderCategoryPicker() {
    const picker = $("category-picker");
    picker.replaceChildren();
    CATEGORIES.forEach(category => {
      const locked = !availableCategories().includes(category);
      const button = document.createElement("button");
      button.type = "button";
      button.className = `category-choice${locked ? " category-locked" : ""}`;
      if (locked) {
        const offer = LOCKED_CATEGORIES.find(item => item.name === category.name);
        button.textContent = `${category.name} · ${offer.price} CR`;
        button.setAttribute("aria-label", `${category.name}, locked. Open shop to unlock for ${offer.price} credits.`);
        button.addEventListener("click", openShop);
      } else {
        button.dataset.categoryName = category.name;
        button.textContent = category.name;
        button.addEventListener("click", () => {
          state.dailyChallenge = false;
          const selected = state.selectedCategories.includes(category);
          state.selectedCategories = selected
            ? state.selectedCategories.filter(item => item !== category)
            : [...state.selectedCategories, category];
          updateSetupOptions(true);
          savePreferences();
        });
      }
      picker.append(button);
    });
  }

  function updateSetupOptions(refreshOpening = false) {
    document.querySelectorAll("[data-category-name]").forEach(button => {
      button.setAttribute("aria-pressed", String(
        state.selectedCategories.some(category => category.name === button.dataset.categoryName)
      ));
    });
    document.querySelectorAll("[data-mode-choice]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.modeChoice === state.mode));
    });
    $("category-selection-note").textContent = `${state.selectedCategories.length} SELECTED`;
    $("setup-feedback").textContent = !state.selectedCategories.length
      ? "Choose at least one sector to begin."
      : state.mode === "zen"
        ? "Zen: no clock. The Daily Signal requires a timed mode."
        : `${MODES[state.mode].name}: ${state.timeLimit} seconds per turn. Switching tabs pauses the clock and records the switch.`;
    $("start-button").disabled = state.selectedCategories.length === 0;
    $("daily-start").disabled = state.mode === "zen";
    $("daily-start").setAttribute("aria-label", state.mode === "zen"
      ? "Daily Signal unavailable in Zen. Choose Regular or Hardcore."
      : "Play today's Daily Signal");
    $("daily-start-label").textContent = state.mode === "zen" ? "DAILY SIGNAL REQUIRES TIMED MODE" : "FLY TODAY'S PROMPT";
    $("daily-start-arrow").textContent = state.mode === "zen" ? "⌁" : "↗";
    ui.timerValue.textContent = state.mode === "zen" ? "∞" : String(state.timeLimit).padStart(2, "0");
    $("timer-unit").textContent = state.mode === "zen" ? "NO LIMIT" : "SEC";
    $("timer-mode-label").textContent = state.mode === "zen" ? "ZEN / NO LIMIT" : `${state.mode.toUpperCase()} MODE`;
    ui.timerFill.style.width = "100%";
    if (refreshOpening) refreshOpeningPreview();
  }

  function savePreferences() {
    try {
      localStorage.setItem("astralchain.preferences.v1", JSON.stringify({
        categories: state.selectedCategories.map(category => category.name),
        mode: state.mode
      }));
    } catch (error) {
      $("setup-feedback").textContent = "Settings changed for this voyage, but browser storage is unavailable.";
    }
  }

  function updateTimerHud() {
    const seconds = state.mode === "zen" ? null : Math.max(0, Math.ceil(state.timerRemaining));
    const display = seconds === null ? "∞" : String(seconds).padStart(2, "0");
    if (seconds !== state.lastTimerDisplay) {
      state.lastTimerDisplay = seconds;
      ui.timerValue.textContent = display;
      ui.timerFill.style.width = seconds === null ? "100%" : `${Math.max(0, state.timerRemaining / state.timeLimit * 100)}%`;
    }
    $("timer-unit").textContent = state.mode === "zen" ? "NO LIMIT" : "SEC";
    ui.timerHud.classList.toggle("timer-warning", seconds !== null && seconds <= 10 && state.timerActive);
    $("timer-mode-label").textContent = state.mode === "zen" ? "ZEN / NO LIMIT" : `${state.mode.toUpperCase()} MODE`;
    ui.tabSwitchCount.textContent = `${state.tabSwitches} TAB SWITCH${state.tabSwitches === 1 ? "" : "ES"}`;
    ui.timerStatus.textContent = state.quitPending
      ? (state.timerActive ? "CLOCK HELD / CONFIRM EXIT" : "CONFIRM EXIT")
      : state.timerPaused ? "PAUSED ON TAB SWITCH"
      : state.timerNotice || (state.timerActive ? "CLOCK IS RUNNING"
        : state.ended ? state.timedOut ? "TIME SIGNAL LOST" : "VOYAGE COMPLETE"
          : state.animatingJump ? "CLOCK HELD DURING WARP"
            : state.mode === "zen" ? "TAKE ALL THE TIME YOU NEED"
              : state.started ? "NEXT TURN LOADING" : "CLOCK STARTS ON LAUNCH");
  }

  function beginTurnTimer() {
    state.timerRemaining = state.timeLimit || 0;
    state.lastTimerTick = performance.now();
    state.lastTimerDisplay = -1;
    state.timerActive = state.mode !== "zen";
    state.timerPaused = false;
    state.timerNotice = "";
    updateTimerHud();
  }

  function updateWordCriteria() {
    const category = state.categoryOrder[state.turn];
    $("criteria-category").textContent = category ? category.name.toUpperCase() : "NO ACTIVE SECTOR";
    $("criteria-letter").textContent = state.requiredLetter ? state.requiredLetter.toUpperCase() : "—";
    $("criteria-chain").textContent = "NEXT ANSWER STARTS WITH LAST LETTER";
    updateMapContext();
  }

  function updateMapContext() {
    $("map-context").textContent = "GALACTIC PLANE";
    $("map-number").textContent = state.dailyChallenge ? "DAILY / 01" : "MAP 01 / 01";
  }

  function tickTimer(time) {
    if (!state.timerActive || state.timerPaused || state.quitPending || !state.started || state.ended) return;
    const elapsed = Math.max(0, (time - state.lastTimerTick) / 1000);
    state.lastTimerTick = time;
    state.timerRemaining = Math.max(0, state.timerRemaining - elapsed);
    updateTimerHud();
    if (state.timerRemaining === 0) completeVoyage(true);
  }

  function handleVisibilityChange() {
    if (!state.started || state.ended) return;
    if (document.hidden) {
      if (state.tabHidden) return;
      state.tabHidden = true;
      state.tabSwitches++;
      state.timerPaused = state.timerActive;
      updateTimerHud();
      return;
    }
    if (!state.tabHidden) return;
    state.tabHidden = false;
    if (state.timerActive) {
      state.timerPaused = false;
      state.lastTimerTick = performance.now();
    }
    state.timerNotice = "TAB SWITCH DETECTED";
    updateTimerHud();
    window.clearTimeout(state.timerNoticeTimer);
    state.timerNoticeTimer = window.setTimeout(() => {
      state.timerNotice = "";
      updateTimerHud();
    }, 2400);
  }

  function applyTheme(theme, save = true) {
    if (!THEMES.has(theme)) return;
    state.theme = theme;
    document.documentElement.dataset.skin = theme;
    if (state.stars[0]) state.stars[0].color = accentColor();
    document.querySelectorAll("[data-skin-choice]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.skinChoice === theme));
    });
    if (!save) return;
    if (state.profile) {
      state.profile.theme = theme;
      persistProfile();
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
      $("theme-feedback").textContent = `${theme[0].toUpperCase()}${theme.slice(1)} palette saved on this device.`;
    } catch (error) {
      $("theme-feedback").textContent = "Theme changed, but browser storage is unavailable.";
    }
  }

  function recordCompletedVoyage() {
    const today = new Date();
    const todayKey = localDateKey(today);
    if (state.progress.lastActiveDate !== todayKey) {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      state.progress.streak = state.progress.lastActiveDate === localDateKey(yesterday)
        ? state.progress.streak + 1
        : 1;
      state.progress.lastActiveDate = todayKey;
      state.progress.bestStreak = Math.max(state.progress.bestStreak, state.progress.streak);
    }
    state.progress.completedVoyages++;
    state.progress.bestScore = Math.max(state.progress.bestScore, state.score);
    state.progress.totalScore += state.score;
    state.progress.totalJumps += state.chain.length;
    state.progress.totalBeacons += state.chain.filter(entry => entry.multiplier > 1).length;
    state.progress.longestWord = Math.max(state.progress.longestWord, ...state.chain.map(entry => entry.word.length), 0);
    if (state.dailyChallenge) state.progress.dailyVoyages++;

    if (state.profile) {
      state.profile.lastActiveDate = state.progress.lastActiveDate;
      state.profile.streak = state.progress.streak;
      state.profile.bestStreak = Math.max(state.profile.bestStreak, state.progress.bestStreak);
      state.profile.completedVoyages = state.progress.completedVoyages;
      state.profile.bestScore = state.progress.bestScore;
      state.profile.totalScore = state.progress.totalScore;
      state.profile.totalJumps = state.progress.totalJumps;
      state.profile.totalBeacons = state.progress.totalBeacons;
      if (!persistProfile()) ui.status.textContent = "LOCAL PROFILE SAVE FAILED";
    }
    if (!persistProgress()) ui.status.textContent = "LOCAL PROGRESS SAVE FAILED";
    updateProfileHud();
    updateProgressHud();
    return state.progress.streak;
  }

  function awardVoyageCredits() {
    const credits = Math.max(12, Math.floor(state.score / 45)) + (state.dailyChallenge ? 15 : 0);
    state.progress.credits += credits;
    const unlocked = [];
    const conditions = {
      "first-voyage": state.progress.completedVoyages >= 1,
      "high-score": state.score >= 900,
      "long-word": state.chain.some(entry => entry.word.length >= 12),
      beacons: state.progress.totalBeacons >= 5,
      daily: state.dailyChallenge,
      streak: state.progress.bestStreak >= 3
    };
    ACHIEVEMENTS.forEach(achievement => {
      if (conditions[achievement.id] && !state.progress.achievements.includes(achievement.id)) {
        state.progress.achievements.push(achievement.id);
        state.progress.credits += achievement.reward;
        unlocked.push(achievement);
      }
    });
    if (!persistProgress()) ui.status.textContent = "LOCAL PROGRESS SAVE FAILED";
    updateProgressHud();
    return { credits: credits + unlocked.reduce((sum, achievement) => sum + achievement.reward, 0), unlocked };
  }

  async function copyTextToClipboard(text) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API is unavailable.");
      await navigator.clipboard.writeText(text);
      return;
    } catch (error) {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      const copied = typeof document.execCommand === "function" && document.execCommand("copy");
      area.remove();
      if (!copied) throw new Error("Could not copy to the clipboard. Select the code and copy it manually.");
    }
  }

  function accentColor() {
    return getComputedStyle(document.documentElement).getPropertyValue("--cyan").trim() || "#00f5d4";
  }

  function beaconColor() {
    return getComputedStyle(document.documentElement).getPropertyValue("--gold").trim() || "#bb86fc";
  }

  function accentRgba(alpha) {
    const value = accentColor().replace("#", "");
    const channels = value.match(/.{2}/g)?.map(channel => parseInt(channel, 16)) || [0, 245, 212];
    return `rgba(${channels[0]},${channels[1]},${channels[2]},${alpha})`;
  }

  function seededRandom() {
    rngState = (rngState * 1664525 + 1013904223) >>> 0;
    return rngState / 4294967296;
  }

  function makeStarfield() {
    rngState = state.seed >>> 0;
    const stars = [];
    for (let i = 0; i < 72; i++) {
      const angle = seededRandom() * Math.PI * 2;
      const distance = Math.sqrt(seededRandom()) * 760;
      const typeRoll = seededRandom();
      const type = STAR_TYPES.find((item, index) => {
        const min = STAR_TYPES.slice(0, index).reduce((sum, prior) => sum + prior.chance, 0);
        return typeRoll >= min && typeRoll < min + item.chance;
      }) || STAR_TYPES[0];
      stars.push({
        id: i, x: Math.cos(angle) * distance, y: Math.sin(angle) * distance * .72,
        depth: .35 + seededRandom() * .65, size: .8 + seededRandom() * (type.multiplier > 1 ? 2.15 : 1.25),
        phase: seededRandom() * Math.PI * 2, speed: .5 + seededRandom() * 1.5,
        type: type.name, color: type.name === "Black hole" ? beaconColor() : type.color, multiplier: type.multiplier, claimed: false,
        beacon: type.multiplier > 1
      });
    }
    stars[0] = { ...stars[0], x: 0, y: 0, size: 2.7, type: "Home star", color: accentColor(), multiplier: 1, claimed: true, beacon: false };
    stars[1] = { ...stars[1], x: 22, y: -19, size: 2, type: "Drifter", color: "#b8c5d5", multiplier: 1, claimed: false, beacon: false };
    state.stars = stars;
    state.currentStar = stars[0];
    ui.starCount.textContent = String(stars.length);
    ui.seed.textContent = `SEED / ${state.seed}`;
    state.cameraX = state.cameraTargetX = stars[0].x;
    state.cameraY = state.cameraTargetY = stars[0].y;
    state.zoom = state.zoomTarget = .58;
  }

  function categoryWordIndex(category) {
    let index = CATEGORY_WORD_INDEXES.get(category);
    if (index) return index;

    const words = [...new Set(category.words.split(",")
      .map(normalizeAnswer)
      .filter(word => /^[a-z]{3,64}$/.test(word)))];
    const wordSet = new Set(words);
    const byStart = new Map();
    const byStartAndLength = new Map();
    for (const word of words) {
      if (!byStart.has(word[0])) {
        byStart.set(word[0], []);
        byStartAndLength.set(word[0], new Map());
      }
      byStart.get(word[0]).push(word);
      const byLength = byStartAndLength.get(word[0]);
      if (!byLength.has(word.length)) byLength.set(word.length, []);
      byLength.get(word.length).push(word);
    }

    index = { words, wordSet, byStart, byStartAndLength };
    CATEGORY_WORD_INDEXES.set(category, index);
    return index;
  }

  function categoryWords(category) {
    return categoryWordIndex(category).words;
  }

  function normalizeAnswer(answer) {
    return answer.normalize("NFKD").toLowerCase()
      .replace(/\d/g, digit => DIGIT_WORDS[Number(digit)])
      .replace(/[^a-z]/g, "");
  }

  function wordRangeTier(word) {
    if (EVERYDAY_WORDS.has(word)) return RARITY_TIERS.common;
    const categoryCount = CATEGORY_WORD_COUNTS.get(word) || 1;
    const rareLetters = [...word].filter(letter => RARE_LETTERS.has(letter)).length;
    if (word.length >= 9 || rareLetters >= 2) return RARITY_TIERS.ultraRare;
    if (rareLetters > 0 || (categoryCount === 1 && word.length >= 6)) return RARITY_TIERS.rare;
    return RARITY_TIERS.uncommon;
  }

  function oneEditApart(first, second) {
    if (first === second || Math.abs(first.length - second.length) > 1) return false;
    if (first.length === second.length) {
      const differences = [];
      for (let index = 0; index < first.length; index++) {
        if (first[index] !== second[index]) differences.push(index);
      }
      if (differences.length === 1) return true;
      return differences.length === 2
        && differences[1] === differences[0] + 1
        && first[differences[0]] === second[differences[1]]
        && first[differences[1]] === second[differences[0]];
    }

    const shorter = first.length < second.length ? first : second;
    const longer = first.length < second.length ? second : first;
    let shortIndex = 0;
    let longIndex = 0;
    let skipped = false;
    while (shortIndex < shorter.length && longIndex < longer.length) {
      if (shorter[shortIndex] === longer[longIndex]) {
        shortIndex++;
        longIndex++;
      } else if (skipped) {
        return false;
      } else {
        skipped = true;
        longIndex++;
      }
    }
    return true;
  }

  function suggestWord(raw) {
    const typo = normalizeAnswer(raw);
    if (!/^[a-z]{3,64}$/.test(typo)) return "";
    const category = state.categoryOrder[state.turn] || CATEGORIES[0];
    const byLength = categoryWordIndex(category).byStartAndLength.get(state.requiredLetter);
    if (!byLength) return "";
    const candidates = [typo.length - 1, typo.length, typo.length + 1]
      .flatMap(length => byLength.get(length) || [])
      .filter(candidate =>
      !state.usedWords.has(candidate)
      && (state.mode === "hardcore" || !CASUAL_TRICKY_LETTERS.has(candidate.slice(-1)))
      && (state.turn >= 6 || !state.usedStartLetters.has(candidate.slice(-1)))
      && (state.turn >= 6 || state.selectedCategories.some(item => categoryHasStart(item, candidate.slice(-1))))
      && oneEditApart(typo, candidate)
    );
    candidates.sort((first, second) =>
      Number(!EVERYDAY_WORDS.has(first)) - Number(!EVERYDAY_WORDS.has(second))
      || Math.abs(first.length - typo.length) - Math.abs(second.length - typo.length)
      || first.localeCompare(second)
    );
    return candidates[0] || "";
  }

  function categoryHasStart(category, letter) {
    return categoryWordIndex(category).byStart.has(letter);
  }

  function chooseStart(openingCategory = state.selectedCategories[Math.floor(Math.random() * state.selectedCategories.length)] || CATEGORIES[0]) {
    const allLetters = [...categoryWordIndex(openingCategory).byStart.keys()];
    const easyLetters = allLetters.filter(letter => !CASUAL_TRICKY_LETTERS.has(letter));
    const openingLetters = state.mode === "hardcore" || !easyLetters.length ? allLetters : easyLetters;
    return { letter: openingLetters[Math.floor(Math.random() * openingLetters.length)], category: openingCategory };
  }

  function refreshOpeningPreview() {
    if (state.dailyChallenge) {
      state.previewOpening = dailyOpening();
      ui.startLetter.textContent = state.previewOpening.letter.toUpperCase();
      $("start-category").textContent = state.previewOpening.category.name.toUpperCase();
      return;
    }
    if (!state.selectedCategories.length) {
      state.previewOpening = null;
      ui.startLetter.textContent = "—";
      $("start-category").textContent = "CHOOSE A SECTOR";
      return;
    }
    const category = state.selectedCategories[Math.floor(Math.random() * state.selectedCategories.length)];
    state.previewOpening = chooseStart(category);
    ui.startLetter.textContent = state.previewOpening.letter.toUpperCase();
    $("start-category").textContent = category.name.toUpperCase();
  }

  function categoryForTurn(turn) {
    if (turn === 0) return state.categoryOrder[0] || state.selectedCategories[0] || CATEGORIES[0];
    const previousLast = state.chain[turn - 1]?.word.slice(-1).toLowerCase();
    const selected = state.selectedCategories.length ? state.selectedCategories : CATEGORIES;
    const previousCategory = state.categoryOrder[turn - 1];
    const matching = selected.filter(category => categoryHasStart(category, previousLast));
    const otherMatching = matching.filter(category => category !== previousCategory);
    const choices = otherMatching.length ? otherMatching : matching;
    return choices[Math.floor(Math.random() * choices.length)];
  }

  function initializeVoyage() {
    const daily = state.dailyChallenge ? dailyOpening() : null;
    state.seed = daily ? daily.seed : Math.floor(Math.random() * 9000) + 1000;
    state.turn = 0;
    state.score = 0;
    state.chain = [];
    state.usedWords.clear();
    state.usedStartLetters.clear();
    state.categoryOrder = [];
    state.chosenCategory = null;
    state.ended = false;
    state.started = false;
    state.currentStar = null;
    state.targetStar = null;
    state.preview = null;
    state.submittedWord = "";
    state.particles = [];
    state.shocks = [];
    state.beam = null;
    state.animatingJump = false;
    state.timerActive = false;
    state.timerPaused = false;
    state.quitPending = false;
    state.tabHidden = false;
    state.tabSwitches = 0;
    state.lastTimerTick = 0;
    state.lastTimerDisplay = -1;
    state.timerRemaining = state.timeLimit || 0;
    state.timedOut = false;
    state.timerNotice = "";
    window.clearTimeout(state.timerNoticeTimer);
    makeStarfield();
    const opening = daily || (state.previewOpening && state.selectedCategories.includes(state.previewOpening.category)
      ? state.previewOpening
      : chooseStart());
    ui.startLetter.textContent = opening.letter.toUpperCase();
    state.requiredLetter = ui.startLetter.textContent.toLowerCase();
    state.usedStartLetters.add(state.requiredLetter);
    state.categoryOrder[0] = opening.category;
    ui.letter.textContent = state.requiredLetter.toUpperCase();
    ui.letter.setAttribute("aria-label", `Required letter ${state.requiredLetter.toUpperCase()}`);
    $("start-category").textContent = opening.category.name.toUpperCase();
    ui.category.textContent = opening.category.name;
    ui.hint.textContent = opening.category.hint;
    updateWordCriteria();
    ui.input.value = "";
    updateProgress();
    renderChain();
    updateInput();
    ui.score.textContent = "0000 PTS";
    ui.status.textContent = "RELAY ONLINE";
    ui.destination.textContent = "SELECT A STAR AFTER ENTERING A WORD";
    ui.mapState.textContent = "AWAITING TRANSMISSION";
    $("orbit-turn").textContent = "01";
    ui.input.disabled = false;
    ui.jumpButton.disabled = true;
    ui.resultModal.classList.add("hidden");
    ui.quitModal.classList.add("hidden");
    ui.quitButton.hidden = true;
    ui.helpModal.classList.add("hidden");
    ui.startModal.classList.remove("hidden");
    $("result-title").textContent = "A new shape in the dark.";
    $("result-modal").querySelector(".modal-eyebrow").textContent = "VOYAGE COMPLETE / TRANSMISSION SAVED";
    ui.canvas.setAttribute("aria-label", "Galaxy map showing 72 stars. Press Enter to jump to the farthest reachable star or select one on the map.");
    updateTimerHud();
  }

  function resizeCanvas() {
    const rect = ui.canvas.getBoundingClientRect();
    state.width = Math.max(1, rect.width);
    state.height = Math.max(1, rect.height);
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    ui.canvas.width = Math.floor(state.width * state.dpr);
    ui.canvas.height = Math.floor(state.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  }

  function screenPoint(star, parallax = true) {
    const depth = parallax ? star.depth : 1;
    const scale = parallax ? .76 + depth * .24 : 1;
    return {
      x: state.width / 2 + (star.x - state.cameraX) * scale * state.zoom,
      y: state.height / 2 + (star.y - state.cameraY) * scale * state.zoom,
      scale
    };
  }

  function rangeFor(word) {
    const letters = normalizeAnswer(word);
    const rare = [...letters].filter(letter => RARE_LETTERS.has(letter)).length;
    const unique = new Set(letters).size;
    const repeated = letters.length - unique;
    const endingLetter = letters.slice(-1);
    const freshLetterBonus = endingLetter && !state.usedStartLetters.has(endingLetter) ? 18 : 0;
    const varietyBonus = Math.min(36, unique * 4) - repeated * 9 + freshLetterBonus;
    const tier = letters.length ? wordRangeTier(letters) : RARITY_TIERS.common;
    return {
      rare,
      unique,
      repeated,
      tier,
      range: Math.min(650, Math.max(60, 86 + letters.length * 22 + rare * 34 + unique * 5 + tier.rangeBonus + varietyBonus)),
      charge: Math.min(100, Math.round(letters.length * 7.5 + rare * 11 + tier.chargeBonus))
    };
  }

  function validWord(raw) {
    const displayWord = raw.trim().replace(/\s+/g, " ");
    const word = normalizeAnswer(displayWord);
    if (word.length < 3) return { valid: false, message: "Give your answer at least 3 letters.", kind: "warning" };
    if (word.length > 64) return { valid: false, message: "Keep answers to 64 letters or fewer.", kind: "warning" };
    if (!/^[\p{L}\p{M}\d]+(?:[\s.'’+\-]*[\p{L}\p{M}\d]+)*$/u.test(displayWord)) {
      return { valid: false, message: "Use a word or phrase without symbols.", kind: "error" };
    }
    if (word[0] !== state.requiredLetter) return { valid: false, message: `This sector needs a word beginning with ${state.requiredLetter.toUpperCase()}.`, kind: "error" };
    if (state.usedWords.has(word)) return { valid: false, message: "That word is already part of your constellation.", kind: "error" };
    const category = state.categoryOrder[state.turn] || CATEGORIES[0];
    const categoryIndex = categoryWordIndex(category);
    const recognized = KNOWN_WORDS.has(word) || WORD_BANK.has(word);
    const categoryMatch = categoryIndex.wordSet.has(word);
    if (!categoryMatch && (PHONOTACTIC_BLOCKLIST.test(word) || !/[aeiouy]/.test(word) || /[bcdfghjklmnpqrstvwxz]{6,}/.test(word))) {
      return { valid: false, message: "That doesn't look like an English word. Try another.", kind: "error" };
    }
    if (!categoryMatch && recognized) {
      return {
        valid: false,
        message: `Try ${CATEGORY_MATCH_GUIDANCE.get(category.name) || "an answer in this category"} for this sector.`,
        kind: "warning"
      };
    }
    if (!categoryMatch) return { valid: false, message: "Check the spelling and use a word in this sector.", kind: "error" };
    const casual = state.mode !== "hardcore";
    if (casual && CASUAL_TRICKY_LETTERS.has(word.slice(-1))) {
      return { valid: false, message: "In this mode, finish on an easy letter (avoid Q, X, Z, or J) to keep the chain playable.", kind: "warning" };
    }
    const nextLetter = word.slice(-1);
    if (state.turn < 6 && state.usedStartLetters.has(nextLetter)) {
      return {
        valid: false,
        message: `Choose a word ending with a new letter; ${nextLetter.toUpperCase()} already started a prompt.`,
        kind: "warning"
      };
    }
    const hasNextWord = state.selectedCategories.some(candidate => categoryHasStart(candidate, word.slice(-1)));
    if (state.turn < 6 && !hasNextWord) {
      return { valid: false, message: "Choose a word ending with a letter used by one of your selected sectors.", kind: "warning" };
    }
    const tier = wordRangeTier(word);
    const lengthDescription = word.length >= 8
      ? `Long word detected · ${word.length} letters`
      : `${word.length} letters`;
    const uniqueLetters = new Set(word).size;
    const letterVariety = state.turn >= 6 ? "final prompt" : `fresh next start ${nextLetter.toUpperCase()}`;
    return {
      valid: true,
      message: `${category.name} recognized · ${lengthDescription} · ${uniqueLetters} distinct letters · ${letterVariety}${tier.rangeBonus ? ` · +${tier.rangeBonus} LY range bonus` : ""}.`,
      kind: "valid",
      word,
      displayWord,
      rarity: tier.label,
      recognized: true
    };
  }

  function reachableStars(range) {
    if (!state.currentStar) return [];
    return state.stars.filter(star => {
      if (star.claimed) return false;
      return Math.hypot(star.x - state.currentStar.x, star.y - state.currentStar.y) <= range;
    });
  }

  function scoreFor(word, star) {
    const { rare, tier } = rangeFor(word);
    const wordValue = word.length * 12 + rare * 18 + tier.scoreBonus;
    return Math.round((wordValue + 30) * star.multiplier);
  }

  function applyWordSuggestion(word = ui.suggestion.dataset.suggestedWord) {
    if (!word) return;
    ui.input.value = word;
    updateInput();
    ui.feedback.textContent = `Corrected to “${word}”. Press Enter again to warp.`;
    ui.feedback.className = "input-feedback valid";
    ui.input.focus({ preventScroll: true });
    ui.input.setSelectionRange(word.length, word.length);
  }

  function updateInput() {
    const raw = ui.input.value;
    const selection = ui.input.selectionStart ?? raw.length;
    const sanitized = raw.replace(/[^\p{L}\d\s.'’+\-]/gu, "").slice(0, 96);
    if (sanitized !== raw) {
      const cursor = raw.slice(0, selection).replace(/[^\p{L}\d\s.'’+\-]/gu, "").slice(0, 96).length;
      ui.input.value = sanitized;
      ui.input.setSelectionRange(cursor, cursor);
    }
    const displayWord = ui.input.value.trim().replace(/\s+/g, " ");
    const clean = normalizeAnswer(displayWord);
    const result = clean ? validWord(displayWord) : null;
    const stats = rangeFor(clean);
    ui.rarity.textContent = clean
      ? `${clean.length} LETTERS${stats.tier.rangeBonus ? ` · +${stats.tier.rangeBonus} LY` : ""}`
      : "—";
    ui.rarity.dataset.rarity = clean ? stats.tier.label.toLowerCase().replace(/[^a-z]+/g, "-") : "";
    ui.input.dataset.lengthBand = clean ? wordLengthBand(clean) : "";
    ui.letterCount.textContent = String(clean.length).padStart(2, "0");
    ui.rareCount.textContent = String(stats.rare).padStart(2, "0");
    ui.chargeValue.textContent = `${String(stats.charge).padStart(2, "0")}%`;
    ui.chargeFill.style.width = `${stats.charge}%`;
    ui.chargeLabel.textContent = stats.charge >= 68 ? "LANE OVERCHARGED" : "WARP CHARGE";
    ui.jumpButton.disabled = true;
    ui.jumpButton.classList.remove("ready");
    ui.suggestion.hidden = true;
    delete ui.suggestion.dataset.suggestedWord;
    ui.mapFrame.classList.toggle("charged", stats.charge >= 68);
    ui.input.closest(".jump-panel").classList.toggle("charged", stats.charge >= 68);
    state.targetStar = null;
    state.preview = null;
    if (!clean) {
      ui.feedback.textContent = "A word or phrase of 3+ letters opens the lane.";
      ui.feedback.className = "input-feedback";
      ui.range.innerHTML = "— <small>LY</small>";
      ui.yield.innerHTML = "+— <small>PTS</small>";
      ui.destination.textContent = "SELECT A STAR AFTER ENTERING A WORD";
      ui.mapState.textContent = "AWAITING TRANSMISSION";
      state.charging = false;
      $("input-wrap").classList.remove("charged");
      return;
    }
    state.charging = true;
    if (result?.valid) {
      const reachable = reachableStars(stats.range);
      state.preview = { word: clean, displayWord, range: stats.range, stars: reachable };
      ui.range.innerHTML = `${stats.range} <small>LY</small>`;
      ui.feedback.textContent = result.message;
      ui.feedback.className = `input-feedback ${result.kind}`;
      ui.mapState.textContent = `${reachable.length} DESTINATIONS IN RANGE`;
      ui.destination.textContent = reachable.length ? "CLICK A STAR OR PRESS ENTER FOR FARTHEST" : "NO UNCLAIMED STARS IN RANGE — TRY A LONGER ANSWER";
      if (!reachable.length) {
        ui.feedback.textContent = "No stars in range. Try a longer answer or include a rare letter.";
        ui.feedback.className = "input-feedback warning";
        ui.preview = null;
      }
    } else {
      ui.range.innerHTML = `${stats.range} <small>LY</small>`;
      ui.feedback.textContent = result?.message || "A word or phrase of 3+ letters opens the lane.";
      ui.feedback.className = `input-feedback ${result?.kind || ""}`;
      ui.mapState.textContent = "CHECK WORD TO OPEN HYPER-LANE";
      ui.destination.textContent = "A VALID TRANSMISSION WILL REVEAL STAR RANGE";
      const suggestion = suggestWord(clean);
      if (suggestion) {
        ui.suggestion.dataset.suggestedWord = suggestion;
        ui.suggestion.textContent = `SPELLING? USE “${suggestion.toUpperCase()}”`;
        ui.suggestion.setAttribute("aria-label", `Replace with ${suggestion}`);
        ui.suggestion.hidden = false;
      }
    }
    ui.yield.innerHTML = state.targetStar ? `+${scoreFor(clean, state.targetStar)} <small>PTS</small>` : "+— <small>PTS</small>";
    $("input-wrap").classList.toggle("charged", stats.charge >= 68);
  }

  function renderChain() {
    ui.chain.replaceChildren();
    if (!state.chain.length) {
      const empty = document.createElement("p");
      empty.className = "chain-empty";
      empty.textContent = "Your story starts with one answer.";
      ui.chain.append(empty);
      return;
    }
    state.chain.forEach((entry, index) => {
      const row = document.createElement("div");
      row.className = "chain-item";
      const number = document.createElement("span");
      number.className = "chain-index";
      number.textContent = String(index + 1).padStart(2, "0");
      const word = document.createElement("span");
      word.className = "chain-word";
      word.dataset.lengthBand = wordLengthBand(entry.word);
      word.textContent = entry.displayWord || entry.word;
      const points = document.createElement("span");
      points.className = "chain-points";
      points.textContent = `+${entry.points}`;
      row.append(number, word, points);
      ui.chain.append(row);
    });
  }

  function updateProgress() {
    const display = String(Math.min(state.turn + 1, 7)).padStart(2, "0");
    ui.turn.textContent = display;
    ui.orbitTurn.textContent = display;
    ui.progress.style.width = `${state.turn / 7 * 100}%`;
    $("turn-progress").setAttribute("aria-label", `Turn ${Math.min(state.turn + 1, 7)} of 7`);
  }

  function pickStarAt(clientX, clientY) {
    if (!state.preview || !state.preview.stars.length || state.animatingJump) return;
    const rect = ui.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let selected = null;
    let selectedDistance = 21;
    for (const star of state.preview.stars) {
      const pos = screenPoint(star);
      const distance = Math.hypot(pos.x - x, pos.y - y);
      if (distance < selectedDistance) {
        selected = star;
        selectedDistance = distance;
      }
    }
    if (!selected) {
      state.targetStar = null;
      ui.jumpButton.disabled = true;
      ui.yield.innerHTML = "+— <small>PTS</small>";
      ui.destination.textContent = "THAT STAR IS OUT OF REACH";
      return;
    }
    state.targetStar = selected;
    ui.jumpButton.disabled = false;
    ui.jumpButton.classList.add("ready");
    ui.destination.textContent = selected.beacon ? `${selected.type.toUpperCase()} / ×${selected.multiplier} BEACON LOCKED` : `STAR ${String(selected.id).padStart(2, "0")} / DESTINATION LOCKED`;
    ui.yield.innerHTML = `+${scoreFor(state.preview.word, selected)} <small>PTS</small>`;
    ui.mapState.textContent = "DESTINATION LOCKED / READY TO WARP";
    playTone(570, .08, "sine", .025);
  }

  function plotJump() {
    if (!state.targetStar || !state.preview || state.animatingJump || state.ended) return;
    const validation = validWord(state.preview.word);
    if (!validation.valid) return;
    const destination = state.targetStar;
    const word = state.preview.word;
    const points = scoreFor(word, destination);
    const start = state.currentStar;
    const { rare, tier } = rangeFor(word);
    const displayWord = state.preview.displayWord || word;
    const entry = {
      word, displayWord, points, letter: word.slice(-1), star: destination,
      multiplier: destination.multiplier, rare, rarity: tier.label, type: destination.type
    };
    destination.claimed = true;
    destination.claimTurn = state.turn;
    state.chain.push(entry);
    state.usedWords.add(word);
    state.usedStartLetters.add(state.requiredLetter);
    state.score += points;
    state.turn++;
    state.currentStar = destination;
    state.cameraTargetX = destination.x;
    state.cameraTargetY = destination.y;
    ui.coords.textContent = `${destination.x.toFixed(2)} · ${destination.y.toFixed(2)}`;
    state.beam = { from: start, to: destination, startTime: performance.now(), color: destination.beacon ? destination.color : accentColor() };
    state.shocks.push({ x: destination.x, y: destination.y, start: performance.now(), color: destination.color, max: 42 });
    state.shake = 1;
    state.animatingJump = true;
    state.timerActive = false;
    state.timerPaused = false;
    updateTimerHud();
    state.submittedWord = word;
    createWarpParticles(start, destination, destination.color);
    playWarpSound(rare, destination.beacon);
    ui.mapFrame.classList.remove("camera-shake");
    void ui.mapFrame.offsetWidth;
    ui.mapFrame.classList.add("camera-shake");
    ui.score.textContent = `${String(state.score).padStart(4, "0")} PTS`;
    ui.status.textContent = "HYPER-LANE ACTIVE";
    ui.input.disabled = true;
    ui.jumpButton.disabled = true;
    ui.jumpButton.disabled = true;
    ui.mapState.textContent = "WARPING TO DESTINATION";
    ui.destination.textContent = `${displayWord.toUpperCase()} → ${destination.type.toUpperCase()}`;
    renderChain();
    spawnScorePopup(points, destination);
    if (state.turn < 7) {
      state.requiredLetter = entry.letter;
      state.usedStartLetters.add(state.requiredLetter);
      state.categoryOrder[state.turn] = categoryForTurn(state.turn);
    }
    updateProgress();
    const duration = 820;
    window.setTimeout(() => {
      state.animatingJump = false;
      state.beam = null;
      ui.input.disabled = false;
      ui.input.value = "";
      ui.input.focus({ preventScroll: true });
      if (state.turn >= 7) {
        completeVoyage();
      } else {
        ui.letter.textContent = state.requiredLetter.toUpperCase();
        ui.letter.setAttribute("aria-label", `Required letter ${state.requiredLetter.toUpperCase()}`);
        const category = state.categoryOrder[state.turn];
        ui.category.textContent = category.name;
        ui.hint.textContent = category.hint;
        updateWordCriteria();
        ui.status.textContent = "RELAY ONLINE";
        updateProgress();
        updateInput();
        ui.mapState.textContent = "AWAITING TRANSMISSION";
        beginTurnTimer();
      }
    }, duration);
  }

  function createWarpParticles(from, to, color) {
    for (let i = 0; i < 34; i++) {
      const t = Math.random();
      state.particles.push({
        x: from.x + (to.x - from.x) * t + (Math.random() - .5) * 55,
        y: from.y + (to.y - from.y) * t + (Math.random() - .5) * 55,
        vx: (Math.random() - .5) * 70, vy: (Math.random() - .5) * 70,
        life: .45 + Math.random() * .65, maxLife: .45 + Math.random() * .65,
        size: .8 + Math.random() * 2.4, color
      });
    }
    for (let i = 0; i < 15; i++) {
      state.particles.push({
        x: from.x + (to.x - from.x) * Math.random(), y: from.y + (to.y - from.y) * Math.random(),
        vx: (Math.random() - .5) * 25, vy: (Math.random() - .5) * 25,
        life: .7 + Math.random() * .8, maxLife: 1.5, size: 1 + Math.random() * 1.3, color: accentColor()
      });
    }
  }

  function spawnScorePopup(points, star) {
    const pos = screenPoint(star, false);
    const popup = document.createElement("span");
    popup.className = "score-popup";
    popup.textContent = `+${points}`;
    popup.style.cssText = `position:absolute;z-index:4;left:${pos.x}px;top:${pos.y}px;color:${star.beacon ? star.color : "var(--gold)"};font:11px var(--font-mono);text-shadow:0 0 12px currentColor;pointer-events:none;animation:score-rise 1.15s ease-out forwards`;
    ui.mapFrame.append(popup);
    window.setTimeout(() => popup.remove(), 1200);
  }

  function completeVoyage(timedOut = false) {
    state.ended = true;
    state.timedOut = timedOut;
    state.timerActive = false;
    ui.quitButton.hidden = true;
    ui.status.textContent = timedOut ? "TIME SIGNAL LOST" : "VOYAGE COMPLETE";
    ui.mapState.textContent = timedOut ? "TRANSMISSION WINDOW CLOSED" : "CONSTELLATION CHARTED";
    ui.destination.textContent = timedOut ? "TIME LIMIT REACHED / VOYAGE ENDED" : "VOYAGE COMPLETE / SIGNAL SAVED";
    ui.input.disabled = true;
    const rank = state.score >= 1450 ? "Galactic Architect"
      : state.score >= 1050 ? "Nebula Navigator"
        : state.score >= 750 ? "Pulsar Pathfinder"
          : state.score >= 480 ? "Cosmic Cartographer"
            : "Starlight Scout";
    $("final-score").textContent = String(state.score).padStart(4, "0");
    $("rank-title").textContent = rank;
    $("result-words").textContent = String(state.chain.length).padStart(2, "0");
    $("result-rares").textContent = String(state.chain.reduce((sum, entry) => sum + entry.rare, 0)).padStart(2, "0");
    $("result-beacons").textContent = String(state.chain.filter(entry => entry.multiplier > 1).length).padStart(2, "0");
    $("result-tabs").textContent = String(state.tabSwitches);
    $("result-chain").textContent = state.chain.map(entry => (entry.displayWord || entry.word).toUpperCase()).join(" → ");
    $("result-title").textContent = timedOut ? "The signal fades." : "A new shape in the dark.";
    $("result-modal").querySelector(".modal-eyebrow").textContent = timedOut
      ? "TIME SIGNAL LOST / CONSTELLATION SAVED"
      : "VOYAGE COMPLETE / TRANSMISSION SAVED";
    let streak = state.progress?.streak || state.profile?.streak || 0;
    let rewards = { credits: 0, unlocked: [] };
    if (!timedOut) {
      streak = recordCompletedVoyage();
      rewards = awardVoyageCredits();
    }
    $("result-streak").textContent = `${dayCountLabel(streak).toUpperCase()}${state.profile ? "" : " / LOCAL"}`;
    $("result-credits").textContent = timedOut ? "NO REWARD" : `+${rewards.credits} CREDITS`;
    $("result-achievements").textContent = rewards.unlocked.length
      ? `NEW ACHIEVEMENT${rewards.unlocked.length === 1 ? "" : "S"}: ${rewards.unlocked.map(item => item.title.toUpperCase()).join(" · ")}`
      : timedOut ? "Finish all seven jumps to earn credits and achievements." : "Voyage reward saved to this device.";
    renderShop();
    renderAchievements();
    const constellation = [state.stars[0], ...state.chain.map(entry => entry.star)];
    const bounds = constellation.reduce((result, star) => ({
      left: Math.min(result.left, star.x), right: Math.max(result.right, star.x),
      top: Math.min(result.top, star.y), bottom: Math.max(result.bottom, star.y)
    }), { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity });
    const mapBounds = ui.mapFrame.getBoundingClientRect();
    const spanX = Math.max(1, bounds.right - bounds.left);
    const spanY = Math.max(1, bounds.bottom - bounds.top);
    state.cameraTargetX = (bounds.left + bounds.right) / 2;
    state.cameraTargetY = (bounds.top + bounds.bottom) / 2;
    state.zoomTarget = Math.max(.22, Math.min(.56, (mapBounds.width - 80) / spanX, (mapBounds.height - 80) / spanY));
    updateTimerHud();
    ui.resultModal.classList.remove("hidden");
    if (!timedOut) {
      playTone(880, .22, "sine", .035);
      window.setTimeout(() => playTone(1174, .3, "sine", .027), 120);
    }
  }

  function shareText() {
    const beaconCount = state.chain.filter(entry => entry.multiplier > 1).length;
    const rareCount = state.chain.reduce((sum, entry) => sum + entry.rare, 0);
    const totalLetters = state.chain.reduce((sum, entry) => sum + entry.word.length, 0);
    const longestWord = Math.max(0, ...state.chain.map(entry => entry.word.length));
    const emojis = state.chain.map(entry => entry.multiplier === 3 ? "🕳️" : entry.multiplier === 2 ? "✦" : "·").join("");
    const words = state.chain.map(entry => (entry.displayWord || entry.word).toUpperCase()).join(" → ");
    const pilot = state.profile ? `${state.profile.callsign} / ${state.profile.id}` : "GUEST PILOT";
    const outcome = state.timedOut ? "SIGNAL LOST" : "VOYAGE";
    return `✦ ADASTRA ${outcome} ✦\n${emojis}\n${words}\n${state.score} pts · ${beaconCount} beacons · ${totalLetters} letters · longest ${longestWord}-letter answer · ${rareCount} rare letters\n${pilot} · ${state.progress?.streak || 0}-day streak · ${state.tabSwitches} tab switches\nSeed ${state.seed} — ${$("rank-title").textContent}\nChart your own constellation.`;
  }

  async function copyResult() {
    const text = shareText();
    try {
      await copyTextToClipboard(text);
    } catch (error) {
      $("copy-feedback").textContent = error.message;
      return;
    }
    $("copy-feedback").textContent = "CONSTELLATION COPIED TO CLIPBOARD";
    const buttonText = $("share-button").querySelector("span");
    buttonText.textContent = "✓  RESULT COPIED";
    window.setTimeout(() => { buttonText.textContent = "✦   COPY SHAREABLE RESULT"; }, 1800);
  }

  async function copyAccountCode() {
    if (!state.profile) return;
    try {
      await copyTextToClipboard(state.profile.id);
      $("profile-feedback").textContent = "PLAYER CODE COPIED. Keep it somewhere safe.";
    } catch (error) {
      $("profile-feedback").textContent = error.message;
    }
  }

  function showToast(message) {
    ui.mapToast.textContent = message;
    ui.mapToast.classList.add("visible");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => ui.mapToast.classList.remove("visible"), 1600);
  }

  function setupAudio() {
    if (state.audio) {
      if (state.audio.state === "suspended") state.audio.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    state.audio = new AudioContext();
  }

  function playTone(frequency, duration = .07, type = "sine", volume = .025, delay = 0) {
    if (state.muted || !state.audio) return;
    const now = state.audio.currentTime + delay;
    const oscillator = state.audio.createOscillator();
    const gain = state.audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + .01);
    gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(state.audio.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + .01);
  }

  function playWarpSound(rareCount, beacon) {
    if (state.muted || !state.audio) return;
    const now = state.audio.currentTime;
    const oscillator = state.audio.createOscillator();
    const gain = state.audio.createGain();
    const filter = state.audio.createBiquadFilter();
    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(110, now);
    oscillator.frequency.exponentialRampToValueAtTime(beacon ? 760 : 520, now + .65);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(650, now);
    filter.frequency.exponentialRampToValueAtTime(4200, now + .42);
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(.045, now + .09);
    gain.gain.exponentialRampToValueAtTime(.0001, now + .7);
    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(state.audio.destination);
    oscillator.start(now);
    oscillator.stop(now + .72);
    if (rareCount || beacon) {
      const note = beacon ? 1046.5 : 783.99 + Math.min(rareCount, 4) * 55;
      playTone(note, .3, "sine", .04, .08);
      playTone(note * 1.25, .36, "sine", .025, .16);
    }
  }

  function drawNebula(time) {
    const clouds = [
      { x: .24, y: .28, radius: .55, color: "80,37,133", alpha: .085, phase: .2 },
      { x: .74, y: .64, radius: .46, color: "0,111,118", alpha: .07, phase: 1.8 },
      { x: .5, y: .48, radius: .35, color: "50,44,111", alpha: .06, phase: 3 }
    ];
    clouds.forEach(cloud => {
      const drift = Math.sin(time * .00012 + cloud.phase) * 9;
      const x = state.width * cloud.x + drift;
      const y = state.height * cloud.y + Math.cos(time * .0001 + cloud.phase) * 8;
      const r = Math.max(state.width, state.height) * cloud.radius;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
      gradient.addColorStop(0, `rgba(${cloud.color},${cloud.alpha})`);
      gradient.addColorStop(.55, `rgba(${cloud.color},${cloud.alpha * .35})`);
      gradient.addColorStop(1, `rgba(${cloud.color},0)`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, state.width, state.height);
    });
  }

  function drawGrid() {
    const gridSize = 58;
    const offsetX = (state.width / 2 - state.cameraX * state.zoom) % gridSize;
    const offsetY = (state.height / 2 - state.cameraY * state.zoom) % gridSize;
    ctx.beginPath();
    ctx.strokeStyle = "rgba(95,129,160,.045)";
    ctx.lineWidth = 1;
    for (let x = offsetX; x < state.width; x += gridSize) { ctx.moveTo(x, 0); ctx.lineTo(x, state.height); }
    for (let y = offsetY; y < state.height; y += gridSize) { ctx.moveTo(0, y); ctx.lineTo(state.width, y); }
    ctx.stroke();
  }

  function drawStars(time) {
    const reachable = state.preview?.stars || [];
    const reachableIds = new Set(reachable.map(star => star.id));
    for (const star of state.stars) {
      const p = screenPoint(star);
      if (p.x < -18 || p.y < -18 || p.x > state.width + 18 || p.y > state.height + 18) continue;
      const twinkle = .7 + Math.sin(time * .001 * star.speed + star.phase) * .23;
      const isCurrent = star === state.currentStar;
      const isTarget = star === state.targetStar;
      const inRange = reachableIds.has(star.id);
      const radius = star.size * (isCurrent ? 1.12 : 1) * p.scale;
      if (inRange) {
        const pulse = .7 + .25 * Math.sin(time * .003 + star.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, (isTarget ? 13 : 7 + (star.beacon ? 3 : 0)) * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = accentRgba(isTarget ? .78 : star.beacon ? .55 : .32);
        ctx.lineWidth = isTarget ? 1.3 : .8;
        ctx.setLineDash(isTarget ? [] : [2, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        if (isTarget) {
          ctx.beginPath(); ctx.arc(p.x, p.y, 17, 0, Math.PI * 2);
          ctx.strokeStyle = accentRgba(.18); ctx.lineWidth = 1; ctx.stroke();
        }
      }
      if (star.beacon && !star.claimed) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius + 4 + Math.sin(time * .002 + star.phase) * 1.2, 0, Math.PI * 2);
        const beaconRgb = beaconColor().replace("#", "").match(/.{2}/g)
          .map(value => parseInt(value, 16)).join(",");
        ctx.strokeStyle = `rgba(${beaconRgb},${.22 + twinkle * .12})`;
        ctx.lineWidth = .65;
        ctx.stroke();
      }
      const glowRadius = radius * (isCurrent ? 7 : star.beacon ? 5 : 3.5);
      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
      const color = isCurrent ? accentColor().replace("#", "").match(/.{2}/g).map(value => parseInt(value, 16)).join(",") : star.color.replace("#", "").match(/.{2}/g).map(value => parseInt(value, 16)).join(",");
      glow.addColorStop(0, `rgba(${color},${(isCurrent ? .5 : star.beacon ? .31 : .12) * twinkle})`);
      glow.addColorStop(1, `rgba(${color},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(p.x - glowRadius, p.y - glowRadius, glowRadius * 2, glowRadius * 2);
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = star.claimed && !isCurrent ? `rgba(177,208,223,${.7 * twinkle})` : star.color;
      ctx.globalAlpha = star.claimed && !isCurrent ? .73 : twinkle;
      ctx.fill();
      ctx.globalAlpha = 1;
      if (isCurrent) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius + 6 + Math.sin(time * .003) * 1.4, 0, Math.PI * 2);
        ctx.strokeStyle = accentRgba(.75);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = accentRgba(.8);
        ctx.font = "8px 'DM Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("YOU", p.x, p.y - 12);
      }
    }
  }

  function drawTrails() {
    const points = state.chain.map(entry => screenPoint(entry.star));
    if (!state.currentStar || !points.length) return;
    ctx.save();
    ctx.beginPath();
    points.unshift(screenPoint(state.stars[0]));
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.strokeStyle = accentRgba(.12);
    ctx.lineWidth = 7;
    ctx.shadowColor = accentColor();
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.strokeStyle = accentRgba(.71);
    ctx.lineWidth = 1.2;
    ctx.shadowBlur = 4;
    ctx.setLineDash([4, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawBeam(time) {
    if (!state.beam) return;
    const elapsed = (time - state.beam.startTime) / 650;
    if (elapsed < 0 || elapsed > 1) return;
    const from = screenPoint(state.beam.from);
    const to = screenPoint(state.beam.to);
    const progress = Math.min(1, elapsed * 1.35);
    const x = from.x + (to.x - from.x) * progress;
    const y = from.y + (to.y - from.y) * progress;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(x, y);
    ctx.strokeStyle = state.beam.color;
    ctx.lineWidth = 2;
    ctx.shadowColor = state.beam.color;
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 4 + Math.sin(time * .04) * 1.4, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.shadowBlur = 19;
    ctx.fill();
    ctx.restore();
  }

  function drawEffects(delta) {
    const now = performance.now();
    state.particles = state.particles.filter(particle => particle.life > 0);
    state.particles.forEach(particle => {
      particle.life -= delta / 1000;
      particle.x += particle.vx * delta / 1000;
      particle.y += particle.vy * delta / 1000;
      particle.vx *= .985; particle.vy *= .985;
      const alpha = Math.max(0, particle.life / particle.maxLife);
      const p = screenPoint({ x: particle.x, y: particle.y, depth: .9 });
      ctx.beginPath();
      ctx.arc(p.x, p.y, particle.size * alpha, 0, Math.PI * 2);
      ctx.fillStyle = particle.color;
      ctx.globalAlpha = alpha;
      ctx.shadowColor = particle.color;
      ctx.shadowBlur = 7;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    });
    state.shocks = state.shocks.filter(shock => now - shock.start < 850);
    state.shocks.forEach(shock => {
      const progress = (now - shock.start) / 850;
      const p = screenPoint({ x: shock.x, y: shock.y, depth: 1 });
      ctx.beginPath();
      ctx.arc(p.x, p.y, progress * shock.max, 0, Math.PI * 2);
      ctx.strokeStyle = shock.color;
      ctx.globalAlpha = (1 - progress) * .65;
      ctx.lineWidth = 1.3;
      ctx.shadowColor = shock.color;
      ctx.shadowBlur = 9;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    });
  }

  function drawFrame(time) {
    if (!ctx || !state.width || !state.height) return;
    const delta = Math.min(50, time - (state.lastTime || time));
    state.lastTime = time;
    tickTimer(time);
    ctx.save();
    const shakeX = state.shake > 0 ? (Math.random() - .5) * 4 * state.shake : 0;
    const shakeY = state.shake > 0 ? (Math.random() - .5) * 4 * state.shake : 0;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - delta / 300);
    ctx.translate(shakeX, shakeY);
    ctx.fillStyle = "#070914";
    ctx.fillRect(-5, -5, state.width + 10, state.height + 10);
    drawNebula(time);
    drawGrid();
    state.cameraX += (state.cameraTargetX - state.cameraX) * Math.min(.13, delta / 250);
    state.cameraY += (state.cameraTargetY - state.cameraY) * Math.min(.13, delta / 250);
    state.zoom += (state.zoomTarget - state.zoom) * Math.min(.12, delta / 320);
    drawTrails();
    drawBeam(time);
    drawStars(time);
    drawEffects(delta);
    ctx.restore();
    requestAnimationFrame(drawFrame);
  }

  function setModal(modal, open) {
    modal.classList.toggle("hidden", !open);
    if (open) {
      const focusable = modal.querySelector("button");
      focusable?.focus({ preventScroll: true });
    }
  }

  function addRipple(event) {
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    button.append(ripple);
    window.setTimeout(() => ripple.remove(), 600);
  }

  function launchVoyage(daily = false) {
    if (daily) {
      if (state.mode === "zen") {
        $("setup-feedback").textContent = "The Daily Signal is unavailable in Zen. Choose Regular or Hardcore to launch it.";
        return;
      }
      if (!state.dailyChallenge) state.categoriesBeforeDaily = [...state.selectedCategories];
      state.selectedCategories = [...FREE_CATEGORIES];
    } else if (state.dailyChallenge && state.categoriesBeforeDaily) {
      state.selectedCategories = [...state.categoriesBeforeDaily];
      state.categoriesBeforeDaily = null;
    }
    state.dailyChallenge = daily;
    updateSetupOptions();
    initializeVoyage();
    setupAudio();
    state.started = true;
    ui.quitButton.hidden = false;
    beginTurnTimer();
    state.previewOpening = null;
    setModal(ui.startModal, false);
    ui.input.focus({ preventScroll: true });
    ui.status.textContent = "RELAY ONLINE";
    playTone(660, .13, "sine", .025);
    playTone(880, .2, "sine", .02, .08);
  }

  function openQuitConfirmation() {
    if (!state.started || state.ended || state.animatingJump) return;
    state.quitPending = true;
    updateTimerHud();
    setModal(ui.quitModal, true);
    $("quit-cancel").focus({ preventScroll: true });
  }

  function cancelQuit() {
    if (!state.quitPending) return;
    state.quitPending = false;
    state.lastTimerTick = performance.now();
    updateTimerHud();
    setModal(ui.quitModal, false);
    ui.quitButton.focus({ preventScroll: true });
  }

  function returnToHome() {
    if (!state.quitPending && !state.ended) return;
    state.quitPending = false;
    if (state.dailyChallenge && state.categoriesBeforeDaily) {
      state.selectedCategories = [...state.categoriesBeforeDaily];
    }
    state.categoriesBeforeDaily = null;
    state.dailyChallenge = false;
    setModal(ui.quitModal, false);
    updateSetupOptions(true);
    renderCategoryPicker();
    initializeVoyage();
    ui.startButton.focus({ preventScroll: true });
  }

  function bindEvents() {
    ui.input.addEventListener("input", () => {
      if (!state.started || state.animatingJump) return;
      updateInput();
      const word = normalizeAnswer(ui.input.value);
      if (word.length && word.length <= 8) {
        playTone(440 + word.length * 38, .025, "sine", .009);
        if (RARE_LETTERS.has(word.slice(-1))) playTone(880, .09, "sine", .013);
      }
    });
    ui.input.addEventListener("keydown", event => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      if (!state.started || state.animatingJump || state.ended) return;
      const validation = validWord(ui.input.value);
      if (!validation.valid) {
        const suggestion = suggestWord(ui.input.value);
        if (suggestion) {
          applyWordSuggestion(suggestion);
          return;
        }
        ui.feedback.textContent = validation.message;
        ui.feedback.className = `input-feedback ${validation.kind}`;
        return;
      }
      const stars = state.preview?.stars || [];
      if (!stars.length) {
        ui.feedback.textContent = "No reachable stars. Try a longer answer or include rare letters.";
        ui.feedback.className = "input-feedback warning";
        return;
      }
      state.targetStar = stars.reduce((farthest, star) =>
        Math.hypot(star.x - state.currentStar.x, star.y - state.currentStar.y) >
          Math.hypot(farthest.x - state.currentStar.x, farthest.y - state.currentStar.y)
          ? star
          : farthest
      );
      plotJump();
    });
    ui.suggestion.addEventListener("click", () => applyWordSuggestion());
    ui.canvas.addEventListener("click", event => {
      if (!state.started || state.animatingJump) return;
      const previous = state.targetStar;
      pickStarAt(event.clientX, event.clientY);
      if (!state.targetStar && state.preview && previous) showToast("Choose a star inside the cyan range rings.");
    });
    ui.jumpButton.addEventListener("click", plotJump);
    ui.startButton.addEventListener("click", () => launchVoyage());
    $("daily-start").addEventListener("click", () => launchVoyage(true));
    ui.quitButton.addEventListener("click", openQuitConfirmation);
    $("quit-cancel").addEventListener("click", cancelQuit);
    $("quit-confirm").addEventListener("click", returnToHome);
    $("help-open").addEventListener("click", () => setModal(ui.helpModal, true));
    $("start-help").addEventListener("click", () => setModal(ui.helpModal, true));
    $("shop-open").addEventListener("click", openShop);
    $("home-shop").addEventListener("click", openShop);
    $("achievements-open").addEventListener("click", openAchievements);
    $("home-achievements").addEventListener("click", openAchievements);
    $("profile-open").addEventListener("click", () => {
      renderProfile();
      setModal($("profile-modal"), true);
    });
    $("theme-open").addEventListener("click", () => setModal($("theme-modal"), true));
    $("profile-save").addEventListener("click", () => {
      const callsign = $("callsign-input").value.trim().replace(/\s+/g, " ").slice(0, 18) || "Starseeker";
      if (!state.profile) {
        state.profile = {
          id: makeAccountCode(), callsign, createdAt: new Date().toISOString(), lastActiveDate: state.progress.lastActiveDate,
          streak: state.progress.streak, bestStreak: state.progress.bestStreak,
          completedVoyages: state.progress.completedVoyages, bestScore: state.progress.bestScore,
          totalScore: state.progress.totalScore, totalJumps: state.progress.totalJumps,
          totalBeacons: state.progress.totalBeacons, theme: state.theme
        };
      } else {
        state.profile.callsign = callsign;
      }
      if (persistProfile()) {
        updateProfileHud();
        renderProfile();
        $("profile-feedback").textContent = "PROFILE SAVED ON THIS DEVICE. Your player code is ready to copy.";
      } else {
        $("profile-feedback").textContent = state.profileError;
      }
    });
    $("profile-copy").addEventListener("click", copyAccountCode);
    document.querySelectorAll("[data-skin-choice]").forEach(button => {
      button.addEventListener("click", () => applyTheme(button.dataset.skinChoice));
    });
    document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => setModal($(button.dataset.close), false)));
    ui.helpModal.addEventListener("click", event => { if (event.target === ui.helpModal) setModal(ui.helpModal, false); });
    $("profile-modal").addEventListener("click", event => { if (event.target === $("profile-modal")) setModal($("profile-modal"), false); });
    $("theme-modal").addEventListener("click", event => { if (event.target === $("theme-modal")) setModal($("theme-modal"), false); });
    $("shop-modal").addEventListener("click", event => { if (event.target === $("shop-modal")) setModal($("shop-modal"), false); });
    $("achievements-modal").addEventListener("click", event => { if (event.target === $("achievements-modal")) setModal($("achievements-modal"), false); });
    ui.quitModal.addEventListener("click", event => { if (event.target === ui.quitModal) cancelQuit(); });
    ui.soundToggle.addEventListener("click", () => {
      state.muted = !state.muted;
      ui.soundToggle.classList.toggle("muted", state.muted);
      ui.soundToggle.setAttribute("aria-label", state.muted ? "Unmute sounds" : "Mute sounds");
      if (!state.muted) { setupAudio(); playTone(600, .1, "sine", .025); }
      else if (state.audio) state.audio.suspend();
    });
    $("share-button").addEventListener("click", copyResult);
    $("play-again").addEventListener("click", returnToHome);
    document.querySelectorAll("button").forEach(button => button.addEventListener("click", event => {
      if (button.disabled) return;
      addRipple(event);
      if (button !== ui.soundToggle && state.started) playTone(430, .035, "sine", .012);
    }));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !ui.helpModal.classList.contains("hidden")) setModal(ui.helpModal, false);
      if (event.key === "Escape" && !$("profile-modal").classList.contains("hidden")) setModal($("profile-modal"), false);
      if (event.key === "Escape" && !$("theme-modal").classList.contains("hidden")) setModal($("theme-modal"), false);
      if (event.key === "Escape" && !$("shop-modal").classList.contains("hidden")) setModal($("shop-modal"), false);
      if (event.key === "Escape" && !$("achievements-modal").classList.contains("hidden")) setModal($("achievements-modal"), false);
      if (event.key === "Escape" && !ui.quitModal.classList.contains("hidden")) cancelQuit();
      if ((event.key === " " || event.key === "Enter") && !state.started && !ui.helpModal.classList.contains("hidden")) {
        if (event.target.tagName !== "BUTTON") setModal(ui.helpModal, false);
      }
    });
    window.addEventListener("resize", resizeCanvas);
    document.addEventListener("visibilitychange", handleVisibilityChange);
  }

  function start() {
    readProfileData();
    readProgressData();
    readPreferences();
    initializeVoyage();
    bindEvents();
    resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(ui.mapFrame);
    resizeCanvas();
    requestAnimationFrame(drawFrame);
  }

  document.addEventListener("DOMContentLoaded", start);
})();
