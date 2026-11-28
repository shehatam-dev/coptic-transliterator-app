// The shop prints keepsakes with the Python twin of names.ts (scripts/reference/coptic_names.py), so a print
// must say exactly what this app previews. names-golden.json is the Python's answer for every spelling on the
// list and a few hundred everyday names (regenerate with scripts/gen-names-golden.py after changing either);
// this file fails on the first one the TS answers differently.
import { describe, expect, it } from 'vitest';

import { nameInCoptic } from '../names';
import GOLDEN from './names-golden.json';

describe('names.ts matches its Python twin', () => {
  it('has a corpus worth the name', () => {
    expect(GOLDEN.length).toBeGreaterThan(400);
  });

  it.each(GOLDEN.map((c) => [c.input, c] as const))('%s', (_, c) => {
    const parts = nameInCoptic(c.input);
    expect(parts.map((p) => p.coptic)).toEqual(c.coptic);
    expect(parts.map((p) => p.entry?.name ?? null)).toEqual(c.entry);
  });
});
