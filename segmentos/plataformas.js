// Mesmo movimento contínuo do carrossel de plataformas da home.
document.querySelectorAll('.segment-platforms .logo-carousel, .partner-platforms .logo-carousel').forEach(carousel => {
  const track = carousel.querySelector('.logo-track');
  const duplicate = track.firstElementChild.cloneNode(true);
  duplicate.setAttribute('aria-hidden', 'true');
  duplicate.querySelectorAll('a, button, [tabindex]').forEach(element => { element.tabIndex = -1; });
  track.append(duplicate);

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const syncMotion = () => {
    carousel.classList.toggle('is-animated', !motion.matches);
    if (motion.matches) carousel.removeAttribute('tabindex');
    else carousel.tabIndex = 0;
  };
  motion.addEventListener('change', syncMotion);
  syncMotion();
});
