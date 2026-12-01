/* Grade 3 ELA Reading practice test — ORIGINAL passages and questions written for Learning Adventure.
   Same item formats as the state practice test: paired literary passages, paired informational passages
   with a listening passage, and an editing task. Each attempt picks one set of each kind and shuffles options. */
(function () {
  let R = Math.random;
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const pick = (a) => a[Math.floor(R() * a.length)];
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // ───────────────────────── LITERARY PAIRS ─────────────────────────
  const LIT = [
    {
      id: 'rosa', passages: [
        { title: 'The Sunflower Contest', paras: [
          'Rosa pressed the last seed into the dirt and patted it down. “Ten days until the contest,” she said. “My sunflower is going to be the tallest on Maple Street.”',
          'Her neighbor Theo leaned over the fence. “Mine already has two leaves,” he said. He pointed at a pot on his porch. “I planted it a week ago.”',
          'Rosa frowned. Every morning she ran outside before breakfast. She checked the dirt. Nothing. She poured on more water. Still nothing. On the fourth morning, she dug up one seed to see if it was working. It looked exactly the same.',
          '“Maybe the seeds are broken,” she told her grandmother.',
          'Abuela laughed softly. “Seeds are not toys, mija. They do not hurry because you want them to. Give them sun, give them water, and then give them time.”',
          'Rosa sighed and put the seed back. For the next few days, she made herself stay inside until after breakfast. She read her library books. She helped Abuela fold towels. Each time she wanted to dig, she squeezed her hands into fists instead.',
          'On the ninth day, a tiny green loop poked out of the soil. By the contest, Rosa’s sunflower was only as tall as her knee. Theo’s was taller than his little brother.',
          'Theo won the blue ribbon. Rosa clapped the loudest of anyone. “Next year,” she whispered to her little green plant, “we will both be ready.”'] },
        { title: 'The Rainy Day Plan', paras: [
          'All week, Rosa and Theo had planned the Maple Street Lemonade Stand. They had the sign. They had the cups. They had a bag of lemons and a whole bag of sugar.',
          'On Saturday morning, rain drummed on the roof.',
          '“It’s ruined,” Theo groaned, pressing his nose against Rosa’s window. “Nobody buys lemonade in the rain.”',
          'Rosa remembered her sunflower. Some things could not be rushed, and some things could not be changed. But maybe some things could be fixed. “What if we don’t sell lemonade?” she said slowly. “What if we sell something people want on a rainy day?”',
          'Theo turned around. “Like what?”',
          'Rosa looked at Abuela’s kitchen. The kettle was already humming on the stove. “Hot cocoa!” they shouted at the same time.',
          'They moved the stand under the porch roof. Theo fixed the sign with a marker so it said HOT COCOA instead of LEMONADE. Rosa carried out a big thermos and a stack of paper cups.',
          'Neighbors hurried past with umbrellas, and the smell of chocolate made them stop. Mr. Patel bought two cups. The mail carrier bought one and said it was the best part of her day.',
          'By noon, the thermos was empty. Theo counted the coins twice. “We made more money than we planned,” he said, amazed.',
          'Rosa grinned. “Sometimes the rain is part of the plan,” she said.'] }],
      items: [
        { type: 'ebsr', topic: 'Literature', std: 'RL.3.3',
          a: { q: 'What does the first story show about Rosa at the beginning?', options: ['She wants her plant to grow faster than it can.', 'She does not care about winning the contest.', 'She knows more about plants than Abuela does.', 'She is upset that Theo will not help her.'] },
          b: { q: 'Which sentence from the story supports the answer to Part A?', options: ['“On the fourth morning, she dug up one seed to see if it was working.”', '“Rosa pressed the last seed into the dirt and patted it down.”', '“She read her library books.”', '“Theo won the blue ribbon.”'] },
          explanation: 'Rosa checks the dirt every morning and even digs up a seed after only four days. That shows she wants the seeds to grow faster than seeds can.' },
        { type: 'multi', topic: 'Literature', std: 'RL.3.1', q: 'Which <b>two</b> details show that Rosa learns to be patient?',
          options: ['She makes herself stay inside until after breakfast.', 'She squeezes her hands into fists instead of digging.', 'She digs up one seed to check on it.', 'She tells Abuela the seeds might be broken.', 'She pours on more water every morning.'], correct: [0, 1],
          explanation: 'After Abuela talks to her, Rosa stops checking the seeds. Staying inside and squeezing her fists instead of digging show her waiting patiently. The other choices happen BEFORE she learns the lesson.' },
        { type: 'short', topic: 'Literature', std: 'RL.3.3', q: 'How does what Rosa learns in the first story help her in the second story? Use details from both stories in your answer.',
          keys: [['patien', 'wait', 'rush', 'hurr', 'time', 'calm'], ['rain', 'cocoa', 'fix', 'chang', 'plan', 'idea']], need: 2,
          sample: 'In the first story, Rosa learns that some things cannot be rushed, like a seed growing. In the second story, she stays calm when it rains and thinks of a new plan: selling hot cocoa instead of lemonade.',
          explanation: 'A strong answer tells what Rosa learned (to be patient — some things can’t be rushed) AND how that helps her (she stays calm in the rain and finds a new plan, hot cocoa).' },
        { type: 'mcq', topic: 'Literature', std: 'RL.3.4', q: 'In paragraph 12, Rosa thinks that some things “could not be rushed.” What does this phrase mean?',
          options: ['They need time and cannot be made to happen faster.', 'They have to be done by running.', 'They are too heavy for one person to carry.', 'They will never happen at all.'],
          explanation: 'To rush something is to make it go faster. Things that “could not be rushed” need their own time — like the sunflower seeds.' },
        { type: 'hottext', topic: 'Literature', std: 'RL.3.1', q: 'Select <b>one</b> sentence from the story that shows the new plan is working.',
          paras: [14, 15, 16], correct: [[16, 0], [16, 1], [16, 2]],
          explanation: 'Neighbors stopping, people buying cups, and the empty thermos all show the hot cocoa plan is working.' },
        { type: 'mcq', topic: 'Literature', std: 'RL.3.3', q: 'Why does Theo think the stand is ruined?',
          options: ['He thinks people will not buy lemonade when it rains.', 'He forgot to bring the lemons.', 'Rosa does not want to help him anymore.', 'The sign blew away in the wind.'],
          explanation: 'Theo says, “Nobody buys lemonade in the rain.” He thinks the weather will stop people from buying.' },
        { type: 'mcq', topic: 'Literature', std: 'RL.3.3', q: 'How does Rosa act when Theo wins the blue ribbon?',
          options: ['She claps for him and plans to try again next year.', 'She leaves the contest early.', 'She says his sunflower is not real.', 'She asks the judges to measure again.'],
          explanation: 'Rosa “clapped the loudest of anyone” and whispers that next year they will both be ready. She is a good sport.' },
        { type: 'mcq', topic: 'Literature', std: 'RL.3.2', q: 'What is the theme of <b>both</b> stories?',
          options: ['Being patient and flexible can help you handle problems.', 'Neighbors should never compete with each other.', 'Winning a contest is the most important thing.', 'Rain always ruins outdoor plans.'],
          explanation: 'In the first story Rosa learns patience; in the second she changes her plan when things go wrong. Both stories show patience and flexibility help with problems.' }
      ]
    },
    {
      id: 'farm', passages: [
        { title: 'The Runaway Goat', paras: [
          'June had been at Grandpa Lou’s farm for exactly one hour when Pickles the goat escaped.',
          '“Keep the gate latched,” Grandpa had said. “Pickles is smarter than he looks.” June had nodded, but she had been too busy taking pictures of the chickens to really listen.',
          'Now the gate swung open, and a white tail was bouncing toward the cornfield.',
          'June’s cousin Max came running. Max lived on the farm all year, and he knew every corner of it. “Don’t chase him,” Max said, catching his breath. “If you run at Pickles, he thinks it’s a game.”',
          '“Then what do we do?” June asked. Her cheeks felt hot. This was her fault.',
          'Max grabbed a metal pail from the barn and shook it. The oats inside rattled like a maraca. “Pickles! Snack time!”',
          'The corn rustled. Out popped a gray nose, then two floppy ears. Pickles trotted right up to the pail and stuck his whole face inside.',
          'Max clipped a rope to the goat’s collar. June latched the gate behind them and checked it twice.',
          '“I’m sorry,” she told Grandpa that night. “I wasn’t listening.”',
          'Grandpa Lou smiled. “Everybody makes mistakes on a farm. What matters is what you do next.”'] },
        { title: 'The Storm Fence', paras: [
          'On the last day of June’s visit, the sky turned the color of a bruise. Wind bent the tall grass flat.',
          '“The south fence is loose,” Grandpa said, pulling on his rain jacket. “If it falls tonight, the sheep could wander onto the road.”',
          'Max grabbed the hammer. June grabbed the box of nails. This time, she listened to every word Grandpa said. “Two nails in each board,” he told them. “Hammer near the post, not in the middle.”',
          'The rain started as they reached the fence. Max held each board steady while June hammered. Her first nail bent sideways. She pulled it out and tried again, slower this time, just the way Grandpa had shown her.',
          'By the time they finished, they were soaked to the skin. Thunder grumbled far away.',
          'The next morning, June ran outside. Branches lay everywhere, and the old apple tree had lost a limb. But the south fence stood straight and strong, and every sheep was safe inside.',
          '“You did good work,” Grandpa said, resting his hand on a board. “Both of you.”',
          'June looked at Max. Max looked at June. Then they both looked at Pickles, who was happily chewing on the sleeve of Grandpa’s rain jacket.'] }],
      items: [
        { type: 'ebsr', topic: 'Literature', std: 'RL.3.2',
          a: { q: 'What lesson does June learn in the first story?', options: ['It is important to listen carefully to directions.', 'Goats are dangerous animals.', 'Taking pictures is a waste of time.', 'Farms are not good places for visitors.'] },
          b: { q: 'Which sentence from the story supports the answer to Part A?', options: ['“June had nodded, but she had been too busy taking pictures of the chickens to really listen.”', '“June’s cousin Max came running.”', '“The corn rustled.”', '“Max clipped a rope to the goat’s collar.”'] },
          explanation: 'Pickles escapes because June did not really listen to Grandpa’s directions. Later she says, “I wasn’t listening.” The lesson is to listen carefully.' },
        { type: 'multi', topic: 'Literature', std: 'RL.3.1', q: 'Which <b>two</b> details show that Max knows a lot about the farm?',
          options: ['He has lived on the farm all year.', 'He knows that chasing Pickles will not work.', 'He gets out of breath from running.', 'He takes pictures of the chickens.', 'He leaves the gate open.'], correct: [0, 1],
          explanation: 'Max “lived on the farm all year, and he knew every corner of it,” and he knows Pickles thinks chasing is a game.' },
        { type: 'short', topic: 'Literature', std: 'RL.3.3', q: 'How does June act differently in the second story than in the first story? Use details from both stories in your answer.',
          keys: [['listen'], ['nail', 'hammer', 'slow', 'careful', 'again', 'tried', 'fence', 'pictures', 'gate']], need: 2,
          sample: 'In the first story June does not listen to Grandpa, so the goat gets out. In the second story she listens to every word, and when her nail bends she tries again slowly, the way Grandpa showed her.',
          explanation: 'A strong answer compares the two stories: first June does not listen (Pickles escapes); later she listens to every word and carefully fixes the fence.' },
        { type: 'mcq', topic: 'Literature', std: 'RL.3.4', q: 'In paragraph 11, the sky “turned the color of a bruise.” What does this phrase help the reader understand?',
          options: ['The sky looked dark and stormy.', 'The sky was full of bright colors.', 'Someone in the story was hurt.', 'The sun was about to come up.'],
          explanation: 'A bruise is dark purple and gray. The author compares the sky to a bruise to show a dark storm is coming.' },
        { type: 'hottext', topic: 'Literature', std: 'RL.3.3', q: 'Select <b>one</b> sentence from paragraph 14 that shows June does not give up.',
          paras: [14], correct: [[14, 3]],
          explanation: 'When her nail bends, June “pulled it out and tried again, slower this time.” Trying again shows she does not give up.' },
        { type: 'mcq', topic: 'Literature', std: 'RL.3.3', q: 'Why does Max shake the pail of oats?',
          options: ['to get Pickles to come back on his own', 'to scare Pickles away from the corn', 'to feed the chickens', 'to show June how to make music'],
          explanation: 'Max knows chasing will not work, so he rattles the oats and calls “Snack time!” Pickles comes right to the pail.' },
        { type: 'mcq', topic: 'Literature', std: 'RL.3.5', q: 'Why is the last paragraph of the second story funny?',
          options: ['Pickles starts a new small problem right after the big job is done.', 'Grandpa is wearing a rain jacket on a sunny day.', 'June and Max are arguing about the fence.', 'The sheep have escaped onto the road.'],
          explanation: 'Right after everyone is proud of the fence, Pickles is chewing Grandpa’s jacket. It is a funny surprise that the goat is still causing trouble.' },
        { type: 'mcq', topic: 'Literature', std: 'RL.3.2', q: 'What is the theme of <b>both</b> stories?',
          options: ['Mistakes can help you learn to do better next time.', 'Animals are always smarter than people.', 'Storms are the worst part of living on a farm.', 'Cousins should spend every summer together.'],
          explanation: 'Grandpa says, “What matters is what you do next.” June learns from her mistake and does better in the second story.' }
      ]
    },
    {
      id: 'creek', passages: [
        { title: 'The Leaky Dam', paras: [
          'Benji the beaver was proud of his dam. He had built it all by himself, stick by stick, at the bend in Willow Creek.',
          'One morning, he heard a sound he did not like: drip, drip, trickle. Water was sneaking through a hole near the bottom.',
          'Benji packed the hole with mud. By lunchtime, the trickle was back. He packed it again with more mud. By dinner, the trickle had become a stream.',
          'Tula the otter floated by on her back, cracking a clam on her belly. “Need a paw?” she asked.',
          '“No, thank you,” Benji said quickly. “Beavers fix dams. Otters just play.” He did not want anyone to know his dam had a problem.',
          'That night the hole grew wider. Benji worked until the moon was high, but the water kept pushing through.',
          'In the morning, tired and muddy, Benji swam to Tula’s rock. “I can’t reach the bottom of the hole,” he admitted. “The water pushes me away.”',
          'Tula flipped over. “Otters can hold their breath for a long time,” she said. “I’ll dive down and push the sticks in. You pack the mud.”',
          'Together, they finished before lunch. The dam was tighter than ever.',
          '“I thought asking for help meant I wasn’t a good builder,” Benji said.',
          'Tula splashed him with her tail. “It just means you’re a smart one.”'] },
        { title: 'The Race to the Willow', paras: [
          'When the creek froze over in winter, Tula had nothing to do. Most of her friends had gone away or were asleep in their dens.',
          '“Let’s have a race,” she said to Benji one gray afternoon. “Across the ice to the old willow tree. First one there wins.”',
          'Benji looked at his short legs and wide, flat tail. Then he looked at Tula’s long, slippery body. “That’s not fair. You slide on your belly. I’ll be last for sure.”',
          'Tula thought about it. She remembered the leaky dam. Benji had been good at things she couldn’t do, like packing mud tight. And she had been good at diving.',
          '“Then let’s not race against each other,” she said. “Let’s race against the sun. If we both reach the willow before it sets, we both win.”',
          'Benji grinned. He climbed onto Tula’s back and held on tight. Tula slid, and Benji steered with his flat tail like a rudder on a boat.',
          'They whooshed across the ice, laughing so hard they could barely breathe. The willow tree came closer and closer. The sun was still a bright orange ball above the hills when they tumbled into the snow beneath its branches.',
          '“We won!” Benji shouted.',
          '“We both won,” Tula said.'] }],
      items: [
        { type: 'ebsr', topic: 'Literature', std: 'RL.3.3',
          a: { q: 'Why does Benji say no when Tula first offers to help?', options: ['He does not want others to know his dam has a problem.', 'He thinks Tula will break the dam.', 'He is too tired to talk to anyone.', 'He wants to finish the dam before lunch.'] },
          b: { q: 'Which sentence from the story supports the answer to Part A?', options: ['“He did not want anyone to know his dam had a problem.”', '“Benji packed the hole with mud.”', '“Tula the otter floated by on her back, cracking a clam on her belly.”', '“Together, they finished before lunch.”'] },
          explanation: 'The story tells us directly: “He did not want anyone to know his dam had a problem.” Benji is too proud to ask for help at first.' },
        { type: 'multi', topic: 'Literature', std: 'RL.3.1', q: 'Which <b>two</b> sentences show that Benji works hard to fix the dam by himself?',
          options: ['“He packed it again with more mud.”', '“Benji worked until the moon was high, but the water kept pushing through.”', '“Benji the beaver was proud of his dam.”', '“‘Need a paw?’ she asked.”', '“Together, they finished before lunch.”'], correct: [0, 1],
          explanation: 'Packing the hole again and working until the moon was high both show Benji trying hard on his own.' },
        { type: 'short', topic: 'Literature', std: 'RL.3.9', q: 'How do Benji’s and Tula’s different skills help them in both stories? Use details from both stories in your answer.',
          keys: [['dive', 'diving', 'breath', 'slide', 'slid', 'belly', 'swim'], ['mud', 'steer', 'tail', 'pack', 'rudder']], need: 2,
          sample: 'In the first story, Tula can hold her breath and dive to push the sticks in while Benji packs the mud. In the second story, Tula slides on the ice and Benji steers with his flat tail, so they both win.',
          explanation: 'A strong answer names a skill of each friend in each story: diving + packing mud (dam), sliding + steering with his tail (race).' },
        { type: 'mcq', topic: 'Literature', std: 'RL.3.4', q: 'In paragraph 17, Benji steers “like a rudder on a boat.” What does this help the reader understand?',
          options: ['Benji uses his tail to help them go the right way.', 'Benji is afraid of falling into the water.', 'Benji is pretending to be a boat.', 'Benji’s tail is very heavy.'],
          explanation: 'A rudder is the part of a boat that steers it. Benji’s flat tail steers them across the ice.' },
        { type: 'hottext', topic: 'Literature', std: 'RL.3.3', q: 'Select <b>one</b> sentence from paragraph 15 that explains why Tula changes the race.',
          paras: [15], correct: [[15, 1], [15, 2]],
          explanation: 'Tula remembers the leaky dam, when Benji was good at things she couldn’t do. That memory gives her the idea to work together instead of racing against him.' },
        { type: 'mcq', topic: 'Literature', std: 'RL.3.3', q: 'Why does Benji say the race is “not fair” (paragraph 14)?',
          options: ['Tula’s body is better for moving fast on ice.', 'Tula started the race before he was ready.', 'The willow tree is too far away.', 'The ice is too thin to walk on.'],
          explanation: 'Benji has short legs, but Tula has a long, slippery body that slides on the ice. She would win easily.' },
        { type: 'mcq', topic: 'Literature', std: 'RL.3.3', q: 'How does Tula’s idea solve the problem in the second story?',
          options: ['It lets them work together so both of them can win.', 'It makes the race shorter so Benji can win.', 'It gives Benji a head start.', 'It moves the race from the ice into the water.'],
          explanation: 'Instead of racing each other, they race the sun together. If they both get there in time, they both win.' },
        { type: 'mcq', topic: 'Literature', std: 'RL.3.2', q: 'What is the theme of <b>both</b> stories?',
          options: ['Friends can do more together than alone.', 'It is important to always win.', 'Winter is a lonely time for animals.', 'You should never ask anyone for help.'],
          explanation: 'Benji and Tula fix the dam together and reach the willow together. Both stories show teamwork.' }
      ]
    }
  ];

  // ───────────────────────── INFORMATIONAL + LISTENING ─────────────────────────
  const INFO = [
    {
      id: 'bees', title: 'Honeybees', passages: [
        { title: 'Busy Bees and Sweet Honey', paras: [
          'A honeybee hive is like a busy city. One hive can hold more than 20,000 bees. Each bee has a job to do. Some bees clean the hive. Some take care of the young bees. Others guard the door.',
          'The bees that leave the hive to find food are called forager bees. They fly from flower to flower. At each flower, a forager drinks a sweet liquid called nectar. She stores the nectar in a special part of her body called a honey stomach.',
          'When her honey stomach is full, the forager flies home. She passes the nectar to other bees inside the hive. These bees put the nectar into tiny wax rooms called cells. Then they fan the nectar with their wings. The fanning dries out the extra water. Slowly, the thin nectar becomes thick, sticky honey.',
          'Bees work hard to make honey. A single bee makes only about one-twelfth of a teaspoon of honey in her whole life! That is why a hive needs so many workers.'] },
        { title: 'Help the Bees in Your Neighborhood', paras: [
          'Bees do more than make honey. When a bee visits a flower, yellow powder called pollen sticks to her fuzzy body. She carries the pollen to the next flower. This helps plants make fruits and seeds. Without bees, we would have fewer apples, blueberries, and pumpkins.',
          'Today, many bees are in trouble. Some places where wildflowers used to grow have been covered by roads and buildings. Some sprays that people use to kill bugs in their gardens can also harm bees.',
          'The good news is that kids can help. Plant flowers that bloom at different times of the year, so bees have food from spring until fall. Bees especially like purple, blue, and yellow flowers.',
          'You can also set out a shallow dish of water with a few stones in it. Bees get thirsty, too! The stones give them a safe place to land while they drink.',
          'Finally, if you see a bee, stay calm and let it go about its business. A bee that is busy with flowers is not looking for trouble.'],
          glossary: [['pollen', 'a fine powder made by flowers that helps plants make seeds']] }],
      listen: { title: 'The Waggle Dance', intro: 'Listen to the following audio about how honeybees share information.',
        script: 'Have you ever wondered how a bee tells her sisters where to find the best flowers? She can’t talk, so she dances! When a forager bee finds a great patch of flowers, she flies back to the hive and does something called the waggle dance. She walks forward in a straight line while shaking, or waggling, her body from side to side. Then she circles around and does it again. The direction of her straight line tells the other bees which way to fly, compared to the sun. The longer she waggles, the farther away the flowers are. A short waggle means the flowers are close by. A long waggle means they are far away. Scientists studied bees for many years to figure out what these dances mean. By watching the dance, the other bees learn exactly where to go, and soon the whole hive is buzzing toward the flowers.' },
      items: [
        { type: 'mcq', topic: 'Informational Text', std: 'RI.3.4', q: 'Read this sentence from Passage 1.</p><p>“The fanning dries out the <u>extra</u> water.” (paragraph 3)</p><p>What is the meaning of the word <u>extra</u> as it is used in this sentence?',
          options: ['more than is needed', 'very cold', 'sweet-tasting', 'hidden away'], explanation: '“Extra” means more than is needed. The bees dry out the water that the honey does not need.' },
        { type: 'mcq', topic: 'Informational Text', std: 'RI.3.2', q: 'What is the main idea of Passage 1?',
          options: ['Honeybees work together in many steps to make honey.', 'Bees drink nectar from flowers.', 'A hive can hold more than 20,000 bees.', 'Honey is thicker than nectar.'],
          explanation: 'The whole passage explains how many bees, with different jobs, turn nectar into honey. The other choices are small details.' },
        { type: 'mcq', topic: 'Informational Text', std: 'RI.3.3', q: 'Based on the information in Passage 2, what happens when pollen sticks to a bee’s body?',
          options: ['The bee carries it to other flowers, which helps plants make fruit and seeds.', 'The bee cannot fly until it cleans off.', 'The pollen turns into honey.', 'The flowers stop making nectar.'],
          explanation: 'Paragraph 5 says the bee carries pollen to the next flower, which “helps plants make fruits and seeds.”' },
        { type: 'mcq', topic: 'Informational Text', std: 'RI.3.6', q: 'In Passage 2, what is the author’s point of view about bees?',
          options: ['Kids can do simple things to help bees.', 'Bees are dangerous and should be avoided.', 'Bees only matter because they make honey.', 'Gardens should not have any flowers.'],
          explanation: 'The author says, “The good news is that kids can help,” and lists easy ways to help.' },
        { type: 'match', topic: 'Informational Text', std: 'RI.3.9', q: 'Complete the chart to show whether each key detail is in Passage 1, Passage 2, or both passages.',
          rows: ['Bees fly from flower to flower.', 'Bees dry nectar by fanning their wings.', 'Some bug sprays can harm bees.'], cols: ['Passage 1', 'Passage 2', 'Both'], correct: [2, 0, 1],
          explanation: 'Both passages describe bees going from flower to flower. Only Passage 1 explains fanning the nectar. Only Passage 2 talks about bug sprays.' },
        { type: 'ebsr', topic: 'Listening', std: 'SL.3.2', listen: true,
          a: { q: 'What is one main idea of the recording?', options: ['Bees use a dance to share where food can be found.', 'Bees dance to have fun after work.', 'Scientists taught bees how to dance.', 'Bees only fly toward the sun.'] },
          b: { q: 'Which detail from the recording supports the main idea in Part A?', options: ['The direction of the dance shows which way to fly.', 'A bee cannot talk.', 'Scientists studied bees for many years.', 'The whole hive buzzes.'] },
          explanation: 'The recording explains the waggle dance tells other bees where flowers are. The direction of the dance shows which way to fly.' },
        { type: 'mcq', topic: 'Listening', std: 'SL.3.2', listen: true, q: 'According to the audio, what does a long waggle tell the other bees?',
          options: ['The flowers are far away.', 'The flowers are close by.', 'The flowers are purple.', 'The bee is tired.'], explanation: 'The speaker says, “A long waggle means they are far away.”' },
        { type: 'mcq', topic: 'Listening', std: 'SL.3.3', listen: true, q: 'Why does the speaker say a bee “can’t talk, so she dances”?',
          options: ['to explain that dancing is how bees share information', 'to show that bees are very noisy', 'to compare bees to people at a party', 'to explain why bees live in hives'],
          explanation: 'Bees cannot use words, so the dance is their way of telling other bees where food is.' }
      ]
    },
    {
      id: 'volcano', title: 'Volcanoes', passages: [
        { title: 'Mountains of Fire', paras: [
          'Deep under the ground, it is very, very hot. In some places, it is hot enough to melt rock. This melted rock is called magma.',
          'Magma is lighter than the solid rock around it, so it slowly pushes upward. Sometimes it finds a crack or weak spot in Earth’s crust. When magma comes out through the surface, we call it lava. The opening where it comes out is a volcano.',
          'Each time a volcano erupts, lava and ash pile up around the opening. When the lava cools, it hardens into new rock. Over many years, layer after layer builds up. That is how a volcano can grow into a tall mountain.',
          'Not all volcanoes are the same. Some erupt with a giant explosion that shoots ash high into the sky. Others ooze lava slowly, like thick syrup sliding down a pancake.'] },
        { title: 'Living Next to a Volcano', paras: [
          'It might seem strange, but millions of people around the world live near volcanoes. Why would anyone choose to live so close to a mountain that could erupt?',
          'One reason is the soil. Ash from old eruptions breaks down into soil that is full of nutrients. Plants grow very well in it. Farmers near volcanoes can grow coffee, grapes, and many vegetables.',
          'Another reason is that scientists are watching. Volcano scientists, called volcanologists, use special tools to feel for tiny earthquakes and to measure gases coming out of the ground. These clues can show that a volcano is waking up. That gives people time to get ready.',
          'Towns near volcanoes also make safety plans. Families practice which roads to take if they need to leave quickly, just like a fire drill at school.',
          'Living near a volcano takes care and planning. But for many families, the rich land is worth it.'],
          glossary: [['nutrients', 'things in food and soil that help living things grow']] }],
      listen: { title: 'Islands Made by Volcanoes', intro: 'Listen to the following audio about how some islands were formed.',
        script: 'The Hawaiian Islands sit in the middle of the Pacific Ocean, thousands of miles from any continent. So how did they get there? They were built by volcanoes! Deep under the ocean floor, there is a very hot spot. For millions of years, magma from this hot spot has pushed up through the sea floor. Each eruption added a little more rock. Little by little, the rock piled up until it rose above the water and became an island. The ocean floor moves very slowly, only a few inches each year. As it moves, the hot spot makes a new volcano, and then another, like a line of footprints. That is why the islands are in a chain. Today, the Big Island of Hawaii sits over the hot spot, and its volcanoes are still adding new land.' },
      items: [
        { type: 'mcq', topic: 'Informational Text', std: 'RI.3.4', q: 'Read this sentence from Passage 1.</p><p>“Others <u>ooze</u> lava slowly, like thick syrup sliding down a pancake.” (paragraph 4)</p><p>What is the meaning of the word <u>ooze</u> as it is used in this sentence?',
          options: ['flow out slowly', 'explode loudly', 'freeze solid', 'shine brightly'], explanation: 'The clue “slowly, like thick syrup” shows that ooze means to flow out slowly.' },
        { type: 'mcq', topic: 'Informational Text', std: 'RI.3.2', q: 'What is the main idea of Passage 1?',
          options: ['Volcanoes form when melted rock comes up and builds new land.', 'Magma is lighter than solid rock.', 'Some volcanoes explode with ash.', 'It is very hot deep under the ground.'],
          explanation: 'The passage explains, step by step, how magma rises, erupts, and builds a volcano. The other choices are details.' },
        { type: 'mcq', topic: 'Informational Text', std: 'RI.3.3', q: 'Based on the information in Passage 2, what is the result of old ash breaking down?',
          options: ['The soil becomes very good for growing plants.', 'Volcanoes stop erupting.', 'Towns have to make safety plans.', 'Scientists can feel tiny earthquakes.'],
          explanation: 'Paragraph 6 says ash breaks down into soil “full of nutrients,” and plants grow very well in it.' },
        { type: 'mcq', topic: 'Informational Text', std: 'RI.3.6', q: 'In Passage 2, what is the author’s point of view about living near a volcano?',
          options: ['It can be worth it with careful planning.', 'No one should ever live near a volcano.', 'Volcanoes erupt every single day.', 'Farming is easier than any other job.'],
          explanation: 'The author ends by saying it “takes care and planning” but “the rich land is worth it.”' },
        { type: 'match', topic: 'Informational Text', std: 'RI.3.9', q: 'Complete the chart to show whether each key detail is in Passage 1, Passage 2, or both passages.',
          rows: ['Magma is melted rock from deep underground.', 'Scientists watch for signs that a volcano may erupt.', 'Volcanoes can change the land around them.'], cols: ['Passage 1', 'Passage 2', 'Both'], correct: [0, 1, 2],
          explanation: 'Passage 1 explains magma. Passage 2 explains volcanologists. Both show volcanoes changing the land (building mountains; making rich soil).' },
        { type: 'ebsr', topic: 'Listening', std: 'SL.3.2', listen: true,
          a: { q: 'What is one main idea of the recording?', options: ['Volcanoes under the ocean built the Hawaiian Islands.', 'Hawaii is close to many continents.', 'The ocean floor never moves.', 'Every Hawaiian island has an active volcano today.'] },
          b: { q: 'Which detail from the recording supports the main idea in Part A?', options: ['The rock piled up until it rose above the water.', 'Hawaii is in the Pacific Ocean.', 'The ocean floor moves only a few inches each year.', 'The islands are far from other land.'] },
          explanation: 'The recording explains that eruptions piled up rock until it rose above the water and became islands.' },
        { type: 'mcq', topic: 'Listening', std: 'SL.3.2', listen: true, q: 'According to the audio, why are the Hawaiian Islands in a line?',
          options: ['The ocean floor slowly moves over the hot spot.', 'People built them in a row.', 'Waves pushed them together.', 'Each island sank in a different place.'],
          explanation: 'As the ocean floor slowly moves, the hot spot makes one new volcano after another, so the islands form a chain.' },
        { type: 'mcq', topic: 'Listening', std: 'SL.3.3', listen: true, q: 'Why does the speaker compare the volcanoes to “a line of footprints”?',
          options: ['to help listeners picture the islands forming one after another', 'to show that people walked to Hawaii', 'to explain how hot the lava is', 'to describe the size of the Big Island'],
          explanation: 'Footprints are made one after another in a line, just like the islands.' }
      ]
    },
    {
      id: 'turtles', title: 'Sea Turtles', passages: [
        { title: 'The Amazing Journey of Sea Turtles', paras: [
          'Sea turtles have been swimming in Earth’s oceans for millions of years, since the time of the dinosaurs. Today, there are seven kinds of sea turtles. The largest kind, the leatherback, can weigh more than a grown-up horse!',
          'Sea turtles spend almost their whole lives in the ocean. They have flippers instead of feet, which makes them strong swimmers. Some sea turtles travel thousands of miles across the ocean to find food.',
          'But there is one time when a sea turtle must come to land. When a female is ready to lay eggs, she crawls onto a sandy beach at night. She digs a deep hole with her back flippers and lays about 100 eggs, each about the size of a ping-pong ball. Then she covers them with sand and returns to the sea.',
          'About two months later, the baby turtles, called hatchlings, dig their way out. They scramble toward the ocean as fast as their tiny flippers can carry them.'] },
        { title: 'Lights Out for Turtles', paras: [
          'When hatchlings climb out of their nests, how do they know which way to go? On a natural beach, the ocean is the brightest direction at night, because moonlight and starlight shine on the water. The hatchlings crawl toward that glow.',
          'Bright lights from houses, hotels, and streets can confuse them. Instead of heading to the water, some hatchlings crawl toward the lights. They may get lost, dry out in the sun, or be eaten by birds.',
          'Many beach towns now ask people to help. During nesting season, people who live near the beach turn off outdoor lights or close their curtains at night. Some towns use special lights that are low and orange, which turtles do not notice as much.',
          'Volunteers also help by marking nests with tape so people do not step on them. These small actions mean more hatchlings make it safely to the sea.'],
          glossary: [['volunteers', 'people who help without being paid']] }],
      listen: { title: 'Finding the Way Home', intro: 'Listen to the following audio about how sea turtles travel.',
        script: 'Many sea turtles do something amazing. Years after they hatch, the females swim back to the same area where they were born to lay their own eggs. Some swim more than a thousand miles to get there! How do they find their way across the open ocean, with no maps and no signs? Scientists believe sea turtles can sense Earth’s magnetic field. Earth acts a little like a giant magnet, and the magnetic pull is slightly different in different places. A young turtle seems to remember the special magnetic address of its home beach. Years later, it follows that address back. Scientists test this idea by studying turtles that carry small trackers on their shells. The trackers show the paths the turtles swim.' },
      items: [
        { type: 'mcq', topic: 'Informational Text', std: 'RI.3.4', q: 'Read this sentence from Passage 1.</p><p>“They <u>scramble</u> toward the ocean as fast as their tiny flippers can carry them.” (paragraph 4)</p><p>What is the meaning of the word <u>scramble</u> as it is used in this sentence?',
          options: ['move quickly in a hurried way', 'fall asleep', 'swim slowly', 'dig a hole'], explanation: 'The clue “as fast as their tiny flippers can carry them” shows scramble means to move quickly in a hurry.' },
        { type: 'mcq', topic: 'Informational Text', std: 'RI.3.2', q: 'What is the main idea of Passage 1?',
          options: ['Sea turtles live in the ocean but come to land to lay eggs.', 'Leatherbacks are the largest sea turtles.', 'Sea turtles lived at the time of the dinosaurs.', 'Sea turtle eggs are the size of ping-pong balls.'],
          explanation: 'The passage tells about turtles’ ocean life and the one time they come to land: to lay eggs. The other choices are details.' },
        { type: 'mcq', topic: 'Informational Text', std: 'RI.3.3', q: 'Based on the information in Passage 2, what is the result of bright lights near a beach?',
          options: ['Hatchlings may crawl the wrong way and not reach the ocean.', 'Turtles lay more eggs.', 'The moon looks brighter.', 'Birds stay away from the beach.'],
          explanation: 'Paragraph 6 says bright lights confuse hatchlings, so they crawl toward the lights instead of the water.' },
        { type: 'mcq', topic: 'Informational Text', std: 'RI.3.6', q: 'In Passage 2, what is the author’s point of view about protecting sea turtles?',
          options: ['People can make small changes that help turtles survive.', 'Beach towns should not have any houses.', 'Turtles do not need any help from people.', 'Turtle nests should be moved to the city.'],
          explanation: 'The author lists easy actions — turning off lights, marking nests — and says these “small actions” help more hatchlings.' },
        { type: 'match', topic: 'Informational Text', std: 'RI.3.9', q: 'Complete the chart to show whether each key detail is in Passage 1, Passage 2, or both passages.',
          rows: ['Hatchlings come out of their nests and head to the sea.', 'A female lays about 100 eggs in a nest.', 'People close their curtains at night during nesting season.'], cols: ['Passage 1', 'Passage 2', 'Both'], correct: [2, 0, 1],
          explanation: 'Both passages describe hatchlings heading to the sea. Only Passage 1 gives the number of eggs. Only Passage 2 talks about closing curtains.' },
        { type: 'ebsr', topic: 'Listening', std: 'SL.3.2', listen: true,
          a: { q: 'What is one main idea of the recording?', options: ['Sea turtles may use Earth’s magnetic field to find their home beach.', 'Sea turtles use maps to travel.', 'Sea turtles never leave the beach where they hatch.', 'Trackers help turtles swim faster.'] },
          b: { q: 'Which detail from the recording supports the main idea in Part A?', options: ['A young turtle seems to remember the magnetic address of its beach.', 'Some turtles swim more than a thousand miles.', 'Turtles carry small trackers.', 'The females lay their own eggs.'] },
          explanation: 'The recording explains that turtles may remember the “magnetic address” of their home beach and follow it back.' },
        { type: 'mcq', topic: 'Listening', std: 'SL.3.2', listen: true, q: 'According to the audio, how do scientists test their idea?',
          options: ['They study the paths of turtles wearing small trackers.', 'They give turtles maps.', 'They move turtle nests to new beaches.', 'They count turtle eggs.'],
          explanation: 'The speaker says scientists study turtles that carry small trackers that show the paths they swim.' },
        { type: 'mcq', topic: 'Listening', std: 'SL.3.3', listen: true, q: 'Why does the speaker say Earth acts “a little like a giant magnet”?',
          options: ['to help explain how turtles might find their way', 'to show that turtles are made of metal', 'to explain why the ocean has waves', 'to describe how big Earth is'],
          explanation: 'The comparison helps listeners understand the magnetic field that turtles might use to find their way home.' }
      ]
    }
  ];

  // ───────────────────────── EDITING ─────────────────────────
  // [[original|choice|choice|choice]] — choice starting with * is correct. The original is always one of the options.
  const EDIT = [
    { id: 'wright', paras: [
      'Wilbur and Orville Wright were brothers who loved to build things. They [[owns|*owned|owning|own]] a bicycle shop in Dayton, Ohio. In their spare time, they studied how birds fly.',
      'The brothers built gliders and tested them on windy beaches near Kitty Hawk, North Carolina. Many of their gliders crashed, [[and|*but|so|or]] they did not give up. They kept fixing their designs.',
      'On December 17, 1903, Orville climbed into their new machine, the Flyer. It had an engine and [[too|*two|to|tow]] long wings. The Flyer rose into the air and stayed up for 12 seconds.',
      'That short flight changed the world. [[Befor|*Before|Beefore|Bifore]] long, people were building bigger and faster airplanes. Today, millions of people fly every day because two brothers never stopped trying.'] },
    { id: 'monarch', paras: [
      'Every fall, millions of monarch butterflies begin a long trip. They fly south from Canada and the United States to the mountains of Mexico. Some monarchs fly [[more then|*more than|mores than|most then]] 2,000 miles!',
      'Monarchs travel south [[but|*because|until|or]] they cannot survive cold winters.',
      'In Mexico, the butterflies rest together in tall trees. So many monarchs land on one branch that it [[bend|*bends|bending|bended]] under their weight.',
      'In spring, the monarchs fly north again. They lay eggs on milkweed plants, the only food monarch caterpillars eat. You can help monarchs by [[plant|*planting|planted|plants]] milkweed in your yard.'] },
    { id: 'jemison', paras: [
      'When Mae Jemison was a little girl, she dreamed of going to space. She [[readed|*read|reads|reading]] every science book she could find.',
      'Mae worked hard in school. She studied to become an engineer, and then she became a doctor. She [[ever|*even|every|evenly]] helped people as a doctor in Africa.',
      'In 1992, Mae flew into space on the Space Shuttle <i>Endeavour</i>. She was the first African American woman to travel to space. During the eight-day trip, she did science [[experiment|*experiments|experimented|experimenting]].',
      'Today, Mae Jemison [[tell|*tells|telling|teller]] students to follow their dreams. She wants every child to know that hard work can take them far.'] },
    { id: 'library', paras: [
      'Long ago, in the 1700s, books cost a lot of money. Most people could not afford to buy [[much|*many|more|most]] books.',
      'Benjamin Franklin had an idea. In 1731, he and his friends started a club in Philadelphia. Each member paid a little money, and the club used it to buy books. Members could borrow the books and [[returning|*return|returned|returns]] them later.',
      'This club was one of the first lending libraries in America. Soon, other towns [[start|*started|starting|starts]] their own libraries.',
      'Today, almost every town has a public library. You can borrow books, use computers, and join reading clubs [[four|*for|fore|far]] free.'] }
  ];

  // ───────────────────────── builders ─────────────────────────
  const sentences = (t) => t.split(/(?<!\b(?:Mr|Mrs|Ms|Dr)\.)(?<=[.!?][”’]?)\s+(?=[“"A-Z])/).map((s) => s.trim()).filter(Boolean);

  function passageHTML(set, kind) {
    let n = 0, h = '';
    set.passages.forEach((p, k) => {
      h += `<h2 class="ps-title">Passage ${k + 1}: ${p.title}</h2>`;
      p.paras.forEach((t) => { n++; h += `<div class="ps-para${t.includes('\n') ? ' poem' : ''}"><span class="ps-n">${n}</span><p>${t.replace(/\n/g, '<br>')}</p></div>`; });
      if (p.glossary) h += `<div class="ps-gloss"><b>Glossary</b>${p.glossary.map(([w, d]) => `<p><i>${w}</i>: ${d}</p>`).join('')}</div>`;
    });
    if (set.listen) h += `<h2 class="ps-title">Passage 3: ${set.listen.title}</h2><p>${set.listen.intro}</p><div class="listen-box" data-listen="1"></div>`;
    return h;
  }
  function paraIndex(set) { const out = {}; let n = 0; set.passages.forEach((p) => p.paras.forEach((t) => { n++; out[n] = t; })); return out; }

  function mcqOpts(options, correctIdx) {
    const order = shuffle(options.map((o, i) => i));
    return { options: order.map((i) => options[i]), correct: order.indexOf(correctIdx) };
  }
  function build(spec, setRef, paraMap) {
    const base = { topic: spec.topic, std: spec.std, set: setRef, explanation: spec.explanation, listen: !!spec.listen };
    const qhtml = (q) => `<p>${q}</p>`;
    if (spec.type === 'mcq') {
      const m = mcqOpts(spec.options, 0);
      return { ...base, type: 'mcq', stem: qhtml(spec.q), options: m.options, correct: m.correct,
        check: (r) => r === m.correct, answerText: (r) => strip(m.options[r]), correctText: strip(m.options[m.correct]) };
    }
    if (spec.type === 'multi') {
      const order = shuffle(spec.options.map((o, i) => i)); const opts = order.map((i) => spec.options[i]); const corr = spec.correct.map((c) => order.indexOf(c)).sort();
      return { ...base, type: 'multi', stem: qhtml(spec.q), options: opts, correct: corr,
        check: (r) => Array.isArray(r) && r.length === corr.length && corr.every((c) => r.includes(c)),
        answerText: (r) => (r || []).map((k) => strip(opts[k])).join(' | '), correctText: corr.map((k) => strip(opts[k])).join(' | ') };
    }
    if (spec.type === 'ebsr') {
      const A = mcqOpts(spec.a.options, 0), B = mcqOpts(spec.b.options, 0);
      return { ...base, type: 'ebsr', stem: '<p>This question has two parts. First, answer Part A. Then, answer Part B.</p>', partA: { q: spec.a.q, ...A }, partB: { q: spec.b.q, ...B },
        check: (r) => !!r && r.a === A.correct && r.b === B.correct,
        answerText: (r) => `Part A: ${r && r.a != null ? strip(A.options[r.a]) : '(none)'} — Part B: ${r && r.b != null ? strip(B.options[r.b]) : '(none)'}`,
        correctText: `Part A: ${strip(A.options[A.correct])} — Part B: ${strip(B.options[B.correct])}` };
    }
    if (spec.type === 'match') {
      return { ...base, type: 'match', stem: qhtml(spec.q), rowsHtml: spec.rows.map((r) => `<b>${r}</b>`), cols: spec.cols, correct: spec.correct,
        check: (r) => !!r && spec.correct.every((c, i) => r[i] === c),
        answerText: (r) => spec.rows.map((row, i) => `${row} → ${r && r[i] != null ? spec.cols[r[i]] : '?'}`).join('; '),
        correctText: spec.rows.map((row, i) => `${row} → ${spec.cols[spec.correct[i]]}`).join('; ') };
    }
    if (spec.type === 'short') {
      const words = (s) => (s || '').trim().split(/\s+/).filter(Boolean).length;
      return { ...base, type: 'short', stem: qhtml(spec.q) + '<p>Type your answer in the space provided.</p>', sample: spec.sample, selfCheck: true,
        check: (r) => { const t = (r || '').toLowerCase(); if (words(t) < 8) return false; return spec.keys.filter((g) => g.some((k) => t.includes(k))).length >= spec.need; },
        answerText: (r) => r || '(no answer)', correctText: 'Sample answer: ' + spec.sample };
    }
    if (spec.type === 'hottext') {
      const ex = spec.paras.map((p) => ({ n: p, s: sentences(paraMap[p]) }));
      const corrKeys = spec.correct.map(([p, s]) => `${p}:${s}`);
      const sentText = (key) => { const [p, s] = key.split(':').map(Number); const e = ex.find((x) => x.n === p); return e ? e.s[s] : ''; };
      return { ...base, type: 'hottext', stem: qhtml(spec.q), excerpt: ex, maxSel: 1,
        check: (r) => Array.isArray(r) && r.length === 1 && corrKeys.includes(r[0]),
        answerText: (r) => (r || []).map(sentText).join(' '), correctText: corrKeys.length > 1 ? 'Any one of: ' + corrKeys.map(sentText).join('  /  ') : sentText(corrKeys[0]) };
    }
  }
  const strip = (h) => String(h).replace(/<[^>]+>/g, '');

  function buildEditing(e) {
    const blanks = []; let html = '';
    e.paras.forEach((p) => {
      html += '<p>' + p.replace(/\[\[([^\]]+)\]\]/g, (m, body) => {
        const parts = body.split('|'); const orig = parts[0].replace(/^\*/, '');
        const opts = shuffle(parts.slice(1).map((x) => x.replace(/^\*/, '')).concat(parts.slice(1).some((x) => x.replace(/^\*/, '') === orig) ? [] : [orig]));
        const correct = parts.slice(1).find((x) => x.startsWith('*')).slice(1);
        blanks.push({ orig, opts, correct });
        return `<span class="ed-hl" data-b="${blanks.length - 1}"></span>`;
      }) + '</p>';
    });
    return { type: 'editing', topic: 'Language & Editing', std: 'L.3.1 / L.3.2', points: blanks.length, span: blanks.length, essayHtml: html, blanks,
      stem: `<p>There are ${blanks.length === 4 ? 'four' : blanks.length} highlights in the essay to show which word or phrase may be incorrect. For each highlight, click the word or phrase that is correct.</p>`,
      score: (r) => blanks.filter((b, i) => r && r[i] === b.correct).length,
      check: (r) => blanks.every((b, i) => r && r[i] === b.correct),
      answerText: (r) => blanks.map((b, i) => `${b.orig} → ${(r && r[i]) || b.orig}`).join('; '),
      correctText: blanks.map((b) => `${b.orig} → ${b.correct}`).join('; '),
      explanation: 'Check each highlight: ' + blanks.map((b) => `“${b.orig}” should be “${b.correct}”`).join('; ') + '. Read the whole sentence to hear which word fits: verb tense (past or present), spelling, and joining words like but / because / so.' };
  }

  // extra sets live in g3-ela-reading-lit.js / -info.js / -edit.js and are merged in at build time
  function allSets() {
    const X = window.G3_READING_EXTRA || {};
    return { LIT: LIT.concat(X.LIT || []), INFO: INFO.concat(X.INFO || []), EDIT: EDIT.concat(X.EDIT || []) };
  }
  // least-used first (usage counts come from earlier finished tests), ties broken by the seed
  function leastUsed(list, usage, prefix) {
    const tagged = shuffle(list).map((x, i) => ({ x, u: usage[prefix + x.id] || 0, i }));
    tagged.sort((a, b) => a.u - b.u || a.i - b.i);
    return tagged[0].x;
  }

  function buildTest(seed, usage) {
    R = mulberry32(seed >>> 0); usage = usage || {};
    const A = allSets();
    const lit = leastUsed(A.LIT, usage, 'lit:'), info = leastUsed(A.INFO, usage, 'info:'), ed = leastUsed(A.EDIT, usage, 'edit:');
    const sets = {};
    sets.A = { html: passageHTML(lit), wide: true };
    sets.B = { html: passageHTML(info), listen: info.listen };
    const pmA = paraIndex(lit), pmB = paraIndex(info);
    const items = [];
    lit.items.forEach((s) => items.push(build(s, 'A', pmA)));
    info.items.forEach((s) => items.push(build(s, 'B', pmB)));
    items.push(buildEditing(ed));
    items.forEach((it, i) => { it.id = i; });
    R = Math.random;
    return { items, sets, used: ['lit:' + lit.id, 'info:' + info.id, 'edit:' + ed.id] };
  }

  window.STATE_TEST_BANKS = window.STATE_TEST_BANKS || {};
  window.STATE_TEST_BANKS['g3-ela-reading'] = { key: 'g3-ela-reading', title: 'Grade 3 ELA Reading Practice Test', subject: 'state-test-ela-reading', grade: 'grade3', kind: 'passages', buildTest, allSets, _sentences: sentences, _data: { LIT, INFO, EDIT } };
})();
