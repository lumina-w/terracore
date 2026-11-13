// Desktop sidebar collapse (remembered per browser) and mobile bottom sheet.
const KEY = 'tc-docs-sidebar';
const shell = document.querySelector<HTMLElement>('.shell');

function setCollapsed(on: boolean) {
  if (!shell) return;
  if (on) shell.setAttribute('data-collapsed', '');
  else shell.removeAttribute('data-collapsed');
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    // Storage can be blocked (private window); the toggle still works for this visit.
  }
}

try {
  if (localStorage.getItem(KEY) === '1') setCollapsed(true);
} catch {
  // Ignore: render expanded.
}

document.querySelectorAll('[data-sidebar-toggle]').forEach((btn) => {
  btn.addEventListener('click', () => setCollapsed(!shell?.hasAttribute('data-collapsed')));
});

const sheet = document.querySelector<HTMLElement>('[data-sheet]');

function openSheet() {
  if (!sheet) return;
  sheet.hidden = false;
  document.body.style.overflow = 'hidden';
  sheet.querySelector<HTMLElement>('button[data-sheet-close]')?.focus();
}
function closeSheet() {
  if (!sheet) return;
  sheet.hidden = true;
  document.body.style.overflow = '';
}

document
  .querySelectorAll('[data-sheet-open]')
  .forEach((b) => b.addEventListener('click', openSheet));
sheet
  ?.querySelectorAll('[data-sheet-close]')
  .forEach((b) => b.addEventListener('click', closeSheet));
sheet?.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeSheet));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sheet && !sheet.hidden) closeSheet();
});

// Drop menus of the navigation groups (sidebar and bottom sheet share one remembered state).
const NAV_KEY = 'tc-docs-nav';

function readOpen(): string[] | null {
  try {
    const raw = localStorage.getItem(NAV_KEY);
    return raw ? (JSON.parse(raw) as string[]) : null;
  } catch {
    return null;
  }
}
function saveOpen(ids: string[]) {
  try {
    localStorage.setItem(NAV_KEY, JSON.stringify(ids));
  } catch {
    // Storage can be blocked; the menus still work for this visit.
  }
}
const navs = Array.from(document.querySelectorAll<HTMLElement>('[data-nav]'));
const groupsOf = (nav: HTMLElement) =>
  Array.from(nav.querySelectorAll<HTMLElement>('[data-group]'));

function setGroup(id: string, open: boolean) {
  for (const nav of navs) {
    for (const g of groupsOf(nav)) {
      if (g.dataset.group !== id) continue;
      if (open) g.setAttribute('data-open', '');
      else g.removeAttribute('data-open');
      g.querySelector('[data-group-toggle]')?.setAttribute('aria-expanded', String(open));
    }
  }
}
function openIds(): string[] {
  const first = navs[0];
  return first
    ? groupsOf(first)
        .filter((g) => g.hasAttribute('data-open'))
        .map((g) => g.dataset.group ?? '')
    : [];
}

// Restore what the visitor had open; the group of the current page always stays open.
const remembered = readOpen();
if (remembered) remembered.forEach((id) => setGroup(id, true));
// Enable the transitions only after the initial state is applied, so nothing animates on load.
requestAnimationFrame(() => navs.forEach((n) => n.setAttribute('data-ready', '')));

navs.forEach((nav) => {
  nav.querySelectorAll<HTMLElement>('[data-group-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = btn.closest<HTMLElement>('[data-group]');
      if (!g?.dataset.group) return;
      setGroup(g.dataset.group, !g.hasAttribute('data-open'));
      saveOpen(openIds());
    });
  });
});
