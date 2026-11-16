// Global search modal replicating the app's GlobalSearch behavior.
interface Destination {
  id: string;
  pageId?: string;
  label: string;
  category: 'Sección' | 'Guía' | 'App';
  icon: string;
  primary: boolean;
  href: string;
  external?: boolean;
  keywords?: string;
}

interface SearchIndexEntry {
  id: string;
  headings: string[];
  text: string;
}

interface IndexedDestination extends Destination {
  f: {
    label: string;
    category: string;
    keywords: string;
    headings: string;
    text: string;
    all: string;
  };
}

const MODAL_MS = 300;
const MODAL_EASE = 'ease-out';
const LAYER_FRAMES: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }];
const CARD_FRAMES: Keyframe[] = [
  { opacity: 0, transform: 'scale(0.9)' },
  { opacity: 1, offset: 0.5 },
  { opacity: 1, transform: 'scale(1)' },
];

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const canAnimate = (el: Element) =>
  typeof el.animate === 'function' &&
  !(
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

function initGlobalSearch() {
  const layer = document.getElementById('global-search-modal');
  if (!layer || layer.dataset.gsReady) return;
  layer.dataset.gsReady = 'true';

  const dialog = layer.querySelector<HTMLElement>('[data-gs-dialog]');
  const input = layer.querySelector<HTMLInputElement>('[data-search-input]');
  const list = layer.querySelector<HTMLUListElement>('[data-gs-list]');
  const empty = layer.querySelector<HTMLElement>('[data-gs-empty]');
  const emptyTitle = layer.querySelector<HTMLElement>('[data-gs-empty-title]');
  const bank = layer.querySelector<HTMLElement>('[data-gs-icon-bank]');
  const dataEl = layer.querySelector<HTMLScriptElement>('[data-gs-destinations]');

  if (!dialog || !input || !list || !empty || !emptyTitle || !dataEl) return;

  const rawDestinations: Destination[] = JSON.parse(dataEl.textContent || '[]');
  const buildIndexed = (d: Destination, headings = '', text = ''): IndexedDestination => {
    const fLabel = fold(d.label);
    const fCat = fold(d.category);
    const fKw = fold(d.keywords ?? '');
    const fHeads = fold(headings);
    const fText = fold(text);
    return {
      ...d,
      f: {
        label: fLabel,
        category: fCat,
        keywords: fKw,
        headings: fHeads,
        text: fText,
        all: `${fLabel} ${fCat} ${fKw} ${fHeads} ${fText}`,
      },
    };
  };

  let destinations: IndexedDestination[] = rawDestinations.map((d) => buildIndexed(d));
  let indexLoaded = false;
  let indexPromise: Promise<void> | null = null;
  let isOpen = false;
  let activeIndex = 0;
  let currentResults: IndexedDestination[] = [];
  let closeToken = 0;

  const cloneIcon = (name: string): SVGElement | null => {
    const src =
      bank?.querySelector(`[data-gs-icon="${name}"] svg`) ??
      bank?.querySelector('[data-gs-icon="file-text"] svg');
    return src ? (src.cloneNode(true) as SVGElement) : null;
  };

  const loadIndex = () => {
    if (indexLoaded) return Promise.resolve();
    indexPromise ??= fetch('/search-index.json')
      .then((r) => r.json() as Promise<SearchIndexEntry[]>)
      .then((rows) => {
        const byId = new Map(rows.map((r) => [r.id, r]));
        destinations = rawDestinations.map((d) => {
          const hit = d.pageId ? byId.get(d.pageId) : undefined;
          return buildIndexed(d, hit?.headings.join(' ') ?? '', hit?.text ?? '');
        });
        indexLoaded = true;
        if (isOpen && input.value.trim()) {
          render();
        }
      })
      .catch(() => {});
    return indexPromise;
  };

  const filterResults = (rawQuery: string): IndexedDestination[] => {
    const q = fold(rawQuery);
    if (!q) return destinations.filter((d) => d.primary);
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored: { item: IndexedDestination; score: number }[] = [];

    for (const item of destinations) {
      let total = 0;
      let matched = true;
      for (const t of tokens) {
        if (!item.f.all.includes(t)) {
          matched = false;
          break;
        }
        if (item.f.label.includes(t)) total += 12;
        if (item.f.category.includes(t)) total += 4;
        if (item.f.keywords.includes(t)) total += 4;
        if (item.f.headings.includes(t)) total += 3;
        if (item.f.text.includes(t)) total += 1;
      }
      if (matched) scored.push({ item, score: total });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.map((s) => s.item);
  };

  const setActive = (next: number) => {
    const options = list.querySelectorAll<HTMLElement>('[role="option"]');
    if (!options.length) {
      activeIndex = 0;
      return;
    }
    activeIndex = (next + options.length) % options.length;
    options.forEach((opt, i) => {
      opt.setAttribute('aria-selected', String(i === activeIndex));
    });
    options[activeIndex].scrollIntoView({ block: 'nearest' });
  };

  const render = () => {
    currentResults = filterResults(input.value);
    activeIndex = 0;
    list.replaceChildren();

    if (currentResults.length === 0) {
      list.hidden = true;
      empty.hidden = false;
      emptyTitle.textContent = `No existe "${input.value.trim()}"`;
      return;
    }

    empty.hidden = true;
    list.hidden = false;

    const frag = document.createDocumentFragment();
    currentResults.forEach((item, idx) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'gs-item';
      a.href = item.href;
      if (item.external) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      a.setAttribute('role', 'option');
      a.setAttribute('aria-selected', String(idx === 0));

      const main = document.createElement('span');
      main.className = 'gs-item-main';
      const svg = cloneIcon(item.icon);
      if (svg) main.append(svg);

      const label = document.createElement('span');
      label.className = 'gs-item-label';
      label.textContent = item.label;
      main.append(label);

      const badge = document.createElement('span');
      badge.className = 'gs-badge';
      badge.textContent = item.category;

      a.append(main, badge);
      a.addEventListener('mouseenter', () => {
        if (activeIndex !== idx) setActive(idx);
      });
      a.addEventListener('click', () => close());

      li.append(a);
      frag.append(li);
    });

    list.append(frag);
  };

  const open = () => {
    if (isOpen) return;
    closeToken++;
    isOpen = true;
    input.value = '';
    activeIndex = 0;
    render();
    layer.hidden = false;

    if (canAnimate(layer) && canAnimate(dialog)) {
      layer.getAnimations().forEach((a) => a.cancel());
      dialog.getAnimations().forEach((a) => a.cancel());
      layer.animate(LAYER_FRAMES, { duration: MODAL_MS, easing: MODAL_EASE });
      dialog.animate(CARD_FRAMES, { duration: MODAL_MS, easing: MODAL_EASE });
    }

    requestAnimationFrame(() => input.focus());
    void loadIndex();
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    const token = ++closeToken;
    const finish = () => {
      if (token !== closeToken) return;
      layer.hidden = true;
      input.value = '';
      activeIndex = 0;
    };

    if (canAnimate(layer) && canAnimate(dialog)) {
      layer.getAnimations().forEach((a) => a.cancel());
      dialog.getAnimations().forEach((a) => a.cancel());
      const reverse: KeyframeAnimationOptions = {
        duration: MODAL_MS,
        easing: MODAL_EASE,
        direction: 'reverse',
      };
      layer.animate(LAYER_FRAMES, reverse);
      dialog.animate(CARD_FRAMES, reverse).finished.then(finish, finish);
    } else {
      finish();
    }
  };

  // Trigger fields in Topbar and NavSheet.
  document.querySelectorAll<HTMLElement>('[data-search-trigger]').forEach((trigger) => {
    const triggerInput = trigger.querySelector<HTMLInputElement>('[data-search-trigger-input]');
    trigger.addEventListener('pointerenter', () => void loadIndex(), { once: true });
    trigger.addEventListener('click', (ev) => {
      ev.preventDefault();
      open();
    });
    triggerInput?.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        open();
      }
    });
  });

  // Backdrop click.
  layer.addEventListener('click', (ev) => {
    if (ev.target === layer) close();
  });

  // Modal input & keyboard navigation.
  input.addEventListener('input', () => render());
  dialog.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      close();
    } else if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      setActive(activeIndex + 1);
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      setActive(activeIndex - 1);
    } else if (ev.key === 'Enter') {
      const target = currentResults[activeIndex];
      if (target) {
        ev.preventDefault();
        close();
        if (target.external) {
          window.open(target.href, '_blank', 'noopener,noreferrer');
        } else {
          window.location.href = target.href;
        }
      }
    }
  });

  // Global Ctrl+K / Cmd+K shortcut.
  document.addEventListener('keydown', (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault();
      if (isOpen) close();
      else open();
    }
  });
}

initGlobalSearch();
