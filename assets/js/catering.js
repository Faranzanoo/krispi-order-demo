/* ============================================================
   catering.js — Halaman Catering (catering.html)
   Krispi Demo
   ============================================================ */

/* ── Navbar scroll ────────────────────────────────────────── */
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
});

/* ── Mobile menu ──────────────────────────────────────────── */
function toggleMobileMenu() {
  document.getElementById('mobile-menu').classList.toggle('open');
}
document.addEventListener('click', (e) => {
  const menu   = document.getElementById('mobile-menu');
  const burger = document.getElementById('burger-btn');
  if (menu && burger && !menu.contains(e.target) && !burger.contains(e.target)) {
    menu.classList.remove('open');
  }
});

/* ── FAQ accordion ────────────────────────────────────────── */
function toggleFaq(item) {
  const answer = item.querySelector('.faq-answer');
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(i => {
    i.classList.remove('open');
    i.querySelector('.faq-answer').classList.remove('open');
  });
  if (!isOpen) { item.classList.add('open'); answer.classList.add('open'); }
}

/* ── Smooth scroll ────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior:'smooth', block:'start' }); }
  });
});

/* ── Format Rupiah ────────────────────────────────────────── */
function formatRupiah(n) { return 'Rp ' + n.toLocaleString('id-ID'); }

/* ── Render Area Layanan dari data.js ─────────────────────── */
function renderAreaLayanan() {
  const grid = document.getElementById('area-catering-grid');
  if (!grid) return;
  const areas = loadAreaCatering();
  grid.innerHTML = '';
  areas.forEach(a => {
    const div = document.createElement('div');
    div.className = 'area-card anim-fade';
    div.innerHTML = `
      <div class="area-icon">${esc(a.icon)}</div>
      <div class="area-info">
        <h4>${esc(a.nama)}</h4>
        <p>${esc(a.deskripsi)}</p>
      </div>
    `;
    grid.appendChild(div);
  });
}

/* ── Render Paket Catering dari data.js ───────────────────── */
function renderPaketCatering() {
  const grid = document.getElementById('paket-catering-grid');
  if (!grid) return;
  const pakets = loadPaketCatering();
  grid.innerHTML = '';

  pakets.forEach(p => {
    const waText = encodeURIComponent(`Halo Krispi Demo! Saya mau pesan ${esc(p.nama)}.`);
    let _wa = NOMOR_WA;
    try { const _k = localStorage.getItem('demo_kontak'); if (_k) { const _kp = JSON.parse(_k); if (_kp.wa) _wa = _kp.wa; } } catch(e) {}
    const waLink = `https://wa.me/${waDigits(_wa)}?text=${waText}`;

    const menuHTML = p.menu_list.map(m => {
      if (m.tipe === 'tambahan') return `<li class="tambahan"><i class="fas fa-plus-circle"></i> ${esc(m.teks)}</li>`;
      if (m.tipe === 'catatan')  return `<li class="catatan"><i class="fas fa-info-circle"></i> ${esc(m.teks)}</li>`;
      return `<li><i class="fas fa-check-circle"></i> ${esc(m.teks)}</li>`;
    }).join('');

    const chipsHTML = (p.chips || []).map(c => {
      let icon = 'fa-circle-check';
      if (c.toLowerCase().includes('h-') || c.toLowerCase().includes('hari')) icon = 'fa-clock';
      else if (c.toLowerCase().includes('dus') || c.toLowerCase().includes('packing') || c.toLowerCase().includes('box')) icon = 'fa-box';
      else if (c.toLowerCase().includes('antar') || c.toLowerCase().includes('truck')) icon = 'fa-truck';
      else if (c.toLowerCase().includes('premium') || c.toLowerCase().includes('bintang') || c.toLowerCase().includes('star')) icon = 'fa-star';
      return `<span class="paket-chip"><i class="fas ${icon}"></i> ${esc(c)}</span>`;
    }).join('');

    const div = document.createElement('div');
    div.className = 'paket-card anim-fade' + (p.unggulan ? ' unggulan' : '');
    div.innerHTML = `
      ${p.unggulan && p.badge ? `<div class="paket-badge-unggulan">${esc(p.badge)}</div>` : ''}
      <div class="paket-header${p.unggulan ? ' unggulan' : ''}">
        <div class="paket-nama">${esc(p.nama)}</div>
        <div class="paket-sub">${esc(p.sub)}</div>
        <div class="paket-harga-wrap">
          <div class="paket-harga">${formatRupiah(p.harga)}</div>
          <div class="paket-harga-satuan">/ porsi</div>
        </div>
        <div class="paket-min"><i class="fas fa-users"></i> Min. ${p.min_porsi} porsi</div>
      </div>
      <div class="paket-body">
        <ul class="paket-menu-list">${menuHTML}</ul>
        ${chipsHTML ? `<div class="paket-info-chips">${chipsHTML}</div>` : ''}
        <a href="${waLink}" target="_blank" class="btn-pesan-paket wa">
          <i class="fab fa-whatsapp"></i> Pesan via WhatsApp
        </a>
      </div>
    `;
    grid.appendChild(div);
  });
}

/* ── Render Menu Tersedia untuk Catering (otomatis dari MENU_DATA) ── */
const ICON_MAP = {
  'Paket Hemat':     '🍱',
  'Makanan Utama':   '🍗',
  'Snack Krispi':    '🧆',
  'Minuman Segar':   '🥤',
  'Toping Tambahan': '🌶️',
};

function renderMenuCatering() {
  const grid = document.getElementById('menu-catering-grid');
  if (!grid || typeof MENU_DATA === 'undefined') return;

  const hargaData = JSON.parse(localStorage.getItem('demo_harga')) || {};
  const statusData= JSON.parse(localStorage.getItem('demo_status'))|| {};
  const descrData = JSON.parse(localStorage.getItem('demo_deskripsi')) || {};

  const grouped = {};
  MENU_DATA.forEach(item => {
    const statusAktif = statusData[item.nama] !== undefined ? statusData[item.nama] : item.status;
    if (statusAktif !== 'aktif') return;
    if (!grouped[item.kategori]) grouped[item.kategori] = [];
    grouped[item.kategori].push(item);
  });

  const urutan = KATEGORI_CONFIG.map(k => k.nama);
  grid.innerHTML = '';

  urutan.forEach(kategori => {
    if (!grouped[kategori]) return;
    const emoji = ICON_MAP[kategori] || '🍽️';
    const card  = document.createElement('div');
    card.className = 'menu-cat-card anim-fade';
    const itemsHTML = grouped[kategori].map(item => {
      const h = hargaData[item.nama] !== undefined ? hargaData[item.nama] : item.harga;
      const d = descrData[item.nama] !== undefined ? descrData[item.nama] : (item.deskripsi || '');
      return `<li>
        <span>${esc(item.nama)}${d ? ` <small style="color:#9CA3AF;font-weight:600"> — ${esc(d)}</small>` : ''}</span>
        <span class="harga-item">${formatRupiah(h)}</span>
      </li>`;
    }).join('');

    card.innerHTML = `
      <div class="menu-cat-title">
        <div class="menu-cat-icon-small">${esc(emoji)}</div>
        ${esc(kategori)}
      </div>
      <ul class="menu-cat-items">${itemsHTML}</ul>
    `;
    grid.appendChild(card);
  });

  // Animasi
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), 60 * i);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.anim-fade').forEach(el => obs.observe(el));
}

/* ── Inject link & info dinamis dari data.js ──────────────── */
function injectKontakCatering() {
  let kontak = {};
  try {
    const saved = localStorage.getItem('demo_kontak');
    if (saved) kontak = JSON.parse(saved);
  } catch(e) {}

  const wa       = kontak.wa        || (typeof NOMOR_WA        !== 'undefined' ? NOMOR_WA        : '');
  const waTampil = kontak.wa_tampil || (typeof NOMOR_WA_TAMPIL !== 'undefined' ? NOMOR_WA_TAMPIL : '');
  const ig       = kontak.ig        || (typeof INSTAGRAM        !== 'undefined' ? INSTAGRAM        : '');
  const igHandle = kontak.ig_handle || (typeof INSTAGRAM_HANDLE !== 'undefined' ? INSTAGRAM_HANDLE : '');
  const yt       = kontak.yt        || (typeof YOUTUBE          !== 'undefined' ? YOUTUBE          : '');
  const ytHandle = kontak.yt_handle || (typeof YOUTUBE_HANDLE  !== 'undefined' ? YOUTUBE_HANDLE  : '');
  const tokped   = kontak.tokped    || (typeof TOKOPEDIA        !== 'undefined' ? TOKOPEDIA        : '');
  const shopee   = kontak.shopee    || (typeof SHOPEE           !== 'undefined' ? SHOPEE           : '');
  const alamat   = kontak.alamat    || (typeof ALAMAT_TEKS      !== 'undefined' ? ALAMAT_TEKS      : '');
  const maps     = kontak.maps      || (typeof ALAMAT_MAPS      !== 'undefined' ? ALAMAT_MAPS      : '');

  if (!wa) return;
  document.querySelectorAll('[data-wa-link]').forEach(el => {
    const teks = el.getAttribute('data-wa-link') || '';
    el.href = `https://wa.me/${waDigits(wa)}${teks ? '?text=' + teks : ''}`;
  });
  document.querySelectorAll('[data-wa-teks]').forEach(el => { el.textContent = waTampil; });
  document.querySelectorAll('[data-ig-link]').forEach(el => { el.href = safeUrl(ig); });
  document.querySelectorAll('[data-ig-handle]').forEach(el => { el.textContent = igHandle; });
  document.querySelectorAll('[data-yt-link]').forEach(el => { el.href = safeUrl(yt); });
  document.querySelectorAll('[data-yt-handle]').forEach(el => { el.textContent = ytHandle; });
  document.querySelectorAll('[data-tokped-link]').forEach(el => { el.href = safeUrl(tokped); });
  document.querySelectorAll('[data-shopee-link]').forEach(el => { el.href = safeUrl(shopee); });
  document.querySelectorAll('[data-alamat-teks]').forEach(el => { el.textContent = alamat; });
  document.querySelectorAll('[data-alamat-maps]').forEach(el => { el.href = safeUrl(maps); });
}

/* ── Inject Jam Operasional ───────────────────────────────── */
function injectJamOperasionalCatering() {
  if (typeof getOperasional === 'undefined') return;
  const ops = getOperasional();
  const HARI_MAP = {0:'Minggu',1:'Senin',2:'Selasa',3:'Rabu',4:'Kamis',5:'Jumat',6:'Sabtu'};

  const hariBuka = [];
  let jamBukaRef = '07:00', jamTutupRef = '19:00';
  for (let i = 0; i <= 6; i++) {
    const s = ops.hari[i];
    if (s && s.buka) { hariBuka.push(i); jamBukaRef = s.jam_buka; jamTutupRef = s.jam_tutup; }
  }
  let teksHari = hariBuka.length === 7 ? 'Senin–Minggu' : hariBuka.map(i => HARI_MAP[i]).join(', ');
  const jamTampil = jamBukaRef.replace(':','.')+' – '+jamTutupRef.replace(':','.');

  document.querySelectorAll('[data-jam-ops]').forEach(el => {
    el.textContent = `${teksHari} ${jamTampil}`;
  });
  document.querySelectorAll('[data-footer-hours]').forEach(ul => {
    ul.innerHTML = `<li><span>${teksHari}</span><span>${jamBukaRef.replace(':','.')} – ${jamTutupRef.replace(':','.')}</span></li>`;
  });
}

/* ── Inject Pengumuman ────────────────────────────────────── */
function injectPengumumanCatering() {
  if (typeof loadPengumuman === 'undefined') return;
  const p = loadPengumuman();
  const banner = document.getElementById('banner-pengumuman');
  if (!banner) return;
  if (p.aktif && p.teks) {
    const colors = {
      info:    { bg:'#EFF6FF', color:'#1D4ED8', icon:'fa-circle-info' },
      promo:   { bg:'#FFF7ED', color:'#C2410C', icon:'fa-tag' },
      warning: { bg:'#FEF9C3', color:'#92400E', icon:'fa-triangle-exclamation' },
    };
    const c = colors[p.tipe] || colors.info;
    banner.style.cssText = `background:${c.bg};color:${c.color};padding:10px 20px;text-align:center;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center;gap:8px;`;
    banner.innerHTML = `<i class="fas ${c.icon}"></i><span>${esc(p.teks)}</span>`;
    banner.style.display = 'flex';
  } else {
    banner.style.display = 'none';
  }
}

/* ── Init ─────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  injectKontakCatering();
  injectJamOperasionalCatering();
  injectPengumumanCatering();
  renderAreaLayanan();
  renderPaketCatering();
  renderMenuCatering();
});
