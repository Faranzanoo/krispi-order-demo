/* ============================================================
   home.js — Logika Halaman Home
   Krispi Demo
   ============================================================ */

/* ── Navbar scroll effect ──────────────────────────────────── */
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
});

/* ── Mobile menu toggle ────────────────────────────────────── */
function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  if (menu) menu.classList.toggle('open');
}
document.addEventListener('click', (e) => {
  const menu   = document.getElementById('mobile-menu');
  const burger = document.getElementById('burger-btn');
  if (menu && burger && !menu.contains(e.target) && !burger.contains(e.target)) {
    menu.classList.remove('open');
  }
});

/* ── Animasi scroll ────────────────────────────────────────── */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity   = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

/* ── Render Menu Highlight dari data.js ────────────────────── */
function renderMenuHighlight() {
  const grid = document.getElementById('menu-highlight-grid');
  if (!grid || typeof loadMenuHighlight === 'undefined') return;

  const highlights = loadMenuHighlight();
  grid.innerHTML = '';

  highlights.forEach(h => {
    const div = document.createElement('div');
    div.className = 'menu-highlight-card' + (h.featured ? ' featured' : '');

    const badgeStyle = h.badge_color ? `style="${esc(h.badge_color)}"` : '';
    div.innerHTML = `
      <div class="menu-hl-badge" ${badgeStyle}>${esc(h.badge)}</div>
      <div class="menu-hl-icon">${esc(h.icon)}</div>
      <h3>${esc(h.nama)}</h3>
      <p>${esc(h.deskripsi)}</p>
      <div class="menu-hl-price">Rp ${Number(h.harga).toLocaleString('id-ID')}</div>
      <a href="index.html" class="btn-hl-order">Pesan Sekarang</a>
    `;
    grid.appendChild(div);
  });
}

/* ── Inject link dinamis dari data.js + localStorage ──────── */
function injectKontakDinamis() {
  // Cek apakah ada data kontak yang disimpan admin, jika tidak pakai default dari data.js
  let kontak = {};
  try {
    const saved = localStorage.getItem('demo_kontak');
    if (saved) kontak = JSON.parse(saved);
  } catch(e) {}

  const wa        = kontak.wa        || (typeof NOMOR_WA        !== 'undefined' ? NOMOR_WA        : '');
  const waTampil  = kontak.wa_tampil || (typeof NOMOR_WA_TAMPIL !== 'undefined' ? NOMOR_WA_TAMPIL : '');
  const ig        = kontak.ig        || (typeof INSTAGRAM        !== 'undefined' ? INSTAGRAM        : '');
  const igHandle  = kontak.ig_handle || (typeof INSTAGRAM_HANDLE !== 'undefined' ? INSTAGRAM_HANDLE : '');
  const yt        = kontak.yt        || (typeof YOUTUBE          !== 'undefined' ? YOUTUBE          : '');
  const ytHandle  = kontak.yt_handle || (typeof YOUTUBE_HANDLE  !== 'undefined' ? YOUTUBE_HANDLE  : '');
  const tokped    = kontak.tokped    || (typeof TOKOPEDIA        !== 'undefined' ? TOKOPEDIA        : '');
  const shopee    = kontak.shopee    || (typeof SHOPEE           !== 'undefined' ? SHOPEE           : '');
  const alamat    = kontak.alamat    || (typeof ALAMAT_TEKS      !== 'undefined' ? ALAMAT_TEKS      : '');
  const maps      = kontak.maps      || (typeof ALAMAT_MAPS      !== 'undefined' ? ALAMAT_MAPS      : '');

  if (!wa) return;

  // WA links
  document.querySelectorAll('[data-wa-link]').forEach(el => {
    const teks = el.getAttribute('data-wa-link') || '';
    el.href = `https://wa.me/${waDigits(wa)}${teks ? '?text=' + teks : ''}`;
  });

  // WA teks tampil
  document.querySelectorAll('[data-wa-teks]').forEach(el => { el.textContent = waTampil; });

  // Instagram
  document.querySelectorAll('[data-ig-link]').forEach(el => { el.href = safeUrl(ig); });
  document.querySelectorAll('[data-ig-handle]').forEach(el => { el.textContent = igHandle; });

  // YouTube
  document.querySelectorAll('[data-yt-link]').forEach(el => { el.href = safeUrl(yt); });
  document.querySelectorAll('[data-yt-handle]').forEach(el => { el.textContent = ytHandle; });

  // Tokopedia
  document.querySelectorAll('[data-tokped-link]').forEach(el => { el.href = safeUrl(tokped); });

  // Shopee
  document.querySelectorAll('[data-shopee-link]').forEach(el => { el.href = safeUrl(shopee); });

  // Alamat
  document.querySelectorAll('[data-alamat-teks]').forEach(el => { el.textContent = alamat; });
  document.querySelectorAll('[data-alamat-maps]').forEach(el => { el.href = safeUrl(maps); });
}

/* ── Inject Jam Operasional di Footer & CTA ────────────────── */
function injectJamOperasional() {
  if (typeof getOperasional === 'undefined') return;

  const ops = getOperasional();
  const HARI_MAP = { 0:'Minggu',1:'Senin',2:'Selasa',3:'Rabu',4:'Kamis',5:'Jumat',6:'Sabtu' };

  // Kumpulkan hari buka
  const hariBuka = [];
  let jamBukaRef = '07:00', jamTutupRef = '19:00';
  for (let i = 0; i <= 6; i++) {
    const s = ops.hari[i];
    if (s && s.buka) { hariBuka.push(i); jamBukaRef = s.jam_buka; jamTutupRef = s.jam_tutup; }
  }

  let teksHari = 'Setiap Hari';
  if (hariBuka.length === 7) {
    teksHari = 'Senin–Minggu';
  } else if (hariBuka.length === 0) {
    teksHari = 'Libur';
  } else {
    teksHari = hariBuka.map(i => HARI_MAP[i]).join(', ');
  }

  const jamTampil = jamBukaRef.replace(':','.')+' – '+jamTutupRef.replace(':','.');
  const teksLengkap = `${teksHari} ${jamTampil}`;

  document.querySelectorAll('[data-jam-ops]').forEach(el => {
    el.textContent = teksLengkap;
  });

  // Footer hours list
  document.querySelectorAll('[data-footer-hours]').forEach(ul => {
    ul.innerHTML = `<li><span>${teksHari}</span><span>${jamBukaRef.replace(':','.')} – ${jamTutupRef.replace(':','.')}</span></li>`;
  });
}

/* ── Inject Pengumuman ─────────────────────────────────────── */
function injectPengumuman() {
  if (typeof loadPengumuman === 'undefined') return;
  const p = loadPengumuman();
  const banner = document.getElementById('banner-pengumuman');
  if (!banner) return;

  if (p.aktif && p.teks) {
    const colors = {
      info:    { bg: '#EFF6FF', color: '#1D4ED8', icon: 'fa-circle-info' },
      promo:   { bg: '#FFF7ED', color: '#C2410C', icon: 'fa-tag' },
      warning: { bg: '#FEF9C3', color: '#92400E', icon: 'fa-triangle-exclamation' },
    };
    const c = colors[p.tipe] || colors.info;
    banner.style.cssText = `background:${c.bg};color:${c.color};padding:10px 20px;text-align:center;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center;gap:8px;`;
    banner.innerHTML = `<i class="fas ${c.icon}"></i><span>${esc(p.teks)}</span>`;
    banner.style.display = 'flex';
  } else {
    banner.style.display = 'none';
  }
}

/* ── Init ──────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  renderMenuHighlight();
  injectKontakDinamis();
  injectJamOperasional();
  injectPengumuman();

  const animEls = document.querySelectorAll(
    '.keunggulan-card, .menu-highlight-card, .about-grid, .marketplace-banner'
  );
  animEls.forEach((el, i) => {
    el.style.opacity    = '0';
    el.style.transform  = 'translateY(28px)';
    el.style.transition = `opacity 0.5s ease ${i * 0.07}s, transform 0.5s ease ${i * 0.07}s`;
    observer.observe(el);
  });
});
