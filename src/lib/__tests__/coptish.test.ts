// The Library's books from the Coptish Datastore (texts/coptish/). The JSON is
// generated, so these pin what the screens rely on: addresses that are unique and
// URL-safe, links that resolve, seasons that are labelled, and Coptic the engine reads in full.
import { describe, expect, it } from 'vitest';

import { BOOKS, copticVerseCount, findBook, findPart, neighbours, sectionHeading, SOURCE } from '../coptish';
import { translitWithWarnings } from '../translit';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

describe('Coptish Datastore books', () => {
  it('records where the texts came from, and their licence', () => {
    expect(SOURCE.url).toBe('https://github.com/markrofail/coptish-datastore');
    expect(SOURCE.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(SOURCE.license).toBe('MPL-2.0');
  });

  it('has the books, each with Coptic in it', () => {
    expect(BOOKS.map((b) => b.slug)).toContain('midnight-praises');
    for (const b of BOOKS) expect(b.parts.reduce((n, p) => n + copticVerseCount(p), 0), b.slug).toBeGreaterThan(0);
  });

  it('gives every book and part a unique, URL-safe address', () => {
    const books = BOOKS.map((b) => b.slug);
    expect(new Set(books).size).toBe(books.length);
    for (const b of BOOKS) {
      expect(b.slug).toMatch(SLUG);
      const parts = b.parts.map((p) => p.slug);
      expect(new Set(parts).size, b.slug).toBe(parts.length);
      for (const p of parts) expect(p, `${b.slug}/${p}`).toMatch(SLUG);
    }
  });

  it('keeps every "sung here" link pointing at a book that exists', () => {
    for (const b of BOOKS)
      for (const p of b.parts)
        for (const s of p.sections) if ('see' in s) expect(findBook(s.see), `${b.slug}/${p.slug}`).toBeDefined();
  });

  it('gives every part a title and something on its page', () => {
    for (const b of BOOKS)
      for (const p of b.parts) {
        expect(p.title.trim(), `${b.slug}/${p.slug}`).not.toBe('');
        expect(p.sections.length, `${b.slug}/${p.slug}`).toBeGreaterThan(0);
      }
  });

  it('carries the seasons, so Lenten verses are labelled as such', () => {
    const seasons = BOOKS.flatMap((b) => b.parts.flatMap((p) => [p.season, ...p.sections.map((s) => s.season)]));
    expect(seasons).toContain('great-lent');
    expect(seasons).toContain('annual');
  });

  it('heads a section with who says it, how, and when', () => {
    expect(sectionHeading({ speaker: 'people' })).toBe('People');
    expect(sectionHeading({ speaker: 'priest', inaudible: true })).toBe('Priest (inaudibly)');
    expect(sectionHeading({ speaker: 'people', season: 'great-lent' })).toBe('People · In Great Lent');
    expect(sectionHeading({ season: 'annual' })).toBe('Outside Great Lent');
    expect(sectionHeading({})).toBeUndefined();
  });

  it('reads every Coptic verse with no unmapped letters', () => {
    const unread: string[] = [];
    for (const b of BOOKS)
      for (const p of b.parts)
        for (const s of p.sections)
          if ('verses' in s)
            for (const [coptic] of s.verses)
              if (coptic && translitWithWarnings(coptic).unmapped) unread.push(`${b.slug}/${p.slug}: ${coptic}`);
    expect(unread).toEqual([]);
  });

  it('finds parts and their neighbours by address', () => {
    const book = findBook('midnight-praises')!;
    const first = book.parts[0];
    expect(findPart(book, first.slug)).toBe(first);
    expect(findPart(book, 'no-such-part')).toBeUndefined();
    expect(findPart(undefined, first.slug)).toBeUndefined();
    expect(neighbours(book, first)).toEqual({ prev: undefined, next: book.parts[1] });
    const last = book.parts[book.parts.length - 1];
    expect(neighbours(book, last)).toEqual({ prev: book.parts[book.parts.length - 2], next: undefined });
  });
});
