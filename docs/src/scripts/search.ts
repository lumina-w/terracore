// Client-side search over /search-index.json (built from the guide pages).
interface Entry {
  id: string;
  title: string;
  group: string;
  summary: string;
  headings: string[];
  text: string;
}

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

let index: Promise<(Entry & { f: { title: string; heads: string; text: string } })[]> | null = null;

function load() {
  index ??= fetch('/search-index.json')
    .then((r) => r.json() as Promise<Entry[]>)
    .then((rows) =>
      rows.map((e) => ({
        ...e,
        f: { title: fold(e.title), heads: fold(e.headings.join(' ')), text: fold(e.text) },
      })),
    )
    .catch(() => []);
  return index;
}

function score(e: Awaited<NonNullable<typeof index>>[number], tokens: string[]) {
  let total = 0;
  for (const t of tokens) {
    const inTitle = e.f.title.includes(t);
    const inHeads = e.f.heads.includes(t);
    const inText = e.f.text.includes(t);
    if (!inTitle && !inHeads && !inText) return 0;
    total += (inTitle ? 10 : 0) + (inHeads ? 4 : 0) + (inText ? 1 : 0);
  }
  return total;
}

function row(e: Entry, selected: boolean) {
  const a = document.createElement('a');
  a.className = 'res-row';
  a.href = `/${e.id}/`;
  a.setAttribute('role', 'option');
  a.setAttribute('aria-selected', String(selected));
  const t = document.createElement('span');
  t.className = 'res-title';
  t.textContent = e.title;
  const m = document.createElement('span');
  m.className = 'res-meta';
  m.textContent = `${e.group} · ${e.summary}`;
  a.append(t, m);
  return a;
}

document.querySelectorAll<HTMLElement>('[data-search]').forEach((root) => {
  const input = root.querySelector<HTMLInputElement>('[data-search-input]');
  const box = root.querySelector<HTMLElement>('[data-search-results]');
  if (!input || !box) return;
  let current = -1;

  const close = () => {
    box.hidden = true;
    box.replaceChildren();
    current = -1;
  };
  const rows = () => Array.from(box.querySelectorAll<HTMLElement>('.res-row'));
  const select = (i: number) => {
    const r = rows();
    if (r.length === 0) return;
    current = (i + r.length) % r.length;
    r.forEach((el, n) => el.setAttribute('aria-selected', String(n === current)));
    r[current].scrollIntoView({ block: 'nearest' });
  };

  const run = async () => {
    const q = fold(input.value.trim());
    if (q.length < 2) return close();
    const tokens = q.split(/\s+/).filter(Boolean);
    const rowsData = await load();
    const hits = rowsData
      .map((e) => ({ e, s: score(e, tokens) }))
      .filter((h) => h.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 8);
    box.replaceChildren();
    if (hits.length === 0) {
      const none = document.createElement('div');
      none.className = 'res-empty';
      none.textContent = 'No encontramos resultados. Prueba con otras palabras.';
      box.append(none);
    } else {
      hits.forEach((h, i) => box.append(row(h.e, i === 0)));
      current = 0;
    }
    box.hidden = false;
  };

  input.addEventListener('focus', () => void load());
  input.addEventListener('input', () => void run());
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      select(current + 1);
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      select(current - 1);
    } else if (ev.key === 'Enter') {
      const target = rows()[Math.max(current, 0)];
      if (target) window.location.href = (target as HTMLAnchorElement).href;
    } else if (ev.key === 'Escape') {
      close();
      input.blur();
    }
  });
  document.addEventListener('click', (ev) => {
    if (!root.contains(ev.target as Node)) close();
  });
});

document.addEventListener('keydown', (ev) => {
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
    const visible = Array.from(
      document.querySelectorAll<HTMLInputElement>('[data-search-input]'),
    ).find((el) => el.offsetParent !== null);
    if (visible) {
      ev.preventDefault();
      visible.focus();
      visible.select();
    }
  }
});
