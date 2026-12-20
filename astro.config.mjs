import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Legacy bare tool URLs (pre-/tool/ move) and /games/ → /game/
const legacyToolSlugs = [
  'age-calculator',
  'favicon-generator',
  'font-generator',
  'image-compressor',
  'json-formatter',
  'password-generator',
  'pdf-merger',
  'picker-wheel',
  'qr-code-generator',
  'speed-test',
  'word-counter',
];

const legacyGameSlugs = [
  'aetherforge',
  'emoji-geography',
  'emoji-memory',
  'rock-paper-scissors',
  'word-scramble',
];

/** Final destinations for legacy slugs that were renamed after the /tool/ move. */
const finalToolPath = {
  'picker-wheel': '/tool/random-name-picker-wheel/',
};

/** @type {Record<string, { status: 301; destination: string }>} */
const redirects = Object.fromEntries([
  // Legacy slugs whose /tool/ URL later moved again point straight at the final page (no chains).
  ...legacyToolSlugs.map((slug) => [
    `/${slug}/`,
    { status: 301, destination: finalToolPath[slug] ?? `/tool/${slug}/` },
  ]),
  ['/games/', { status: 301, destination: '/game/' }],
  ...legacyGameSlugs.map((slug) => [
    `/games/${slug}/`,
    { status: 301, destination: `/game/${slug}/` },
  ]),

  // SEO slug moves
  ['/tool/file-beam/', { status: 301, destination: '/tool/wifi-file-transfer-online/' }],
  ['/tool/picker-wheel/', { status: 301, destination: '/tool/random-name-picker-wheel/' }],
  ['/tool/weather/', { status: 301, destination: '/tool/local-weather-7-day-forecast/' }],
]);

/** Pages with a known last-changed date, so search engines see fresh content in the sitemap. */
const sitemapLastmod = {
  '/game/emoji-court/': '2026-12-20',
  '/game/higher-or-lower-africa/': '2026-12-20',
  '/game/excuse-duel/': '2026-12-20',
  '/game/one-word-story/': '2026-12-20',
  '/game/guess-the-price-kwacha/': '2026-12-20',
};

// https://astro.build/config
export default defineConfig({
  site: 'https://zippywidgets.online',
  output: 'static',
  outDir: './dist',
  trailingSlash: 'always',
  redirects,
  integrations: [
    sitemap({
      serialize(item) {
        const lastmod = sitemapLastmod[new URL(item.url).pathname];
        if (lastmod) item.lastmod = lastmod;
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()]
  },
  build: {
    format: 'directory'
  }
});
