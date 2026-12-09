// Um tema por vez, com progresso e avanço automático enquanto estiver visível.
document.querySelectorAll('.segment-challenges').forEach(section => {
  const items = [...section.querySelectorAll('.segment-challenge-item')];
  const figures = [...section.querySelectorAll('.segment-challenge-image')];
  const layout = section.querySelector('.segment-challenges-layout');
  const accordion = section.querySelector('.segment-challenges-accordion');
  const duration = Math.max(3000, Number(section.dataset.storyDuration) || 8000);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = Math.max(0, items.findIndex(item => item.open));
  let elapsed = 0;
  let lastTime = null;
  let frame = null;
  let inView = !('IntersectionObserver' in window);
  let hovered = false;
  let held = false;
  let keyboardFocused = false;

  const canRun = () => inView && !document.hidden && !held && !keyboardFocused && !motion.matches;
  const paint = () => items.forEach((item, index) => {
    item.style.setProperty('--challenge-progress', index === active ? String(Math.min(1, elapsed / duration)) : '0');
  });
  const select = (index, reset = true) => {
    const changed = index !== active;
    active = index;
    items.forEach((item, i) => {
      if (item.open !== (i === active)) item.open = i === active;
      item.querySelector('summary').setAttribute('aria-expanded', String(i === active));
      figures[i].hidden = i !== active;
    });
    if (reset || changed) {
      elapsed = 0;
      lastTime = null;
    }
    paint();
  };
  const tick = now => {
    frame = null;
    if (!canRun()) { lastTime = null; return; }
    if (lastTime !== null) elapsed += (now - lastTime) * (hovered ? .5 : 1);
    lastTime = now;
    if (elapsed >= duration) {
      select((active + 1) % items.length);
      lastTime = now;
    }
    paint();
    frame = requestAnimationFrame(tick);
  };
  const sync = () => {
    lastTime = null;
    if (!canRun() && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }
    if (canRun() && frame === null) frame = requestAnimationFrame(tick);
  };

  items.forEach((item, index) => {
    item.querySelector('summary').addEventListener('click', event => {
      event.preventDefault();
      select(index);
    });
    item.addEventListener('toggle', () => {
      if (item.open && index !== active) select(index);
      else if (!items.some(candidate => candidate.open)) select(active, false);
    });
  });
  layout.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    sync();
  });
  layout.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = false;
    sync();
  });
  layout.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse') return;
    held = true;
    sync();
  });
  const release = () => { held = false; sync(); };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  const syncFocus = () => {
    keyboardFocused = accordion.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    sync();
  };
  accordion.addEventListener('focusin', syncFocus);
  accordion.addEventListener('focusout', () => queueMicrotask(syncFocus));
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);

  select(active);
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting && entries[0].intersectionRatio >= .25;
      sync();
    }, { threshold: [0, .25] });
    visibility.observe(layout);
    const preload = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      figures.forEach(figure => { figure.querySelector('img').loading = 'eager'; });
      preload.disconnect();
    }, { rootMargin: '400px' });
    preload.observe(section);
  }
  sync();
});
