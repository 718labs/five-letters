/**
 * Curated built-in dictionary of common 5-letter English words for Five Letters.
 * All entries are uppercase A-Z strings of length 5.
 */
const RAW_WORDS = [
  'ABOUT', 'ABOVE', 'ABUSE', 'ACTOR', 'ACUTE', 'ADMIT', 'ADOPT', 'ADULT', 'AFTER', 'AGAIN',
  'AGENT', 'AGREE', 'AHEAD', 'ALARM', 'ALBUM', 'ALERT', 'ALIKE', 'ALIVE', 'ALLOW', 'ALONE',
  'ALONG', 'ALTER', 'AMBER', 'AMONG', 'ANGEL', 'ANGER', 'ANGLE', 'ANGRY', 'APART', 'APPLE',
  'APPLY', 'ARENA', 'ARGUE', 'ARISE', 'ARMOR', 'ARROW', 'ASSET', 'AUDIO', 'AUDIT', 'AVOID',
  'AWAKE', 'AWARD', 'AWARE', 'BADGE', 'BAKER', 'BASIC', 'BASIN', 'BASIS', 'BATCH', 'BEACH',
  'BEAST', 'BEGIN', 'BEING', 'BELOW', 'BENCH', 'BERRY', 'BIRTH', 'BLACK', 'BLADE', 'BLAME',
  'BLANK', 'BLAST', 'BLAZE', 'BLEED', 'BLEND', 'BLESS', 'BLIND', 'BLINK', 'BLOCK', 'BLOOD',
  'BLOOM', 'BOARD', 'BOOST', 'BOOTH', 'BOUND', 'BRAIN', 'BRAND', 'BRAVE', 'BREAD', 'BREAK',
  'BREED', 'BRICK', 'BRIDE', 'BRIEF', 'BRING', 'BRINK', 'BRISK', 'BROAD', 'BROKE', 'BROWN',
  'BRUSH', 'BUILD', 'BUILT', 'BUNCH', 'BURST', 'BUYER', 'CABIN', 'CABLE', 'CAMEL', 'CANAL',
  'CANDY', 'CARGO', 'CARRY', 'CARVE', 'CATCH', 'CAUSE', 'CEDAR', 'CHAIN', 'CHAIR', 'CHALK',
  'CHAMP', 'CHARM', 'CHART', 'CHASE', 'CHEAP', 'CHECK', 'CHEEK', 'CHEER', 'CHESS', 'CHEST',
  'CHIEF', 'CHILD', 'CHILL', 'CHORD', 'CHOSE', 'CHUNK', 'CIVIL', 'CLAIM', 'CLAMP', 'CLASS',
  'CLEAN', 'CLEAR', 'CLERK', 'CLICK', 'CLIFF', 'CLIMB', 'CLING', 'CLOCK', 'CLOSE', 'CLOTH',
  'CLOUD', 'CLOWN', 'COACH', 'COAST', 'COLOR', 'COMET', 'CORAL', 'COUCH', 'COULD', 'COUNT',
  'COURT', 'COVER', 'CRACK', 'CRAFT', 'CRANE', 'CRASH', 'CRATE', 'CRAWL', 'CRAZY', 'CREAM',
  'CREEK', 'CREST', 'CRIME', 'CRISP', 'CROSS', 'CROWD', 'CROWN', 'CRUDE', 'CRUEL', 'CRUSH',
  'CUBIC', 'CURVE', 'CYCLE', 'DAILY', 'DANCE', 'DATED', 'DEALT', 'DEBUT', 'DECAY', 'DECOR',
  'DELAY', 'DELTA', 'DENSE', 'DEPTH', 'DERBY', 'DIGIT', 'DINER', 'DIRTY', 'DISCO', 'DITCH',
  'DIVER', 'DODGE', 'DOUBT', 'DOUGH', 'DRAFT', 'DRAIN', 'DRAMA', 'DRANK', 'DRAWN', 'DREAM',
  'DRESS', 'DRIFT', 'DRILL', 'DRINK', 'DRIVE', 'DRONE', 'DROWN', 'DRYER', 'EAGER', 'EAGLE',
  'EARLY', 'EARTH', 'ELBOW', 'ELDER', 'ELECT', 'ELITE', 'EMPTY', 'ENJOY', 'ENTER', 'ENTRY',
  'EQUAL', 'EQUIP', 'ERROR', 'ESSAY', 'EVENT', 'EVERY', 'EXACT', 'EXILE', 'EXIST', 'EXTRA',
  'FABLE', 'FAITH', 'FALSE', 'FANCY', 'FAULT', 'FAVOR', 'FEAST', 'FENCE', 'FERRY', 'FETCH',
  'FEVER', 'FIBER', 'FIELD', 'FIFTH', 'FIFTY', 'FIGHT', 'FINAL', 'FIRST', 'FIXED', 'FLAME',
  'FLASH', 'FLASK', 'FLEET', 'FLESH', 'FLOAT', 'FLOOD', 'FLOOR', 'FLOUR', 'FLUID', 'FLUSH',
  'FOCUS', 'FORCE', 'FORGE', 'FORTH', 'FORTY', 'FORUM', 'FOUND', 'FRAME', 'FRANK', 'FRAUD',
  'FRESH', 'FRONT', 'FROST', 'FRUIT', 'FULLY', 'FUNNY', 'GHOST', 'GIANT', 'GIVEN', 'GLARE',
  'GLASS', 'GLEAM', 'GLIDE', 'GLOBE', 'GLOOM', 'GLORY', 'GLOVE', 'GRACE', 'GRADE', 'GRAIN',
  'GRAND', 'GRANT', 'GRAPE', 'GRAPH', 'GRASP', 'GRASS', 'GRAVE', 'GREAT', 'GREEN', 'GREET',
  'GRIEF', 'GRILL', 'GRIND', 'GRIPE', 'GROSS', 'GROUP', 'GROVE', 'GROWN', 'GUARD', 'GUESS',
  'GUEST', 'GUIDE', 'GUILD', 'GUILT', 'HABIT', 'HAPPY', 'HARDY', 'HARSH', 'HASTE', 'HATCH',
  'HEART', 'HEAVY', 'HEDGE', 'HELLO', 'HENCE', 'HONEY', 'HONOR', 'HORSE', 'HOTEL', 'HOUND',
  'HOUSE', 'HOVER', 'HUMAN', 'HUMOR', 'HURRY', 'IDEAL', 'IMAGE', 'IMPLY', 'INDEX', 'INNER',
  'INPUT', 'IRONY', 'ISSUE', 'IVORY', 'JELLY', 'JEWEL', 'JOINT', 'JOKER', 'JUDGE', 'JUICE',
  'JUMBO', 'KAYAK', 'KNOCK', 'KNOWN', 'LABEL', 'LABOR', 'LARGE', 'LASER', 'LATER', 'LAUGH',
  'LAYER', 'LEARN', 'LEASE', 'LEAST', 'LEAVE', 'LEGAL', 'LEMON', 'LEVEL', 'LEVER', 'LIGHT',
  'LIMIT', 'LINEN', 'LIVER', 'LOBBY', 'LOCAL', 'LODGE', 'LOGIC', 'LOOSE', 'LOVER', 'LOWER',
  'LOYAL', 'LUCKY', 'LUNCH', 'LYRIC', 'MAGIC', 'MAJOR', 'MAKER', 'MANOR', 'MAPLE', 'MARCH',
  'MARSH', 'MATCH', 'MAYOR', 'MEDAL', 'MEDIA', 'MERCY', 'MERGE', 'MERIT', 'MERRY', 'METAL',
  'METER', 'MIDST', 'MIGHT', 'MINOR', 'MINUS', 'MIRTH', 'MODEL', 'MODEM', 'MONEY', 'MONTH',
  'MORAL', 'MOTOR', 'MOUNT', 'MOUSE', 'MOUTH', 'MOVIE', 'MUSIC', 'NAIVE', 'NERVE', 'NEVER',
  'NEWER', 'NIGHT', 'NINTH', 'NOBLE', 'NOISE', 'NORTH', 'NOTCH', 'NOVEL', 'NURSE', 'OCCUR',
  'OCEAN', 'OFFER', 'OFTEN', 'OLIVE', 'ONION', 'OPERA', 'ORBIT', 'ORDER', 'ORGAN', 'OTHER',
  'OUGHT', 'OUNCE', 'OUTER', 'OWNER', 'OXIDE', 'PAINT', 'PANEL', 'PANIC', 'PAPER', 'PARTY',
  'PASTA', 'PATCH', 'PAUSE', 'PEACE', 'PEACH', 'PEARL', 'PENNY', 'PERCH', 'PHASE', 'PHONE',
  'PHOTO', 'PIANO', 'PIECE', 'PILOT', 'PINCH', 'PITCH', 'PIVOT', 'PIZZA', 'PLACE', 'PLAIN',
  'PLANE', 'PLANT', 'PLATE', 'PLAZA', 'PLEAD', 'PLUCK', 'PLUMB', 'POINT', 'POISE', 'POLAR',
  'PORCH', 'POUND', 'POWER', 'PRESS', 'PRICE', 'PRIDE', 'PRIME', 'PRINT', 'PRIOR', 'PRIZE',
  'PROBE', 'PROOF', 'PROSE', 'PROUD', 'PROVE', 'PULSE', 'PUNCH', 'PUPIL', 'PURSE', 'QUACK',
  'QUALM', 'QUART', 'QUEEN', 'QUERY', 'QUEST', 'QUEUE', 'QUICK', 'QUIET', 'QUILT', 'QUITE',
  'QUOTE', 'RADAR', 'RADIO', 'RAISE', 'RALLY', 'RANCH', 'RANGE', 'RAPID', 'RATIO', 'REACH',
  'REACT', 'READY', 'REALM', 'REBEL', 'REFER', 'REIGN', 'RELAX', 'RELAY', 'RENEW', 'REPAY',
  'REPLY', 'RIDGE', 'RIFLE', 'RIGHT', 'RIGID', 'RIVER', 'ROAST', 'ROBOT', 'ROCKY', 'ROMAN',
  'ROOST', 'ROUGE', 'ROUGH', 'ROUND', 'ROUTE', 'ROYAL', 'RUGBY', 'RULER', 'RURAL', 'SAINT',
  'SALAD', 'SALON', 'SALSA', 'SANDY', 'SAUCE', 'SCALE', 'SCARE', 'SCARF', 'SCENE', 'SCENT',
  'SCOPE', 'SCORE', 'SCOUT', 'SCRAP', 'SCREW', 'SEIZE', 'SENSE', 'SERVE', 'SETUP', 'SEVEN',
  'SHADE', 'SHAKE', 'SHALL', 'SHAME', 'SHAPE', 'SHARE', 'SHARK', 'SHARP', 'SHAVE', 'SHEEP',
  'SHEET', 'SHELF', 'SHELL', 'SHIFT', 'SHINE', 'SHIRT', 'SHOCK', 'SHOOT', 'SHORE', 'SHORT',
  'SHOUT', 'SHOVE', 'SHOWN', 'SHRUB', 'SIGHT', 'SIGMA', 'SILLY', 'SINCE', 'SIXTH', 'SIXTY',
  'SKILL', 'SKIRT', 'SLATE', 'SLEEP', 'SLICE', 'SLIDE', 'SLOPE', 'SMALL', 'SMART', 'SMASH',
  'SMELL', 'SMILE', 'SMOKE', 'SNAKE', 'SNACK', 'SOLAR', 'SOLID', 'SOLVE', 'SONIC', 'SOUND',
  'SOUTH', 'SPACE', 'SPARE', 'SPARK', 'SPEAK', 'SPEED', 'SPELL', 'SPEND', 'SPENT', 'SPICE',
  'SPINE', 'SPLIT', 'SPOKE', 'SPORT', 'SPRAY', 'STACK', 'STAFF', 'STAGE', 'STAIN', 'STAIR',
  'STAKE', 'STAMP', 'STAND', 'STARE', 'START', 'STATE', 'STEAM', 'STEEL', 'STEEP', 'STEER',
  'STERN', 'STICK', 'STILL', 'STOCK', 'STONE', 'STOOD', 'STORE', 'STORM', 'STORY', 'STOVE',
  'STRAP', 'STRAW', 'STRIP', 'STUDY', 'STUFF', 'STYLE', 'SUGAR', 'SUITE', 'SUNNY', 'SUPER',
  'SURGE', 'SWEAR', 'SWEAT', 'SWEET', 'SWIFT', 'SWING', 'SWIRL', 'TABLE', 'TASTE', 'TEACH',
  'TEMPO', 'TENSE', 'TENTH', 'TERMS', 'THEME', 'THERE', 'THESE', 'THICK', 'THING', 'THINK',
  'THIRD', 'THORN', 'THOSE', 'THREE', 'THREW', 'THROW', 'THUMB', 'TIGER', 'TIGHT', 'TIMER',
  'TITLE', 'TOAST', 'TODAY', 'TOKEN', 'TONIC', 'TOPIC', 'TORCH', 'TOTAL', 'TOUCH', 'TOUGH',
  'TOWER', 'TRACE', 'TRACK', 'TRADE', 'TRAIL', 'TRAIN', 'TRAIT', 'TRASH', 'TREAD', 'TREAT',
  'TREND', 'TRIAL', 'TRIBE', 'TRICK', 'TRIED', 'TROOP', 'TROUT', 'TRUCK', 'TRULY', 'TRUNK',
  'TRUST', 'TRUTH', 'TULIP', 'TWICE', 'TWIST', 'ULTRA', 'UNCLE', 'UNDER', 'UNION', 'UNITE',
  'UNITY', 'UPPER', 'UPSET', 'URBAN', 'USAGE', 'USUAL', 'VALID', 'VALUE', 'VALVE', 'VAULT',
  'VENUE', 'VERSE', 'VIDEO', 'VIGOR', 'VILLA', 'VIOLA', 'VIRUS', 'VISIT', 'VITAL', 'VIVID',
  'VOCAL', 'VOICE', 'VOTER', 'WAGON', 'WAIST', 'WATCH', 'WATER', 'WEAVE', 'WEDGE', 'WHALE',
  'WHEAT', 'WHEEL', 'WHERE', 'WHICH', 'WHILE', 'WHITE', 'WHOLE', 'WHOSE', 'WIDOW', 'WIDTH',
  'WINDY', 'WITCH', 'WOMAN', 'WORLD', 'WORRY', 'WORSE', 'WORST', 'WORTH', 'WOULD', 'WOUND',
  'WOVEN', 'WRIST', 'WRITE', 'WRONG', 'YACHT', 'YIELD', 'YOUNG', 'YOUTH', 'ZEBRA', 'ZESTY'
];

const EXTRA_GUESSES = ["ADIEU","OUIJA","SOARE","ROATE","IRATE","ORATE","EERIE","ABIDE","ABODE","ABORT","ABYSS","ACORN","ACTOR"];
export const WORDS = Array.from(new Set(RAW_WORDS));
export const GUESS_WORDS = Array.from(new Set([...RAW_WORDS, ...EXTRA_GUESSES]));
export const WORD_SET = new Set(GUESS_WORDS);

/**
 * Normalizes user input to uppercase ASCII letters only.
 * @param {string} value
 * @returns {string}
 */
export function normalizeWord(value) {
  return String(value ?? '').trim().toUpperCase();
}

/**
 * Checks whether a normalized 5-letter word is in the built-in dictionary.
 * @param {string} word
 * @returns {boolean}
 */
export function isValidWord(word) {
  const normalized = normalizeWord(word);
  return /^[A-Z]{5}$/.test(normalized) && WORD_SET.has(normalized);
}

/**
 * Selects a word from the curated dictionary.
 * Accepts an optional deterministic random function returning [0, 1).
 * @param {() => number} [rng=Math.random]
 * @param {string[]} [exclude=[]]
 * @returns {string}
 */
export function pickRandomWord(rng = Math.random, exclude = []) {
  const excluded = new Set(exclude.map(normalizeWord));
  const pool = WORDS.filter((w) => !excluded.has(w));
  const source = pool.length > 0 ? pool : WORDS;
  const raw = typeof rng === 'function' ? rng() : Math.random();
  const clamped = Math.min(0.999999, Math.max(0, raw));
  return source[Math.floor(clamped * source.length)];
}
