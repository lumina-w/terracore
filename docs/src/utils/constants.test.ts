import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_PAGE_IDS, GROUPS, groupOf, longDate, neighbours, waLink } from './constants';

const CONTENT = join(process.cwd(), 'src/content/guide');
const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? files(join(dir, e.name)).map((f) => `${e.name}/${f}`)
      : e.name.endsWith('.mdx')
        ? [e.name.replace(/\.mdx$/, '')]
        : [],
  );

describe('navigation', () => {
  it('lists every page exactly once', () => {
    expect(new Set(ALL_PAGE_IDS).size).toBe(ALL_PAGE_IDS.length);
  });

  it('has an mdx file for every page and a page for every mdx file', () => {
    expect(files(CONTENT).sort()).toEqual([...ALL_PAGE_IDS].sort());
  });

  it('prefixes every page id with its group id', () => {
    for (const g of GROUPS) for (const p of g.pages) expect(p.startsWith(`${g.id}/`)).toBe(true);
  });

  it('computes neighbours at the ends and in the middle', () => {
    expect(neighbours(ALL_PAGE_IDS[0]).prev).toBeNull();
    expect(neighbours(ALL_PAGE_IDS[0]).next).toBe(ALL_PAGE_IDS[1]);
    expect(neighbours(ALL_PAGE_IDS[ALL_PAGE_IDS.length - 1]).next).toBeNull();
  });
});

describe('longDate', () => {
  it('writes dates out in long es-CO form', () => {
    expect(longDate('2026-10-03')).toBe('3 de octubre de 2026');
  });
});

describe('groupOf', () => {
  it('finds the group of a page and ignores unknown ids', () => {
    expect(groupOf('finca/animales')?.id).toBe('finca');
    expect(groupOf('no/existe')).toBeUndefined();
  });
});

describe('waLink', () => {
  it('builds a wa.me link with and without a message', () => {
    expect(waLink()).toMatch(/^https:\/\/wa\.me\/\d+$/);
    expect(waLink('Hola, tengo una duda')).toContain('?text=Hola%2C%20tengo%20una%20duda');
  });
});
