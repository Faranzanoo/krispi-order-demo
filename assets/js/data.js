/**
 * data.js — Single source of truth untuk semua data Krispi Demo
 */

/* ══════════════════════════════════════════════════════════
   HELPER KEAMANAN (anti-XSS)
══════════════════════════════════════════════════════════ */
function esc(v) {
  return String(v === undefined || v === null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
// Hanya izinkan http(s); selain itu (javascript:, data:, dll) jadi '#'
function safeUrl(u) {
  try {
    const x = new URL(String(u), location.href);
    return (x.protocol === 'http:' || x.protocol === 'https:') ? x.href : '#';
  } catch (e) { return '#'; }
}
// Untuk gambar: http(s) atau data:image/(png|jpeg|gif|webp)
function safeImg(u) {
  u = String(u || '');
  if (/^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+\/=]+$/i.test(u)) return u;
  const r = safeUrl(u);
  return r === '#' ? '' : r;
}
// Nomor WA: hanya digit
function waDigits(n) { return String(n || '').replace(/\D/g, ''); }

/* ══════════════════════════════════════════════════════════
   KONTAK & INFO TOKO
══════════════════════════════════════════════════════════ */
const NOMOR_WA       = "6280000000000";
const NOMOR_WA_TAMPIL = "0800-0000-0000";
const INSTAGRAM      = "https://www.instagram.com/example/";
const INSTAGRAM_HANDLE = "@demo.food";
const YOUTUBE        = "https://www.youtube.com/@example";
const YOUTUBE_HANDLE = "@demo.food";
const TOKOPEDIA      = "https://example.com/tokopedia";
const SHOPEE         = "https://example.com/shopee";
const ALAMAT_TEKS    = "Jl. Contoh No. 1, Kecamatan Contoh, Kota Contoh, 00000";
const ALAMAT_MAPS    = "https://maps.google.com/?q=Jl.+Contoh+No.+1";

/* ══════════════════════════════════════════════════════════
   MENU DATA
══════════════════════════════════════════════════════════ */
const MENU_DATA_DEFAULT = [
  { id_menu: 1,  nama: "Paket Dada Hemat",       harga: 20000, kategori: "Paket Hemat",      icon: "fas fa-bowl-food",      icon_color: "text-orange-600", bg_color: "from-orange-100 to-orange-50", deskripsi: "Nasi + Dada + Es Teh",        status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 2,  nama: "Paket Paha Atas Hemat",  harga: 20000, kategori: "Paket Hemat",      icon: "fas fa-bowl-food",      icon_color: "text-orange-600", bg_color: "from-orange-100 to-orange-50", deskripsi: "Nasi + Paha Atas + Es Teh",   status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 3,  nama: "Paket Paha Bawah Hemat", harga: 16000, kategori: "Paket Hemat",      icon: "fas fa-bowl-food",      icon_color: "text-orange-600", bg_color: "from-orange-100 to-orange-50", deskripsi: "Nasi + Paha Bawah + Es Teh",  status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 4,  nama: "Paket Sayap Hemat",      harga: 16000, kategori: "Paket Hemat",      icon: "fas fa-bowl-food",      icon_color: "text-orange-600", bg_color: "from-orange-100 to-orange-50", deskripsi: "Nasi + Sayap + Es Teh",       status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 5,  nama: "Ayam Dada Krispi",       harga: 12000, kategori: "Makanan Utama",    icon: "fas fa-drumstick-bite", icon_color: "text-red-600",    bg_color: "from-red-100 to-orange-50",    deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 6,  nama: "Ayam Paha Atas",         harga: 12000, kategori: "Makanan Utama",    icon: "fas fa-drumstick-bite", icon_color: "text-red-600",    bg_color: "from-red-100 to-orange-50",    deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 7,  nama: "Ayam Paha Bawah",        harga:  8000, kategori: "Makanan Utama",    icon: "fas fa-drumstick-bite", icon_color: "text-red-600",    bg_color: "from-red-100 to-orange-50",    deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 8,  nama: "Ayam Sayap",             harga:  8000, kategori: "Makanan Utama",    icon: "fas fa-drumstick-bite", icon_color: "text-red-600",    bg_color: "from-red-100 to-orange-50",    deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 9,  nama: "Nasi Putih",             harga:  5000, kategori: "Makanan Utama",    icon: "fas fa-bowl-rice",      icon_color: "text-yellow-600", bg_color: "from-yellow-100 to-orange-50", deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 10, nama: "Chicken Skin Original",  harga: 18000, kategori: "Snack Krispi",     icon: "fas fa-leaf",           icon_color: "text-amber-600",  bg_color: "from-amber-100 to-orange-50",  deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 11, nama: "Chicken Skin Spicy",     harga: 18000, kategori: "Snack Krispi",     icon: "fas fa-fire",           icon_color: "text-red-600",    bg_color: "from-red-100 to-orange-50",    deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 12, nama: "Chicken Skin Salted Egg",harga: 18000, kategori: "Snack Krispi",     icon: "fas fa-egg",            icon_color: "text-yellow-600", bg_color: "from-yellow-100 to-orange-50", deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 13, nama: "Chicken Skin Rendang",   harga: 18000, kategori: "Snack Krispi",     icon: "fas fa-pepper-hot",     icon_color: "text-red-700",    bg_color: "from-red-100 to-orange-50",    deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 14, nama: "Es Teh",                 harga:  5000, kategori: "Minuman Segar",    icon: "fas fa-cup-togo",       icon_color: "text-blue-600",   bg_color: "from-blue-100 to-cyan-50",     deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 15, nama: "Es Coklat",              harga:  7000, kategori: "Minuman Segar",    icon: "fas fa-cup-togo",       icon_color: "text-amber-700",  bg_color: "from-amber-100 to-orange-50",  deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 16, nama: "Es Taro",                harga:  7000, kategori: "Minuman Segar",    icon: "fas fa-cup-togo",       icon_color: "text-purple-600", bg_color: "from-purple-100 to-pink-50",   deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 17, nama: "Es Mangga",              harga:  7000, kategori: "Minuman Segar",    icon: "fas fa-cup-togo",       icon_color: "text-yellow-600", bg_color: "from-yellow-100 to-orange-50", deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 18, nama: "Sambal Geprek",          harga:  4000, kategori: "Toping Tambahan",  icon: "fas fa-pepper-hot",     icon_color: "text-red-600",    bg_color: "from-red-100 to-orange-50",    deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 19, nama: "Saus Sadas",             harga:  4000, kategori: "Toping Tambahan",  icon: "fas fa-fire",           icon_color: "text-red-600",    bg_color: "from-red-100 to-orange-50",    deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 20, nama: "Saos Keju",              harga:  4000, kategori: "Toping Tambahan",  icon: "fas fa-cheese",         icon_color: "text-yellow-600", bg_color: "from-yellow-100 to-orange-50", deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
  { id_menu: 21, nama: "Chili Oil",              harga:  4000, kategori: "Toping Tambahan",  icon: "fas fa-droplet",        icon_color: "text-red-700",    bg_color: "from-red-100 to-orange-50",    deskripsi: "",                            status: "aktif", stok: 50, is_stok_aktif: true },
];

const KATEGORI_CONFIG_DEFAULT = [
  { nama: "Paket Hemat",     icon: "fas fa-fire",          icon_color: "text-red-500"    },
  { nama: "Makanan Utama",   icon: "fas fa-drumstick-bite", icon_color: "text-orange-500" },
  { nama: "Snack Krispi",    icon: "fas fa-crown",         icon_color: "text-yellow-500" },
  { nama: "Minuman Segar",   icon: "fas fa-ice-cream",     icon_color: "text-blue-500"   },
  { nama: "Toping Tambahan", icon: "fas fa-puzzle-piece",  icon_color: "text-purple-500" },
];

/* ── Load & Save custom menu from localStorage ──────────── */
function loadMenuData() {
  try {
    const saved = localStorage.getItem('demo_menu_custom');
    if (saved) return JSON.parse(saved);
  } catch(e) {}
  return null;
}
function loadKategoriConfig() {
  try {
    const saved = localStorage.getItem('demo_kategori_custom');
    if (saved) return JSON.parse(saved);
  } catch(e) {}
  return null;
}

// Live MENU_DATA & KATEGORI_CONFIG (always up to date)
let MENU_DATA = loadMenuData() || JSON.parse(JSON.stringify(MENU_DATA_DEFAULT));
let KATEGORI_CONFIG = loadKategoriConfig() || JSON.parse(JSON.stringify(KATEGORI_CONFIG_DEFAULT));

function saveMenuData() {
  localStorage.setItem('demo_menu_custom', JSON.stringify(MENU_DATA));
}
function saveKategoriConfig() {
  localStorage.setItem('demo_kategori_custom', JSON.stringify(KATEGORI_CONFIG));
}

/* ══════════════════════════════════════════════════════════
   PAKET CATERING
══════════════════════════════════════════════════════════ */
const PAKET_CATERING_DEFAULT = [
  {
    id: "hemat",
    nama: "Paket Hemat",
    sub: "Cocok untuk arisan & gathering kecil",
    harga: 20000,
    min_porsi: 30,
    unggulan: false,
    badge: "",
    menu_list: [
      { teks: "Nasi Putih", tipe: "include" },
      { teks: "Ayam Krispi (1 potong) — pilih bagian", tipe: "include" },
      { teks: "Sambal Geprek", tipe: "include" },
      { teks: "Kerupuk", tipe: "include" },
      { teks: "Packing dus makan", tipe: "include" },
      { teks: "+ Es Teh (opsional +Rp 5.000)", tipe: "tambahan" },
      { teks: "Harga belum termasuk ongkir", tipe: "catatan" },
    ],
    chips: ["Min. H-3", "Dus makan", "Diantar"],
    min_hari: 3,
  },
  {
    id: "standard",
    nama: "Paket Standard",
    sub: "Paling banyak dipesan untuk acara",
    harga: 25000,
    min_porsi: 50,
    unggulan: true,
    badge: "⭐ Terlaris",
    menu_list: [
      { teks: "Nasi Putih", tipe: "include" },
      { teks: "Ayam Krispi (1 potong) — pilih bagian", tipe: "include" },
      { teks: "Chicken Skin Crispy (1 pcs)", tipe: "include" },
      { teks: "Sambal Geprek / Saus pilihan", tipe: "include" },
      { teks: "Kerupuk", tipe: "include" },
      { teks: "Es Teh", tipe: "include" },
      { teks: "Packing dus makan + cup minuman", tipe: "include" },
      { teks: "Harga belum termasuk ongkir", tipe: "catatan" },
    ],
    chips: ["Min. H-3", "Dus + cup", "Diantar"],
    min_hari: 3,
  },
  {
    id: "premium",
    nama: "Paket Premium",
    sub: "Untuk acara pernikahan & corporate",
    harga: 35000,
    min_porsi: 100,
    unggulan: false,
    badge: "",
    menu_list: [
      { teks: "Nasi Putih", tipe: "include" },
      { teks: "Ayam Krispi (2 potong) — pilih bagian", tipe: "include" },
      { teks: "Chicken Skin Crispy (1 pcs)", tipe: "include" },
      { teks: "Sambal Geprek + Saus Keju", tipe: "include" },
      { teks: "Kerupuk", tipe: "include" },
      { teks: "Minuman pilihan (Teh / Coklat / Taro)", tipe: "include" },
      { teks: "Packing premium + label nama acara", tipe: "include" },
      { teks: "+ Snack kulit ayam box (opsional)", tipe: "tambahan" },
      { teks: "Harga belum termasuk ongkir", tipe: "catatan" },
    ],
    chips: ["Min. H-5", "Packing premium", "Diantar"],
    min_hari: 5,
  },
];

function loadPaketCatering() {
  try {
    const saved = localStorage.getItem('demo_paket_catering');
    if (saved) return JSON.parse(saved);
  } catch(e) {}
  return JSON.parse(JSON.stringify(PAKET_CATERING_DEFAULT));
}
function savePaketCatering(data) {
  localStorage.setItem('demo_paket_catering', JSON.stringify(data));
}

/* ══════════════════════════════════════════════════════════
   AREA LAYANAN CATERING
══════════════════════════════════════════════════════════ */
const AREA_CATERING_DEFAULT = [
  { id: 1, icon: "🏙️", nama: "Kota Contoh", deskripsi: "Kecamatan A, Kecamatan B, Kecamatan C & sekitarnya" },
  { id: 2, icon: "🌆", nama: "Kota Sekitar",     deskripsi: "Kecamatan D, Kecamatan E, Kecamatan F & sekitarnya" },
  { id: 3, icon: "🏡", nama: "Kabupaten Contoh", deskripsi: "Kecamatan G, Kecamatan H, Kecamatan I & sekitarnya" },
  { id: 4, icon: "🌃", nama: "Jakarta",            deskripsi: "Jakarta Selatan, Jakarta Barat & area perbatasan Jakarta lainnya" },
];

function loadAreaCatering() {
  try {
    const saved = localStorage.getItem('demo_area_catering');
    if (saved) return JSON.parse(saved);
  } catch(e) {}
  return JSON.parse(JSON.stringify(AREA_CATERING_DEFAULT));
}
function saveAreaCatering(data) {
  localStorage.setItem('demo_area_catering', JSON.stringify(data));
}

/* ══════════════════════════════════════════════════════════
   MENU HIGHLIGHT (Yang Paling Sering Dipesan di Home)
══════════════════════════════════════════════════════════ */
const MENU_HIGHLIGHT_DEFAULT = [
  {
    id: 1, badge: "⭐ Terlaris", badge_color: "",
    icon: "🍗", nama: "Chicken Skin Crispy",
    deskripsi: "Kulit ayam renyah dengan 4 pilihan rasa: Original, Spicy, Salted Egg, dan Rendang.",
    harga: 18000, featured: true
  },
  {
    id: 2, badge: "🔥 Favorit", badge_color: "background:#FEF9C3;color:#92400E",
    icon: "🍱", nama: "Paket Hemat Dada",
    deskripsi: "Nasi + Ayam Dada Krispi + Es Teh. Komplit dan mengenyangkan harga terjangkau.",
    harga: 20000, featured: false
  },
  {
    id: 3, badge: "💚 Hits", badge_color: "background:#DCFCE7;color:#166534",
    icon: "🍗", nama: "Ayam Dada Krispi",
    deskripsi: "Dada ayam crispy dengan bumbu khas Krispi Demo. Cocok dimakan sendiri atau tambah nasi.",
    harga: 12000, featured: false
  },
];

function loadMenuHighlight() {
  try {
    const saved = localStorage.getItem('demo_menu_highlight');
    if (saved) return JSON.parse(saved);
  } catch(e) {}
  return JSON.parse(JSON.stringify(MENU_HIGHLIGHT_DEFAULT));
}
function saveMenuHighlight(data) {
  localStorage.setItem('demo_menu_highlight', JSON.stringify(data));
}

/* ══════════════════════════════════════════════════════════
   PENGUMUMAN / BANNER PROMO
══════════════════════════════════════════════════════════ */
const PENGUMUMAN_DEFAULT = {
  aktif: false,
  teks: "",
  tipe: "info", // info | promo | warning
};

function loadPengumuman() {
  try {
    const saved = localStorage.getItem('demo_pengumuman');
    if (saved) return JSON.parse(saved);
  } catch(e) {}
  return JSON.parse(JSON.stringify(PENGUMUMAN_DEFAULT));
}
function savePengumuman(data) {
  localStorage.setItem('demo_pengumuman', JSON.stringify(data));
}
