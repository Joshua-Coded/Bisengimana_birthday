// ============ INTRO REVEAL ============
const intro = document.getElementById('intro');
const introName = document.getElementById('introName');
const INTRO_TEXT = 'Bisengimana Bonavanture';
let introActive = true;

INTRO_TEXT.split('').forEach((ch, i) => {
  const span = document.createElement('span');
  span.className = 'letter';
  span.textContent = ch === ' ' ? ' ' : ch;
  span.style.animationDelay = `${0.4 + i * 0.045}s`;
  introName.appendChild(span);
});

const introTotalMs = 400 + INTRO_TEXT.length * 45 + 900;
setTimeout(() => {
  intro.classList.add('hide');
  introActive = false;
}, introTotalMs);

// ============ PARTICLE SYSTEM (confetti + fireworks share one canvas loop) ============
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let particlesRunning = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const CONFETTI_COLORS = ['#2979ff', '#5ec8ff', '#00d4ff', '#ffffff', '#0f3fae'];
const FIREWORK_COLORS = ['#5ec8ff', '#2979ff', '#00d4ff', '#ffffff', '#8fd8ff'];

function spawnConfetti(count = 140) {
  for (let i = 0; i < count; i++) {
    particles.push({
      type: 'confetti',
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.5,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 10,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      speedY: 2 + Math.random() * 3,
      speedX: -1.5 + Math.random() * 3,
      rotation: Math.random() * 360,
      rotationSpeed: -6 + Math.random() * 12,
      life: 0,
      maxLife: 260 + Math.random() * 100,
    });
  }
  ensureParticleLoop();
}

function spawnFirework() {
  const originX = canvas.width * (0.22 + Math.random() * 0.56);
  const originY = canvas.height * (0.18 + Math.random() * 0.32);
  const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
  const count = 44;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.15;
    const speed = 1.8 + Math.random() * 3.2;
    particles.push({
      type: 'firework',
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color,
      size: 1.8 + Math.random() * 1.6,
      life: 0,
      maxLife: 55 + Math.random() * 25,
    });
  }
  ensureParticleLoop();
}

function ensureParticleLoop() {
  if (!particlesRunning) {
    particlesRunning = true;
    requestAnimationFrame(animateParticles);
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((p) => {
    if (p.type === 'confetti') {
      p.x += p.speedX;
      p.y += p.speedY;
      p.rotation += p.rotationSpeed;
      p.life++;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    } else if (p.type === 'firework') {
      p.vy += 0.035;
      p.x += p.vx;
      p.y += p.vy;
      p.life++;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });

  particles = particles.filter((p) => p.life < p.maxLife && p.y < canvas.height + 60);

  if (particles.length > 0) {
    requestAnimationFrame(animateParticles);
  } else {
    particlesRunning = false;
  }
}

let fireworksInterval = null;

function startFireworks() {
  if (fireworksInterval) return;
  spawnFirework();
  fireworksInterval = setInterval(spawnFirework, 900);
}

function stopFireworks() {
  clearInterval(fireworksInterval);
  fireworksInterval = null;
}

// ============ GALLERY CAROUSEL (auto-sliding) ============
const PHOTO_COUNT = 10;
const CAROUSEL_INTERVAL = 4200;
const carouselTrack = document.getElementById('carouselTrack');
const carouselDotsWrap = document.getElementById('carouselDots');
const photos = [];
let carIndex = 0;
let carTimer = null;

for (let i = 1; i <= PHOTO_COUNT; i++) {
  const src = `images/photo${i}.jpg`;
  photos.push(src);

  const figure = document.createElement('figure');
  const img = document.createElement('img');
  img.src = src;
  img.alt = `Bisengimana Bonavanture — birthday photo ${i}`;
  img.loading = i === 1 ? 'eager' : 'lazy';
  if (i === 1) figure.classList.add('active');
  figure.appendChild(img);
  figure.addEventListener('click', () => openLightbox(i - 1));
  carouselTrack.appendChild(figure);

  const dot = document.createElement('button');
  dot.setAttribute('aria-label', `Go to photo ${i}`);
  if (i === 1) dot.classList.add('active');
  dot.addEventListener('click', () => setCarouselSlide(i - 1, true));
  carouselDotsWrap.appendChild(dot);
}

const carFigures = Array.from(carouselTrack.children);
const carDotEls = Array.from(carouselDotsWrap.children);

function setCarouselSlide(index, userTriggered) {
  carIndex = (index + carFigures.length) % carFigures.length;
  carFigures.forEach((fig, i) => fig.classList.toggle('active', i === carIndex));
  carDotEls.forEach((d, i) => d.classList.toggle('active', i === carIndex));
  if (userTriggered) restartCarouselAuto();
}

function restartCarouselAuto() {
  clearInterval(carTimer);
  carTimer = setInterval(() => setCarouselSlide(carIndex + 1, false), CAROUSEL_INTERVAL);
}

function startCarouselAuto() {
  if (carTimer) return;
  restartCarouselAuto();
}

function stopCarouselAuto() {
  clearInterval(carTimer);
  carTimer = null;
}

document.getElementById('carPrev').addEventListener('click', () => setCarouselSlide(carIndex - 1, true));
document.getElementById('carNext').addEventListener('click', () => setCarouselSlide(carIndex + 1, true));

// ============ SLIDE CONTROLLER (no-scroll story mode) ============
const slideEls = Array.from(document.querySelectorAll('.slide'));
const dotsNav = document.getElementById('dots');
const navUp = document.getElementById('navUp');
const navDown = document.getElementById('navDown');
const swipeHint = document.getElementById('swipeHint');
const slideProgress = document.getElementById('slideProgress');
const LAST_SLIDE = slideEls.length - 1;
const GALLERY_SLIDE = 2;
let current = 0;
let isAnimating = false;

slideEls.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
  dot.addEventListener('click', () => goToSlide(i));
  dotsNav.appendChild(dot);
});
const dotEls = Array.from(dotsNav.children);

function pad(n) { return String(n).padStart(2, '0'); }

function updateUI() {
  slideEls.forEach((el, i) => {
    el.classList.toggle('active', i === current);
    el.classList.toggle('prev', i < current);
  });
  dotEls.forEach((d, i) => d.classList.toggle('active', i === current));
  navUp.disabled = current === 0;
  navDown.disabled = current === LAST_SLIDE;
  if (swipeHint) swipeHint.classList.toggle('hidden', current !== 0);
  if (slideProgress) {
    slideProgress.innerHTML = `<span class="now">${pad(current + 1)}</span> / ${pad(slideEls.length)}`;
  }

  if (current === LAST_SLIDE) {
    startFireworks();
  } else {
    stopFireworks();
  }

  if (current === GALLERY_SLIDE) {
    startCarouselAuto();
  } else {
    stopCarouselAuto();
  }
}

function goToSlide(index) {
  if (introActive) return;
  const clamped = Math.max(0, Math.min(LAST_SLIDE, index));
  if (clamped === current || isAnimating) return;
  current = clamped;
  isAnimating = true;
  updateUI();
  setTimeout(() => { isAnimating = false; }, 700);
}

navUp.addEventListener('click', () => goToSlide(current - 1));
navDown.addEventListener('click', () => goToSlide(current + 1));
updateUI();

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (introActive) return;
  if (document.getElementById('lightbox').classList.contains('open')) return;
  if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); goToSlide(current + 1); }
  if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); goToSlide(current - 1); }
});

// Wheel navigation (debounced so one scroll gesture = one slide)
let wheelLocked = false;
window.addEventListener('wheel', (e) => {
  if (introActive) return;
  if (document.getElementById('lightbox').classList.contains('open')) return;
  if (wheelLocked) return;
  if (Math.abs(e.deltaY) < 12) return;
  wheelLocked = true;
  goToSlide(current + (e.deltaY > 0 ? 1 : -1));
  setTimeout(() => { wheelLocked = false; }, 750);
}, { passive: true });

// Touch swipe navigation
let touchStartY = 0;
window.addEventListener('touchstart', (e) => { touchStartY = e.touches[0].clientY; }, { passive: true });
window.addEventListener('touchend', (e) => {
  if (introActive) return;
  if (document.getElementById('lightbox').classList.contains('open')) return;
  const diff = touchStartY - e.changedTouches[0].clientY;
  if (Math.abs(diff) > 50) goToSlide(current + (diff > 0 ? 1 : -1));
}, { passive: true });

// ============ LIGHTBOX ============
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbClose = document.getElementById('lbClose');
const lbPrev = document.getElementById('lbPrev');
const lbNext = document.getElementById('lbNext');
let lbIndex = 0;

function openLightbox(index) {
  lbIndex = index;
  lbImg.src = photos[lbIndex];
  lightbox.classList.add('open');
  stopCarouselAuto();
}

function closeLightbox() {
  lightbox.classList.remove('open');
  if (current === GALLERY_SLIDE) startCarouselAuto();
}

function lbShowNext() {
  lbIndex = (lbIndex + 1) % photos.length;
  lbImg.src = photos[lbIndex];
}

function lbShowPrev() {
  lbIndex = (lbIndex - 1 + photos.length) % photos.length;
  lbImg.src = photos[lbIndex];
}

lbClose.addEventListener('click', closeLightbox);
lbNext.addEventListener('click', lbShowNext);
lbPrev.addEventListener('click', lbShowPrev);
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowRight') lbShowNext();
  if (e.key === 'ArrowLeft') lbShowPrev();
});

// ============ FOOTER YEAR ============
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = `© ${new Date().getFullYear()}`;

// ============ INITIAL CONFETTI BURST ============
document.getElementById('celebrateBtn').addEventListener('click', () => spawnConfetti(180));

window.addEventListener('load', () => {
  setTimeout(() => spawnConfetti(120), introTotalMs + 200);
});
