// Desktop sidebar collapse (remembered per browser) and mobile top navigation panel.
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

function setOpenGroup(id: string | null) {
  for (const nav of navs) {
    for (const group of groupsOf(nav)) {
      const open = id !== null && group.dataset.group === id;
      if (open) group.setAttribute('data-open', '');
      else group.removeAttribute('data-open');
      group.querySelector('[data-group-toggle]')?.setAttribute('aria-expanded', String(open));
    }
  }
}

// One open group only (exclusive accordion). The group that holds the current page always
// wins, so arriving from a link reveals where you are; elsewhere the remembered group returns.
const holding = navs[0]?.querySelector<HTMLElement>('[data-group].holds')?.dataset.group;
if (holding) {
  setOpenGroup(holding);
  saveOpen([holding]);
} else {
  const remembered = readOpen();
  if (remembered?.[0]) setOpenGroup(remembered[0]);
}

// Bring the current link into view inside its own scroll area, without moving the page.
function revealCurrent(nav: HTMLElement) {
  const active = nav.querySelector<HTMLElement>('a[aria-current="page"]');
  const scroller = nav.parentElement;
  if (!active || !scroller) return;
  const a = active.getBoundingClientRect();
  const s = scroller.getBoundingClientRect();
  if (a.top < s.top || a.bottom > s.bottom) {
    scroller.scrollTop += a.top - s.top - (s.height - a.height) / 2;
  }
}
navs.forEach(revealCurrent);
if (sheet) {
  document
    .querySelectorAll('[data-sheet-open]')
    .forEach((b) =>
      b.addEventListener('click', () =>
        requestAnimationFrame(() =>
          sheet.querySelectorAll<HTMLElement>('[data-nav]').forEach(revealCurrent),
        ),
      ),
    );
}
// Enable the transitions only after the initial state is applied, so nothing animates on load.
requestAnimationFrame(() => {
  shell?.setAttribute('data-sidebar-ready', '');
  navs.forEach((n) => n.setAttribute('data-ready', ''));
});

navs.forEach((nav) => {
  nav.querySelectorAll<HTMLElement>('[data-group-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = btn.closest<HTMLElement>('[data-group]');
      if (!g?.dataset.group) return;
      const next = g.hasAttribute('data-open') ? null : g.dataset.group;
      setOpenGroup(next);
      saveOpen(next ? [next] : []);
    });
  });
});
