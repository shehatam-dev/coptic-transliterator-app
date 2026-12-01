// Reanimated layout animations on the web prerender their content with
// `visibility:hidden` and reveal it only from `animationstart` after
// hydration. On an iPhone that left the first screen blank (always, with
// Reduce Motion on). See "The look" in CLAUDE.md. This keeps them out of the
// screens and components; PressableScale's press feedback is not one.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(__dirname, '..', '..');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

describe('no layout animations on content', () => {
  const sources = [...files(join(SRC, 'app')), ...files(join(SRC, 'components'))];

  it('finds the screens', () => {
    expect(sources.length).toBeGreaterThan(5);
  });

  it.each(sources.map((p) => [p.slice(SRC.length + 1), p]))('%s', (_name, path) => {
    const code = readFileSync(path, 'utf8');
    expect(code).not.toMatch(/\bentering\s*=|\bexiting\s*=|\blayout\s*=\s*\{/);
    expect(code).not.toMatch(/\b(FadeIn|FadeOut|SlideIn|ZoomIn|LinearTransition)\w*\b/);
  });
});
