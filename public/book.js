/* THE AUDIOBOOK — Dojo Dispatch / SF6 (written Nov 12, 2026; wired into the source, not built or pushed)
   "The Book of the Fight": six true stories from the history of fighting
   games. History only: dates, people and what happened, told for someone who
   plays. The reader and this file sit in /public and are loaded from the
   layout; src/components/BookBridge.tsx sets window.DOJO. When Pro goes live,
   page.tsx needs one listener for the "dojo:paywall" event to open the paywall.
   First chapter free. Narrator: Essie. */
window.AUDIOBOOK = {
  app: "sf6", book: "The Book of the Fight", narrator: "Essie", taste: "Two Buttons and a Punching Bag",
  blurb: "Six true stories from the history of fighting games. The first is yours.",
  /* Until Dojo Pro can actually be bought (a real RevenueCat key), every chapter is open, the same rule the Sensei wall follows. */
  premium: function(){ try{ var d=window.DOJO; return !d || !d.billingLive || !!d.pro; }catch(e){ return true; } },
  wall: function(){ try{ window.dispatchEvent(new CustomEvent("dojo:paywall",{detail:{reason:"book"}})); }catch(e){} },
  theme: { accent:"#e8553a", ink:"#f1ece4", dim:"#9b948a", bg:"#0b0b0d", panel:"#17171b", line:"rgba(232,85,58,.3)", font:"Georgia,serif", body:"Georgia,serif" },
  art: function(n){ return "art/book-"+n.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+".jpg"; },
  audio: {},
  chapters: {

"Two Buttons and a Punching Bag": { t: "The First Street Fighter", p: [
"In the summer of 1987, a new machine appeared in arcades in Japan and America. It was larger than the cabinets around it. Where the buttons should have been, it had two big rubber pads, one for punching and one for kicking. You did not press them. You hit them, and the harder you hit, the harder your character struck.",
"The game was called Street Fighter, and it was made by a company in Osaka named Capcom. You played a young martial artist in a white uniform, travelling the world to fight ten opponents, one after another. If a second player put in a coin, they got the same character in a different colour. Nobody thought of the second player as the main event.",
"The pads were a disaster. Players wanted the strongest attack every time, so they punched as hard as they could. The pads broke. Players hurt their hands. Arcade owners complained. Capcom sent out a kit to replace the two pads with six ordinary buttons, three for punches and three for kicks, in light, medium and heavy.",
"That fix, made to stop people injuring themselves, became the layout of the whole genre. Six buttons in two rows of three is still how the game is played, nearly forty years on.",
"The other thing the first game had was a secret. Your fighter could throw a ball of fire from his hands, or leap into the air with a rising punch, or spin across the screen with a kick. But nothing on the cabinet told you how. You had to roll the stick through a quarter of a circle and press at just the right instant.",
"In that first game it hardly ever worked. The timing was harsh. But when it did, the move took off nearly a third of an opponent's life in one hit. Players passed the motions to each other like rumours. To get one out felt less like playing a game than like being let in on something.",
"Street Fighter was a modest success and was soon forgotten. Its two designers left Capcom for a rival, where they went on to make another famous line of fighting games. That might have been the end of it.",
"But the pieces were on the table. There were six buttons, and special moves done with a motion of the stick. There was a fighter in white who throws fire. Four years later, a different team at the same company picked them up, and made the most important arcade game since the days of Pac-Man. That is the next chapter."
]},

"The World Warrior": { t: "1991", p: [
"Street Fighter Two arrived in arcades in the spring of 1991, and within a year it had changed what an arcade was.",
"The idea behind it was simple. The first game had one playable fighter. This one had eight, and each was wholly different. There was a sumo wrestler, a soldier with a flat-top haircut, and a green creature from the jungle who gave off electricity. There was a yoga master whose arms stretched across the screen. And there was a young woman from China with a lightning kick, the first woman anyone had been able to choose in a game like this.",
"Each had their own moves, their own speed and reach, and their own strengths and weaknesses. Choosing a fighter was choosing a way to play. Nobody had seen that before.",
"And the game was really about the second player. You could play alone against the machine. But at any moment someone could walk up, drop in a coin, and challenge you. The winner stayed on. The loser paid again or went to the back of the line. A good player could hold a machine for an hour on a single coin while a crowd formed behind.",
"Arcades had been fading. Home consoles had caught up with them. Street Fighter Two gave people a reason to leave the house, because the thing it offered was other people. Owners lined up four and six machines in a row. Lines of coins sat along the bottom of the screen, each one a player's place in the queue.",
"Capcom sold tens of thousands of cabinets, then released an improved version, and then another. When the game came to a home console the next year, it sold more than six million copies and helped decide which machine families bought.",
"It was also, quite quickly, copied. Within two years there were dozens of fighting games in every arcade. One of them, made in Chicago with filmed actors and a great deal of blood, caused hearings in the United States Senate and led to age ratings on games.",
"But the grammar was set in 1991, and it has barely changed. Two fighters face each other from the side. Each has a bar of life at the top of the screen, and the best of three rounds wins. If you have ever played a fighting game of any kind, you have played a descendant of that cabinet."
]},

"The Bug That Became the Game": { t: "How Combos Were Discovered", p: [
"The most important feature of Street Fighter Two was not designed. It was a mistake that the designers noticed, shrugged at, and left in.",
"While the game was being made, the lead producer, Noritaka Funamizu, was testing a bonus stage in which you smash up a car. He noticed something odd. If he pressed a second attack at exactly the right moment during the first, the first move's animation would cut short and the second would come out at once. The two hits landed so close together that the car had no time to react between them.",
"He realised it would work on an opponent as well. Two or three attacks could be chained so that if the first one hit, the rest could not be blocked. But the timing was extremely tight, a matter of a few sixtieths of a second. He assumed that hardly anyone would ever manage it. It seemed a harmless quirk, so it stayed.",
"Players found it within weeks. They found that it could be done reliably, with practice. They gave it a name, the combo. Within months, the ability to land one was what separated a serious player from a casual one.",
"It changed the whole feel of the game. Before, a fight was an exchange of single blows, like fencing. Now a single opening could be turned into a string of five or six hits. A good player was a player who, given one chance, took everything it offered.",
"When Capcom made the next version, they kept the bug on purpose. A later one put a counter on the screen, so the game itself announced, three hit combo. Every fighting game since has been built around the idea, and some let a string run to dozens of hits.",
"The technical name for what Funamizu found is cancelling. It means cutting one move short with another. It is still the foundation. Nearly everything an advanced player does in a modern game, including the one this app is about, is a form of it.",
"There is a lesson in it that designers often repeat. The players will always find more in a game than its makers put there. The best thing in Street Fighter Two was put in by accident. The makers recognised it as a gift, and had the sense to leave it alone."
]},

"Frames": { t: "The Sixtieth of a Second", p: [
"If you spend any time around people who play fighting games seriously, you will hear them talk about frames. They say that one move is plus two, and another is minus six, and a third is seven frames on startup. It sounds like a private language. It is really just counting.",
"A game draws the screen sixty times a second. Each of those pictures is a frame, and it lasts about seventeen thousandths of a second. Everything in a fighting game happens in whole frames. No move can be faster than one.",
"Every attack has three parts. First is the startup, the frames in which the fighter is winding up and nothing has hit yet. Then come the active frames, when the fist or foot can actually connect. Last is the recovery, when the limb is being pulled back and the fighter can do nothing else.",
"A quick jab might start in four frames. A heavy kick might take twelve. That difference of eight frames is about an eighth of a second, and it decides which one lands when two players press at once. The faster move wins.",
"The numbers that players quote most are about what happens afterwards. When your attack is blocked, both of you are briefly frozen, you in recovery and your opponent in the stagger of blocking. If you come out of it first, the move is called plus, and you may attack again before they can. If they come out first, it is minus. And if it is minus by more frames than their fastest attack needs, they can hit you for free. Players say that move is unsafe.",
"For years this was secret knowledge. In the 1990s nobody outside the developers had the numbers. Players worked them out by feel, over thousands of matches, and argued about them. Then guidebooks began to print them. Now the games show them on the screen in training mode, and a companion app like this one puts them in a table.",
"It may seem to take the life out of it, but the opposite is true. Human reaction time to something seen is about a fifth of a second, which is twelve frames or so. A great deal of what happens in a match is faster than that. So players cannot simply react. They have to know in advance what is safe and what is not, and guess what the other person will do. The numbers tell them where the guessing has to start.",
"A good player has the frame data by heart and does not think about it during a match, as a pianist does not think about the names of the notes. What they are attending to is the other person. Frame data is only the common ground the two of them are standing on."
]},

"Thirty-Seven": { t: "The Most Famous Minute in Fighting Games", p: [
"On the first of August 2004, in a hall at a university in California, two men sat down side by side to play one of the last matches of the tournament. What happened in the next minute is known to players all over the world simply as Moment Thirty-Seven.",
"The tournament was called Evolution. It had begun eight years earlier as forty people in an arcade, and had grown into the largest fighting game event in the world. The game was the third Street Fighter. The players were Daigo Umehara, from Japan, who was twenty-three and already a legend, and Justin Wong, an American of eighteen, known for patient, unbreakable defence.",
"That version of the game had a feature called the parry. If you tapped the stick toward your opponent at the exact instant their attack would land, you took no damage at all and could strike back at once. The window was about a sixth of a second for a single hit. It asked you to move toward a blow when every instinct said to pull back.",
"In the deciding moments, Daigo's fighter had almost no life left. One more touch of anything, even a blocked attack, would finish him. Justin had a special move stored up, a flurry of fifteen kicks delivered in about two seconds. Blocking it would still chip away that last sliver. He let it go. It was plainly the right play.",
"Daigo parried it. He parried all of it. He tapped forward fifteen times, each one inside its own tiny window, in a rhythm he had to begin before the move had even started. For the last kick he jumped, so as to parry it in the air and land in position. Then he hit back with a full combo, and won the round.",
"You can watch it. Someone in the crowd was filming. What you hear is two hundred people realising, kick by kick, what they are seeing. The noise builds from a murmur to a roar that drowns the game out. People are standing on chairs.",
"He went on to lose the grand final. Hardly anyone remembers that. The clip has been watched tens of millions of times, and it did more than any advertisement to show outsiders what these games could be. Both men are still competing, twenty years later, and still friends.",
"Daigo has said that he expected the move and had practised parrying it. So it was not luck. He had prepared for one particular moment, it came, and he did it with everyone watching. That is the skill the whole competitive scene is built around."
]},

"The Stick and the Pad": { t: "What You Hold in Your Hands", p: [
"The last chapter is about the object in your hands, and an argument that has gone on for thirty years.",
"The games were born in arcades, and an arcade cabinet has a stick. It is a short lever with a ball on top, worked with the left hand, and a row of buttons for the right. In Japan the cabinets were low, and players sat at them. The stick was loose and light, with a square gate inside, so that you could feel the corners.",
"When the games came home, they came to a controller held in two hands and worked with the thumbs. For a long time serious players would not use one. They bought heavy boxes that copied the arcade panel, and carried them to tournaments under their arms. The arcade stick was the mark of someone who meant it.",
"The reasoning was sound at the time. A whole hand on a lever can roll through a half circle more surely than a thumb. Buttons laid out flat can be pressed with four fingers at once.",
"Then some players began winning on ordinary controllers. In 2014 a French player known as Luffy won the largest tournament in the world using a pad from a console nearly twenty years old, plugged in through an adapter. Others have won on pads since. The argument that a pad could not compete was over.",
"A third kind of controller appeared after that. It has no stick at all, only buttons. There are four for the directions under the left hand, like the keys of a keyboard, and the usual attacks under the right. A button is either pressed or not, and it has no distance to travel. So a direction can be entered a little faster than any lever can be moved.",
"These caused a real dispute. On a stick you cannot hold left and right at once. With buttons you can, and games had never been told what to do about it. Tournament organisers had to write rules about it, and controller makers had to follow them.",
"Today, at the top of a major tournament, you will see all three side by side, and none of them clearly wins. The modern games also offer a simpler control scheme, with special moves on a single button, so that a newcomer can play at once. The old hands grumbled, and then some of them started using it. In the end the controller that suits your hands is the right one. The game is played against the person on the other side of the screen, on any of them."
]}

  }
};
