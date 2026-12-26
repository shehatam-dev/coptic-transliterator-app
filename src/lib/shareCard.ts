// The "My name in Coptic" card (1080×1920, for Stories), drawn on a canvas
// and handed to the system share sheet. Web only: the app ships as a PWA.
//
// Its fonts are the app's own files (+html.tsx lists them for the offline
// cache under the same URLs, so a second visit has them already); the cross
// loads on demand from public/. `prepareShareCard` makes sure of both early (the screen calls
// it as soon as a name is typed or picked): Safari only lets navigator.share
// run shortly after the tap, so by the time someone presses Share there must
// be nothing left to download.
//
// The service worker serves these files cache-first under their URL, so
// replacing one of them means bumping ASSET_VERSION, or returning visitors
// keep the old file.
import { ASSET_VERSION } from '@/lib/assets';
import { SITE_URL } from '@/lib/site';

const W = 1080;
const H = 1920;
const SAFE = W - 140;
// The cross artwork's own colours, so the card has one gold.
const NIGHT = '#1B2547';
const GOLD = '#D4A24C';
const IVORY = '#F3ECE0';

export const APP_URL = `${SITE_URL}/names`;
const APP_LABEL = APP_URL.replace(/^https:\/\//, '').toUpperCase();

let ready: Promise<HTMLImageElement> | null = null;

export function canShareCard(): boolean {
  return typeof document !== 'undefined' && typeof FontFace !== 'undefined';
}

/** Whether this browser offers the share sheet for files at all; where it doesn't, the card downloads. */
export function canShareFiles(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.canShare === 'function';
}

/** Loads the card's fonts and cross once. Safe to call repeatedly; never throws. */
export function prepareShareCard(): Promise<HTMLImageElement> | null {
  if (!canShareCard()) return null;
  if (!ready) {
    const v = `?v=${ASSET_VERSION}`;
    const fonts = [
      new FontFace('NS Coptic', `url(/fonts/NotoSansCoptic.woff2${v})`),
      new FontFace('NS Cinzel', `url(/fonts/Cinzel.woff2${v})`, { weight: '400 900' }),
      new FontFace('NS Cormorant', `url(/fonts/Cormorant-Italic.woff2${v})`, { weight: '300 700', style: 'italic' }),
    ];
    const cross = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('cross.svg did not load'));
      img.src = `/share/cross.svg${v}`;
    });
    cross.catch(() => {}); // observed below; this only keeps a lone failure from logging as unhandled
    const loading = Promise.all(fonts.map((f) => f.load().then((loaded) => document.fonts.add(loaded)))).then(() => cross);
    // A failed load must not stick: the next tap tries again.
    loading.catch(() => {
      if (ready === loading) ready = null;
    });
    ready = loading;
  }
  return ready;
}

/** Text with extra space between letters, centred on cx (canvas letterSpacing isn't everywhere yet). */
function trackedWidth(ctx: CanvasRenderingContext2D, text: string, spacing: number): number {
  const chars = [...text];
  return chars.reduce((w, c) => w + ctx.measureText(c).width, 0) + spacing * (chars.length - 1);
}

function tracked(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, spacing: number) {
  let x = cx - trackedWidth(ctx, text, spacing) / 2;
  ctx.textAlign = 'left';
  for (const c of text) {
    ctx.fillText(c, x, y);
    x += ctx.measureText(c).width + spacing;
  }
  ctx.textAlign = 'center';
}

/**
 * The words as one line or, when that would be too small, as two or three
 * lines: the largest size (≤ max) at which every line fits `SAFE` across and
 * all of them fit `maxHeight` down (at `leading` × size a line). Among equally
 * large ways of breaking, the most even one (narrowest widest line). There is
 * no minimum: a size that fits always beats one that runs off the card.
 * `measure` is the width of a line at size 100.
 */
export function fitLines(
  words: string[],
  max: number,
  measure: (line: string) => number,
  maxHeight = Infinity,
  leading = 1.12
): { lines: string[]; size: number } {
  const sizeFor = (lines: string[]) =>
    Math.min(max, Math.floor((SAFE * 100) / Math.max(...lines.map(measure))), Math.floor(maxHeight / (lines.length * leading)));
  const widest = (lines: string[]) => Math.max(...lines.map(measure));
  let best = { lines: [words.join(' ')], size: sizeFor([words.join(' ')]) };
  for (let n = 2; n <= Math.min(3, words.length) && best.size < max * 0.6; n++) {
    // Split into n lines as evenly as the word lengths allow (every way of cutting, few words in a name).
    const cuts = (from: number, left: number): string[][] =>
      left === 1
        ? [[words.slice(from).join(' ')]]
        : words.slice(from, words.length - left + 1).flatMap((_, i) =>
            cuts(from + i + 1, left - 1).map((rest) => [words.slice(from, from + i + 1).join(' '), ...rest])
          );
    for (const lines of cuts(0, n)) {
      const size = sizeFor(lines);
      if (size > best.size || (size === best.size && widest(lines) < widest(best.lines))) best = { lines, size };
    }
  }
  return { lines: best.lines, size: Math.max(1, best.size) };
}

/** How much of the name was spelled by sound: the card says so, for the whole name or part of it. */
export type BySound = 'none' | 'some' | 'all';

export function drawCard(canvas: HTMLCanvasElement, cross: HTMLImageElement, coptic: string, latin: string, bySound: BySound) {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  ctx.fillStyle = NIGHT;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = GOLD;
  ctx.font = '700 38px "NS Cinzel"';
  tracked(ctx, 'MY NAME IN COPTIC', W / 2, 300, 16);
  ctx.drawImage(cross, W / 2 - 90, 370, 180, 180);

  // The name block (Coptic, then the name in capitals) is centred between the cross and the rule.
  // Room between the cross and the rule: up to 380 for the Coptic and 150 for the capitals.
  const cop = fitLines(coptic.split(' '), 300, (line) => {
    ctx.font = '100px "NS Coptic"';
    return ctx.measureText(line).width;
  }, 380);
  const caps = latin.toUpperCase();
  const lat = fitLines(caps.split(' '), 64, (line) => {
    ctx.font = '700 100px "NS Cinzel"';
    return trackedWidth(ctx, line, 40);
  }, 150, 1.5);
  const copLine = cop.size * 1.12;
  const latLine = lat.size * 1.5;
  const markH = bySound === 'none' ? 0 : 64;
  const blockH = copLine * cop.lines.length + 30 + latLine * lat.lines.length + markH;
  let y = 600 + Math.max(0, (560 - blockH) / 2);

  ctx.fillStyle = IVORY;
  ctx.font = `${cop.size}px "NS Coptic"`;
  for (const line of cop.lines) {
    ctx.fillText(line, W / 2, y + cop.size * 0.82);
    y += copLine;
  }
  y += 30;
  ctx.fillStyle = GOLD;
  ctx.font = `700 ${lat.size}px "NS Cinzel"`;
  for (const line of lat.lines) {
    tracked(ctx, line, W / 2, y + lat.size, Math.round(lat.size * 0.4));
    y += latLine;
  }
  if (bySound !== 'none') {
    ctx.font = 'italic 600 40px "NS Cormorant"';
    ctx.fillText(bySound === 'all' ? 'spelled by sound' : 'partly spelled by sound', W / 2, y + 40);
  }

  const ruleY = Math.max(1200, y + markH + 50);
  ctx.fillRect(W / 2 - 200, ruleY - 1.5, 180, 3);
  ctx.fillRect(W / 2 + 20, ruleY - 1.5, 180, 3);
  ctx.beginPath();
  ctx.moveTo(W / 2, ruleY - 11);
  ctx.lineTo(W / 2 + 11, ruleY);
  ctx.lineTo(W / 2, ruleY + 11);
  ctx.lineTo(W / 2 - 11, ruleY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = IVORY;
  ctx.font = 'italic 600 64px "NS Cormorant"';
  ctx.fillText('the language of the pharaohs,', W / 2, ruleY + 120);
  ctx.fillText('still prayed every Sunday', W / 2, ruleY + 202);

  ctx.fillStyle = GOLD;
  ctx.font = '700 30px "NS Cinzel"';
  tracked(ctx, 'FIND YOURS FREE', W / 2, 1660, 10);
  let urlSize = 27;
  ctx.font = `700 ${urlSize}px "NS Cinzel"`;
  while (urlSize > 18 && trackedWidth(ctx, APP_LABEL, 3) > SAFE) ctx.font = `700 ${--urlSize}px "NS Cinzel"`;
  tracked(ctx, APP_LABEL, W / 2, 1712, 3);
  ctx.font = '400 24px "NS Cinzel"';
  tracked(ctx, 'NAYROUZ STUDIO', W / 2, 1800, 8);
}

/** A download name in plain letters: "José Ramzy" → "Jose-Ramzy-in-coptic.png". */
export function cardFileName(latin: string): string {
  const base = latin.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z]+/g, '-').replace(/^-+|-+$/g, '');
  return `${base || 'name'}-in-coptic.png`;
}

export type ShareOutcome = 'shared' | 'downloaded' | 'cancelled' | 'failed';

/** Draws the card and opens the share sheet; downloads the PNG where sharing files isn't offered. Never throws. */
export async function shareNameCard(coptic: string, latin: string, bySound: BySound): Promise<ShareOutcome> {
  try {
    const loading = prepareShareCard();
    if (!loading) return 'failed';
    const cross = await loading;
    const canvas = document.createElement('canvas');
    drawCard(canvas, cross, coptic, latin, bySound);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    canvas.width = 0; // iOS caps total canvas memory; give this one back now
    if (!blob) return 'failed';
    const file = new File([blob], cardFileName(latin), { type: 'image/png' });

    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: `My name in Coptic. Find yours: ${APP_URL}` });
        return 'shared';
      } catch (e) {
        // AbortError: the person closed the sheet. NotAllowedError: the tap's
        // permission ran out (a slow first load), so download instead.
        if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return 'downloaded';
  } catch {
    return 'failed';
  }
}
