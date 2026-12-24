'use strict';
/* English questions built from checked word lists. Each list entry spells out
   its own wrong answers, so no wrong answer can accidentally also be right. */

// [singular, plural, wrong, wrong, wrong]
const PLURALS = [
  ['child', 'children', 'childs', 'childrens', 'childes'], ['mouse', 'mice', 'mouses', 'mices', 'meese'], ['tooth', 'teeth', 'tooths', 'teeths', 'toothes'],
  ['foot', 'feet', 'foots', 'feets', 'footes'], ['man', 'men', 'mans', 'mens', 'manes'], ['woman', 'women', 'womans', 'womens', 'womanes'],
  ['goose', 'geese', 'gooses', 'geeses', 'goosies'], ['person', 'people', 'persones', 'peoples', 'personies'], ['ox', 'oxen', 'oxes', 'oxs', 'oxens'],
  ['sheep', 'sheep', 'sheeps', 'sheepes', 'shoop'], ['deer', 'deer', 'deers', 'deeres', 'dear'], ['moose', 'moose', 'mooses', 'meese', 'moosen'],
  ['leaf', 'leaves', 'leafs', 'leafes', 'leavs'], ['knife', 'knives', 'knifes', 'knifs', 'knivs'], ['wolf', 'wolves', 'wolfs', 'wolfes', 'wolvs'],
  ['half', 'halves', 'halfs', 'halfes', 'halvs'], ['loaf', 'loaves', 'loafs', 'loafes', 'loavs'], ['shelf', 'shelves', 'shelfs', 'shelfes', 'shelvs'],
  ['city', 'cities', 'citys', 'cityes', 'citis'], ['baby', 'babies', 'babys', 'babyes', 'babis'], ['puppy', 'puppies', 'puppys', 'puppyes', 'puppis'],
  ['berry', 'berries', 'berrys', 'berryes', 'berris'], ['box', 'boxes', 'boxs', 'boxies', 'boxen'], ['fox', 'foxes', 'foxs', 'foxies', 'foxen'],
  ['bus', 'buses', 'buss', 'busies', 'busen'], ['dish', 'dishes', 'dishs', 'dishies', 'dishen'], ['watch', 'watches', 'watchs', 'watchies', 'watchen'],
  ['glass', 'glasses', 'glasss', 'glassies', 'glassen'], ['potato', 'potatoes', 'potatos', 'potatoies', 'potatoz'], ['tomato', 'tomatoes', 'tomatos', 'tomatoies', 'tomatoz'],
  ['key', 'keys', 'keies', 'kies', 'keyes'], ['toy', 'toys', 'toies', 'tois', 'toyes'],
];
const pluralWhy = (s, p) => {
  if (s === p) return `"${s}" stays the same for one or many: one ${s}, two ${p}.`;
  if (/(ch|sh|s|x|o)$/.test(s) && p === s + 'es') return `Words ending in s, x, ch, sh, and some words ending in o add -es: ${s} → ${p}.`;
  if (/[^aeiou]y$/.test(s)) return `When a word ends in a consonant + y, change the y to i and add -es: ${s} → ${p}.`;
  if (/[aeiou]y$/.test(s)) return `When a word ends in a vowel + y, just add -s: ${s} → ${p}.`;
  if (/(f|fe)$/.test(s)) return `Many words ending in f or fe change to v and add -es: ${s} → ${p}.`;
  return `"${s}" has an irregular plural. It changes its spelling instead of adding -s: one ${s}, two ${p}.`;
};

// [present, past, wrong, wrong, wrong]  (wrongs: made-up -ed form, the -ing/participle form, the -s form)
const PAST = [
  ['go', 'went', 'goed', 'gone', 'goes'], ['run', 'ran', 'runned', 'running', 'runs'], ['eat', 'ate', 'eated', 'eaten', 'eats'], ['see', 'saw', 'seed', 'seen', 'sees'],
  ['swim', 'swam', 'swimmed', 'swum', 'swims'], ['write', 'wrote', 'writed', 'written', 'writes'], ['sing', 'sang', 'singed', 'sung', 'sings'], ['bring', 'brought', 'bringed', 'brang', 'brings'],
  ['catch', 'caught', 'catched', 'catching', 'catches'], ['teach', 'taught', 'teached', 'teaching', 'teaches'], ['think', 'thought', 'thinked', 'thunk', 'thinks'], ['buy', 'bought', 'buyed', 'buying', 'buys'],
  ['fly', 'flew', 'flied', 'flown', 'flies'], ['grow', 'grew', 'growed', 'grown', 'grows'], ['throw', 'threw', 'throwed', 'thrown', 'throws'], ['take', 'took', 'taked', 'taken', 'takes'],
  ['give', 'gave', 'gived', 'given', 'gives'], ['make', 'made', 'maked', 'making', 'makes'], ['ride', 'rode', 'rided', 'ridden', 'rides'], ['drive', 'drove', 'drived', 'driven', 'drives'],
  ['speak', 'spoke', 'speaked', 'spoken', 'speaks'], ['break', 'broke', 'breaked', 'broken', 'breaks'], ['freeze', 'froze', 'freezed', 'frozen', 'freezes'], ['sleep', 'slept', 'sleeped', 'sleeping', 'sleeps'],
  ['keep', 'kept', 'keeped', 'keeping', 'keeps'], ['feel', 'felt', 'feeled', 'feeling', 'feels'], ['find', 'found', 'finded', 'finding', 'finds'], ['hold', 'held', 'holded', 'holding', 'holds'],
  ['sit', 'sat', 'sitted', 'sitting', 'sits'], ['stand', 'stood', 'standed', 'standing', 'stands'], ['tell', 'told', 'telled', 'telling', 'tells'], ['win', 'won', 'winned', 'winning', 'wins'],
  ['begin', 'began', 'beginned', 'begun', 'begins'], ['drink', 'drank', 'drinked', 'drunk', 'drinks'], ['choose', 'chose', 'choosed', 'chosen', 'chooses'], ['wear', 'wore', 'weared', 'worn', 'wears'],
  ['hide', 'hid', 'hided', 'hidden', 'hides'], ['shake', 'shook', 'shaked', 'shaken', 'shakes'], ['dig', 'dug', 'digged', 'digging', 'digs'], ['blow', 'blew', 'blowed', 'blown', 'blows'],
];

// [word, synonym, antonym] — meanings never overlap inside one grade's list
const SYN = {
  3: [['big', 'large', 'small'], ['happy', 'glad', 'sad'], ['fast', 'quick', 'slow'], ['begin', 'start', 'finish'], ['shout', 'yell', 'whisper'], ['tired', 'sleepy', 'awake'],
    ['smart', 'clever', 'foolish'], ['difficult', 'hard', 'easy'], ['quiet', 'silent', 'noisy'], ['shut', 'close', 'open'], ['afraid', 'scared', 'brave'], ['rich', 'wealthy', 'poor'],
    ['angry', 'mad', 'calm'], ['pretty', 'beautiful', 'ugly'], ['gather', 'collect', 'scatter'], ['fix', 'repair', 'break'], ['sick', 'ill', 'healthy'], ['neat', 'tidy', 'messy'], ['chilly', 'cold', 'hot']],
  4: [['brave', 'courageous', 'cowardly'], ['enormous', 'gigantic', 'tiny'], ['ancient', 'old', 'modern'], ['exhausted', 'weary', 'energetic'], ['cautious', 'careful', 'reckless'],
    ['generous', 'giving', 'selfish'], ['ordinary', 'common', 'unusual'], ['delighted', 'thrilled', 'miserable'], ['assist', 'help', 'hinder'], ['accurate', 'correct', 'incorrect'],
    ['vanish', 'disappear', 'appear'], ['purchase', 'buy', 'sell'], ['timid', 'shy', 'bold'], ['damp', 'moist', 'dry'], ['victory', 'triumph', 'defeat'], ['clumsy', 'awkward', 'graceful'], ['permit', 'allow', 'forbid']],
  5: [['abundant', 'plentiful', 'scarce'], ['reluctant', 'unwilling', 'eager'], ['conceal', 'hide', 'reveal'], ['ascend', 'climb', 'descend'], ['fragile', 'delicate', 'sturdy'],
    ['hostile', 'unfriendly', 'friendly'], ['diligent', 'hardworking', 'lazy'], ['obscure', 'unclear', 'obvious'], ['elated', 'overjoyed', 'gloomy'], ['prohibit', 'ban', 'allow'],
    ['novice', 'beginner', 'expert'], ['tranquil', 'peaceful', 'chaotic'], ['expand', 'enlarge', 'shrink'], ['vast', 'immense', 'tiny'], ['candid', 'honest', 'deceitful'], ['frigid', 'freezing', 'scorching']],
};

// [sentence with ___, right word, other words that sound the same, why]
const HOMO = [
  ['I can ___ the birds singing outside.', 'hear', ['here', 'heer'], '"Hear" means to listen with your ears (it has "ear" in it). "Here" means in this place.'],
  ['Please put your backpack over ___.', 'there', ['their', "they're", 'thare'], '"There" names a place. "Their" means belonging to them, and "they\'re" means "they are."'],
  ['The ___ is shining brightly today.', 'sun', ['son', 'sunn'], 'The "sun" is the star in the sky. A "son" is someone\'s boy child.'],
  ['May I have a ___ of pie?', 'piece', ['peace', 'peice'], 'A "piece" is a part of something. "Peace" means calm, with no fighting.'],
  ['We walked down the ___ to the beach.', 'road', ['rode', 'rowed', 'rhode'], 'A "road" is a street. "Rode" is the past of ride, and "rowed" is the past of row.'],
  ['The wind ___ my hat off.', 'blew', ['blue', 'blewe'], '"Blew" is the past tense of blow. "Blue" is a color.'],
  ['I ___ the answer to that question!', 'know', ['no', 'knoe'], '"Know" means to understand or have information. "No" is the opposite of yes.'],
  ['We ate ___ slices of pizza.', 'eight', ['ate', 'eihgt'], '"Eight" is the number 8. "Ate" is the past tense of eat.'],
  ['Can you tie a ___ in this rope?', 'knot', ['not', 'nott'], 'A "knot" is a tie in a rope or string. "Not" means no.'],
  ['The bride walked down the aisle in a white ___ .', 'dress', ['dres'], ''],
  ['My dog wagged ___ tail.', 'its', ["it's", 'its\''], '"Its" shows ownership. "It\'s" means "it is."'],
  ['There are seven days in a ___.', 'week', ['weak', 'wek'], 'A "week" is seven days. "Weak" means not strong.'],
  ['The ___ flew to its nest.', 'bird', ['burred'], ''],
  ['Do you ___ glasses to read?', 'wear', ['where', 'ware', 'wair'], '"Wear" is what you do with clothes and glasses. "Where" asks about a place.'],
  ['The baker made fresh bread from ___.', 'flour', ['flower', 'flowr'], '"Flour" is the powder used to bake bread. A "flower" grows in a garden.'],
  ['We need to ___ for the bus.', 'wait', ['weight', 'wate'], '"Wait" means to stay until something happens. "Weight" is how heavy something is.'],
  ['The ___ grew tall and strong.', 'plant', ['plaint'], ''],
  ['I would like ___ cookies, please.', 'two', ['to', 'too', 'tow'], '"Two" is the number 2. "To" shows direction, and "too" means also.'],
  ['The deer ran through the ___.', 'woods', ['would'], ''],
  ['We visited the ___ on our field trip.', 'beach', ['beech', 'beache'], 'A "beach" is a sandy shore. A "beech" is a kind of tree.'],
  ['Please ___ me a letter.', 'write', ['right', 'rite', 'wrot'], '"Write" means to put words on paper. "Right" means correct or the opposite of left.'],
  ['The ship sailed across the ___.', 'sea', ['see', 'sae'], 'The "sea" is a large body of salt water. "See" means to look with your eyes.'],
  ['I have a ___ in my shoe.', 'hole', ['whole', 'hol'], 'A "hole" is an opening. "Whole" means all of something.'],
  ['The ___ of the story was a dragon.', 'tale', ['tail', 'tayl'], 'A "tale" is a story. A "tail" is part of an animal.'],
].filter((h) => h[3]);

// [two words, contraction, wrong, wrong, wrong]
const CONTR = [
  ['do not', "don't", "do'nt", 'dont', "dont'"], ['can not (cannot)', "can't", "ca'nt", 'cant', "cann't"], ['will not', "won't", "willn't", 'wont', "wo'nt"],
  ['I will', "I'll", "Il'l", "I'wll", "Iwi'll"], ['they are', "they're", "theyr'e", "the'yre", 'theyre'], ['we have', "we've", "w'eve", "weh've", 'weve'],
  ['it is', "it's", "i'ts", "its'", "it'is"], ['she is', "she's", "sh'es", "shes'", "she'is"], ['does not', "doesn't", "does'nt", 'doesnt', "doe'snt"],
  ['should not', "shouldn't", "should'nt", 'shouldnt', "shoul'dnt"], ['you are', "you're", "yo'ure", "your'e", 'youre'], ['let us', "let's", "le'ts", "lets'", "let'us"],
  ['I have', "I've", "Iv'e", "I'have", 'Ive'], ['we are', "we're", "wer'e", "w'ere", 'were'], ['could not', "couldn't", "could'nt", 'couldnt', "coul'dnt"],
  ['is not', "isn't", "is'nt", 'isnt', "isn'ot"], ['are not', "aren't", "are'nt", 'arent', "ar'ent"], ['I am', "I'm", "Im'", "I'am", 'Im'],
];

// [adjective, comparative, superlative, wrong comparative, wrong superlative]
const COMP = [
  ['big', 'bigger', 'biggest', 'biger', 'bigest'], ['happy', 'happier', 'happiest', 'happyer', 'happyest'], ['tall', 'taller', 'tallest', 'more taller', 'most tallest'],
  ['good', 'better', 'best', 'gooder', 'goodest'], ['bad', 'worse', 'worst', 'badder', 'baddest'], ['funny', 'funnier', 'funniest', 'funnyer', 'funnyest'],
  ['hot', 'hotter', 'hottest', 'hoter', 'hotest'], ['fast', 'faster', 'fastest', 'more fast', 'most fastest'], ['beautiful', 'more beautiful', 'most beautiful', 'beautifuler', 'beautifulest'],
  ['easy', 'easier', 'easiest', 'easyer', 'easyest'], ['large', 'larger', 'largest', 'more larger', 'largeest'], ['careful', 'more careful', 'most careful', 'carefuler', 'carefullest'],
];

// Prefix and suffix words: [word, what it means, part of speech of the root, root]
// Wrong answers are made from the same root with other common affix meanings.
const AFFIX = {
  3: [['unhappy', 'not happy', 'adj', 'happy'], ['unkind', 'not kind', 'adj', 'kind'], ['unsafe', 'not safe', 'adj', 'safe'], ['dishonest', 'not honest', 'adj', 'honest'],
    ['redo', 'do again', 'verb', 'do'], ['reread', 'read again', 'verb', 'read'], ['refill', 'fill again', 'verb', 'fill'], ['retell', 'tell again', 'verb', 'tell'], ['disagree', 'not agree', 'verb', 'agree'],
    ['helpful', 'full of help', 'noun', 'help'], ['joyful', 'full of joy', 'noun', 'joy'], ['colorful', 'full of color', 'noun', 'color'],
    ['careless', 'without care', 'noun', 'care'], ['hopeless', 'without hope', 'noun', 'hope'], ['painless', 'without pain', 'noun', 'pain']],
  4: [['preheat', 'heat before', 'verb', 'heat'], ['prepay', 'pay before', 'verb', 'pay'], ['misspell', 'spell wrongly', 'verb', 'spell'], ['misbehave', 'behave badly', 'verb', 'behave'],
    ['misplace', 'put in the wrong place', 'verb', 'place'], ['readable', 'able to be read', 'verb', 'read'], ['washable', 'able to be washed', 'verb', 'wash'], ['breakable', 'able to be broken', 'verb', 'break'],
    ['singer', 'one who sings', 'verb', 'sing'], ['teacher', 'one who teaches', 'verb', 'teach'], ['painter', 'one who paints', 'verb', 'paint'], ['rebuild', 'build again', 'verb', 'build'],
    ['impossible', 'not possible', 'adj', 'possible'], ['incorrect', 'not correct', 'adj', 'correct'], ['nonstop', 'without stopping', 'verb', 'stop']],
};
const ING = { stop: 'stopping' };
const PART = { heat: 'heated', pay: 'paid', spell: 'spelled', behave: 'behaved', place: 'placed', read: 'read', wash: 'washed', break: 'broken', sing: 'sung', teach: 'taught', paint: 'painted', build: 'built', stop: 'stopped', do: 'done', fill: 'filled', tell: 'told', agree: 'agreed' };
const sForm = (v) => (/(ch|sh|s|x)$/.test(v) ? v + 'es' : v === 'do' ? 'does' : v + 's');
function affixWrongs(pos, root, right, grade) {
  const pool = pos === 'adj' ? [`very ${root}`, `less ${root}`, `${root} again`, `a little ${root}`]
    : pos === 'noun' ? [`a little ${root}`, `${root} again`, `full of ${root}`, `without ${root}`, `not ${root}`]
    : [`${root} again`, `${root} before`, `not ${root}`].concat(grade >= 4 ? [`${root} wrongly`, `able to be ${PART[root] || root + 'ed'}`, `one who ${sForm(root)}`, `without ${ING[root] || root + 'ing'}`] : [`${root} slowly`]);
  return pool.filter((x) => x !== right);
}
const AFFIX_NOTE = (word, right) => {
  if (/^(un|dis|im|in)/.test(word) && right.startsWith('not')) return `The prefix "${word.match(/^(un|dis|im|in)/)[1]}-" means "not."`;
  if (word.startsWith('re')) return 'The prefix "re-" means "again."';
  if (word.startsWith('pre')) return 'The prefix "pre-" means "before."';
  if (word.startsWith('mis')) return 'The prefix "mis-" means "wrongly" or "badly."';
  if (word.startsWith('non')) return 'The prefix "non-" means "without" or "not."';
  if (word.endsWith('ful')) return 'The suffix "-ful" means "full of."';
  if (word.endsWith('less')) return 'The suffix "-less" means "without."';
  if (word.endsWith('able')) return 'The suffix "-able" means "able to be."';
  if (word.endsWith('er')) return 'The suffix "-er" can mean "one who."';
  return '';
};

// Greek and Latin roots: [root, meaning, example words]
const ROOTS = [['aud', 'hear', ['audience', 'audio', 'audible']], ['vis / vid', 'see', ['vision', 'video', 'visible']], ['bio', 'life', ['biology', 'biography']], ['geo', 'earth', ['geography', 'geology']],
  ['rupt', 'break or burst', ['erupt', 'interrupt', 'rupture']], ['chron', 'time', ['chronological', 'chronicle']], ['dict', 'say or speak', ['dictionary', 'predict', 'dictate']], ['port', 'carry', ['transport', 'portable', 'export']],
  ['tele', 'far away', ['telephone', 'telescope', 'television']], ['graph', 'write or draw', ['autograph', 'paragraph', 'photograph']], ['photo', 'light', ['photograph', 'photosynthesis']], ['micro', 'very small', ['microscope', 'microphone']],
  ['scope', 'look at or view', ['telescope', 'microscope', 'periscope']], ['phon', 'sound', ['telephone', 'phonics', 'symphony']], ['struct', 'build', ['construct', 'structure', 'instruct']], ['tract', 'pull or drag', ['tractor', 'subtract', 'attract']],
  ['therm', 'heat', ['thermometer', 'thermos']], ['meter', 'measure', ['thermometer', 'speedometer', 'perimeter']], ['hydro / aqua', 'water', ['hydrant', 'aquarium', 'aquatic']], ['astro / aster', 'star', ['astronaut', 'astronomy', 'asterisk']],
  ['cent', 'hundred', ['century', 'percent', 'centipede']], ['spect', 'look', ['inspect', 'spectator', 'spectacles']], ['ject', 'throw', ['eject', 'project', 'reject']], ['manu', 'hand', ['manual', 'manuscript', 'manufacture']]];
// [base, past participle, wrong, wrong, wrong]
const PARTICIPLE = [['eat', 'eaten', 'ate', 'eated', 'eating'], ['see', 'seen', 'saw', 'seed', 'seeing'], ['go', 'gone', 'went', 'goed', 'going'], ['write', 'written', 'wrote', 'writed', 'writing'],
  ['take', 'taken', 'took', 'taked', 'taking'], ['give', 'given', 'gave', 'gived', 'giving'], ['ride', 'ridden', 'rode', 'rided', 'riding'], ['speak', 'spoken', 'spoke', 'speaked', 'speaking'],
  ['freeze', 'frozen', 'froze', 'freezed', 'freezing'], ['swim', 'swum', 'swam', 'swimmed', 'swimming'], ['sing', 'sung', 'sang', 'singed', 'singing'], ['ring', 'rung', 'rang', 'ringed', 'ringing'],
  ['begin', 'begun', 'began', 'beginned', 'beginning'], ['drink', 'drunk', 'drank', 'drinked', 'drinking'], ['choose', 'chosen', 'chose', 'choosed', 'choosing'], ['fly', 'flown', 'flew', 'flied', 'flying'],
  ['grow', 'grown', 'grew', 'growed', 'growing'], ['throw', 'thrown', 'threw', 'throwed', 'throwing'], ['break', 'broken', 'broke', 'breaked', 'breaking'], ['hide', 'hidden', 'hid', 'hided', 'hiding'],
  ['wear', 'worn', 'wore', 'weared', 'wearing'], ['shake', 'shaken', 'shook', 'shaked', 'shaking'], ['fall', 'fallen', 'fell', 'falled', 'falling'], ['forget', 'forgotten', 'forgot', 'forgetted', 'forgetting']];
const SUBJ = [['She has', 'has'], ['They have', 'have'], ['We had', 'had'], ['By noon, I will have', 'will have'], ['Leo has', 'has'], ['The kids had', 'had']];

function english(grade, R, add) {
  const t1 = 'Vocabulary & Word Study';
  for (const [w, syn, ant] of SYN[grade]) {
    const others = SYN[grade].filter((x) => x[0] !== w);
    add({ t: t1, q: `Which word means almost the <b>same</b> as "${w}"?`, correct: syn, wrongs: [ant].concat(R.sample(others, 2).map((x) => x[1])), e: `"${syn}" is a synonym for "${w}": they mean almost the same thing. "${ant}" means the opposite.` });
    add({ t: t1, q: `Which word means the <b>opposite</b> of "${w}"?`, correct: ant, wrongs: [syn].concat(R.sample(others, 2).map((x) => x[2])), e: `"${ant}" is an antonym for "${w}": it means the opposite. "${syn}" means almost the same as "${w}".` });
  }
  if (AFFIX[grade]) {
    for (const [word, right, pos, root] of AFFIX[grade]) add({ t: t1, q: `What does the word "${word}" mean?`, correct: right, wrongs: R.sample(affixWrongs(pos, root, right, grade), 3), e: `${AFFIX_NOTE(word, right)} So "${word}" means ${right}.` });
  }
  const t2 = grade === 3 ? 'Verbs & Tenses' : 'Verb Tenses' + (grade === 4 ? ' & Helping Verbs' : '');
  const pastList = grade === 3 ? PAST.slice(0, 24) : grade === 4 ? PAST.slice(10) : PAST.slice(18);
  for (const [base, past, ...wrongs] of pastList) add({ t: t2, q: `What is the past tense of "${base}"? <i>Yesterday I ___.</i>`, correct: past, wrongs, e: `"${base}" is an irregular verb, so it does not just add -ed. Today I ${base}; yesterday I ${past}.` });
  if (grade === 3) {
    const t = 'Plurals & Spelling';
    for (const [s, p, ...wrongs] of PLURALS) add({ t, q: `What is the correct plural of "${s}"? <i>one ${s}, two ___</i>`, correct: p, wrongs, e: pluralWhy(s, p) });
    const tc = 'Capitalization & Punctuation';
    for (const [two, c, ...wrongs] of CONTR) add({ t: tc, q: `Which is the correct contraction for "${two}"?`, correct: c, wrongs, e: `In a contraction, an apostrophe takes the place of the letters that are left out. "${two}" becomes "${c}".` });
    const tcmp = 'Parts of Speech';
    for (const [a, c, s, wc, ws] of COMP) {
      add({ t: tcmp, q: `Which word correctly compares <b>two</b> things? <i>This box is ___ than that box.</i> (${a})`, correct: c, wrongs: [s, wc, a], e: `To compare two things, use the -er form (or "more" for long words): ${c}. Use the -est form (${s}) for three or more.` });
      add({ t: tcmp, q: `Which word correctly compares <b>three or more</b> things? <i>It is the ___ of all.</i> (${a})`, correct: s, wrongs: [c, ws, a], e: `To compare three or more things, use the -est form (or "most" for long words): ${s}.` });
    }
  }
  if (grade === 5) {
    for (const [root, meaning, words] of ROOTS) {
      const others = ROOTS.filter((r) => r[1] !== meaning);
      add({ t: t1, q: `The root "${root}" appears in words like ${words.map((w) => `"${w}"`).join(' and ')}. What does "${root}" mean?`, correct: meaning, wrongs: R.sample(others, 3).map((r) => r[1]), e: `"${root}" means ${meaning}. You can see it in ${words.join(', ')}.` });
      const word = R.pick(words);
      add({ t: t1, q: `Which word has a root that means "${meaning}"?`, correct: word, wrongs: R.sample(others.map((r) => r[2][0]).filter((w) => !words.includes(w)), 3), e: `"${word}" contains the root "${root}," which means ${meaning}.` });
    }
    for (const [base, part, ...wrongs] of PARTICIPLE) {
      const [lead] = R.pick(SUBJ);
      add({ t: 'Verb Tenses', q: `Choose the correct verb: <i>${lead} ___ (${base}).</i>`, correct: part, wrongs, e: `Perfect tenses use has, have, had, or will have with the past participle. The past participle of "${base}" is "${part}" (not "${wrongs[0]}," which is the simple past).` });
    }
  }
  if (grade === 3) {
    const th = 'Vocabulary & Word Study';
    for (const [sent, right, others, why] of HOMO) add({ t: th, q: `Choose the correct word: <i>${sent}</i>`, correct: right, wrongs: others, e: why });
  }
  if (grade === 3) {
    const ta = 'Vocabulary & Word Study';
    const SETS = [['apple', 'banana', 'cherry', 'grape', 'lemon', 'mango', 'peach', 'pear'], ['river', 'road', 'rabbit', 'rain', 'robot', 'rocket', 'ruler', 'rope'], ['snow', 'sled', 'skate', 'sun', 'storm', 'shovel', 'scarf', 'spring'], ['truck', 'train', 'tractor', 'taxi', 'trailer', 'tram', 'tank', 'tunnel']];
    for (let k = 0; k < 16; k++) {
      const set = SETS[k % SETS.length]; const four = R.sample(set, 4); const s = four.slice().sort();
      const same = four.every((w) => w[0] === four[0][0]);
      add({ t: ta, q: 'Which word comes <b>first</b> in ABC (alphabetical) order?', correct: s[0], wrongs: four.filter((w) => w !== s[0]),
        e: same ? `All the words start with "${four[0][0]}", so look at the next letters. In ABC order they go: ${s.join(', ')}.` : `In ABC order the words go: ${s.join(', ')}. "${s[0]}" comes first.` });
    }
  }
}

module.exports = { english };
