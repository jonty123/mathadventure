/* Grade 3 ELA Reading — extra EDITING essays (4 highlighted words/phrases each).
   ORIGINAL writing for Learning Adventure. Markup: [[shown|*correct|other|other]] — the shown text is the
   (possibly wrong) word in the essay; the option starting with * is correct. */
(function () {
  const X = (window.G3_READING_EXTRA = window.G3_READING_EXTRA || { LIT: [], INFO: [], EDIT: [] });
  X.EDIT = X.EDIT || [];
  X.EDIT.push(
    { id: 'washington', paras: [
      'Mount Washington in New Hampshire is the tallest mountain in the northeastern United States. It is 6,288 feet high. Every year, thousands of people [[climbs|*climb|climbing|climbed up]] it, drive up it, or ride a train to the top.',
      'The weather on Mount Washington can change very quickly. A sunny morning can turn into a cold, foggy afternoon. In 1934, scientists at the top measured a wind gust of 231 miles per hour. That was [[more stronger|*stronger|strongest|most strong]] than any wind anyone had measured on land before.',
      'Hikers must be careful. They should bring warm clothes, [[because|*even though|so that|until]] it is summer. They should also check the weather report before they start.',
      'If you visit, you might see the clouds float [[passed|*past|pasted|pass]] you like smoke. It is a sight you will never forget.'] },
    { id: 'jackie', paras: [
      'Jackie Robinson was a talented athlete. In college, he played baseball, football, basketball, and [[ran|*track|running|runned]].',
      'In 1947, Jackie joined the Brooklyn Dodgers. He became the first Black player in modern Major League Baseball. Before that, Black players [[was|*were|is|be]] not allowed to play on the same teams as white players.',
      'Some fans and players were cruel to Jackie. He stayed calm and let his playing do the talking. That year, he [[win|*won|wins|winned]] the first Rookie of the Year award.',
      'Today, every Major League player wears the number 42 on April 15 to honor Jackie Robinson. His courage opened the door for [[much|*many|more|mostly]] players who came after him.'] },
    { id: 'sloths', paras: [
      'Sloths live high in the trees of the rain forests in Central and South America. They are famous for being the [[most slowest|*slowest|slower|more slow]] mammals on Earth.',
      'A sloth spends almost its whole life hanging upside down. It eats, sleeps, and even has babies while hanging from a branch. Its long, curved claws work [[liked|*like|likes|liking]] hooks.',
      'Moving slowly helps sloths save energy. It also helps them hide. Tiny green plants called algae grow on [[there|*their|they’re|thier]] fur, so sloths blend in with the leaves.',
      'Sloths come down to the ground only about once a week. On the ground they are clumsy, but in the water they are good [[swimmer|*swimmers|swiming|swimmed]].'] },
    { id: 'liberty', paras: [
      'The Statue of Liberty stands on an island in New York Harbor. It was a gift from the people of France to the people of the United States. It [[were|*was|is being|be]] finished in 1886.',
      'The statue is made of copper. When it was new, it was shiny and brown, like a penny. Over many years, the air and rain [[turn|*turned|turning|turns]] the copper a pale green color.',
      'Lady Liberty holds a torch in her right hand. In her left hand, she holds a tablet with the date July 4, 1776. That is the day the Declaration of Independence [[is|*was|be|were being]] signed.',
      'For many people who came to America by ship, the statue was the first thing they saw. It became a symbol of freedom and [[hopeful|*hope|hoping|hoped]].'] },
    { id: 'hummingbirds', paras: [
      'Hummingbirds are the smallest birds in the world. Some are not much bigger than a bumblebee. Their wings beat so fast that they make a humming sound. That [[is when|*is how|was if|is because]] they got their name.',
      'Hummingbirds are amazing fliers. They can hover in one place, fly backward, and even fly upside down for a moment. No other bird can do [[every of|*all of|each|much of]] these tricks.',
      'Hummingbirds need a lot of energy. They drink nectar from flowers [[but|*and|or|so]] eat tiny insects. Some hummingbirds visit hundreds of flowers in a single day.',
      'You can attract hummingbirds to your yard by planting bright red or orange flowers. [[Its|*It’s|Its’|It]] a treat to watch them zoom from bloom to bloom.'] },
    { id: 'owls', paras: [
      'Owls are birds that hunt at night. Their huge eyes help them see in very dim light. An owl cannot move its eyes, so it [[turn|*turns|turning|turned]] its whole head to look around.',
      'An owl can turn its head much farther than a person can. It can look almost all the way behind [[it’s|*its|it|its’]] back!',
      'Owls also have amazing hearing. Some owls can hear a mouse moving under the snow. They fly [[quiet|*quietly|quieter|quietest]] because the edges of their feathers are soft and fluffy.',
      'After an owl eats, it coughs up a small ball of fur and bones called a pellet. Scientists study pellets to learn [[who|*what|where|whose]] owls eat.'] },
    { id: 'apples', paras: [
      'Every fall, families across New England go apple picking. Orchards are full of trees heavy with red, green, and yellow [[apple|*apples|apple’s|appels]].',
      'The best apples are often at the top of the tree, [[wear|*where|were|ware]] they get the most sunlight. Pickers use long poles with baskets on the end to reach them.',
      'To pick an apple, roll it gently upward and twist. If it is ripe, it will come off the branch easily. If you pull too hard, you might [[brake|*break|broke|braking]] the branch.',
      'After picking, there are many tasty things to make. You can bake a pie, stir up some applesauce, or just [[crunching|*crunch|crunches|crunched]] into one right away.'] },
    { id: 'sharks', paras: [
      'Sharks have lived in the oceans for millions of years. There are more than 500 kinds of sharks. Some are as small as your hand, and [[other|*others|another|other’s]] are as long as a school bus.',
      'A shark’s skin feels smooth if you rub it one way and rough if you rub it the other way. That is [[so|*because|but|until]] it is covered in tiny, toothlike scales.',
      'Sharks lose teeth all the time, but new ones grow in to replace them. A shark may go through thousands of teeth [[at|*in|on|by]] its life.',
      'Many people are afraid of sharks, but shark attacks are very rare. In fact, people are a much bigger danger to sharks [[then|*than|that|thin]] sharks are to people.'] },
    { id: 'parkcleanup', paras: [
      'Last Saturday, my family and I volunteered at the Riverside Park cleanup. More than fifty people [[come|*came|comes|coming]] to help.',
      'We wore gloves and carried big trash bags. My little brother and I picked up bottle caps, wrappers, and an old sneaker. [[Me and my brother|*My brother and I|Me and him|My brother and me]] filled three whole bags!',
      'Some volunteers planted flowers near the playground. Others painted the benches. By noon, the park looked cleaner [[then|*than|that|them]] I had ever seen it.',
      'At the end of the day, the park ranger thanked everyone. She said we [[maked|*made|make|makes]] a big difference. I can’t wait to help again next year.'] },
    { id: 'rainforest', paras: [
      'Tropical rain forests are warm, wet forests that grow near the equator. They get rain almost every day. Some rain forests get more [[then|*than|that|them]] 100 inches of rain in a year.',
      'Rain forests are home to more kinds of plants and animals [[that|*than|as|so]] any other place on land. Monkeys, frogs, parrots, and jaguars all live there.',
      'The rain forest has layers, like the floors of a building. The tallest trees poke out above the top. Below them, the leafy canopy blocks most of the sunlight. The forest floor is dark and [[shadiest|*shady|shadow|shadier]].',
      'Many foods we eat first came from rain forests, [[likes|*such as|such|as if]] bananas and chocolate. That is one reason it is important to protect them.'] },
    { id: 'kites', paras: [
      'People have flown kites for more than two thousand years. The first kites were probably made in China. They [[was|*were|is|be]] made from silk and bamboo.',
      'Long ago, kites were not only toys. Some were used to send messages. Others [[help|*helped|helping|helps]] people measure distances.',
      'In 1752, Benjamin Franklin flew a kite during a storm to learn about [[lightening|*lightning|lighting|litening]]. This was very dangerous, and no one should ever try it!',
      'Today, people fly kites for fun at parks and beaches. Some kites are shaped like dragons, fish, or birds. [[There|*They|Their|Them]] fill the sky with color on windy days.'] }
  );
})();
