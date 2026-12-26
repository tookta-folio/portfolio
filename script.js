const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Fade content in as it scrolls into view.
document.documentElement.classList.add('js');
const fader = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('seen');
    fader.unobserve(entry.target);
  });
});
$$('section > *, section > .row > *, .card, .work > h2, .contact > *, .more > *').forEach(el => {
  if (el.classList.contains('row')) return;
  el.classList.add('fade');
  fader.observe(el);
});

// Mobile menu.
const menu = $('.menu');
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
});

// Click an image to enlarge it, click again (or press Escape) to close.
const viewer = $('dialog');
if (viewer) {
  $$('.zoom').forEach(button => button.addEventListener('click', () => {
    const img = $('img', button);
    $('img', viewer).src = img.src;
    $('img', viewer).alt = img.alt;
    viewer.showModal();
  }));
  viewer.addEventListener('click', () => viewer.close());
}

// Image galleries: arrows, dots, swipe.
$$('.gallery').forEach(gallery => {
  const slides = $('.slides', gallery);
  const dots = $('.dots', gallery);
  const count = slides.children.length;
  const current = () => Math.round(slides.scrollLeft / slides.clientWidth) || 0;
  const go = i => slides.scrollTo({ left: ((i + count) % count) * slides.clientWidth, behavior: 'smooth' });

  for (let i = 0; i < count; i++) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Image ${i + 1} of ${count}`);
    dot.addEventListener('click', () => go(i));
    dots.append(dot);
  }
  const mark = () => {
    [...dots.children].forEach((dot, i) => dot.classList.toggle('on', i === current()));
    // On phones, slides with text differ a lot in height: fit the current one.
    if (gallery.classList.contains('wide')) {
      slides.style.height = innerWidth <= 640 ? `${slides.children[current()].offsetHeight}px` : '';
    }
  };
  $('.prev', gallery).addEventListener('click', () => go(current() - 1));
  $('.next', gallery).addEventListener('click', () => go(current() + 1));
  slides.addEventListener('keydown', event => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step) { event.preventDefault(); go(current() + step); }
  });
  slides.addEventListener('scroll', mark, { passive: true });
  addEventListener('resize', mark);
  gallery.closest('details')?.addEventListener('toggle', mark);
  mark();
});

// Live Figma boards on top of their still images. Claude's preview blocks
// embedded sites, so the still image stays there.
if (!/claude/.test(location.hostname) && location.protocol.startsWith('http')) {
  $$('[data-embed]').forEach(frame => {
    const iframe = document.createElement('iframe');
    iframe.src = frame.dataset.embed;
    iframe.title = $('img', frame).alt;
    iframe.loading = 'lazy';
    iframe.allowFullscreen = true;
    frame.append(iframe);
  });
}

// Step bar and back-to-top button.
const bar = $('.stepbar');
const phases = $$('.band');
const topButton = $('.top');
const toggle = bar && $('button', bar);
const steps = bar ? $$('li', bar).length : 0;
const update = () => {
  if (topButton) topButton.classList.toggle('show', scrollY > 1200);
  if (!bar) return;
  const tops = phases.map(phase => phase.getBoundingClientRect().top);
  const step = Math.min(tops.filter(top => top < 160).length, steps);
  bar.hidden = tops[0] > 0 || tops[steps] < 108;
  $$('li', bar).forEach((li, i) => li.classList.toggle('on', i < step));
  if (step) {
    $('b', toggle).textContent = step;
    $('span', toggle).textContent = phases[step - 1].textContent;
  }
};
if (bar) {
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true');
  });
  $$('a', bar).forEach(a => a.addEventListener('click', () => toggle.setAttribute('aria-expanded', 'false')));
}
if (topButton) {
  topButton.addEventListener('click', event => {
    event.preventDefault();
    scrollTo({ top: 0 });
  });
}
addEventListener('scroll', update, { passive: true });
addEventListener('resize', update);
update();
