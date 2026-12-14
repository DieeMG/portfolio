import Swiper from 'swiper';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';

const root = document.querySelector<HTMLElement>('[data-technology-strip]');
const viewport = root?.querySelector<HTMLElement>('.technology-viewport');
const track = root?.querySelector<HTMLElement>('.technology-marks');
const list = root?.querySelector<HTMLElement>('[data-technology-list]');
const controls = root?.querySelector<HTMLElement>('.technology-controls');
const toggle = root?.querySelector<HTMLButtonElement>('[data-strip-toggle]');
const help = root?.querySelector<HTMLElement>('[data-motion-help]');
const helpButton = help?.querySelector<HTMLButtonElement>(
  '[data-motion-help-button]',
);
const hint = root?.querySelector<HTMLElement>('[data-motion-hint]');
const motionState = help?.querySelector<HTMLElement>('[data-motion-state]');
const previous = root?.querySelector<HTMLButtonElement>('[data-strip-prev]');
const next = root?.querySelector<HTMLButtonElement>('[data-strip-next]');
const status = root?.querySelector<HTMLElement>('[data-technology-status]');

if (
  root &&
  viewport &&
  track &&
  list &&
  controls &&
  toggle &&
  help &&
  helpButton &&
  hint &&
  motionState &&
  previous &&
  next &&
  status
) {
  const rail = viewport;
  const marks = track;
  const semanticList = list;
  const buttons = controls;
  const motionButton = toggle;
  const helpGroup = help;
  const helpTrigger = helpButton;
  const motionHint = hint;
  const pausedLabel = motionState;
  const previousButton = previous;
  const nextButton = next;
  const announcement = status;
  const sources = Array.from(marks.children);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let copies: HTMLElement[] = [];
  let swiper: Swiper;
  let pausedByUser = false;
  let helpHovered = false;

  function setHelpOpen(open: boolean) {
    motionHint.hidden = !open;
    helpTrigger.setAttribute('aria-expanded', String(open));
  }

  function updateControls(instance: Swiper) {
    const manual = reducedMotion.matches;
    const showArrows = !manual || !instance.isLocked;
    buttons.hidden = manual && !showArrows;
    motionButton.hidden = manual;
    helpGroup.hidden = manual;
    pausedLabel.hidden = !pausedByUser;
    previousButton.hidden = !showArrows;
    nextButton.hidden = !showArrows;
    previousButton.setAttribute(
      'aria-disabled',
      String(manual && instance.isBeginning),
    );
    nextButton.setAttribute('aria-disabled', String(manual && instance.isEnd));

    motionButton.setAttribute('aria-pressed', String(pausedByUser));
    const description =
      (pausedByUser ? motionHint.dataset.paused : motionHint.dataset.playing) ??
      '';
    if (motionHint.textContent !== description)
      motionHint.textContent = description;
  }

  function initialize() {
    if (reducedMotion.matches) {
      setHelpOpen(false);
      helpHovered = false;
    }
    swiper?.destroy(true, true);
    copies.forEach((slide) => slide.remove());
    copies = reducedMotion.matches
      ? []
      : sources.map((slide) => slide.cloneNode(true) as HTMLElement);
    marks.append(...copies);
    swiper = new Swiper(rail, {
      modules: [Autoplay],
      slidesPerView: 'auto',
      loop: !reducedMotion.matches,
      speed: reducedMotion.matches ? 0 : 2450,
      grabCursor: true,
      preventClicks: true,
      autoplay: {
        enabled: !reducedMotion.matches && !pausedByUser,
        delay: 0,
        waitForTransition: true,
        disableOnInteraction: false,
        pauseOnMouseEnter: false,
      },
      on: {
        slideChange: updateControls,
        resize: updateControls,
        lock: updateControls,
        unlock: updateControls,
      },
    });
    marks.setAttribute('aria-hidden', 'true');
    semanticList.hidden = false;
    rail.removeAttribute('tabindex');
    updateControls(swiper);
  }

  function pause() {
    if (pausedByUser || reducedMotion.matches) return;
    pausedByUser = true;
    const position = swiper.getTranslate();
    swiper.autoplay.stop();
    swiper.setTransition(0);
    swiper.setTranslate(position);
    swiper.transitionEnd(false);
    swiper.updateActiveIndex();
    swiper.updateSlidesClasses();
    updateControls(swiper);
  }

  function announce() {
    const slide = swiper.slides[swiper.activeIndex];
    announcement.textContent =
      slide?.querySelector('.technology-name')?.textContent?.trim() ?? '';
  }

  helpGroup.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    helpHovered = true;
    setHelpOpen(true);
  });
  helpGroup.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'touch') return;
    helpHovered = false;
    if (!helpTrigger.matches(':focus-visible')) setHelpOpen(false);
  });
  helpTrigger.addEventListener('focus', () => {
    if (helpTrigger.matches(':focus-visible')) setHelpOpen(true);
  });
  helpTrigger.addEventListener('blur', () => {
    if (!helpHovered) setHelpOpen(false);
  });
  helpTrigger.addEventListener('click', () => setHelpOpen(true));
  document.addEventListener('pointerdown', (event) => {
    if (!motionHint.hidden && !event.composedPath().includes(helpGroup)) {
      setHelpOpen(false);
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !motionHint.hidden) setHelpOpen(false);
  });

  motionButton.addEventListener('click', () => {
    if (pausedByUser) {
      pausedByUser = false;
      swiper.autoplay.start();
      updateControls(swiper);
    } else {
      pause();
    }
  });

  // The Swiper viewport owns pointer input so swipes and logo hover still work.
  rail.addEventListener('click', (event) => {
    if (!reducedMotion.matches && !event.defaultPrevented) motionButton.click();
  });

  for (const [button, direction] of [
    [previousButton, 'previous'],
    [nextButton, 'next'],
  ] as const) {
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) pause();
    });
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      pause();
      if (direction === 'previous') swiper.slidePrev(0);
      else swiper.slideNext(0);
      announce();
    });
  }

  reducedMotion.addEventListener('change', initialize);
  initialize();
}
