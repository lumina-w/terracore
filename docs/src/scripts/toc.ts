// Highlights the "En esta página" link of the section being read.
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'));
const headings = links
  .map((l) => document.getElementById(l.dataset.tocLink ?? ''))
  .filter((h): h is HTMLElement => !!h);

if (headings.length > 0 && 'IntersectionObserver' in window) {
  const setCurrent = (slug: string) => {
    for (const l of links) {
      if (l.dataset.tocLink === slug) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    }
  };
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((e) => e.isIntersecting);
      if (visible.length > 0) setCurrent(visible[0].target.id);
    },
    { rootMargin: '-80px 0px -70% 0px' },
  );
  headings.forEach((h) => observer.observe(h));
}
