/** The daily party games, in launch order. Set live: true once a page exists. */
export interface PartyGame { href: string; icon: string; name: string; short: string; blurb: string; tags: string[]; color: string; live: boolean }

export const PARTY_GAMES: PartyGame[] = [
  { href: '/game/emoji-court/', icon: '⚖️', name: 'Emoji Court', short: 'Judge a silly emoji crime', blurb: 'A silly crime told in emoji every day. Weigh the evidence, pick guilty or not guilty and a sentence, then see if the Judge agrees. Send a jury link to see how your friends vote.', tags: ['Daily','Party','Funny'], color: '#f59e0b', live: true },
  { href: '/game/higher-or-lower-africa/', icon: '🌍', name: 'Higher or Lower: Africa', short: 'Which is bigger? Keep your streak', blurb: 'Which African city is bigger? Which country is larger? Guess higher or lower and keep your streak alive. One wrong answer ends the run.', tags: ['Daily','Quiz','Africa'], color: '#22c55e', live: true },
  { href: '/game/excuse-duel/', icon: '🙊', name: 'Excuse Duel', short: 'Pick the most believable excuse', blurb: 'You are late, the boss is calling. Pick the excuse most likely to work, and climb the believability meter. Share your best lines.', tags: ['Daily','Party','Funny'], color: '#a78bfa', live: true },
  { href: '/game/one-word-story/', icon: '📜', name: 'One Word Story', short: 'Build a story one word at a time', blurb: 'Pass the phone around and build a story one word at a time. Today’s opening line is the same for everyone. Read the chaos out loud at the end.', tags: ['Party','Pass & play'], color: '#38bdf8', live: true },
  { href: '/game/guess-the-price-kwacha/', icon: '💰', name: 'Guess the Price: Kwacha', short: 'What does it cost in Zambia?', blurb: 'How much does a loaf of bread cost in Zambia? Guess everyday prices in kwacha and see how close you get. Great for arguments with friends.', tags: ['Daily','Quiz','Zambia'], color: '#fbbf24', live: true },
];

export const OTHER_GAMES = [
  { href: '/game/wordle/', icon: '🔡', name: 'Letterlock' },
  { href: '/game/emoji-geography/', icon: '🗺️', name: 'Emoji Geography' },
  { href: '/game/sudoku/', icon: '🔢', name: 'Daily Sudoku' },
];
