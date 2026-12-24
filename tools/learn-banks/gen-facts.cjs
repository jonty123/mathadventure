'use strict';
/* Question generators built from small, checked fact tables
   (science, history, geography). Each generator calls add({ t, q, correct, wrongs, e }).
   Every fact in these tables was checked by hand; keep it that way when adding rows. */

// ═══════════════════════════ SCIENCE ═══════════════════════════
const ANIMAL_GROUPS = {
  mammal: 'Mammals have hair or fur, breathe air with lungs, and feed their babies milk.',
  bird: 'Birds have feathers, wings, and beaks, and they lay eggs with hard shells.',
  reptile: 'Reptiles have dry, scaly skin, breathe with lungs, and most lay eggs on land.',
  amphibian: 'Amphibians have smooth, moist skin. Most start life in water with gills and later live on land with lungs.',
  fish: 'Fish live in water, breathe with gills, and most have fins and scales.',
  insect: 'Insects have six legs and three body parts: head, thorax, and abdomen.',
};
const ANIMALS = [
  ['dog', 'mammal'], ['horse', 'mammal'], ['elephant', 'mammal'], ['whale', 'mammal', 'Even though whales live in the ocean, they breathe air and feed their babies milk.'],
  ['dolphin', 'mammal', 'Dolphins live in water but breathe air through a blowhole and feed their babies milk.'], ['bat', 'mammal', 'Bats can fly, but they have fur and feed their babies milk, so they are not birds.'],
  ['moose', 'mammal'], ['beaver', 'mammal'], ['black bear', 'mammal'], ['squirrel', 'mammal'],
  ['robin', 'bird'], ['eagle', 'bird'], ['owl', 'bird'], ['penguin', 'bird', 'Penguins cannot fly, but they have feathers and lay eggs.'], ['ostrich', 'bird', 'Ostriches cannot fly, but they have feathers and lay eggs.'], ['duck', 'bird'],
  ['snake', 'reptile'], ['turtle', 'reptile'], ['lizard', 'reptile'], ['alligator', 'reptile'], ['crocodile', 'reptile'],
  ['frog', 'amphibian'], ['toad', 'amphibian'], ['salamander', 'amphibian'], ['newt', 'amphibian'],
  ['shark', 'fish'], ['salmon', 'fish'], ['goldfish', 'fish'], ['trout', 'fish'], ['seahorse', 'fish', 'A seahorse looks unusual, but it breathes with gills and has fins, so it is a fish.'],
  ['ant', 'insect'], ['honeybee', 'insect'], ['butterfly', 'insect'], ['beetle', 'insect'], ['grasshopper', 'insect'], ['ladybug', 'insect'],
];
const INVERTEBRATES = ['earthworm', 'jellyfish', 'snail', 'octopus', 'spider', 'crab', 'sea star', 'ant', 'butterfly'];
const VERTEBRATES = ['dog', 'eagle', 'frog', 'snake', 'shark', 'horse', 'owl', 'turtle', 'salmon'];

const TOOLS = [
  ['thermometer', 'temperature'], ['rain gauge', 'how much rain fell'], ['anemometer', 'wind speed'], ['wind vane', 'wind direction'],
  ['ruler', 'length'], ['balance', 'mass'], ['graduated cylinder', 'the volume of a liquid'], ['stopwatch', 'time'], ['barometer', 'air pressure'],
];
const CONDUCTORS = ['copper wire', 'aluminum foil', 'an iron nail', 'a steel spoon', 'a metal paper clip', 'a brass key'];
const INSULATORS = ['a rubber band', 'a plastic ruler', 'a wooden craft stick', 'a glass marble', 'a cotton string', 'a paper card', 'a rubber eraser'];
const RENEWABLE = ['sunlight', 'wind', 'moving water', 'heat from inside Earth (geothermal)'];
const NONRENEWABLE = ['coal', 'oil', 'natural gas'];
const SOLIDS = ['an ice cube', 'a rock', 'a pencil', 'a wooden block', 'a coin', 'a frozen pea'];
const LIQUIDS = ['milk', 'orange juice', 'water from a faucet', 'vinegar', 'cooking oil', 'liquid soap'];
const GASES = ['steam', 'the air inside a balloon', 'helium in a party balloon', 'the bubbles of gas in soda', 'oxygen'];
const PHYSICAL = ['ice melting into water', 'cutting paper into strips', 'boiling water', 'crushing an empty can', 'breaking a glass', 'mixing sand and pebbles', 'freezing juice into a pop', 'tearing a sheet of foil'];
const CHEMICAL = ['burning wood in a campfire', 'an iron nail rusting', 'baking bread', 'cooking an egg', 'milk turning sour', 'fireworks exploding', 'a sliced apple turning brown', 'baking soda and vinegar fizzing'];
const HERBIVORES = ['deer', 'rabbit', 'cow', 'giraffe', 'horse', 'caterpillar'];
const CARNIVORES = ['lion', 'shark', 'eagle', 'wolf', 'owl', 'tiger'];
const OMNIVORES = ['raccoon', 'black bear', 'pig', 'crow', 'chimpanzee'];
const PRODUCERS = ['grass', 'an oak tree', 'algae', 'a sunflower', 'a cactus', 'moss'];
const CONSUMERS = ['a rabbit', 'a hawk', 'a frog', 'a deer', 'a grasshopper', 'a fox'];
const DECOMPOSERS = ['a mushroom', 'mold', 'bacteria in the soil'];
const PLANETS = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];

function oneOf(R, add, t, q, rightList, wrongList, e) {
  for (const right of rightList) add({ t, q, correct: right, wrongs: R.sample(wrongList, 3), e: e(right) });
}

function science(grade, R, add) {
  const groups = Object.keys(ANIMAL_GROUPS);
  if (grade === 3 || grade === 4) {
    const t = 'Animal Groups';
    for (const [a, g, note] of ANIMALS) {
      if (grade === 3 && g === 'insect') continue;
      add({ t, q: `What kind of animal is a ${a}?`, correct: g, wrongs: R.sample(groups.filter((x) => x !== g), 3), e: `A ${a} is a${/^[aeiou]/.test(g) ? 'n' : ''} ${g}. ${note ? note + ' ' : ''}${ANIMAL_GROUPS[g]}` });
    }
    if (grade === 4) {
      oneOf(R, add, t, 'Which animal is an invertebrate (it has no backbone)?', INVERTEBRATES, VERTEBRATES, (x) => `An invertebrate has no backbone. ${x[0].toUpperCase() + x.slice(1)} is an invertebrate. Animals like dogs, frogs, snakes, and fish all have backbones, so they are vertebrates.`);
      add({ t, q: 'A spider has eight legs and two body parts. Is a spider an insect?', correct: 'No, it is an arachnid.', wrongs: ['Yes, all bugs are insects.', 'Yes, because it is small.', 'No, it is a reptile.'], e: 'Insects have six legs and three body parts. Spiders have eight legs and two body parts, so they belong to a different group called arachnids.' });
    }
  }
  if (grade === 3) {
    const t = 'Weather & Climate';
    for (const [tool, what] of TOOLS.slice(0, 4)) add({ t, q: `Which tool would you use to measure ${what}?`, correct: tool, wrongs: R.sample(TOOLS.filter((x) => x[0] !== tool).map((x) => x[0]), 3), e: `A ${tool} measures ${what}.` });
  }
  if (grade === 4) {
    const t = 'Energy';
    oneOf(R, add, t, 'Which object would let electricity flow through it to light a bulb?', CONDUCTORS, INSULATORS, (x) => `${x[0].toUpperCase() + x.slice(1)} is made of metal, and metals are good conductors of electricity. Rubber, plastic, wood, glass, cotton, and paper are insulators, which block electricity.`);
    oneOf(R, add, t, 'Which object is an insulator that would stop electricity from flowing?', INSULATORS, CONDUCTORS, (x) => `${x[0].toUpperCase() + x.slice(1)} is an insulator, so electricity does not flow through it easily. The metal objects are conductors.`);
    const t2 = 'Natural Resources';
    oneOf(R, add, t2, 'Which energy source is renewable?', RENEWABLE, NONRENEWABLE.concat(['uranium']), (x) => `${x[0].toUpperCase() + x.slice(1)} is renewable because nature keeps supplying it. Coal, oil, and natural gas are fossil fuels that take millions of years to form, so they are nonrenewable.`);
    oneOf(R, add, t2, 'Which energy source is nonrenewable?', NONRENEWABLE, RENEWABLE, (x) => `${x[0].toUpperCase() + x.slice(1)} is a fossil fuel. It takes millions of years to form, so once it is used up it is gone. Sunlight, wind, and moving water are renewable.`);
    const t3 = 'Scientific Tools';
    for (const [tool, what] of TOOLS) add({ t: t3, q: `Which tool would a scientist use to measure ${what}?`, correct: tool, wrongs: R.sample(TOOLS.filter((x) => x[0] !== tool).map((x) => x[0]), 3), e: `A ${tool} is used to measure ${what}.` });
  }
  if (grade === 5) {
    const t = 'Matter & Its Properties';
    const st = (list, name, why) => oneOf(R, add, t, `Which of these is a ${name} at room temperature?`, list, [].concat(...[SOLIDS, LIQUIDS, GASES].filter((l) => l !== list)), (x) => `${x[0].toUpperCase() + x.slice(1)} is a ${name}. ${why}`);
    st(SOLIDS, 'solid', 'A solid keeps its own shape and volume.');
    st(LIQUIDS, 'liquid', 'A liquid flows and takes the shape of its container, but keeps its volume.');
    st(GASES, 'gas', 'A gas spreads out to fill whatever space it is in.');
    oneOf(R, add, t, 'Which of these is a chemical change?', CHEMICAL, PHYSICAL, (x) => `In ${x}, a new substance forms, so it is a chemical change. In a physical change, like melting or cutting, the material stays the same substance.`);
    oneOf(R, add, t, 'Which of these is a physical change?', PHYSICAL, CHEMICAL, (x) => `In ${x}, the material changes size, shape, or state, but it is still the same substance. That makes it a physical change. Burning, rusting, baking, and cooking make new substances.`);
    const t2 = 'Ecosystems & Food Webs';
    oneOf(R, add, t2, 'Which animal is a herbivore (eats only plants)?', HERBIVORES, CARNIVORES.concat(OMNIVORES), (x) => `A ${x} eats plants, so it is a herbivore. Lions, sharks, and wolves eat meat (carnivores), and raccoons and bears eat both (omnivores).`);
    oneOf(R, add, t2, 'Which animal is a carnivore (eats mostly other animals)?', CARNIVORES, HERBIVORES, (x) => `A${/^[aeiou]/.test(x) ? 'n' : ''} ${x} hunts other animals for food, so it is a carnivore. Deer, rabbits, cows, and giraffes eat plants.`);
    oneOf(R, add, t2, 'Which animal is an omnivore (eats both plants and animals)?', OMNIVORES, HERBIVORES.concat(CARNIVORES), (x) => `A ${x} eats both plants and animals, so it is an omnivore.`);
    oneOf(R, add, t2, 'Which is a producer in a food web?', PRODUCERS, CONSUMERS.concat(DECOMPOSERS), (x) => `${x[0].toUpperCase() + x.slice(1)} makes its own food from sunlight, so it is a producer. Animals are consumers, and mushrooms and mold are decomposers.`);
    oneOf(R, add, t2, 'Which is a decomposer?', DECOMPOSERS, PRODUCERS.concat(CONSUMERS), (x) => `${x[0].toUpperCase() + x.slice(1)} breaks down dead plants and animals and returns nutrients to the soil, so it is a decomposer.`);
    const t3 = 'Space: Sun, Stars & Earth\'s Motion';
    PLANETS.forEach((p, i) => add({ t: t3, q: `Which planet is ${ORD[i]} from the sun?`, correct: p, wrongs: R.sample(PLANETS.filter((x) => x !== p), 3), e: `In order from the sun, the planets are Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune. ${p} is number ${i + 1}. (A saying to remember: "My Very Educated Mother Just Served Us Noodles.")` }));
    for (let i = 1; i < 7; i++) add({ t: t3, q: `Which planet is between ${PLANETS[i - 1]} and ${PLANETS[i + 1]}?`, correct: PLANETS[i], wrongs: R.sample(PLANETS.filter((x, k) => Math.abs(k - i) > 1), 3), e: `The order is Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune. ${PLANETS[i]} comes right after ${PLANETS[i - 1]} and before ${PLANETS[i + 1]}.` });
    add({ t: t3, q: 'Which planet is farthest from the sun?', correct: 'Neptune', wrongs: ['Mercury', 'Jupiter', 'Saturn'], e: 'Neptune is the eighth and farthest planet from the sun. (Pluto, which is farther, is now called a dwarf planet.)' });
  }
}

// ═══════════════════════════ HISTORY ═══════════════════════════
// [year, event (as a phrase), grades it suits]
const EVENTS = [
  [1492, 'Columbus reached the Americas', [3, 4, 5]],
  [1607, 'Jamestown was founded', [4, 5]],
  [1620, 'the Pilgrims landed at Plymouth', [3, 4, 5]],
  [1773, 'the Boston Tea Party happened', [4, 5]],
  [1775, 'the battles of Lexington and Concord were fought', [4, 5]],
  [1776, 'the Declaration of Independence was adopted', [3, 4, 5]],
  [1781, 'the British surrendered at Yorktown', [4, 5]],
  [1787, 'the U.S. Constitution was written', [4, 5]],
  [1789, 'George Washington became the first president', [3, 4, 5]],
  [1791, 'the Bill of Rights was added to the Constitution', [5]],
  [1803, 'the Louisiana Purchase was made', [4, 5]],
  [1825, 'the Erie Canal was finished', [5]],
  [1848, 'gold was discovered in California', [4, 5]],
  [1861, 'the Civil War began', [4, 5]],
  [1863, 'the Emancipation Proclamation was issued', [5]],
  [1869, 'the first transcontinental railroad was finished', [5]],
  [1876, 'Alexander Graham Bell patented the telephone', [3, 4, 5]],
  [1879, 'Thomas Edison made a long-lasting light bulb', [3, 4]],
  [1903, 'the Wright brothers made the first airplane flight', [3, 4, 5]],
  [1920, 'women won the right to vote nationwide', [4, 5]],
  [1956, 'the Interstate Highway System was created', [4, 5]],
  [1963, 'the March on Washington took place', [5]],
  [1969, 'astronauts first walked on the moon', [3, 4, 5]],
];
const PEOPLE = [
  ['George Washington', 'I led the Continental Army and became the first president of the United States.', [3, 4, 5]],
  ['Abraham Lincoln', 'I was president during the Civil War and issued the Emancipation Proclamation.', [3, 4, 5]],
  ['Thomas Jefferson', 'I wrote most of the Declaration of Independence and was the third president.', [4, 5]],
  ['Benjamin Franklin', 'I was an inventor and writer who flew a kite in a storm and helped write the Declaration of Independence.', [3, 4, 5]],
  ['Harriet Tubman', 'I escaped slavery and then led many others to freedom on the Underground Railroad.', [3, 4, 5]],
  ['Frederick Douglass', 'I escaped slavery and became a famous speaker and writer against it.', [5]],
  ['Rosa Parks', 'I refused to give up a bus seat in Montgomery, Alabama, in 1955.', [3, 4, 5]],
  ['Martin Luther King Jr.', 'I led peaceful protests for civil rights and gave the "I Have a Dream" speech.', [3, 4, 5]],
  ['Susan B. Anthony', 'I spent decades working for women\'s right to vote.', [4, 5]],
  ['Sacagawea', 'I was a Shoshone woman who helped guide and translate for Lewis and Clark.', [4, 5]],
  ['Paul Revere', 'I rode at night in 1775 to warn colonists that British soldiers were coming.', [4, 5]],
  ['Neil Armstrong', 'I was the first person to walk on the moon, in 1969.', [3, 4, 5]],
  ['Amelia Earhart', 'I was the first woman to fly alone across the Atlantic Ocean.', [3, 4]],
  ['Clara Barton', 'I was a Civil War nurse who founded the American Red Cross.', [3, 4, 5]],
  ['Thomas Edison', 'I invented the phonograph and made a long-lasting electric light bulb.', [3, 4]],
  ['Alexander Graham Bell', 'I received the first patent for the telephone in 1876.', [3, 4]],
  ['Christa McAuliffe', 'I was a teacher from Concord, New Hampshire, chosen to be the first teacher in space.', [3, 4]],
  ['John Stark', 'I was a New Hampshire general whose words "Live free or die" became the state motto.', [4, 5]],
  ['James Madison', 'I am called the "Father of the Constitution" and was the fourth president.', [5]],
  ['Dwight D. Eisenhower', 'I was a World War II general and, as president, signed the law that created the interstate highways.', [4, 5]],
];
const ORDINAL_CENT = (y) => { const c = Math.floor((y - 1) / 100) + 1; const s = c % 10 === 1 && c !== 11 ? 'st' : c % 10 === 2 && c !== 12 ? 'nd' : c % 10 === 3 && c !== 13 ? 'rd' : 'th'; return `${c}${s} century`; };

function history(grade, R, add) {
  const ev = EVENTS.filter((e) => e[2].includes(grade));
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const t = 'Timelines';
  // which came first / last (24 of each)
  for (let k = 0; k < 24; k++) {
    const four = R.sample(ev, 4); if (new Set(four.map((e) => e[0])).size < 4) continue;
    const sorted = four.slice().sort((a, b) => a[0] - b[0]);
    const first = k % 2 === 0;
    const pickE = first ? sorted[0] : sorted[3];
    add({ t, q: first ? 'Which of these happened first?' : 'Which of these happened most recently?', correct: cap(pickE[1]), wrongs: four.filter((e) => e !== pickE).map((e) => cap(e[1])),
      e: `Put them in order by year: ${sorted.map((e) => `${e[0]}: ${e[1]}`).join('; ')}. The ${first ? 'earliest' : 'most recent'} is ${pickE[0]}.` });
  }
  if (grade >= 4) {
    for (const e of ev) {
      const near = ev.filter((x) => x[0] !== e[0]).map((x) => x[0]).sort((a, b) => Math.abs(a - e[0]) - Math.abs(b - e[0])).slice(0, 5);
      add({ t, q: `${cap(e[1])}. In what year did this happen?`,
        correct: String(e[0]), wrongs: R.sample(near, 3).map(String), e: `${cap(e[1])} in ${e[0]}.` });
    }
  }
  if (grade === 5) {
    for (const e of ev) {
      const c = ORDINAL_CENT(e[0]);
      const wrong = [ORDINAL_CENT(e[0] - 100), ORDINAL_CENT(e[0] + 100), ORDINAL_CENT(e[0] + 200 > 2026 ? e[0] - 200 : e[0] + 200)];
      add({ t, q: `${cap(e[1])} in ${e[0]}. In which century did this happen?`, correct: c, wrongs: wrong,
        e: `The years ${Math.floor((e[0] - 1) / 100) * 100 + 1} to ${Math.floor((e[0] - 1) / 100) * 100 + 100} make up the ${c}. A quick trick: for a year like ${e[0]}, add 1 to the first two digits (${String(e[0]).slice(0, 2)} + 1 = ${+String(e[0]).slice(0, 2) + 1}).` });
    }
    // order three events
    for (let k = 0; k < 16; k++) {
      const three = R.sample(ev, 3); if (new Set(three.map((e) => e[0])).size < 3) continue;
      const s = three.slice().sort((a, b) => a[0] - b[0]);
      const fmt = (arr) => arr.map((e) => cap(e[1])).join(' → ');
      const wrongOrders = [[s[1], s[0], s[2]], [s[2], s[1], s[0]], [s[0], s[2], s[1]], [s[1], s[2], s[0]], [s[2], s[0], s[1]]];
      add({ t, q: 'Which list puts these events in the correct order, from earliest to latest?', correct: fmt(s), wrongs: R.sample(wrongOrders, 3).map(fmt), e: `By year: ${s.map((e) => `${e[0]}: ${e[1]}`).join('; ')}.` });
    }
  }
  const BR = [['makes the laws', 'legislative (Congress)'], ['passes bills that become laws', 'legislative (Congress)'], ['carries out and enforces the laws', 'executive (the president)'], ['is led by the president', 'executive (the president)'], ['can veto, or reject, a bill', 'executive (the president)'], ['decides what laws mean', 'judicial (the courts)'], ['includes the Supreme Court', 'judicial (the courts)'], ['can decide that a law goes against the Constitution', 'judicial (the courts)']];
  const BRS = ['legislative (Congress)', 'executive (the president)', 'judicial (the courts)'];
  for (const [job, br] of BR.slice(0, grade === 3 ? 6 : 8)) add({ t: grade === 3 ? 'Government & Leaders' : grade === 4 ? 'Government & the Constitution' : 'Forming a Government', q: `Which branch of the U.S. government ${job}?`, correct: br, wrongs: BRS.filter((x) => x !== br).concat(['the military']), e: `The legislative branch (Congress) makes laws, the executive branch (led by the president) carries them out, and the judicial branch (the courts) decides what laws mean. So the branch that ${job} is the ${br.split(' (')[0]} branch.` });
  const t2 = 'Famous Americans';
  const ppl = PEOPLE.filter((p) => p[2].includes(grade));
  for (const [name, clue] of ppl) add({ t: t2, q: `Who am I? "${clue}"`, correct: name, wrongs: R.sample(ppl.filter((p) => p[0] !== name).map((p) => p[0]), 3), e: `This describes ${name}, who ${clue.replace(/^I am /, 'is ').replace(/^I /, '').replace(/\bmy\b/g, 'their').replace(/\.$/, '')}.` });
}

// ═══════════════════════════ GEOGRAPHY ═══════════════════════════
// [state, abbreviation, capital, a well-known city that is NOT the capital, region or null when textbooks disagree]
const STATES = [
  ['Alabama', 'AL', 'Montgomery', 'Birmingham', 'Southeast'], ['Alaska', 'AK', 'Juneau', 'Anchorage', 'West'], ['Arizona', 'AZ', 'Phoenix', 'Tucson', 'Southwest'],
  ['Arkansas', 'AR', 'Little Rock', 'Fort Smith', null], ['California', 'CA', 'Sacramento', 'Los Angeles', 'West'], ['Colorado', 'CO', 'Denver', 'Colorado Springs', 'West'],
  ['Connecticut', 'CT', 'Hartford', 'Bridgeport', 'Northeast'], ['Delaware', 'DE', 'Dover', 'Wilmington', null], ['Florida', 'FL', 'Tallahassee', 'Miami', 'Southeast'],
  ['Georgia', 'GA', 'Atlanta', 'Savannah', 'Southeast'], ['Hawaii', 'HI', 'Honolulu', 'Hilo', 'West'], ['Idaho', 'ID', 'Boise', 'Idaho Falls', 'West'],
  ['Illinois', 'IL', 'Springfield', 'Chicago', 'Midwest'], ['Indiana', 'IN', 'Indianapolis', 'Fort Wayne', 'Midwest'], ['Iowa', 'IA', 'Des Moines', 'Cedar Rapids', 'Midwest'],
  ['Kansas', 'KS', 'Topeka', 'Wichita', 'Midwest'], ['Kentucky', 'KY', 'Frankfort', 'Louisville', 'Southeast'], ['Louisiana', 'LA', 'Baton Rouge', 'New Orleans', null],
  ['Maine', 'ME', 'Augusta', 'Portland', 'Northeast'], ['Maryland', 'MD', 'Annapolis', 'Baltimore', null], ['Massachusetts', 'MA', 'Boston', 'Worcester', 'Northeast'],
  ['Michigan', 'MI', 'Lansing', 'Detroit', 'Midwest'], ['Minnesota', 'MN', 'Saint Paul', 'Minneapolis', 'Midwest'], ['Mississippi', 'MS', 'Jackson', 'Gulfport', 'Southeast'],
  ['Missouri', 'MO', 'Jefferson City', 'Kansas City', 'Midwest'], ['Montana', 'MT', 'Helena', 'Billings', 'West'], ['Nebraska', 'NE', 'Lincoln', 'Omaha', 'Midwest'],
  ['Nevada', 'NV', 'Carson City', 'Las Vegas', 'West'], ['New Hampshire', 'NH', 'Concord', 'Manchester', 'Northeast'], ['New Jersey', 'NJ', 'Trenton', 'Newark', 'Northeast'],
  ['New Mexico', 'NM', 'Santa Fe', 'Albuquerque', 'Southwest'], ['New York', 'NY', 'Albany', 'New York City', 'Northeast'], ['North Carolina', 'NC', 'Raleigh', 'Charlotte', 'Southeast'],
  ['North Dakota', 'ND', 'Bismarck', 'Fargo', 'Midwest'], ['Ohio', 'OH', 'Columbus', 'Cleveland', 'Midwest'], ['Oklahoma', 'OK', 'Oklahoma City', 'Tulsa', 'Southwest'],
  ['Oregon', 'OR', 'Salem', 'Portland', 'West'], ['Pennsylvania', 'PA', 'Harrisburg', 'Philadelphia', 'Northeast'], ['Rhode Island', 'RI', 'Providence', 'Newport', 'Northeast'],
  ['South Carolina', 'SC', 'Columbia', 'Myrtle Beach', 'Southeast'], ['South Dakota', 'SD', 'Pierre', 'Sioux Falls', 'Midwest'], ['Tennessee', 'TN', 'Nashville', 'Memphis', 'Southeast'],
  ['Texas', 'TX', 'Austin', 'Houston', 'Southwest'], ['Utah', 'UT', 'Salt Lake City', 'Provo', 'West'], ['Vermont', 'VT', 'Montpelier', 'Burlington', 'Northeast'],
  ['Virginia', 'VA', 'Richmond', 'Virginia Beach', 'Southeast'], ['Washington', 'WA', 'Olympia', 'Seattle', 'West'], ['West Virginia', 'WV', 'Charleston', 'Huntington', null],
  ['Wisconsin', 'WI', 'Madison', 'Milwaukee', 'Midwest'], ['Wyoming', 'WY', 'Cheyenne', 'Casper', 'West'],
];
const NEW_ENGLAND = ['Maine', 'New Hampshire', 'Vermont', 'Massachusetts', 'Rhode Island', 'Connecticut'];
// [number, from, to, direction]
const INTERSTATES = [
  [5, 'San Diego, California', 'Blaine, Washington', 'ns'], [10, 'Santa Monica, California', 'Jacksonville, Florida', 'ew'],
  [15, 'San Diego, California', 'Sweetgrass, Montana', 'ns'], [25, 'Las Cruces, New Mexico', 'Buffalo, Wyoming', 'ns'],
  [35, 'Laredo, Texas', 'Duluth, Minnesota', 'ns'], [40, 'Barstow, California', 'Wilmington, North Carolina', 'ew'],
  [65, 'Mobile, Alabama', 'Gary, Indiana', 'ns'], [70, 'Cove Fort, Utah', 'Baltimore, Maryland', 'ew'],
  [75, 'the Miami area, Florida', 'Sault Ste. Marie, Michigan', 'ns'], [80, 'San Francisco, California', 'Teaneck, New Jersey', 'ew'],
  [90, 'Seattle, Washington', 'Boston, Massachusetts', 'ew'], [94, 'Billings, Montana', 'Port Huron, Michigan', 'ew'],
  [95, 'Miami, Florida', 'Houlton, Maine', 'ns'], [93, 'Canton, Massachusetts', 'St. Johnsbury, Vermont', 'ns'],
  [91, 'New Haven, Connecticut', 'Derby Line, Vermont', 'ns'], [89, 'Bow, New Hampshire', 'Highgate Springs, Vermont', 'ns'],
];
const RULE_NUMS = { ns: [5, 15, 25, 35, 55, 65, 75, 81, 85, 87, 89, 91, 93, 95], ew: [10, 20, 30, 40, 64, 70, 74, 76, 80, 84, 90, 94] };
// [country, continent, capital]
const COUNTRIES = [
  ['Canada', 'North America', 'Ottawa'], ['Mexico', 'North America', 'Mexico City'], ['Cuba', 'North America', 'Havana'],
  ['Brazil', 'South America', 'Brasília'], ['Argentina', 'South America', 'Buenos Aires'], ['Peru', 'South America', 'Lima'], ['Chile', 'South America', 'Santiago'], ['Colombia', 'South America', 'Bogotá'],
  ['France', 'Europe', 'Paris'], ['Germany', 'Europe', 'Berlin'], ['Italy', 'Europe', 'Rome'], ['Spain', 'Europe', 'Madrid'], ['Norway', 'Europe', 'Oslo'], ['Greece', 'Europe', 'Athens'], ['Ireland', 'Europe', 'Dublin'], ['Finland', 'Europe', 'Helsinki'], ['Czechia', 'Europe', 'Prague'], ['Poland', 'Europe', 'Warsaw'],
  ['China', 'Asia', 'Beijing'], ['Japan', 'Asia', 'Tokyo'], ['India', 'Asia', 'New Delhi'], ['Thailand', 'Asia', 'Bangkok'], ['South Korea', 'Asia', 'Seoul'], ['Vietnam', 'Asia', 'Hanoi'], ['Saudi Arabia', 'Asia', 'Riyadh'],
  ['Egypt', 'Africa', 'Cairo'], ['Kenya', 'Africa', 'Nairobi'], ['Nigeria', 'Africa', 'Abuja'], ['Morocco', 'Africa', 'Rabat'], ['Ethiopia', 'Africa', 'Addis Ababa'], ['Ghana', 'Africa', 'Accra'],
  ['Australia', 'Australia', 'Canberra'],
];
const CONTINENTS = ['North America', 'South America', 'Europe', 'Asia', 'Africa', 'Australia', 'Antarctica'];

function geography(grade, R, add) {
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  if (grade === 3) {
    const t = 'New Hampshire & New England';
    for (const s of STATES.filter((x) => NEW_ENGLAND.includes(x[0]))) {
      const others = STATES.filter((x) => NEW_ENGLAND.includes(x[0]) && x !== s).map((x) => x[2]);
      add({ t, q: `What is the capital of ${s[0]}?`, correct: s[2], wrongs: [s[3]].concat(R.sample(others, 2)), e: `${s[2]} is the capital of ${s[0]}. ${s[3]} is a well-known city in ${s[0]}, but it is not the capital.` });
    }
    oneOf(R, add, t, 'Which state is one of the six New England states?', NEW_ENGLAND, ['New York', 'New Jersey', 'Pennsylvania', 'Ohio', 'Florida', 'Virginia'], (x) => `${x} is in New England. The six New England states are Maine, New Hampshire, Vermont, Massachusetts, Rhode Island, and Connecticut.`);
  }
  if (grade === 4 || grade === 5) {
    const t = 'States & Capitals';
    for (const s of STATES) {
      if (grade === 4) {
        const others = R.sample(STATES.filter((x) => x !== s).map((x) => x[2]), 2);
        add({ t, q: `What is the capital of ${s[0]}?`, correct: s[2], wrongs: [s[3]].concat(others), e: `${s[2]} is the capital of ${s[0]}.${s[3] ? ` ${s[3]} is a well-known city there, but it is not the capital.` : ''}` });
        if (s[4]) add({ t: 'U.S. Geography', q: `In which region of the United States is ${s[0]}?`, correct: s[4], wrongs: ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West'].filter((x) => x !== s[4]), e: `${s[0]} is usually grouped in the ${s[4]} region.` });
      } else {
        const others = R.sample(STATES.filter((x) => x !== s), 3).map((x) => x[0]);
        add({ t, q: `${s[2]} is the capital of which state?`, correct: s[0], wrongs: others, e: `${s[2]} is the capital of ${s[0]}.` });
      }
    }
  }
  if (grade === 3 || grade === 4) {
    const tm = 'Map Skills';
    const DIRS = ['north', 'east', 'south', 'west'];
    const OPP = { north: 'south', south: 'north', east: 'west', west: 'east' };
    for (const d of DIRS) add({ t: tm, q: `What direction is the opposite of ${d}?`, correct: OPP[d], wrongs: DIRS.filter((x) => x !== OPP[d]), e: `North and south are opposites, and east and west are opposites. The opposite of ${d} is ${OPP[d]}.` });
    const INTER = [['north', 'east', 'northeast'], ['north', 'west', 'northwest'], ['south', 'east', 'southeast'], ['south', 'west', 'southwest']];
    for (const [a, b, c] of INTER) add({ t: tm, q: `Which direction is halfway between ${a} and ${b}?`, correct: c, wrongs: INTER.map((x) => x[2]).filter((x) => x !== c), e: `Intermediate directions combine the two cardinal directions next to them. Between ${a} and ${b} is ${c}.` });
    // turning: facing a direction, turn right/left
    for (const d of DIRS) for (const turn of ['right', 'left']) {
      const i = DIRS.indexOf(d), r = DIRS[(i + (turn === 'right' ? 1 : 3)) % 4];
      add({ t: tm, q: `You are facing ${d}. You make a quarter turn to your ${turn}. Which way are you facing now?`, correct: r, wrongs: DIRS.filter((x) => x !== r), e: `Going clockwise (turning right), the directions go north → east → south → west. Facing ${d} and turning ${turn} puts you facing ${r}.` });
    }
    // map scale
    for (let k = 0; k < (grade === 3 ? 12 : 8); k++) {
      const per = R.pick([2, 5, 10, 20, 25, 50, 100]), n = R.int(2, 9), ans = per * n;
      add({ t: tm, q: `On a map, 1 inch stands for ${per} miles. Two cities are ${n} inches apart on the map. How far apart are they really?`, correct: `${ans} miles`, wrongs: [`${per + n} miles`, `${ans + per} miles`, `${Math.max(1, ans - per)} miles`, `${n} miles`], e: `Each inch stands for ${per} miles, so ${n} inches stand for ${n} × ${per} = ${ans} miles.` });
    }
  }
  if (grade === 3) {
    const tc = 'Continents & Oceans';
    const LOC = [['the United States', 'North America'], ['Canada', 'North America'], ['Mexico', 'North America'], ['Brazil', 'South America'], ['Egypt', 'Africa'], ['China', 'Asia'], ['Japan', 'Asia'], ['India', 'Asia'], ['France', 'Europe'], ['England', 'Europe'], ['Italy', 'Europe'], ['Kenya', 'Africa']];
    for (const [c, cont] of LOC) add({ t: tc, q: `On which continent is ${c}?`, correct: cont, wrongs: R.sample(CONTINENTS.filter((x) => x !== cont && x !== 'Antarctica'), 3), e: `${c[0].toUpperCase() + c.slice(1)} is on the continent of ${cont}.` });
    const ANIM = [['penguins (most kinds)', 'Antarctica and the southern oceans', ['the Arctic', 'the Sahara Desert', 'North America\'s forests']], ['kangaroos', 'Australia', ['Africa', 'Europe', 'Antarctica']], ['giraffes and zebras', 'Africa', ['Australia', 'Europe', 'Antarctica']], ['pandas', 'Asia', ['South America', 'Australia', 'Africa']], ['polar bears', 'the Arctic, near the North Pole', ['Antarctica', 'Africa', 'Australia']]];
    for (const [a, where, w] of ANIM) add({ t: tc, q: `Where do wild ${a} live?`, correct: where, wrongs: w, e: `Wild ${a} live in ${where}.` });
  }
  const t = 'Interstate Highways';
  if (grade >= 3) {
    for (const n of RULE_NUMS.ns.concat(RULE_NUMS.ew)) {
      if (grade === 3 && ![5, 15, 35, 75, 81, 89, 91, 93, 95, 10, 20, 40, 70, 80, 84, 90, 94].includes(n)) continue;
      const ns = n % 2 === 1;
      add({ t, q: `Interstate ${n} has ${ns ? 'an odd' : 'an even'} number. Which way does it mainly run?`, correct: ns ? 'north and south' : 'east and west', wrongs: [ns ? 'east and west' : 'north and south', 'in a circle around one city', 'only up and down mountains'], e: `Odd-numbered interstates run mainly north–south, and even-numbered interstates run mainly east–west. ${n} is ${ns ? 'odd' : 'even'}, so I-${n} runs ${ns ? 'north and south' : 'east and west'}.` });
    }
  }
  if (grade >= 4) {
    const pairs = INTERSTATES.map((x) => `${x[1]} and ${x[2]}`);
    for (const [n, a, b] of INTERSTATES) {
      add({ t, q: `I-${n} runs between which two places?`, correct: `${a} and ${b}`, wrongs: R.sample(pairs.filter((p) => p !== `${a} and ${b}` && !p.startsWith(a)), 3), e: `I-${n} runs from ${a} to ${b}.` });
      add({ t, q: `Which interstate runs from ${a} to ${b}?`, correct: `I-${n}`, wrongs: R.sample(INTERSTATES.filter((x) => x[0] !== n).map((x) => `I-${x[0]}`), 3), e: `I-${n} connects ${a} and ${b}. Remember: odd numbers run north–south and even numbers run east–west.` });
    }
    // compare using the number pattern
    for (let k = 0; k < 14; k++) {
      const ew = k % 2 === 0, list = ew ? RULE_NUMS.ew : RULE_NUMS.ns;
      const [x, y] = R.sample(list, 2); if (Math.abs(x - y) < 20) continue;
      const big = Math.max(x, y);
      add({ t, q: ew ? `Which interstate is probably farther north: I-${x} or I-${y}?` : `Which interstate is probably farther east: I-${x} or I-${y}?`, correct: `I-${big}`, wrongs: [`I-${Math.min(x, y)}`, 'They are in the same place.', 'You cannot tell from the numbers.'], keepOrder: true,
        e: ew ? `Even-numbered interstates get bigger from south to north, like I-10 in the far south and I-90 and I-94 in the north. So I-${big} is probably farther north.` : `Odd-numbered interstates get bigger from west to east, like I-5 on the West Coast and I-95 on the East Coast. So I-${big} is probably farther east.` });
    }
  }
  if (grade === 5) {
    const t2 = 'World Geography';
    for (const [c, cont, capital] of COUNTRIES) {
      if (c === 'Australia') continue;
      add({ t: t2, q: `On which continent is ${c}?`, correct: cont, wrongs: R.sample(CONTINENTS.filter((x) => x !== cont && x !== 'Antarctica'), 3), e: `${c} is in ${cont}.` });
      add({ t: t2, q: `What is the capital of ${c}?`, correct: capital, wrongs: R.sample(COUNTRIES.filter((x) => x[0] !== c && x[1] === cont).map((x) => x[2]).concat(R.sample(COUNTRIES.filter((x) => x[1] !== cont).map((x) => x[2]), 2)), 3), e: `${capital} is the capital of ${c}, in ${cont}.` });
    }
  }
}

module.exports = { science, history, geography, _tables: { ANIMALS, STATES, INTERSTATES, COUNTRIES, EVENTS, PEOPLE, PLANETS } };
