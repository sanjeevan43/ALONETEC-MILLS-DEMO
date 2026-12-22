const COUNT = 63;
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

const canvas = $('canvas');
const ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const frames = [];
let current = 0, drawn = -1, done = 0;

// Sample Collection Data (replace with confirmed ALONETEC MILLS catalog)
const SAMPLE_COLLECTION = [
  { img: 'frames/005.webp', cat: 'Evening [Sample]', title: '[Sample Piece 01]', desc: '[Editable: Short garment description and fabric note.]' },
  { img: 'frames/015.webp', cat: 'Atelier [Sample]', title: '[Sample Piece 02]', desc: '[Editable: Short garment description and fabric note.]' },
  { img: 'frames/025.webp', cat: 'Bridal [Sample]', title: '[Sample Piece 03]', desc: '[Editable: Short garment description and fabric note.]' },
  { img: 'frames/035.webp', cat: 'Evening [Sample]', title: '[Sample Piece 04]', desc: '[Editable: Short garment description and fabric note.]' },
  { img: 'frames/045.webp', cat: 'Signature [Sample]', title: '[Sample Piece 05]', desc: '[Editable: Short garment description and fabric note.]' },
  { img: 'frames/055.webp', cat: 'Atelier [Sample]', title: '[Sample Piece 06]', desc: '[Editable: Short garment description and fabric note.]' }
];

$('#collection-grid').innerHTML = SAMPLE_COLLECTION.map(item => `
  <article class="product-card reveal">
    <div class="product-photo">
      <img src="${item.img}" alt="${item.title}" loading="lazy">
    </div>
    <p class="product-cat">${item.cat}</p>
    <h3>${item.title}</h3>
    <p>${item.desc}</p>
  </article>
`).join('');

// Canvas sizing & drawing
function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  canvas.width = canvas.clientWidth * d;
  canvas.height = canvas.clientHeight * d;
  drawn = -1;
}

function draw(i) {
  let img = frames[i];
  for (let k = 1; !img && k < COUNT; k++) img = frames[i - k] || frames[i + k];
  if (!img) return;

  const d = canvas.width / canvas.clientWidth;
  const W = canvas.width, H = canvas.height;
  const top = 60 * d;
  const s = Math.min(W / img.width, (H - top) / img.height);
  const w = img.width * s, h = img.height * s;
  const x = (W - w) / 2, y = top + (H - top - h) / 2;

  ctx.fillStyle = '#0B3D2E';
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(img, x, y, w, h);

  const fade = (x0, y0, x1, y1, rx, ry, rw, rh) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#0B3D2E');
    g.addColorStop(1, 'rgba(11,61,46,0)');
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  };
  const f = w * 0.14, v = h * 0.07;
  fade(x, 0, x + f, 0, x - 1, y, f + 1, h);
  fade(x + w, 0, x + w - f, 0, x + w - f, y, f + 1, h);
  fade(0, y, 0, y + v, x, y - 1, w, v + 1);
  fade(0, y + h, 0, y + h - v, x, y + h - v, w, v + 1);
}

const clamp = n => Math.max(0, Math.min(1, n));
function tick() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? clamp(scrollY / max) : 0;
  current += (p - current) * 0.18;
  if (Math.abs(p - current) < 0.0005 || still) current = p;
  const i = Math.round(current * (COUNT - 1));
  if (i !== drawn) { draw(i); drawn = i; }
  requestAnimationFrame(tick);
}

function load(i) {
  return new Promise(res => {
    const img = new Image();
    img.onload = () => { frames[i] = img; end(); };
    img.onerror = end;
    img.src = `frames/${String(i + 1).padStart(3, '0')}.webp`;
    function end() {
      done++;
      const pc = Math.round((done / COUNT) * 100) + '%';
      $('.loader-bar i').style.width = pc;
      $('.loader span').textContent = pc;
      res();
    }
  });
}

addEventListener('resize', size);
size();
Promise.all(Array.from({ length: COUNT }, (_, i) => load(i))).then(() => {
  $('.loader').remove();
  drawn = -1;
  tick();
  reveal();
});

// Scroll reveal
function reveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  $$('.reveal').forEach(el => io.observe(el));
}

// Mobile navigation toggle
const navToggle = $('.nav-toggle');
const siteNav = $('#primary-nav');
navToggle.addEventListener('click', () => {
  const open = siteNav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(open));
});
$$('#primary-nav a').forEach(link => {
  link.addEventListener('click', () => {
    siteNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Active section indicator
const navLinks = $$('#primary-nav a');
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const id = e.target.getAttribute('id');
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
    }
  });
}, { rootMargin: '-40% 0px -50% 0px' });
$$('main section[id], main.hero').forEach(sec => sectionObserver.observe(sec));

// Gallery Lightbox
const lightbox = $('#lightbox');
const lbImg = $('.lightbox img');
const lbCap = $('.lightbox-caption');

$$('.gallery-item').forEach(btn => {
  btn.addEventListener('click', () => {
    lbImg.src = btn.dataset.src;
    lbImg.alt = btn.querySelector('img').alt;
    lbCap.textContent = btn.dataset.caption || '';
    lightbox.hidden = false;
  });
});

function closeLightbox() {
  lightbox.hidden = true;
  lbImg.src = '';
}
$('.lightbox-close').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !lightbox.hidden) closeLightbox(); });

// Contact form validation (no fake submission)
$('#contact-form').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  const status = $('#form-status');
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const message = form.message.value.trim();

  if (!name || !email || !message) {
    status.className = 'error';
    status.textContent = 'Please complete all required fields (Name, Email, and Message).';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    status.className = 'error';
    status.textContent = 'Please enter a valid email address.';
    return;
  }
  status.className = 'notice';
  status.textContent = 'Form validated. No backend or form service is connected yet — please email [hello@alonetecmills.com] directly.';
});
