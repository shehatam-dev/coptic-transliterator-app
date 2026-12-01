// The liturgical books from the Coptish Datastore (MPL-2.0), built by
// scripts/import-coptish.py into texts/coptish/ — see the README there. Never
// edit the JSON by hand: corrections go upstream, then rerun the import.
import DATA from '../../texts/coptish/library.json';

export type Speaker = 'people' | 'priest' | 'deacon' | 'reader';

/** [coptic, english]; coptic is '' for a line said only in English. */
export type Verse = [string, string];

/** When a part or section is said: in Great Lent, or the rest of the year. */
export type Season = 'great-lent' | 'annual';

export type Section = (
  | { verses: Verse[]; speaker?: Speaker; inaudible?: boolean }
  /** A rubric ("The people chant the last sentence in a loud voice"), or where
   *  the day's readings or the Fraction come ("The day's Gospel is read here."). */
  | { note: string }
  /** "Here the Doxologies are sung": a link to that book. */
  | { see: string }
) & { season?: Season };

export interface Part {
  slug: string;
  title: string;
  season?: Season;
  sections: Section[];
}

export interface Book {
  slug: string;
  title: string;
  subtitle?: string;
  /** Books of one service share a group (the Divine Liturgy's four). */
  group?: string;
  parts: Part[];
}

export interface Source {
  name: string;
  url: string;
  commit: string;
  license: string;
}

const data = DATA as unknown as { source: Source; books: Book[] };

export const SOURCE: Source = data.source;
export const BOOKS: Book[] = data.books;

export const SPEAKER_LABEL: Record<Speaker, string> = {
  people: 'People',
  priest: 'Priest',
  deacon: 'Deacon',
  reader: 'Reader',
};

export const SEASON_LABEL: Record<Season, string> = {
  'great-lent': 'In Great Lent',
  annual: 'Outside Great Lent',
};

/** A verses section's heading: who says it, how, and in which season. */
export function sectionHeading(s: { speaker?: Speaker; inaudible?: boolean; season?: Season }): string | undefined {
  const who = s.speaker ? SPEAKER_LABEL[s.speaker] + (s.inaudible ? ' (inaudibly)' : '') : undefined;
  const when = s.season ? SEASON_LABEL[s.season] : undefined;
  return [who, when].filter(Boolean).join(' · ') || undefined;
}

export function findBook(slug: string | undefined): Book | undefined {
  return BOOKS.find((b) => b.slug === slug);
}

export function findPart(book: Book | undefined, slug: string | undefined): Part | undefined {
  return book?.parts.find((p) => p.slug === slug);
}

/** The parts before and after this one in its book, for reading straight through. */
export function neighbours(book: Book, part: Part): { prev?: Part; next?: Part } {
  const i = book.parts.indexOf(part);
  return { prev: i > 0 ? book.parts[i - 1] : undefined, next: book.parts[i + 1] };
}

/** How many verses in this part have Coptic. */
export function copticVerseCount(part: Part): number {
  let n = 0;
  for (const s of part.sections) if ('verses' in s) for (const [c] of s.verses) if (c) n += 1;
  return n;
}
