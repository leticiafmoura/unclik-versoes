const menuButton = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('#main-nav');

// Mantém o header no fluxo e suaviza sua aparência durante a rolagem.
const siteHeader = document.querySelector('.site-header');
if (siteHeader) {
  let headerFramePending = false;
  const updateHeader = () => {
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    headerFramePending = false;
  };
  const updateHeaderHeight = () => {
    document.documentElement.style.setProperty('--header-height', `${siteHeader.offsetHeight}px`);
  };
  window.addEventListener('scroll', () => {
    if (headerFramePending) return;
    headerFramePending = true;
    requestAnimationFrame(updateHeader);
  }, { passive: true });
  window.addEventListener('pageshow', updateHeader);
  if ('ResizeObserver' in window) {
    new ResizeObserver(updateHeaderHeight).observe(siteHeader);
  } else {
    window.addEventListener('resize', updateHeaderHeight);
  }
  updateHeaderHeight();
  updateHeader();
}

menuButton?.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  menuButton.setAttribute('aria-label', expanded ? 'Abrir menu' : 'Fechar menu');
  mainNav?.classList.toggle('is-open', !expanded);
  if (expanded) mainNav?.querySelectorAll('.nav-dropdown[open]').forEach((dropdown) => { dropdown.open = false; });
});

mainNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Abrir menu');
    mainNav.classList.remove('is-open');
    mainNav.querySelectorAll('.nav-dropdown[open]').forEach((dropdown) => { dropdown.open = false; });
  });
});

document.addEventListener('click', (event) => {
  mainNav?.querySelectorAll('.nav-dropdown[open]').forEach((dropdown) => {
    if (!dropdown.contains(event.target)) dropdown.open = false;
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  mainNav?.querySelectorAll('.nav-dropdown[open]').forEach((dropdown) => {
    const hadFocus = dropdown.contains(document.activeElement);
    dropdown.open = false;
    if (hadFocus) dropdown.querySelector('summary')?.focus();
  });
  if (menuButton?.getAttribute('aria-expanded') === 'true') {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir menu');
    mainNav?.classList.remove('is-open');
    menuButton.focus();
  }
});

// No desktop, abre ao passar o ponteiro e permite cruzar o vão até o painel.
// O <summary> continua responsável pelo clique e pela navegação por teclado.
if (mainNav) {
  const dropdowns = [...mainNav.querySelectorAll('.nav-dropdown')];
  const desktopHover = window.matchMedia('(min-width: 1051px) and (hover: hover) and (pointer: fine)');
  const closeTimers = new Map();
  const cancelClose = (dropdown) => {
    clearTimeout(closeTimers.get(dropdown));
    closeTimers.delete(dropdown);
  };
  const openDropdown = (dropdown) => {
    dropdowns.forEach((other) => {
      cancelClose(other);
      if (other !== dropdown) other.open = false;
    });
    dropdown.open = true;
  };
  const scheduleClose = (dropdown) => {
    cancelClose(dropdown);
    closeTimers.set(dropdown, setTimeout(() => {
      closeTimers.delete(dropdown);
      if (!dropdown.contains(document.activeElement)) dropdown.open = false;
    }, 180));
  };

  dropdowns.forEach((dropdown) => {
    dropdown.addEventListener('pointerenter', (event) => {
      if (!desktopHover.matches || event.pointerType === 'touch') return;
      openDropdown(dropdown);
    });
    dropdown.querySelector('summary')?.addEventListener('click', (event) => {
      if (!desktopHover.matches || event.pointerType === 'touch' || event.detail === 0) return;
      // O clique do mouse mantém aberto o painel que o hover acabou de revelar.
      event.preventDefault();
      openDropdown(dropdown);
    });
    dropdown.addEventListener('pointerleave', (event) => {
      if (desktopHover.matches && event.pointerType !== 'touch') scheduleClose(dropdown);
    });
    dropdown.addEventListener('focusout', (event) => {
      if (desktopHover.matches && !dropdown.contains(event.relatedTarget) && !dropdown.matches(':hover')) {
        scheduleClose(dropdown);
      }
    });
    dropdown.addEventListener('toggle', () => {
      if (!dropdown.open) cancelClose(dropdown);
    });
  });
  desktopHover.addEventListener('change', () => {
    dropdowns.forEach((dropdown) => {
      cancelClose(dropdown);
      dropdown.open = false;
    });
  });
}

const slides = [...document.querySelectorAll('.quote-slide')];
const slideCount = document.querySelector('.slide-count');
let activeSlide = 0;

function showSlide(index) {
  if (!slides.length) return;
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle('is-active', i === activeSlide));
  if (slideCount) {
    slideCount.innerHTML = `<b>${String(activeSlide + 1).padStart(2, '0')}</b> / ${String(slides.length).padStart(2, '0')}`;
  }
}

document.querySelector('.prev')?.addEventListener('click', () => showSlide(activeSlide - 1));
document.querySelector('.next')?.addEventListener('click', () => showSlide(activeSlide + 1));

// A mesma faixa pode ser navegada por botões, teclado ou gesto de rolagem.
const profileTrack = document.querySelector('#profile-track');
if (profileTrack) {
  const carousel = profileTrack.closest('.profile-carousel');
  const cards = [...profileTrack.querySelectorAll('.profile-card')];
  const previous = carousel.querySelector('.profile-prev');
  const next = carousel.querySelector('.profile-next');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scrollTimer;

  function updateProfiles() {
    const maxScroll = profileTrack.scrollWidth - profileTrack.clientWidth;
    previous.disabled = profileTrack.scrollLeft <= 2;
    next.disabled = profileTrack.scrollLeft >= maxScroll - 2;
  }

  function moveProfiles(direction) {
    if (cards.length < 2) return;
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    const index = Math.round(profileTrack.scrollLeft / step);
    const maxScroll = profileTrack.scrollWidth - profileTrack.clientWidth;
    const left = Math.max(0, Math.min(maxScroll, (index + direction) * step));
    profileTrack.scrollTo({ left, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  }

  previous.addEventListener('click', () => moveProfiles(-1));
  next.addEventListener('click', () => moveProfiles(1));
  profileTrack.addEventListener('keydown', (event) => {
    if (event.target !== profileTrack) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveProfiles(event.key === 'ArrowLeft' ? -1 : 1);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      profileTrack.scrollTo({
        left: event.key === 'Home' ? 0 : profileTrack.scrollWidth - profileTrack.clientWidth,
        behavior: reducedMotion.matches ? 'auto' : 'smooth'
      });
    }
  });
  profileTrack.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(updateProfiles, 120);
  }, { passive: true });
  new ResizeObserver(updateProfiles).observe(profileTrack);
  carousel.querySelector('.profile-controls').hidden = false;
  updateProfiles();
}

// Entradas compartilhadas pelas páginas atuais. Os tempos vêm da home;
// conteúdo visível sem JavaScript, sem a API ou com movimento reduzido.
(() => {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motionPreference.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

  const groups = [
    ['.hero-copy > *', 65],
    ['.hero-visual', 0],
    ['.revision-section-heading > *', 65],
    ['.entry-grid > *', 85],
    ['.hub-feature-intro > *', 65],
    ['.hub-real-stage', 0],
    ['.hub-feature-list > *', 65],
    ['.real-review-grid > *', 65],
    ['.digital-article-grid > *', 65],
    ['.metrics-inner > *', 65],
    ['.intro-heading > *', 65],
    ['.value-grid > .value-card', 90],
    ['.team-story-copy > *', 60],
    ['.team-story-gallery', 0],
    ['.services-heading > *', 80],
    ['.services-bento > .service-bento-card', 85],
    ['.services-foot', 0],
    ['.audience-heading > *', 80],
    ['.profile-carousel', 0],
    ['.hub-intro > *', 80],
    ['.hub-platform-preview', 0],
    ['.approach-heading', 0],
    ['.steps-grid > .step', 90],
    ['.human-support > *', 80],
    ['.testimonial-grid > *', 80],
    ['.partners-copy', 0],
    ['.partner-logos > *', 65],
    ['.footer-callout > *', 80],
    ['.footer-links-grid > *', 65],

    // Planos, Quem somos e Trabalhe conosco.
    ['.plans-hero > .section-shell > *', 65],
    ['.v3-plan-grid > .v3-plan-card', 85],
    ['#differentials-title', 0],
    ['.plans-bento-grid > .plans-bento-card', 85],
    ['.plans-extra-heading > *', 65],
    ['.plans-extra-grid > .plans-extra-card', 85],
    ['.about-hero-copy > *', 65],
    ['.about-team-frame, .about-gallery, .about-differentials-photo, .about-office-mosaic', 0],
    ['.about-purpose-intro > *', 65],
    ['#about-differentials-title, #about-social-title', 0],
    ['.about-differentials-list > article', 85],
    ['.about-social-list > li', 85],
    ['.about-office-heading, .about-address', 65],
    ['.about-cta > .section-shell > *', 65],
    ['.careers-hero-copy > *', 65],
    ['.careers-hero-photo', 0],
    ['.careers-profile > .section-shell > :is(.careers-eyebrow, h2)', 65],
    ['.careers-profile-grid > article', 85],
    ['.careers-section-heading > *', 65],
    ['.careers-jobs-grid > .careers-job', 85],
    ['.careers-cta-inner > *', 65],

    // Modelos de serviços, segmentos e parceiros, inclusive páginas futuras.
    ['.services-hero-content > *', 65],
    ['.service-catalog-heading > *, .service-extras-heading > *', 65],
    ['.service-catalog-grid > li, .service-extra-list > li', 85],
    ['.services-cta > .section-shell > *', 65],
    ['.service-detail-hero-copy > *', 65],
    ['.service-detail-hero-photo, .partner-hero-visual', 0],
    ['.service-detail-section-heading > *', 65],
    ['.service-detail-scope-grid > .service-detail-scope-card', 85],
    ['.service-detail-steps > li', 90],
    ['.service-detail-video-copy > *, .service-detail-technology-copy > *', 65],
    ['.service-detail-video-player, .service-detail-hub-capture', 0],
    ['.segment-paths > article, .partner-support-grid > article', 85],
    ['.segment-platforms > *, .partner-platforms > *', 65],
    ['.partner-demo', 0],

    // Índice local do blog: resultados filtráveis animam como um único bloco.
    ['.blog-hero-copy > *', 65],
    ['.blog-feature', 0],
    ['.blog-section-heading > *', 65],
    ['.blog-cta-copy > *', 65],
    ['.blog-cta-visual, .blog-cta-action', 0],
    ['.blog-resources-grid > article', 85],
    ['.blog-video-grid > article', 85],
    ['.blog-article-results', 0],
    ['.article-heading > *', 65],
    ['.article-cover', 0],
    ['.article-toc, .article-intro, .article-section, .article-author', 0],
    ['.article-contact-inner > *', 65],
    ['.article-promo', 0],
    ['.article-related-heading > *', 65],
    ['.article-related-card', 85],

    ['.contact-hero-copy > *', 65],
    ['.contact-office-copy > *', 65],
    ['.contact-office-photo', 0],

    ['.hub-hero-copy > *', 65],
    ['.hub-hero-visual', 0],
    ['.hub-page-section-heading > *', 65],
    ['.hub-demo', 0],
    ['.hub-extra-grid > article', 85],
    ['.hub-moments-grid > article', 85],
    ['.hub-support-photo', 0],
    ['.hub-support-copy > *', 65],
    ['.hub-page-contact > .section-shell > *', 65],

    // Blocos compartilhados: entradas no contêiner, sem interferir nos slides.
    ['.featured-testimonials, .human-support-photo', 0],
    ['.v3-faq-heading > *', 65],
    ['.v3-faq-list > .v3-faq-item', 65],
    ['.v3-contact-copy > *', 65],
    ['.v3-lead-form, .plans-contact-form', 0]
  ];
  const fadeOnlySelector = [
    '.hero-visual', '.profile-carousel', '.about-team-frame', '.about-gallery',
    '.about-differentials-photo', '.about-office-mosaic', '.careers-hero-photo',
    '.service-detail-hero-photo', '.partner-hero-visual', '.service-detail-video-player',
    '.service-detail-hub-capture', '.featured-testimonials', '.human-support-photo',
    '.contact-office-photo', '.blog-feature', '.blog-article-results', '.blog-cta-visual', '.article-cover',
    '.hub-hero-visual', '.hub-demo', '.hub-support-photo'
  ].join(',');
  const excluded = '[hidden], [inert], [aria-hidden="true"], dialog';
  const planned = new Map();
  const activeAnimations = new Map();
  const played = new WeakSet();
  let stopped = false;

  for (const [selector, interval] of groups) {
    document.querySelectorAll(selector).forEach((element, index) => {
      if (element.closest('.alteracoes-v6') || element.closest(excluded) || planned.has(element)) return;
      planned.set(element, {
        delay: Math.min(index * interval, 180),
        fadeOnly: element.matches(fadeOnlySelector),
        imported: false
      });
    });
  }

  // Mesmo perfil dos blocos importados da home, agora também disponível em Planos.
  const importedSelector = '.hero-copy>*,.hero-art,.audience-heading,.audience-viewport,.section-heading,.hub-heading,.service-card,.hub-visual,.hub-item,.quote-card,.article-card,.faq-grid>div,.contact-copy,.contact-panel';
  document.querySelectorAll(importedSelector).forEach((element) => {
    if (!element.closest('.alteracoes-v6') || element.closest(excluded) || planned.has(element)) return;
    const siblings = [...element.parentElement.children].filter(child => child.matches('.service-card,.quote-card,.article-card,.hub-item'));
    planned.set(element, { delay: Math.max(0, siblings.indexOf(element)) * 70, fadeOnly: false, imported: true });
  });

  // Evita compor duas entradas sobre o mesmo conteúdo (pai e filho).
  for (const element of planned.keys()) {
    let ancestor = element.parentElement;
    while (ancestor) {
      if (planned.has(ancestor)) {
        planned.delete(element);
        break;
      }
      ancestor = ancestor.parentElement;
    }
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (stopped || !entry.isIntersecting) continue;
      const element = entry.target;
      if (played.has(element) || element.closest(excluded)) continue;
      played.add(element);
      observer.unobserve(element);
      // O foco do teclado nunca deve aguardar uma animação.
      if (element.contains(document.activeElement)) continue;
      const settings = planned.get(element);
      const distance = settings.imported ? 18 : window.innerWidth <= 760 ? 16 : 24;
      const animation = element.animate([
        { opacity: 0, translate: settings.fadeOnly ? '0 0' : `0 ${distance}px` },
        { opacity: 1, translate: '0 0' }
      ], {
        duration: settings.imported ? 720 : settings.fadeOnly ? 900 : 780,
        delay: settings.delay,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'backwards'
      });
      animation.id = 'unclik-entry';
      activeAnimations.set(element, animation);
      animation.onfinish = () => {
        activeAnimations.delete(element);
        animation.cancel();
      };
      animation.oncancel = () => activeAnimations.delete(element);
    }
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

  planned.forEach((settings, element) => observer.observe(element));

  document.addEventListener('focusin', (event) => {
    for (const [element, animation] of activeAnimations) {
      if (!element.contains(event.target)) continue;
      animation.cancel();
      activeAnimations.delete(element);
    }
  });

  function stopMotion() {
    stopped = true;
    observer.disconnect();
    activeAnimations.forEach((animation) => animation.cancel());
    activeAnimations.clear();
  }
  motionPreference.addEventListener('change', (event) => {
    if (event.matches) stopMotion();
  });
  window.addEventListener('beforeprint', stopMotion);
})();
