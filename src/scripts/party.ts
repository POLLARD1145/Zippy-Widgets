/**
 * Shared helpers for the daily party games (Emoji Court, Higher or Lower,
 * Excuse Duel, One Word Story, Guess the Price).
 * Daily content is deterministic from the UTC date; storage is namespaced,
 * versioned and parsed defensively; share cards are drawn locally on a canvas.
 */

const DAY_MS = 86_400_000;
/** Day 1 of the party games. Changing this renumbers every daily case. */
const LAUNCH_UTC = Date.UTC(2026, 11, 20);

/** 1-based day number since launch (UTC). */
export function dayNumber(now = new Date()): number {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.max(1, Math.floor((today - LAUNCH_UTC) / DAY_MS) + 1);
}

export function mulberry32(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(arr: readonly T[], rng: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Item for a given day: walks the pool in order and wraps when it runs out. */
export function dailyItem<T>(pool: readonly T[], day = dayNumber()): T {
  return pool[(day - 1) % pool.length];
}

/** Hours and minutes until the next UTC midnight, e.g. "5h 12m". */
export function timeToNextDay(now = new Date()): string {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const mins = Math.max(0, Math.ceil((next - now.getTime()) / 60000));
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

/* ── Storage ───────────────────────────────────────────────────────────── */

export function load<T>(key: string, fallback: T, valid?: (v: unknown) => boolean): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const v = JSON.parse(raw);
    if (v === null || typeof v !== typeof fallback) return fallback;
    if (valid && !valid(v)) return fallback;
    return v as T;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode or full */ }
}

export interface Streak { played: number; streak: number; best: number; last: number }

const isStreak = (v: unknown) => {
  const s = v as Streak;
  return [s.played, s.streak, s.best, s.last].every((n) => Number.isFinite(n) && n >= 0);
};

/** Records today's daily play once and returns the updated streak. */
export function recordDaily(ns: string, day = dayNumber()): Streak {
  const key = `${ns}:streak`;
  const s = load<Streak>(key, { played: 0, streak: 0, best: 0, last: 0 }, isStreak);
  if (s.last === day) return s;
  // Report to the shared game shell (top bar stats, games page badges).
  try {
    const zw = (window as unknown as { ZW?: { complete: (slug: string, o: { won: boolean }) => void } }).ZW;
    const slug = location.pathname.split('/').filter(Boolean).pop() ?? '';
    if (zw && slug) zw.complete(slug, { won: true });
  } catch { /* shell not loaded */ }
  s.streak = s.last === day - 1 ? s.streak + 1 : 1;
  s.best = Math.max(s.best, s.streak);
  s.played += 1;
  s.last = day;
  save(key, s);
  return s;
}

export function getStreak(ns: string, day = dayNumber()): Streak {
  const s = load<Streak>(`${ns}:streak`, { played: 0, streak: 0, best: 0, last: 0 }, isStreak);
  // A missed day breaks the streak even before the next play.
  if (s.last < day - 1) s.streak = 0;
  return s;
}

/* ── Motion ────────────────────────────────────────────────────────────── */

export const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Sharing ───────────────────────────────────────────────────────────── */

export interface CardSpec {
  /** Small label at the top, e.g. "EMOJI COURT · CASE #12" */
  kicker: string;
  /** Large emoji or short text line */
  hero: string;
  /** Bold headline under the hero */
  title: string;
  /** Up to ~5 short lines */
  lines: string[];
  /** Accent colours for the background gradient */
  colors: [string, string];
  /** Path shown in the footer, e.g. "/game/emoji-court/" */
  path: string;
  /** Long text (e.g. a story): wrap every line fully in a smaller font. */
  longText?: boolean;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const out: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      out.push(line);
      line = w;
    } else line = test;
  }
  if (line) out.push(line);
  return out;
}

/** Draws a 1080×1080 share picture and resolves to a PNG blob. */
export function drawCard(spec: CardSpec): Promise<Blob | null> {
  const size = 1080;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return Promise.resolve(null);

  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, spec.colors[0]);
  g.addColorStop(1, spec.colors[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Inner panel
  ctx.fillStyle = 'rgba(11,13,18,0.82)';
  const pad = 60;
  ctx.beginPath();
  ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, 48);
  ctx.fill();

  const font = (w: number, px: number) =>
    `${w} ${px}px "Bricolage Grotesque", Inter, system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = 'rgba(238,240,245,0.7)';
  ctx.font = font(700, 34);
  ctx.fillText(spec.kicker.toUpperCase(), size / 2, 170);

  ctx.font = font(400, spec.hero.length > 12 ? 110 : 150);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(spec.hero, size / 2, 370, size - 200);

  ctx.font = font(800, 64);
  let y = 490;
  for (const l of wrap(ctx, spec.title, size - 220).slice(0, 2)) {
    ctx.fillText(l, size / 2, y);
    y += 74;
  }

  const bodyPx = spec.longText ? 34 : 40;
  ctx.font = font(600, bodyPx);
  ctx.fillStyle = 'rgba(238,240,245,0.88)';
  y += 16;
  outer: for (const raw of spec.lines) {
    const wrapped = wrap(ctx, raw, size - 240);
    for (const l of spec.longText ? wrapped : wrapped.slice(0, 2)) {
      if (y > size - 190) {
        // Out of room: mark the cut so the picture doesn't look finished.
        ctx.fillText('…', size / 2, y);
        break outer;
      }
      ctx.fillText(l, size / 2, y);
      y += Math.round(bodyPx * 1.35);
    }
  }

  ctx.font = font(800, 38);
  ctx.fillStyle = '#7aa7ff';
  ctx.fillText(`zippywidgets.online${spec.path}`, size / 2, size - 120);

  return new Promise((resolve) => c.toBlob((b) => resolve(b), 'image/png'));
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

/**
 * Shares a picture plus text. Uses the native share sheet with the image where
 * the browser supports it (most phones), otherwise downloads the picture and
 * copies the text. Returns a short status message for the UI.
 */
export async function sharePicture(spec: CardSpec, text: string, filename: string): Promise<string> {
  const blob = await drawCard(spec);
  if (blob) {
    const file = new File([blob], filename, { type: 'image/png' });
    const data: ShareData = { files: [file], text };
    if (navigator.canShare?.(data)) {
      try {
        await navigator.share(data);
        return 'Shared!';
      } catch (e) {
        if ((e as DOMException)?.name === 'AbortError') return '';
      }
    }
    // Desktop: put the picture on the clipboard so it can be pasted into WhatsApp Web.
    let pictureCopied = false;
    try {
      if (navigator.clipboard?.write && typeof ClipboardItem === 'function') {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        pictureCopied = true;
      }
    } catch { /* not allowed here */ }
    if (pictureCopied) return 'Picture copied. Paste it into WhatsApp Web or any chat.';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  const copied = await copyText(text);
  if (blob) return copied ? 'Picture saved and text copied.' : 'Picture saved.';
  return copied ? 'Result copied.' : 'Could not copy. Select the text and copy it.';
}

/** Shares just text (WhatsApp-friendly), falling back to the clipboard. */
export async function shareText(text: string): Promise<string> {
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return 'Shared!';
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return '';
    }
  }
  return (await copyText(text)) ? 'Copied! Paste it anywhere.' : 'Could not copy. Select the text and copy it.';
}
