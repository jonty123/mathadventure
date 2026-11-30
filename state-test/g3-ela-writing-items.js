/* Grade 3 ELA Writing practice test — ORIGINAL source sets written for Learning Adventure.
   Same format as the state practice test: read two sources, then write a multiparagraph opinion essay. */
(function () {
  let R = Math.random;
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  const TOPICS = [
    {
      id: 'homework', title: 'Should Third Graders Have Homework?',
      question: 'whether third graders should have homework',
      sources: [
        { title: 'Practice at Home', sections: [
          [null, ['Every night, in homes all over the country, third graders open their backpacks and pull out homework. Some kids groan. Others don’t mind. But why do teachers give homework at all?']],
          ['Practice Makes Progress', ['Learning a new skill is a little like learning to ride a bike. You don’t learn it by watching once. You learn it by trying again and again. Homework gives students a few extra minutes of practice with things like math facts and spelling words. A little practice each night can help new skills stick.']],
          ['Building Good Habits', ['Homework also teaches students to be responsible. They have to remember to bring their papers home, finish the work, and bring it back. These are habits that will help them in middle school, high school, and even in a job someday.']],
          ['Families Learn Together', ['When a child does homework, parents can see what their child is learning in class. A grown-up might notice that their child is having trouble with fractions and help them practice. Some families say homework time is a chance to sit together and talk about school.', 'Many teachers say that ten or twenty minutes a night is enough for third graders. A short assignment can make a big difference.']]] },
        { title: 'Time to Be a Kid', sections: [
          [null, ['After a full day of school, many kids are tired. Some people think that the hours after school should be used for other important things instead of more schoolwork.']],
          ['Playing Is Learning', ['When children play outside, they run, climb, and use their imaginations. They build forts, invent games, and solve problems with friends. These activities help kids grow strong and learn how to get along with others.']],
          ['Rest and Family Time', ['Kids also need time to rest. Doctors say that children who get enough sleep can pay better attention in class. Some evenings are already busy with sports, music lessons, and dinner. Homework can make bedtime later.', 'Families need time together, too. Reading a story, cooking dinner, or taking a walk together can be just as valuable as a worksheet.']],
          ['Reading for Fun', ['Some teachers have tried giving no homework except one thing: reading a book of the student’s choice each night. They say their students began to love reading more because it felt like fun instead of work.']]] }],
      keywords: ['practice', 'habit', 'responsib', 'skill', 'family', 'families', 'parent', 'play', 'outside', 'sleep', 'rest', 'tired', 'reading', 'twenty minutes', 'ten', 'sports', 'imagination', 'bike', 'fractions', 'worksheet'] },
    {
      id: 'recess', title: 'Should Recess Be Longer?',
      question: 'whether elementary schools should have a longer recess',
      sources: [
        { title: 'More Time to Move', sections: [
          [null, ['At many elementary schools, recess lasts about fifteen or twenty minutes. By the time students put on their coats and get outside, it is almost time to come back in. Some parents and teachers think recess should be longer.']],
          ['Healthy Bodies', ['Children need to move. Running, jumping, and climbing make hearts and muscles stronger. Many kids sit at desks for most of the school day. A longer recess gives them more time to be active.']],
          ['Better Focus', ['Many teachers notice that students come back from recess calmer and more ready to learn. A break helps the brain rest so it can focus again. Some teachers say a class that has had time to play is a class that listens better in the afternoon.']],
          ['Learning to Get Along', ['Recess is also a time to make friends. On the playground, kids decide on the rules of a game, take turns, and solve arguments. These are important skills that are hard to practice while sitting quietly in class.']]] },
        { title: 'Every Minute Counts', sections: [
          [null, ['A school day is only about six or seven hours long. In that time, students need to learn reading, writing, math, science, and social studies. Some people worry that a longer recess would take away from learning time.']],
          ['Too Much to Learn', ['Teachers already have a lot to teach. If recess becomes longer, another subject might become shorter. Students might have less time to practice reading or to do science experiments.']],
          ['Weather and Safety', ['In some places, it is very cold or rainy for much of the year. Long recesses outside are not always possible. More time on the playground can also mean more chances for bumps and scrapes, and schools need enough grown-ups to watch every student.']],
          ['Other Ways to Move', ['Some schools give students short “brain breaks” in the classroom instead. Students stand up, stretch, or dance for two or three minutes. These quick breaks help kids move without taking a big piece out of the school day.']]] }],
      keywords: ['move', 'active', 'heart', 'muscle', 'focus', 'calm', 'listen', 'friend', 'take turns', 'rules', 'learning time', 'subject', 'reading', 'science', 'weather', 'cold', 'rain', 'safe', 'brain break', 'stretch', 'fifteen', 'twenty'] },
    {
      id: 'pet', title: 'Should Every Classroom Have a Class Pet?',
      question: 'whether every classroom should have a class pet',
      sources: [
        { title: 'A Furry Classmate', sections: [
          [null, ['Imagine walking into your classroom in the morning and saying hello to a guinea pig named Peanut. In some schools, class pets like fish, hamsters, and guinea pigs are part of the class.']],
          ['Learning Responsibility', ['Taking care of a pet is a big job. Students take turns feeding the pet, giving it fresh water, and cleaning its cage. They learn that a living thing depends on them every single day.']],
          ['Learning Science', ['A class pet can also be a science lesson. Students can observe how the animal eats, sleeps, and grows. They can write down what they notice in a journal, just like real scientists do.']],
          ['A Calm Classroom', ['Some teachers say that a class pet helps students feel calm and happy. A student who is having a hard day might feel better after watching the fish swim. Shy students sometimes find it easier to talk when they are talking about the class pet.']]] },
        { title: 'Think Before You Bring a Pet to School', sections: [
          [null, ['Class pets can be fun, but they also bring problems that people do not always think about.']],
          ['Allergies', ['Some students are allergic to animals with fur or feathers. Being near a hamster or a bird could make them sneeze, itch, or have trouble breathing. A classroom should be a place where every student feels well.']],
          ['Weekends and Vacations', ['Animals need care every day, not just on school days. Someone has to take the pet home over weekends and long vacations. Not every family is able to do that, and moving a small animal back and forth can be stressful for it.']],
          ['Noise and Cost', ['Some pets are busy at night and noisy during the day. Pet food, cages, and trips to the veterinarian can cost a lot of money. Teachers sometimes have to pay for these things themselves.', 'There are other ways to learn about animals, such as visiting a zoo or a nature center.']]] }],
      keywords: ['responsib', 'feed', 'water', 'clean', 'cage', 'science', 'observe', 'journal', 'calm', 'happy', 'shy', 'allerg', 'sneeze', 'weekend', 'vacation', 'noise', 'noisy', 'cost', 'money', 'veterinarian', 'zoo', 'guinea pig', 'hamster', 'fish'] }
  ];

  function sourcesHTML(t) {
    let n = 0, h = `<h1 class="ps-main">${t.title}</h1>`;
    t.sources.forEach((s, k) => {
      h += `<h2 class="ps-title">Source ${k + 1}: ${s.title}</h2>`;
      s.sections.forEach(([head, paras]) => {
        if (head) h += `<h3 class="ps-sub">${head}</h3>`;
        paras.forEach((p) => { n++; h += `<div class="ps-para"><span class="ps-n">${n}</span><p>${p}</p></div>`; });
      });
    });
    return h;
  }

  // ── automatic essay feedback (an ESTIMATE — Dad gets the full essay by email) ──
  const TRANSITIONS = ['first', 'second', 'third', 'also', 'another', 'for example', 'for instance', 'because', 'in addition', 'finally', 'in conclusion', 'to sum up', 'however', 'one reason', 'next', 'last', 'that is why', 'so', 'since', 'this shows'];
  function analyzeEssay(text, topic) {
    const raw = (text || '').replace(/\r/g, '');
    const paras = raw.split(/\n\s*\n|\n/).map((p) => p.trim()).filter((p) => p.split(/\s+/).length >= 3);
    const words = raw.trim() ? raw.trim().split(/\s+/).length : 0;
    const low = ' ' + raw.toLowerCase().replace(/\s+/g, ' ') + ' ';
    const sents = raw.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 2);
    const opinion = /\b(i think|i believe|in my opinion|i feel|should|should not|shouldn't|i agree|i disagree)\b/.test(low);
    const trans = TRANSITIONS.filter((t) => low.includes(' ' + t + ' ') || low.includes(' ' + t + ',')).length;
    const lastP = (paras[paras.length - 1] || '').toLowerCase();
    const conclusion = paras.length >= 2 && /(in conclusion|to sum up|that is why|this is why|so,|for these reasons|in the end|all in all|should|i think|i believe)/.test(lastP);
    const srcMention = (low.match(/source ?[12]|source one|source two|the article|the author|according to/g) || []).length;
    const facts = topic.keywords.filter((k) => low.includes(k)).length;
    const caps = sents.length ? sents.filter((s) => /^[“"(]?[A-Z0-9]/.test(s)).length / sents.length : 0;
    const ends = raw.trim() ? /[.!?”"]$/.test(raw.trim()) : false;
    const lowerI = (raw.match(/(^|\s)i(\s|')/g) || []).length;
    const avgLen = sents.length ? words / sents.length : 0;

    let org = 0; if (opinion) org++; if (paras.length >= 3) org++; else if (paras.length === 2) org += 0.5; if (trans >= 2) org++; if (conclusion) org++;
    let ev = 0; ev += Math.min(2, facts >= 5 ? 2 : facts >= 2 ? 1 : 0); if (srcMention >= 1) ev++; if (/\bbecause\b|\bfor example\b|\bfor instance\b/.test(low)) ev++;
    let conv = 0; if (caps >= 0.85 && ends) conv++; if (lowerI === 0 && avgLen > 0 && avgLen < 25) conv++;
    if (words < 40) { org = Math.min(org, 1); ev = Math.min(ev, 1); conv = Math.min(conv, 1); }
    else if (words < 90) { org = Math.min(org, 3); ev = Math.min(ev, 2); }
    org = Math.round(org); ev = Math.min(4, Math.round(ev));

    const tips = [];
    tips.push(opinion ? '✅ You clearly told your opinion.' : '➕ Start with a clear opinion sentence, like “I think … should …”.');
    tips.push(paras.length >= 3 ? `✅ You wrote ${paras.length} paragraphs.` : `➕ Use at least 3 paragraphs: introduction, reasons, and conclusion (you have ${paras.length}).`);
    tips.push(facts >= 3 || srcMention ? '✅ You used information from the sources.' : '➕ Use facts or ideas from the sources, like “Source 1 says …”.');
    tips.push(trans >= 2 ? '✅ You used linking words to connect your ideas.' : '➕ Use linking words such as “First,” “Another reason,” “For example,” and “In conclusion.”');
    tips.push(conclusion ? '✅ Your ending connects to your opinion.' : '➕ End with a conclusion that repeats your opinion in new words.');
    tips.push(conv >= 2 ? '✅ Capitals and end marks look good.' : '➕ Check that every sentence starts with a capital letter and ends with a period, question mark, or exclamation point' + (lowerI ? ', and write “I” as a capital letter.' : '.'));
    if (words < 120) tips.push(`➕ Your essay has ${words} words. Try to explain each reason with more details (aim for 150+ words).`);
    return { words, paragraphs: paras.length, org, ev, conv, total: org + ev + conv, tips };
  }

  function buildTest(seed) {
    R = mulberry32(seed >>> 0);
    const t = TOPICS[Math.floor(R() * TOPICS.length)];
    R = Math.random;
    const item = {
      id: 0, type: 'essay', set: 'W', topic: 'Opinion Writing', std: 'W.3.1', points: 10, topicId: t.id,
      stem: `<p>Write an essay in which you give your opinion about ${t.question}. Use information from the sources in your essay.</p>
        <p>Manage your time carefully so that you can</p><ul><li>read the sources;</li><li>plan your response;</li><li>write your response; and</li><li>revise and edit your response.</li></ul>
        <p>Be sure to include</p><ul><li>an introduction;</li><li>support for your opinion using information from the sources; and</li><li>a conclusion that is related to your opinion.</li></ul>
        <p>Your response should be in the form of a multiparagraph essay. Write your response in the space provided.</p>`,
      score: (r) => analyzeEssay(r && r.text, t).total,
      check: (r) => analyzeEssay(r && r.text, t).total >= 8,
      analyze: (r) => analyzeEssay(r && r.text, t),
      answerText: (r) => (r && r.text) || '(no essay)',
      correctText: 'Scored with the opinion-writing rubric: Organization (0–4), Evidence (0–4), Conventions (0–2).',
      explanation: 'A top-scoring essay states a clear opinion in the introduction, gives at least two reasons with facts from BOTH sources (“Source 1 says…”), uses linking words, has a conclusion that matches the opinion, and has correct capitals, end marks and spelling.'
    };
    return { items: [item], sets: { W: { html: sourcesHTML(t), wide: true } }, topic: t };
  }

  window.STATE_TEST_BANKS = window.STATE_TEST_BANKS || {};
  window.STATE_TEST_BANKS['g3-ela-writing'] = { key: 'g3-ela-writing', title: 'Grade 3 ELA Writing Practice Test', subject: 'state-test-ela-writing', grade: 'grade3', kind: 'passages', buildTest, analyzeEssay, _data: { TOPICS } };
})();
