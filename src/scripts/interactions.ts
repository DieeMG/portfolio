import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const navLinks = [
  ...document.querySelectorAll<HTMLAnchorElement>('[data-section]'),
];
const sections = [
  ...document.querySelectorAll<HTMLElement>('main > section[id]'),
];
const dock = document.querySelector<HTMLElement>('.dock');
const indicator = document.querySelector<HTMLElement>('.dock-indicator');
const moreMenu = document.querySelector<HTMLDetailsElement>('.dock-more');

function setActive(sectionId: string) {
  navLinks.forEach((link) => {
    const active = link.dataset.section === sectionId;
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });

  const activeDockLink = dock?.querySelector<HTMLAnchorElement>(
    `[data-section="${sectionId}"]`,
  );
  if (!dock || !indicator || !activeDockLink) return;

  const isHidden = activeDockLink.offsetParent === null;
  moreMenu?.toggleAttribute('data-active', isHidden);
  indicator.style.opacity = isHidden ? '0' : '1';
  if (isHidden) return;

  const dockRect = dock.getBoundingClientRect();
  const linkRect = activeDockLink.getBoundingClientRect();
  const horizontal = matchMedia('(min-width: 761px)').matches;
  const x = linkRect.left - dockRect.left;
  const y = linkRect.top - dockRect.top;

  if (reduceMotion.matches) {
    indicator.style.transform = `translate(${x}px, ${y}px)`;
    indicator.style.width = `${linkRect.width}px`;
    indicator.style.height = `${linkRect.height}px`;
  } else {
    gsap.to(indicator, {
      x,
      y,
      width: linkRect.width,
      height: linkRect.height,
      duration: 0.45,
      ease: 'power3.out',
      overwrite: true,
    });
  }

  dock.dataset.axis = horizontal ? 'horizontal' : 'vertical';
}

function updateVisibleSection() {
  const passed = sections.filter(
    (section) => section.getBoundingClientRect().top <= innerHeight * 0.36,
  );
  const current = passed.at(-1) ?? sections[0];
  if (current) setActive(current.id);
}

function updateFromHash() {
  const target = document.getElementById(location.hash.slice(1));
  const section =
    target?.dataset.anchorFor ?? sections.find((item) => item === target)?.id;
  if (section) setActive(section);
  else updateVisibleSection();
}

const sectionObserver = new IntersectionObserver(updateVisibleSection, {
  rootMargin: '-36% 0px -63% 0px',
});

sections.forEach((section) => sectionObserver.observe(section));
navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    const id = link.dataset.section;
    if (id) {
      setActive(id);
      document.getElementById(id)?.focus({ preventScroll: true });
    }
    if (moreMenu?.open) moreMenu.open = false;
  });
});

addEventListener('resize', updateVisibleSection);
addEventListener('hashchange', updateFromHash);

document.addEventListener('click', (event) => {
  if (moreMenu?.open && !moreMenu.contains(event.target as Node)) {
    moreMenu.open = false;
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && moreMenu?.open) {
    moreMenu.open = false;
    moreMenu.querySelector('summary')?.focus();
  }
});

updateFromHash();

if (!reduceMotion.matches) {
  gsap.registerPlugin(ScrollTrigger);

  const hero = gsap.timeline({ defaults: { ease: 'power3.out' } });
  hero
    .from('[data-hero-item]', {
      y: 18,
      opacity: 0,
      duration: 0.7,
      stagger: 0.08,
      clearProps: 'all',
    })
    .from(
      '.hero-line',
      {
        y: 16,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        clearProps: 'all',
      },
      0.08,
    );

  gsap.utils.toArray<HTMLElement>('.reveal-content').forEach((element) => {
    gsap.from(element, {
      scrollTrigger: {
        trigger: element,
        start: 'top 92%',
        once: true,
      },
      y: 22,
      opacity: 0,
      filter: 'blur(3px)',
      duration: 0.65,
      ease: 'power3.out',
      clearProps: 'all',
    });
  });

  gsap.from('.timeline-progress', {
    scrollTrigger: {
      trigger: '.timeline',
      start: 'top 75%',
      end: 'bottom 65%',
      scrub: 0.6,
    },
    scaleY: 0,
    transformOrigin: 'top',
    ease: 'none',
  });

  gsap.from('.timeline-marker', {
    scrollTrigger: {
      trigger: '.timeline',
      start: 'top 72%',
      once: true,
    },
    scale: 0,
    duration: 0.55,
    stagger: 0.22,
    ease: 'back.out(1.7)',
    clearProps: 'all',
  });

  gsap.fromTo(
    '.process',
    { '--process-fill': 0 },
    {
      '--process-fill': 1,
      ease: 'none',
      scrollTrigger: {
        trigger: '.process',
        start: 'top 80%',
        end: 'bottom 68%',
        scrub: 0.5,
      },
    },
  );

  gsap.from('.process-step', {
    scrollTrigger: {
      trigger: '.process',
      start: 'top 78%',
      once: true,
    },
    x: -20,
    opacity: 0,
    duration: 0.65,
    stagger: 0.16,
    ease: 'power3.out',
    clearProps: 'all',
  });
}
