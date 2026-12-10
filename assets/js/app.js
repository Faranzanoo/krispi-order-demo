/* ============================================================
   app.js — Logika Customer Page (index.html)
   Krispi Demo
   ============================================================ */

let keranjang     = [];
let totalBelanja  = 0;
let kategoriAktif = 'Semua';
let querySearch   = '';

/* ══════════════════════════════════════════════════════════
   RENDER KATALOG
══════════════════════════════════════════════════════════ */
function renderKatalog() {
  const container = document.getElementById('katalog-container');
  container.innerHTML = '';

  KATEGORI_CONFIG.forEach(kat => {
    const items = MENU_DATA.filter(m => m.kategori === kat.nama);
    if (!items.length) return;

    const section = document.createElement('div');
    section.className = 'katalog-section';
    section.dataset.seksiKategori = kat.nama;

    section.innerHTML = `
      <h2 class="kategori-title">
        ${esc(kat.nama)}
      </h2>
      <div class="menu-grid" id="grid-${esc(kat.nama.replace(/\s/g,'-'))}"></div>
    `;
    container.appendChild(section);

    const grid = section.querySelector('.menu-grid');
    items.forEach(item => grid.appendChild(buatCardMenu(item)));
  });

  renderFilterButtons();
}

function buatCardMenu(item) {
  const div = document.createElement('div');
  div.className = 'card-menu';
  div.dataset.idMenu   = item.id_menu;
  div.dataset.kategori = item.kategori;
  div.dataset.nama     = item.nama.toLowerCase();

  div.innerHTML = `
    <div class="card-icon-wrap bg-gradient-to-br ${esc(item.bg_color)}">
      <i class="${esc(item.icon)} ${esc(item.icon_color)}"></i>
    </div>
    <div class="card-body">
      <div class="card-nama">${esc(item.nama)}</div>
      <div class="card-deskripsi">${esc(item.deskripsi || '')}</div>
      <div class="card-stok" id="stok-${item.id_menu}"></div>
      <div class="card-harga" id="harga-${item.id_menu}">Rp ${item.harga.toLocaleString('id-ID')}</div>
      <button class="btn-tambah" id="btn-${item.id_menu}"
        onclick="tambahKeKeranjang(${item.id_menu})">
        <i class="fas fa-plus"></i> Tambah
      </button>
    </div>
  `;
  return div;
}

/* ══════════════════════════════════════════════════════════
   FILTER & SEARCH
══════════════════════════════════════════════════════════ */
function renderFilterButtons() {
  const wrap = document.getElementById('filter-kategori-buttons');
  wrap.innerHTML = '';
  KATEGORI_CONFIG.forEach(kat => {
    const btn = document.createElement('button');
    btn.className   = 'btn-filter';
    btn.dataset.kat = kat.nama;
    btn.innerHTML   = kat.nama;
    btn.onclick     = () => filterKategori(kat.nama);
    wrap.appendChild(btn);
  });
}

function filterKategori(kat) {
  kategoriAktif = kat;
  document.querySelectorAll('.btn-filter').forEach(b =>
    b.classList.toggle('aktif', b.dataset.kat === kat)
  );
  terapkanFilter();
}

function filterMenu() {
  querySearch = document.getElementById('search-input').value.toLowerCase().trim();
  const btnClear = document.getElementById('btn-clear-search');
  btnClear.classList.toggle('show', querySearch !== '');
  terapkanFilter();
}

function clearSearch() {
  document.getElementById('search-input').value = '';
  querySearch = '';
  document.getElementById('btn-clear-search').classList.remove('show');
  terapkanFilter();
}

function terapkanFilter() {
  let adaYangTampil = false;

  document.querySelectorAll('[data-seksi-kategori]').forEach(seksi => {
    const namaKat  = seksi.dataset.seksiKategori;
    const katMatch = kategoriAktif === 'Semua' || kategoriAktif === namaKat;
    let adaItem    = false;

    seksi.querySelectorAll('.card-menu').forEach(card => {
      const namaMatch    = !querySearch || card.dataset.nama.includes(querySearch);
      const tampil       = katMatch && namaMatch;
      card.style.display = tampil ? '' : 'none';
      if (tampil) adaItem = true;
    });

    seksi.style.display = adaItem ? '' : 'none';
    if (adaItem) adaYangTampil = true;
  });

  const emptyEl = document.getElementById('empty-search');
  emptyEl.classList.toggle('show', !adaYangTampil);
}

/* ══════════════════════════════════════════════════════════
   SINKRONISASI DATA
══════════════════════════════════════════════════════════ */
function sinkronisasiData() {
  const stokData  = JSON.parse(localStorage.getItem('demo_stok'))  || {};
  const hargaData = JSON.parse(localStorage.getItem('demo_harga')) || {};
  const tokoTutup = !tokoSedangBuka();

  MENU_DATA.forEach(item => {
    const stokEl  = document.getElementById(`stok-${item.id_menu}`);
    const hargaEl = document.getElementById(`harga-${item.id_menu}`);
    const btnEl   = document.getElementById(`btn-${item.id_menu}`);
    if (!stokEl || !hargaEl || !btnEl) return;

    const hargaAktif = hargaData[item.nama] !== undefined ? hargaData[item.nama] : item.harga;
    hargaEl.innerText = 'Rp ' + hargaAktif.toLocaleString('id-ID');

    if (tokoTutup) {
      stokEl.textContent  = '⚫ Toko Tutup';
      stokEl.className    = 'card-stok stok-tutup';
      btnEl.innerHTML     = '<i class="fas fa-door-closed"></i> Tutup';
      btnEl.disabled      = true;
      return;
    }

    const stokTersedia = stokData[item.nama] !== undefined ? stokData[item.nama] : item.stok;
    const diKeranjang  = keranjang.find(k => k.id_menu === item.id_menu);
    const stokSisa     = stokTersedia - (diKeranjang ? diKeranjang.qty : 0);

    if (stokTersedia <= 0) {
      stokEl.textContent = '🔴 Stok Habis';
      stokEl.className   = 'card-stok stok-habis';
      btnEl.innerHTML    = '<i class="fas fa-ban"></i> Habis';
      btnEl.disabled     = true;
    } else if (stokSisa <= 0) {
      stokEl.textContent = '⚠️ Maks di Keranjang';
      stokEl.className   = 'card-stok stok-low';
      btnEl.innerHTML    = '<i class="fas fa-lock"></i> Maks';
      btnEl.disabled     = true;
    } else if (stokTersedia <= 10) {
      stokEl.textContent = `⚡ Sisa ${stokSisa} porsi`;
      stokEl.className   = 'card-stok stok-low';
      btnEl.innerHTML    = '<i class="fas fa-plus"></i> Tambah';
      btnEl.disabled     = false;
    } else {
      stokEl.textContent = `✅ Tersedia`;
      stokEl.className   = 'card-stok stok-ok';
      btnEl.innerHTML    = '<i class="fas fa-plus"></i> Tambah';
      btnEl.disabled     = false;
    }
  });

  // Update jumlah item di badge keranjang
  const totalItem = keranjang.reduce((acc, i) => acc + i.qty, 0);
  document.getElementById('cart-count').textContent =
    totalItem + (totalItem === 1 ? ' item' : ' item');
}

/* ══════════════════════════════════════════════════════════
   KERANJANG
══════════════════════════════════════════════════════════ */
function hapusSemuaKeranjang() {
  if (keranjang.length === 0) return;
  keranjang    = [];
  totalBelanja = 0;
  updateTampilanKeranjang();
  sinkronisasiData();
  tampilkanToast('🗑️ Semua pesanan dihapus!');
}

function tambahKeKeranjang(idMenu) {
  if (!tokoSedangBuka()) {
    tampilkanToast('🔴 Toko sedang tutup!');
    return;
  }

  const stokData  = JSON.parse(localStorage.getItem('demo_stok'))  || {};
  const hargaData = JSON.parse(localStorage.getItem('demo_harga')) || {};
  const item      = MENU_DATA.find(m => m.id_menu === idMenu);
  if (!item) return;

  const stokTersedia = stokData[item.nama] !== undefined ? stokData[item.nama] : item.stok;
  const hargaAktif   = hargaData[item.nama] !== undefined ? hargaData[item.nama] : item.harga;
  const itemAda      = keranjang.find(k => k.id_menu === idMenu);

  if (itemAda && itemAda.qty >= stokTersedia) {
    tampilkanToast('⚠️ Stok ' + item.nama + ' sudah habis!');
    return;
  }

  if (itemAda) {
    itemAda.qty++;
    itemAda.subtotal += hargaAktif;
  } else {
    keranjang.push({ id_menu: idMenu, nama: item.nama, harga: hargaAktif, qty: 1, subtotal: hargaAktif });
  }

  totalBelanja += hargaAktif;
  updateTampilanKeranjang();
  tampilkanToast('✅ ' + item.nama + ' ditambahkan!');
  sinkronisasiData();
}

function tambahQty(index) {
  const item         = keranjang[index];
  const stokData     = JSON.parse(localStorage.getItem('demo_stok')) || {};
  const menuItem     = MENU_DATA.find(m => m.id_menu === item.id_menu);
  const stokTersedia = stokData[item.nama] !== undefined ? stokData[item.nama] : (menuItem ? menuItem.stok : 50);

  if (item.qty >= stokTersedia) {
    tampilkanToast('⚠️ Stok sudah maksimal!');
    return;
  }
  item.qty++;
  item.subtotal += item.harga;
  totalBelanja  += item.harga;
  updateTampilanKeranjang();
  sinkronisasiData();
}

function kurangQty(index) {
  const item = keranjang[index];
  if (item.qty > 1) {
    item.qty--;
    item.subtotal -= item.harga;
    totalBelanja  -= item.harga;
  } else {
    totalBelanja -= item.subtotal;
    keranjang.splice(index, 1);
  }
  updateTampilanKeranjang();
  sinkronisasiData();
}

function updateTampilanKeranjang() {
  const listEl  = document.getElementById('list-keranjang');
  const totalEl = document.getElementById('total-harga');

  if (keranjang.length === 0) {
    listEl.innerHTML = `
      <li class="cart-empty">
        <i class="fas fa-shopping-basket"></i>
        <p>Belum ada pesanan</p>
      </li>`;
  } else {
    listEl.innerHTML = '';
    keranjang.forEach((item, index) => {
      const li = document.createElement('li');
      li.className = 'cart-item';
      li.innerHTML = `
        <div class="cart-item-top">
          <span class="cart-item-nama">${esc(item.nama)}</span>
          <button class="btn-hapus" onclick="kurangQty(${index})" title="Hapus">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
        <div class="cart-item-bottom">
          <div class="qty-control">
            <button class="btn-qty" onclick="kurangQty(${index})">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="btn-qty" onclick="tambahQty(${index})">+</button>
          </div>
          <span class="cart-item-subtotal">Rp ${item.subtotal.toLocaleString('id-ID')}</span>
        </div>
      `;
      listEl.appendChild(li);
    });
  }

  totalEl.innerText = totalBelanja.toLocaleString('id-ID');

  const btnHapusSemua = document.getElementById('btn-hapus-semua');
  if (btnHapusSemua) btnHapusSemua.style.display = keranjang.length > 0 ? 'flex' : 'none';

  // Sync ke floating cart & drawer mobile
  if (typeof updateFloatingCart === 'function') updateFloatingCart();
  if (typeof syncDrawerKeranjang === 'function') {
    const drawerOpen = document.getElementById('cart-drawer')?.classList.contains('open');
    if (drawerOpen) syncDrawerKeranjang();
  }
}

/* ══════════════════════════════════════════════════════════
   TIPE ORDER
══════════════════════════════════════════════════════════ */
function pilihTipe(nilai, elCard) {
  // Update radio
  document.querySelectorAll('input[name="tipe-order"]').forEach(r => r.checked = false);
  elCard.querySelector('input[name="tipe-order"]').checked = true;

  // Update visual
  document.querySelectorAll('.tipe-card').forEach(c => c.classList.remove('aktif'));
  elCard.classList.add('aktif');

  // Update label alamat
  const labelAlamat = document.getElementById('label-alamat');
  const inputAlamat = document.getElementById('alamat');
  if (nilai === 'Takeaway') {
    labelAlamat.innerHTML = 'Nomor Antrian / Nama <span style="color:#EF4444">*</span>';
    inputAlamat.placeholder = 'Misal: Antrian 3 / Budi';
  } else {
    labelAlamat.innerHTML = 'Alamat Lengkap <span style="color:#EF4444">*</span>';
    inputAlamat.placeholder = 'Alamat lengkap pengiriman';
  }
}

/* ══════════════════════════════════════════════════════════
   MODAL KONFIRMASI
══════════════════════════════════════════════════════════ */
function bukaModalKonfirmasi() {
  if (!tokoSedangBuka()) {
    tampilkanToast('🔴 Toko sedang tutup!');
    return;
  }
  if (keranjang.length === 0) {
    tampilkanToast('🛒 Keranjang masih kosong!');
    return;
  }

  // Isi ringkasan
  const ringkasanEl = document.getElementById('ringkasan-items');
  const totalEl     = document.getElementById('ringkasan-total');
  ringkasanEl.innerHTML = '';

  keranjang.forEach(item => {
    const div = document.createElement('div');
    div.className = 'ringkasan-item';
    div.innerHTML = `
      <span>${esc(item.nama)} <span style="color:#9CA3AF">×${item.qty}</span></span>
      <span>Rp ${item.subtotal.toLocaleString('id-ID')}</span>
    `;
    ringkasanEl.appendChild(div);
  });

  totalEl.innerText = totalBelanja.toLocaleString('id-ID');
  document.getElementById('modal-konfirmasi').classList.add('show');
}

function tutupModalKonfirmasi() {
  document.getElementById('modal-konfirmasi').classList.remove('show');
}

function handleOverlayClick(e) {
  if (e.target === document.getElementById('modal-konfirmasi')) tutupModalKonfirmasi();
}

/* ══════════════════════════════════════════════════════════
   KIRIM KE WHATSAPP
══════════════════════════════════════════════════════════ */
function kirimKeWhatsApp() {
  const nama      = document.getElementById('nama').value.trim();
  const alamat    = document.getElementById('alamat').value.trim();
  const catatan   = document.getElementById('catatan').value.trim();
  const tipeOrder = document.querySelector('input[name="tipe-order"]:checked').value;

  if (!nama || !alamat) {
    tampilkanToast('❌ Isi semua data yang wajib diisi!');
    return;
  }

  let pesan = `Halo *Krispi Demo* 👋%0A%0A`;
  pesan += `📦 *Tipe Pesanan: ${tipeOrder}*%0A%0A`;
  pesan += `Saya ingin memesan:%0A`;
  keranjang.forEach(item => {
    pesan += `• ${encodeURIComponent(item.nama)} (×${item.qty}) = Rp ${item.subtotal.toLocaleString('id-ID')}%0A`;
  });
  pesan += `%0A💰 *Total: Rp ${totalBelanja.toLocaleString('id-ID')}*%0A`;
  pesan += `%0A👤 *Data Pemesan:*%0ANama: ${encodeURIComponent(nama)}%0A`;
  pesan += tipeOrder === 'Takeaway'
    ? `Antrian/Nama: ${encodeURIComponent(alamat)}%0A`
    : `Alamat: ${encodeURIComponent(alamat)}%0A`;
  if (catatan) pesan += `%0A📝 *Catatan:* ${encodeURIComponent(catatan)}%0A`;
  pesan += `%0ATerimakasih! 😊`;

  window.open(`https://wa.me/${waDigits(NOMOR_WA)}?text=${pesan}`, '_blank');

  // Reset
  keranjang    = [];
  totalBelanja = 0;
  updateTampilanKeranjang();
  sinkronisasiData();
  document.getElementById('nama').value    = '';
  document.getElementById('alamat').value  = '';
  document.getElementById('catatan').value = '';
  tutupModalKonfirmasi();
  tampilkanToast('🎉 Pesanan dikirim ke WhatsApp!');
}

/* ══════════════════════════════════════════════════════════
   TOAST
══════════════════════════════════════════════════════════ */
function tampilkanToast(pesan) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-text').innerText = pesan;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

/* ══════════════════════════════════════════════════════════
   STATUS TOKO
══════════════════════════════════════════════════════════ */
function cekStatusToko() {
  const buka    = tokoSedangBuka();
  const banner  = document.getElementById('banner-tutup');
  const dot     = document.getElementById('status-dot');
  const label   = document.getElementById('status-label');
  const ops     = getOperasional();
  const hariIni = new Date().getDay();
  const setting = ops.hari ? ops.hari[hariIni] : null;

  if (!buka) {
    if (banner) banner.classList.add('show');
    if (dot)    dot.classList.add('tutup');
    if (label)  label.innerText = 'Sedang Tutup';

    if (ops.manual_override) {
      document.getElementById('banner-tutup-text').innerText =
        '🔴 Toko sedang tutup sementara. Mohon maaf atas ketidaknyamanannya.';
    } else if (!setting || !setting.buka) {
      document.getElementById('banner-tutup-text').innerText =
        '📅 Hari ini toko libur. Sampai jumpa besok!';
    } else {
      document.getElementById('banner-tutup-text').innerText =
        `⏰ Toko buka pukul ${setting.jam_buka} – ${setting.jam_tutup}. Silakan order kembali saat jam operasional.`;
    }
  } else {
    if (banner) banner.classList.remove('show');
    if (dot)    dot.classList.remove('tutup');
    if (label)  label.innerText = 'Buka Sekarang';
  }

  sinkronisasiData();

  // Update status di footer
  const footerDot   = document.getElementById('footer-status-dot');
  const footerLabel = document.getElementById('footer-status-label');
  if (footerDot && footerLabel) {
    if (buka) {
      footerDot.classList.remove('tutup');
      footerLabel.textContent = 'Buka Sekarang';
    } else {
      footerDot.classList.add('tutup');
      footerLabel.textContent = 'Sedang Tutup';
    }
  }
}

/* ══════════════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════════════ */
window.addEventListener('load', () => {
  renderKatalog();
  sinkronisasiData();
  cekStatusToko();
  setInterval(cekStatusToko, 60000);
});

window.addEventListener('storage', e => {
  if (e.key === 'demo_stok' || e.key === 'demo_harga') sinkronisasiData();
  if (e.key === 'demo_operasional') cekStatusToko();
  if (e.key === 'demo_menu_custom') {
    const saved = localStorage.getItem('demo_menu_custom');
    if (saved) { try { MENU_DATA = JSON.parse(saved); } catch(err) {} }
    renderKatalog(); sinkronisasiData();
  }
  if (e.key === 'demo_kategori_custom') {
    const saved = localStorage.getItem('demo_kategori_custom');
    if (saved) { try { KATEGORI_CONFIG = JSON.parse(saved); } catch(err) {} }
    renderKatalog(); sinkronisasiData();
  }
  if (e.key === 'demo_kontak') {
    injectKontakIndex();
  }
});
/* ══════════════════════════════════════════════════════════
   DYNAMIC CONTACT & PENGUMUMAN INJECTION (index.html)
══════════════════════════════════════════════════════════ */
function injectKontakIndex() {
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

function injectJamFooterIndex() {
  if (typeof getOperasional === 'undefined') return;
  const ops = getOperasional();
  const HARI_MAP = {0:'Minggu',1:'Senin',2:'Selasa',3:'Rabu',4:'Kamis',5:'Jumat',6:'Sabtu'};
  const hariBuka = [];
  let jamBukaRef = '07:00', jamTutupRef = '19:00';
  for (let i = 0; i <= 6; i++) {
    const s = ops.hari[i];
    if (s && s.buka) { hariBuka.push(i); jamBukaRef = s.jam_buka; jamTutupRef = s.jam_tutup; }
  }
  const teksHari = hariBuka.length === 7 ? 'Senin–Minggu' : hariBuka.map(i => HARI_MAP[i]).join(', ');
  document.querySelectorAll('[data-footer-hours]').forEach(ul => {
    ul.innerHTML = `<li><span>${teksHari}</span><span>${jamBukaRef.replace(':','.')} – ${jamTutupRef.replace(':','.')}</span></li>`;
  });
}

function injectPengumumanIndex() {
  if (typeof loadPengumuman === 'undefined') return;
  const p = loadPengumuman();
  const banner = document.getElementById('banner-pengumuman');
  if (!banner) return;
  if (p.aktif && p.teks) {
    const colors = { info:{bg:'#EFF6FF',color:'#1D4ED8',icon:'fa-circle-info'}, promo:{bg:'#FFF7ED',color:'#C2410C',icon:'fa-tag'}, warning:{bg:'#FEF9C3',color:'#92400E',icon:'fa-triangle-exclamation'} };
    const c = colors[p.tipe] || colors.info;
    banner.style.cssText = `background:${c.bg};color:${c.color};padding:10px 20px;text-align:center;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center;gap:8px;`;
    banner.innerHTML = `<i class="fas ${c.icon}"></i><span>${esc(p.teks)}</span>`;
    banner.style.display = 'flex';
  } else {
    banner.style.display = 'none';
  }
}

/* Override buatCardMenu to support img from localStorage
   NOTE: Use arrow function stored in a const AFTER the original function declaration
   to avoid function-hoisting infinite recursion. */
const _buatCardMenuBase = (item) => {
  const div = document.createElement('div');
  div.className = 'card-menu';
  div.dataset.idMenu   = item.id_menu;
  div.dataset.kategori = item.kategori;
  div.dataset.nama     = item.nama.toLowerCase();

  div.innerHTML = `
    <div class="card-icon-wrap bg-gradient-to-br ${esc(item.bg_color)}">
      <i class="${esc(item.icon)} ${esc(item.icon_color)}"></i>
    </div>
    <div class="card-body">
      <div class="card-nama">${esc(item.nama)}</div>
      <div class="card-deskripsi">${esc(item.deskripsi || '')}</div>
      <div class="card-stok" id="stok-${item.id_menu}"></div>
      <div class="card-harga" id="harga-${item.id_menu}">Rp ${item.harga.toLocaleString('id-ID')}</div>
      <button class="btn-tambah" id="btn-${item.id_menu}"
        onclick="tambahKeKeranjang(${item.id_menu})">
        <i class="fas fa-plus"></i> Tambah
      </button>
    </div>
  `;

  // Apply image from localStorage if available
  const imgData = JSON.parse(localStorage.getItem('demo_img') || '{}');
  const imgUrl  = imgData[item.nama];
  if (imgUrl) {
    const iconWrap = div.querySelector('.card-icon-wrap');
    if (iconWrap) {
      iconWrap.innerHTML = `<img src="${esc(safeImg(imgUrl))}" alt="${esc(item.nama)}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;" />`;
      const _im = iconWrap.querySelector('img');
      if (_im) _im.addEventListener('error', () => { iconWrap.innerHTML = `<i class="${esc(item.icon)} ${esc(item.icon_color)}"></i>`; });
      iconWrap.style.padding = '0';
      iconWrap.style.overflow = 'hidden';
    }
  }
  return div;
};

// Replace the original buatCardMenu with the combined version
buatCardMenu = _buatCardMenuBase;

/* ══════════════════════════════════════════════════════════
   MOBILE CART DRAWER
══════════════════════════════════════════════════════════ */
function isMobile() {
  return window.innerWidth <= 1024;
}

function bukaCartDrawer() {
  document.getElementById('cart-drawer').classList.add('open');
  document.getElementById('cart-drawer-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  syncDrawerKeranjang();
}

function tutupCartDrawer() {
  document.getElementById('cart-drawer').classList.remove('open');
  document.getElementById('cart-drawer-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

function syncDrawerKeranjang() {
  const drawerList = document.getElementById('list-keranjang-drawer');
  const drawerTotal = document.getElementById('total-harga-drawer');
  if (!drawerList) return;

  // Salin isi keranjang dari sidebar ke drawer
  const sidebarList = document.getElementById('list-keranjang');
  if (sidebarList) drawerList.innerHTML = sidebarList.innerHTML;
  if (drawerTotal) drawerTotal.textContent = document.getElementById('total-harga')?.textContent || '0';

  // Update badge drawer
  const totalItem = keranjang.reduce((acc, i) => acc + i.qty, 0);
  const badgeDrawer = document.getElementById('cart-count-drawer');
  if (badgeDrawer) badgeDrawer.textContent = totalItem + ' item';
}

function updateFloatingCart() {
  const btn = document.getElementById('floating-cart-btn');
  const badge = document.getElementById('floating-cart-badge');
  if (!btn || !badge) return;

  const totalItem = keranjang.reduce((acc, i) => acc + i.qty, 0);
  const totalHarga = keranjang.reduce((acc, i) => acc + (i.subtotal || 0), 0);

  if (isMobile()) {
    btn.style.display = 'flex';
    if (totalItem > 0) {
      badge.style.display = 'flex';
      badge.textContent = totalItem;
      btn.querySelector('span:not(.floating-cart-badge)').textContent =
        `Rp ${totalHarga.toLocaleString('id-ID')}`;
    } else {
      badge.style.display = 'none';
      btn.querySelector('span:not(.floating-cart-badge)').textContent = 'Keranjang';
    }
  } else {
    btn.style.display = 'none';
  }
}

window.addEventListener('load', () => {
  injectKontakIndex();
  injectJamFooterIndex();
  injectPengumumanIndex();
  updateFloatingCart();

  // Swipe down to close drawer
  let startY = 0;
  const drawer = document.getElementById('cart-drawer');
  if (drawer) {
    drawer.addEventListener('touchstart', e => { startY = e.touches[0].clientY; }, { passive: true });
    drawer.addEventListener('touchend', e => {
      if (e.changedTouches[0].clientY - startY > 80) tutupCartDrawer();
    }, { passive: true });
  }
});

window.addEventListener('resize', updateFloatingCart);
