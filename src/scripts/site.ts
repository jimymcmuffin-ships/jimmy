import '../index.css';

function initMobileMenu(): void {
  const toggleBtn = document.getElementById('mobile-menu-toggle') as HTMLButtonElement | null;
  const mobileNav = document.getElementById('mobile-nav-drawer');
  const closeBtn = document.getElementById('mobile-menu-close') as HTMLButtonElement | null;

  if (!toggleBtn || !mobileNav) return;

  const setOpen = (open: boolean) => {
    toggleBtn.setAttribute('aria-expanded', String(open));
    mobileNav.classList.toggle('hidden', !open);
    if (open) {
      const firstLink = mobileNav.querySelector('a') as HTMLElement | null;
      firstLink?.focus();
    } else {
      toggleBtn.focus();
    }
  };

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!isExpanded);
  });

  closeBtn?.addEventListener('click', () => setOpen(false));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
    }
  });
}

function initScrollReveals(): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
  if (items.length === 0) return;

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {threshold: 0.12, rootMargin: '0px 0px -24px 0px'},
  );

  items.forEach((el) => observer.observe(el));
}

function initLazyMaps(): void {
  const iframes = Array.from(document.querySelectorAll<HTMLIFrameElement>('iframe[data-src]'));
  if (iframes.length === 0) return;

  if (!('IntersectionObserver' in window)) {
    iframes.forEach((frame) => {
      if (frame.dataset.src) frame.src = frame.dataset.src;
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const frame = entry.target as HTMLIFrameElement;
          if (frame.dataset.src && !frame.src) {
            frame.src = frame.dataset.src;
          }
          observer.unobserve(frame);
        }
      });
    },
    {rootMargin: '200px 0px'},
  );

  iframes.forEach((frame) => observer.observe(frame));
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initScrollReveals();
  initLazyMaps();
});
