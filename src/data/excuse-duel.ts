/**
 * Excuse Duel situations. Each day plays 3 situations, picked by a seeded
 * shuffle (see the page). Append only; reordering changes past days.
 * score: how believable the excuse is, 0–100. react: what the listener says.
 */
export interface Excuse { text: string; score: number; react: string }
export interface Situation { emoji: string; who: string; setup: string; excuses: [Excuse, Excuse, Excuse] }

export const SITUATIONS: Situation[] = [
  {
    emoji: '⏰📞', who: 'Your boss', setup: 'You are 40 minutes late for work. Your boss is calling.',
    excuses: [
      { text: 'The minibus driver stopped to greet every relative on the route.', score: 82, react: '“…Yes, that happens. Hurry up.”' },
      { text: 'A goat sat on my car and refused to move.', score: 31, react: '“A goat. On your car. Sure.”' },
      { text: 'I was early for tomorrow and had to go back.', score: 4, react: '“Please come to my office.”' },
    ],
  },
  {
    emoji: '📚🐕', who: 'Your teacher', setup: 'You did not do your homework. The teacher is walking to your desk.',
    excuses: [
      { text: 'The power was off all evening and my phone died at the last question.', score: 86, react: '“Load-shedding again? Bring it tomorrow.”' },
      { text: 'My dog ate it.', score: 12, react: '“You don’t have a dog.”' },
      { text: 'I did it in my head. Ask me anything.', score: 23, react: '“Fine. Question 4, out loud.”' },
    ],
  },
  {
    emoji: '🎂😬', who: 'Your best friend', setup: 'You forgot your best friend’s birthday. They just sent “👀”.',
    excuses: [
      { text: 'I was planning something big. Now the surprise is ruined, thanks.', score: 58, react: '“…Okay what is it then?”' },
      { text: 'My phone changed time zones and skipped your day.', score: 14, react: '“You live in Lusaka.”' },
      { text: 'I didn’t forget. I was waiting for midnight in your honour, but in reverse.', score: 7, react: '“Blocked.”' },
    ],
  },
  {
    emoji: '🍲🏃', who: 'Your mum', setup: 'Mum asked you to watch the pot. The food is burnt.',
    excuses: [
      { text: 'The stove is too strong. I turned it down and it went up by itself.', score: 41, react: '“Hmm. Stir the next one.”' },
      { text: 'I was studying and lost track of time.', score: 74, react: '“Studying what, TikTok?” (She still forgives you.)' },
      { text: 'It’s not burnt. It’s smoked. It’s a new style.', score: 18, react: '“You will eat the smoked style, then.”' },
    ],
  },
  {
    emoji: '💸📱', who: 'Your friend', setup: 'You owe a friend K200 and said you’d pay last week.',
    excuses: [
      { text: 'Payday got moved. I’ll send it on Friday, promise.', score: 79, react: '“Friday. I’m setting a reminder.”' },
      { text: 'I sent it, but it must be stuck in the network.', score: 33, react: '“Send me the screenshot then.”' },
      { text: 'I invested it for you. You’re welcome.', score: 9, react: '“In what?!”' },
    ],
  },
  {
    emoji: '🌧️🧑‍🏫', who: 'Your lecturer', setup: 'You missed the 8 AM lecture. The lecturer asks why.',
    excuses: [
      { text: 'The rain flooded the road and buses weren’t running.', score: 84, react: '“Yes, I saw the news. Get the notes.”' },
      { text: 'My alarm is on a different religion and doesn’t work on weekdays.', score: 6, react: '“That’s not how alarms work.”' },
      { text: 'I came, but I sat at the back and became invisible.', score: 15, react: '“I take attendance by name.”' },
    ],
  },
  {
    emoji: '🍰🫣', who: 'Your sister', setup: 'The last piece of cake is gone. Your sister is asking questions.',
    excuses: [
      { text: 'Dad ate it. I saw him.', score: 47, react: '“I’ll ask Dad.” (Dad was at work.)' },
      { text: 'It was going stale. I saved it from the bin.', score: 52, react: '“So you admit it.”' },
      { text: 'What cake?', score: 20, react: '“You have icing on your nose.”' },
    ],
  },
  {
    emoji: '🎮⏳', who: 'Your partner', setup: 'You said “5 more minutes” of gaming. It has been 2 hours.',
    excuses: [
      { text: 'The game had no save point. I would have lost everything.', score: 71, react: '“Every time…” (They know it’s true.)' },
      { text: 'They were game minutes. Game minutes are longer.', score: 16, react: '“The TV is going in the cupboard.”' },
      { text: 'I was playing for us. I was winning for our family.', score: 24, react: '“Our family needs you to wash the plates.”' },
    ],
  },
  {
    emoji: '🚗💥', who: 'Your dad', setup: 'You borrowed Dad’s car. There is a new scratch.',
    excuses: [
      { text: 'Someone hit it in the shop car park and drove off.', score: 66, react: '“Did you get the number plate?”' },
      { text: 'That scratch was always there. You just never looked.', score: 22, react: '“I wash this car every Sunday.”' },
      { text: 'It’s a racing stripe. It makes it faster.', score: 5, react: '“You’re walking from now on.”' },
    ],
  },
  {
    emoji: '📱🙈', who: 'Your group chat', setup: 'You left everyone “on read” for three days.',
    excuses: [
      { text: 'I had no data. Bundles finished.', score: 88, react: '“Same, honestly.”' },
      { text: 'I was on a digital detox. Very spiritual.', score: 35, react: '“You posted a status yesterday.”' },
      { text: 'I replied in my mind.', score: 10, react: '“Removed from group.”' },
    ],
  },
  {
    emoji: '👔☕', who: 'Your manager', setup: 'You fell asleep in a meeting. Everyone is looking at you.',
    excuses: [
      { text: 'Sorry, I was closing my eyes to focus on what you said.', score: 37, react: '“So what did I say?”' },
      { text: 'Baby kept me up all night.', score: 81, react: '“Ah, I remember those days. Coffee?”' },
      { text: 'I was dreaming of a solution. I almost had it.', score: 21, react: '“Then dream on your own time.”' },
    ],
  },
  {
    emoji: '🎉📵', who: 'Your cousin', setup: 'You missed your cousin’s wedding. They are not happy.',
    excuses: [
      { text: 'My transport broke down halfway. I was stuck for hours.', score: 77, react: '“You could have called!” (They forgive you later.)' },
      { text: 'I thought it was next Saturday.', score: 54, react: '“It was on the invite in BOLD.”' },
      { text: 'I was there. I was at the back. Very quiet.', score: 8, react: '“We have 400 photos. You are in none.”' },
    ],
  },
  {
    emoji: '🧹😴', who: 'Your housemate', setup: 'It was your turn to clean. The kitchen is a mess.',
    excuses: [
      { text: 'I was going to do it tonight. I’m starting right now.', score: 69, react: '“I’ll watch.”' },
      { text: 'I cleaned it, then you messed it up again.', score: 26, react: '“I was away all weekend.”' },
      { text: 'Germs are good for the immune system.', score: 12, react: '“Then you can eat off that plate.”' },
    ],
  },
  {
    emoji: '⚽🤕', who: 'Your coach', setup: 'You missed football practice for the third time.',
    excuses: [
      { text: 'I twisted my ankle and was resting it.', score: 72, react: '“Show me on Thursday.”' },
      { text: 'I was training on my own. Secret technique.', score: 28, react: '“Show me the technique.”' },
      { text: 'I was saving my energy for the final.', score: 19, react: '“There’s no final. We’re out.”' },
    ],
  },
  {
    emoji: '🛒🥚', who: 'Your mum', setup: 'Mum sent you to buy eggs. You came back with snacks only.',
    excuses: [
      { text: 'The shop had no eggs. I bought this so the trip wasn’t wasted.', score: 63, react: '“Then go to the other shop.”' },
      { text: 'The eggs looked sad. I didn’t want to bring sadness home.', score: 9, react: '“Go. Now.”' },
      { text: 'I forgot. Sorry, Mum.', score: 76, react: '“At least you’re honest. Go back.”' },
    ],
  },
  {
    emoji: '💻🔥', who: 'Your team', setup: 'The report is due today. You have not started it.',
    excuses: [
      { text: 'My laptop crashed and I lost the draft.', score: 61, react: '“Didn’t it save to the cloud?”' },
      { text: 'I’ve done the hard part, the thinking. Now just the typing.', score: 34, react: '“So… nothing?”' },
      { text: 'I need one more day to make it perfect.', score: 70, react: '“Fine. Tomorrow by 10.”' },
    ],
  },
  {
    emoji: '🎤🙊', who: 'Your church choir', setup: 'You missed choir practice and the concert is Sunday.',
    excuses: [
      { text: 'I had a sore throat and didn’t want to give it to everyone.', score: 83, react: '“Thank you for thinking of us. Drink honey and lemon.”' },
      { text: 'I practised in the shower. Very good acoustics.', score: 29, react: '“Then sing the high part now.”' },
      { text: 'I am a soloist. I practise alone.', score: 11, react: '“You are a tenor in the back row.”' },
    ],
  },
  {
    emoji: '🐔🌅', who: 'Your neighbour', setup: 'Your rooster woke the whole street at 3 AM.',
    excuses: [
      { text: 'He’s new and doesn’t know the time yet. I’m training him.', score: 64, react: '“Train him faster.”' },
      { text: 'That wasn’t my rooster. Mine has a different accent.', score: 17, react: '“There is only one rooster on this street.”' },
      { text: 'He was warning us about something. Did anything happen?', score: 22, react: '“Yes. I lost three hours of sleep.”' },
    ],
  },
  {
    emoji: '📞💔', who: 'Your date', setup: 'You didn’t reply to “Are we still on for tonight?” and missed the date.',
    excuses: [
      { text: 'My phone fell in water. I only got it working now.', score: 67, react: '“…Okay. Same place tomorrow?”' },
      { text: 'I got nervous and hid under the blanket.', score: 49, react: '“That’s kind of cute. Tomorrow, though.”' },
      { text: 'I was there. You must have gone to the wrong place.', score: 13, react: '“I sent you a pin.”' },
    ],
  },
  {
    emoji: '🎒🏫', who: 'The school gate guard', setup: 'You are trying to sneak in 20 minutes after the bell.',
    excuses: [
      { text: 'My little brother was sick, I had to take him to the clinic first.', score: 85, react: '“Go in quietly.”' },
      { text: 'I’ve been here the whole time. I was outside for fresh air.', score: 24, react: '“With your bag on?”' },
      { text: 'I am the new teacher.', score: 3, react: '“You are wearing the uniform.”' },
    ],
  },
  {
    emoji: '🍽️🙅', who: 'Your grandma', setup: 'You didn’t finish Grandma’s food. She looks hurt.',
    excuses: [
      { text: 'It was so good I ate too fast and got full early.', score: 80, react: '“Take the rest home in a container.”' },
      { text: 'I’m on a diet.', score: 30, react: '“A diet? Look at you! Eat!”' },
      { text: 'I’m saving room for more later.', score: 55, react: '“Good. I’ll make more.”' },
    ],
  },
  {
    emoji: '🚕⌛', who: 'Your friends', setup: 'You said “I’m on my way”. You are still in the shower.',
    excuses: [
      { text: 'There’s bad traffic on the main road.', score: 73, react: '“Okay, we’ll order for you.”' },
      { text: 'I’m on my way… in spirit.', score: 14, react: '“Your spirit has been on its way for an hour.”' },
      { text: 'I had to go back for my wallet.', score: 68, react: '“Classic. Hurry.”' },
    ],
  },
  {
    emoji: '🐈📺', who: 'Your landlord', setup: 'The landlord heard a cat. Pets are not allowed.',
    excuses: [
      { text: 'That was the TV. I watch a lot of cat videos.', score: 46, react: '“Very loud cat videos.”' },
      { text: 'I’m looking after it for a friend, just for the weekend.', score: 62, react: '“Monday it’s gone.”' },
      { text: 'What cat? I don’t hear a cat.', score: 15, react: '(The cat walks past.)' },
    ],
  },
  {
    emoji: '🧾😅', who: 'Your partner', setup: 'Your partner found a big shoe receipt from this week.',
    excuses: [
      { text: 'They were on sale. I actually saved money.', score: 57, react: '“How much did we ‘save’?”' },
      { text: 'They’re for an interview. They’re an investment.', score: 51, react: '“What interview?”' },
      { text: 'That’s not my receipt. It just appeared in my bag.', score: 8, react: '“It has your name on it.”' },
    ],
  },
  {
    emoji: '🏋️🍟', who: 'Your gym buddy', setup: 'You skipped the gym and your buddy saw you at a chip shop.',
    excuses: [
      { text: 'It was my cheat day. I earned it.', score: 65, react: '“Cheat day was Saturday.”' },
      { text: 'I was carbo-loading for tomorrow.', score: 39, react: '“Tomorrow is rest day.”' },
      { text: 'I was buying them for someone else.', score: 21, react: '“You were eating them.”' },
    ],
  },
  {
    emoji: '📦🎁', who: 'Your friend', setup: 'You borrowed a friend’s speaker a month ago and haven’t returned it.',
    excuses: [
      { text: 'I keep forgetting. I’ll bring it tomorrow.', score: 74, react: '“Bring the charger too.”' },
      { text: 'My cousin borrowed it from me. I’m getting it back.', score: 53, react: '“Your cousin has my speaker?!”' },
      { text: 'I thought it was a gift.', score: 11, react: '“It was not a gift.”' },
    ],
  },
  {
    emoji: '🌙📱', who: 'Your parents', setup: 'You came home at midnight. Curfew was 10 PM.',
    excuses: [
      { text: 'The taxi had a flat tyre and we waited for a new one.', score: 70, react: '“Why didn’t you call?”' },
      { text: 'The clock at my friend’s house is two hours slow.', score: 19, react: '“And your phone?”' },
      { text: 'I was home at 10. I was standing outside thinking about life.', score: 6, react: '“Grounded.”' },
    ],
  },
  {
    emoji: '🧑‍💼📧', who: 'A client', setup: 'You promised an email by Monday. It’s Wednesday.',
    excuses: [
      { text: 'I sent it Monday. Let me resend in case it went to spam.', score: 59, react: '“Thanks, got it now.”' },
      { text: 'We had a power outage at the office for two days.', score: 78, react: '“Understood. Is it ready now?”' },
      { text: 'Wednesday is the new Monday.', score: 5, react: '“We are looking at other suppliers.”' },
    ],
  },
  {
    emoji: '🎓📉', who: 'Your parents', setup: 'Your test results came back. They are… not great.',
    excuses: [
      { text: 'The whole class did badly. The test was much harder than the syllabus.', score: 68, react: '“We will ask the teacher.”' },
      { text: 'I was sick on the day of the test.', score: 60, react: '“You said you felt fine.”' },
      { text: 'The marker doesn’t like my handwriting.', score: 27, react: '“Nobody likes your handwriting.”' },
    ],
  },
  {
    emoji: '🍌🐒', who: 'Your roommate', setup: 'Your roommate’s bananas are gone. All of them.',
    excuses: [
      { text: 'They were getting brown. I made banana bread. Want some?', score: 72, react: '“…Yes, I do want some.”' },
      { text: 'A monkey came through the window.', score: 14, react: '“We live in town.”' },
      { text: 'I thought they were mine.', score: 45, react: '“You don’t buy bananas.”' },
    ],
  },
  {
    emoji: '🛵📦', who: 'A customer', setup: 'You’re delivering a parcel. It’s two hours late.',
    excuses: [
      { text: 'The road was closed, I had to go the long way.', score: 80, react: '“Okay, thank you for bringing it.”' },
      { text: 'Your address isn’t on the map. I found you by asking.', score: 66, react: '“Yes, everyone says that.”' },
      { text: 'Your parcel wanted to see the city first.', score: 7, react: '“One star.”' },
    ],
  },
  {
    emoji: '🧑‍⚕️💊', who: 'Your doctor', setup: 'You stopped taking your medicine after three days.',
    excuses: [
      { text: 'I felt better, so I thought I was finished.', score: 82, react: '“Very common. But finish the course, please.”' },
      { text: 'The pills were too big to swallow.', score: 50, react: '“I can give you syrup.”' },
      { text: 'I gave them to my brother. He looked sicker.', score: 12, react: '“Please don’t do that.”' },
    ],
  },
  {
    emoji: '📸🙃', who: 'Your friend', setup: 'You posted a photo where you look great and your friend looks terrible.',
    excuses: [
      { text: 'I didn’t notice! I’ll take it down now.', score: 77, react: '“Thank you. Delete it from the cloud too.”' },
      { text: 'It’s artistic. Candid is the new style.', score: 25, react: '“My eyes are half closed.”' },
      { text: 'You look great in it! It’s the lighting.', score: 33, react: '“Then post one where YOU look like that.”' },
    ],
  },
  {
    emoji: '🎁🏷️', who: 'Your aunt', setup: 'Your aunt sees her gift to you being sold online.',
    excuses: [
      { text: 'I loved it so much I bought a second one. That’s the spare.', score: 26, react: '“Same scratch on the side?”' },
      { text: 'My account got hacked.', score: 20, react: '“The hacker took photos in your bedroom?”' },
      { text: 'It didn’t fit, so I wanted someone to really use it.', score: 64, react: '“…You could have told me.”' },
    ],
  },
  {
    emoji: '⛽🚗', who: 'Your friend', setup: 'You borrowed your friend’s car and returned it on empty.',
    excuses: [
      { text: 'The fuel station was closed, I’ll give you money for it.', score: 75, react: '“Send it now.”' },
      { text: 'It was on empty when I got it.', score: 23, react: '“I filled it the morning I gave it to you.”' },
      { text: 'I was testing how far it can go. Good news: far.', score: 10, react: '“Never again.”' },
    ],
  },
  {
    emoji: '🎂🕯️', who: 'Your colleague', setup: 'Everyone signed the birthday card except you. The party is now.',
    excuses: [
      { text: 'I wanted to give you my own card. It’s in my car.', score: 56, react: '“Aww! Go get it!” (You don’t have one.)' },
      { text: 'I didn’t know! Nobody told me.', score: 67, react: '“It was in the group chat…” (Maybe they didn’t.)' },
      { text: 'I signed it in invisible ink.', score: 9, react: '“Very funny.”' },
    ],
  },
];
