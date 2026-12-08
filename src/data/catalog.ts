/**
 * Site catalogue: groups every tool (and its long-tail variant pages) for the
 * homepage, the /tool/ directory and the footer. Keep hrefs in sync with src/pages.
 */
export interface CatalogItem { href: string; icon: string; name: string; short: string }
export interface CatalogGroup { id: string; name: string; blurb: string; items: CatalogItem[] }

export const catalog: CatalogGroup[] = [
  {
    id: 'age', name: 'Age & dates', blurb: 'Your age in days, weeks and seconds, plus milestone birthdays.',
    items: [
      { href: '/tool/age-calculator/', icon: '🎂', name: 'How Many Days Old Am I?', short: 'Age in days, weeks and months' },
      { href: '/tool/10000-days-old-calculator/', icon: '🎉', name: '10,000 Days Old Calculator', short: 'Find your 10K-day birthday' },
      { href: '/tool/how-many-seconds-old-am-i/', icon: '⏱️', name: 'Seconds Old Calculator', short: 'Live counter + billion-second date' },
      { href: '/tool/how-many-weeks-old-am-i/', icon: '🍼', name: 'Weeks Old Calculator', short: 'Baby and adult age in weeks' },
      { href: '/tool/half-birthday-calculator/', icon: '🧁', name: 'Half Birthday Calculator', short: 'When is my half birthday?' },
    ],
  },
  {
    id: 'wheels', name: 'Wheels & random pickers', blurb: 'Fair, crypto-random spins for classrooms, giveaways and games.',
    items: [
      { href: '/tool/random-name-picker-wheel/', icon: '🎡', name: 'Random Name Picker Wheel', short: 'Spin to pick a name' },
      { href: '/tool/giveaway-winner-picker/', icon: '🏆', name: 'Giveaway Winner Picker', short: 'Fair raffle and contest draws' },
      { href: '/tool/team-generator-wheel/', icon: '👥', name: 'Random Team Generator', short: 'Split names into teams' },
      { href: '/tool/yes-or-no-wheel/', icon: '✅', name: 'Yes or No Wheel', short: 'A fair 50/50 answer' },
      { href: '/tool/random-number-wheel/', icon: '🔢', name: 'Random Number Wheel', short: 'Any range, dice, no repeats' },
      { href: '/tool/random-letter-wheel/', icon: '🔤', name: 'Random Letter Wheel', short: 'A–Z for word games' },
      { href: '/tool/what-to-eat-wheel/', icon: '🍕', name: 'What to Eat Wheel', short: 'Let the wheel pick dinner' },
      { href: '/tool/truth-or-dare-wheel/', icon: '🎭', name: 'Truth or Dare Wheel', short: 'Party game spinner' },
    ],
  },
  {
    id: 'social', name: 'Text & social', blurb: 'Fancy fonts, word counts and QR codes for your posts and profiles.',
    items: [
      { href: '/tool/font-generator/', icon: '✍️', name: 'Instagram Bio Fonts', short: '30 copy-and-paste styles' },
      { href: '/tool/word-counter/', icon: '📝', name: 'Word & Character Counter', short: 'Words, characters, limits' },
      { href: '/tool/qr-code-generator/', icon: '📷', name: 'QR Code Generator', short: 'Links, Wi-Fi, logo, colours' },
    ],
  },
  {
    id: 'files', name: 'PDF & images', blurb: 'Edit files privately, entirely in your browser. Nothing is uploaded.',
    items: [
      { href: '/tool/pdf-merger/', icon: '📑', name: 'PDF Merger', short: 'Combine PDFs into one' },
      { href: '/tool/pdf-page-editor/', icon: '✂️', name: 'PDF Page Editor', short: 'Reorder, rotate, delete pages' },
      { href: '/tool/jpg-to-pdf/', icon: '📄', name: 'JPG to PDF Converter', short: 'Images to a single PDF' },
      { href: '/tool/image-compressor/', icon: '🖼️', name: 'Image Compressor', short: 'Shrink JPG, PNG, WebP' },
    ],
  },
  {
    id: 'everyday', name: 'Everyday utilities', blurb: 'Quick answers for the things you check all the time.',
    items: [
      { href: '/tool/local-weather-7-day-forecast/', icon: '🌤️', name: 'Weather & 7-Day Forecast', short: 'Today, tomorrow and the week' },
      { href: '/tool/speed-test/', icon: '⚡', name: 'Internet Speed Test', short: 'Download, upload and ping' },
      { href: '/tool/password-generator/', icon: '🔐', name: 'Password Generator', short: 'Strong random passwords' },
      { href: '/tool/wifi-file-transfer-online/', icon: '📡', name: 'Wi-Fi File Transfer', short: 'Send files on the same network' },
    ],
  },
  {
    id: 'dev', name: 'For website owners', blurb: 'Small helpers for developers and site builders.',
    items: [
      { href: '/tool/json-formatter/', icon: '{ }', name: 'JSON Formatter', short: 'Format and convert JSON/CSV' },
      { href: '/tool/favicon-generator/', icon: '🎨', name: 'Favicon Generator', short: 'Logo to favicon.ico' },
    ],
  },
];

export const allCatalogItems = catalog.flatMap((g) => g.items);
