'use strict';

const preview = document.querySelector('#sample-dialog');
const previewImage = document.querySelector('#sample-image');
let previewTrigger;
if (typeof preview.showModal === 'function') {
  for (const link of document.querySelectorAll('[data-preview]')) {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      previewTrigger = link;
      previewImage.src = link.href;
      previewImage.alt = link.querySelector('img').alt;
      preview.showModal();
    });
  }
  preview.addEventListener('click', event => {
    if (event.target === preview) preview.close();
  });
  preview.addEventListener('close', () => previewTrigger?.focus());
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(items => {
      for (const item of items) {
        if (item.isIntersecting) {
          item.target.classList.add('entered');
          observer.unobserve(item.target);
        }
      }
    }, {threshold: 0.12});
    for (const el of document.querySelectorAll('.reveal, .metric, .chapter, .growth-flow li, .questions details, .button, .footer')) observer.observe(el);
  }
  let framePending = false;
  const updateProgress = () => {
    const range = document.documentElement.scrollHeight - innerHeight;
    const progress = range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0;
    document.querySelector('.progress').style.transform = 'scaleX(' + progress + ')';
    framePending = false;
  };
  const requestProgress = () => {
    if (!framePending) {
      framePending = true;
      requestAnimationFrame(updateProgress);
    }
  };
  addEventListener('scroll', requestProgress, {passive: true});
  addEventListener('resize', requestProgress);
  updateProgress();
}

const book = document.querySelector('#book-stage');
const leftPage = document.querySelector('#book-left');
const rightPage = document.querySelector('#book-page');
const bookCaption = document.querySelector('#book-caption');
const bookControls = document.querySelector('.book-controls');
const toggle = document.querySelector('#book-toggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const pages = [
  { src: leftPage.getAttribute('src'), label: 'Cover', alt: leftPage.alt },
  ...[...document.querySelectorAll('[data-preview]')].map(link => ({
    src: link.getAttribute('href'),
    label: link.closest('figure').querySelector('figcaption').textContent.trim(),
    alt: link.querySelector('img').alt,
  })),
];

let current = 1;
let entranceDone = reducedMotion.matches;
let playing = !reducedMotion.matches;
let timer;
let turning = false;
let visible = true;
const wrap = index => (index + pages.length) % pages.length;

function showPage(element, index) {
  element.src = pages[index].src;
  element.alt = pages[index].alt;
}

function scheduleTurn() {
  clearTimeout(timer);
  if (entranceDone && playing && visible && !turning && !document.hidden && !preview.open) {
    timer = setTimeout(() => turnPage(1), 2450);
  }
}

function face(index, side) {
  const image = new Image();
  image.src = pages[index].src;
  image.alt = '';
  image.className = 'turn-face ' + side;
  return image;
}

async function turnPage(direction) {
  if (turning || !entranceDone) return;
  turning = true;
  clearTimeout(timer);
  const next = wrap(current + direction);
  const nextLeft = wrap(next - 1);
  const front = face(direction > 0 ? current : wrap(current - 1), 'front');
  const back = face(direction > 0 ? current : next, 'back');
  const incoming = new Image();
  incoming.src = pages[direction > 0 ? next : nextLeft].src;
  const leaf = document.createElement('div');
  leaf.className = direction > 0 ? 'spread-leaf' : 'spread-leaf reverse';
  leaf.setAttribute('aria-hidden', 'true');
  try {
    await Promise.all([incoming.decode(), front.decode(), back.decode()]);
    if (!reducedMotion.matches && typeof leaf.animate === 'function') {
      leaf.append(front, back);
      book.append(leaf);
      if (direction > 0) showPage(rightPage, next);
      else showPage(leftPage, nextLeft);
      const animation = leaf.animate([
        {transform: 'rotateY(0deg)'},
        {transform: 'rotateY(' + (direction > 0 ? -180 : 180) + 'deg)'},
      ], {duration: 505, easing: 'cubic-bezier(.38,.18,.24,1)', fill: 'forwards'});
      await animation.finished;
    }
    showPage(leftPage, nextLeft);
    showPage(rightPage, next);
    current = next;
    bookCaption.textContent = pages[nextLeft].label + ' · ' + pages[next].label;
  } catch {
    showPage(leftPage, wrap(current - 1));
    showPage(rightPage, current);
  } finally {
    leaf.remove();
    turning = false;
    scheduleTurn();
  }
}

function setPlaying(value) {
  playing = value;
  toggle.textContent = value ? 'Pause' : 'Play';
  toggle.setAttribute('aria-label', value ? 'Pause automatic page turns' : 'Play automatic page turns');
  scheduleTurn();
}

bookControls.hidden = false;
document.querySelector('#book-prev').addEventListener('click', () => turnPage(-1));
document.querySelector('#book-next').addEventListener('click', () => turnPage(1));
toggle.addEventListener('click', () => setPlaying(!playing));
const enlarge = document.querySelector('#book-enlarge');
if (typeof preview.showModal === 'function') {
  enlarge.addEventListener('click', () => {
    previewTrigger = enlarge;
    previewImage.src = rightPage.src;
    previewImage.alt = rightPage.alt;
    preview.showModal();
    scheduleTurn();
  });
} else {
  enlarge.hidden = true;
}
reducedMotion.addEventListener?.('change', event => {
  if (event.matches) entranceDone = true;
  setPlaying(!event.matches);
});
document.addEventListener('visibilitychange', scheduleTurn);
preview.addEventListener('close', scheduleTurn);
for (const link of document.querySelectorAll('[data-preview]')) link.addEventListener('click', scheduleTurn);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    scheduleTurn();
  });
  observer.observe(book);
}
if (!entranceDone) {
  const startFlips = () => {
    if (entranceDone) return;
    entranceDone = true;
    scheduleTurn();
  };
  const entrance = book.getAnimations?.().find(animation => animation.animationName === 'book-entry');
  if (entrance) entrance.finished.then(startFlips, startFlips);
  else setTimeout(startFlips, 1800);
}
setPlaying(playing);
