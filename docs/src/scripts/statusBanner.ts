document.querySelectorAll<HTMLElement>('[data-status-banner]').forEach((banner) => {
  banner.querySelector('[data-banner-dismiss]')?.addEventListener('click', () => banner.remove());
});
