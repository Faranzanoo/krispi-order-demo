/* ============================================================
   auth.js — Login & Session Admin
   Krispi Demo
   ============================================================ */

// CATATAN: ini autentikasi sisi-klien untuk DEMO (tidak ada server).
// Password di-hash dengan PBKDF2-SHA256 + salt acak (210.000 iterasi) dan disimpan
// di localStorage browser. Siapa pun yang punya akses DevTools tetap bisa
// melewatinya, jadi ini BUKAN pengganti autentikasi di server.
const PBKDF2_ITER = 210000;
const DEFAULT_SALT_HEX = '6b72697370692d64656d6f2d64656661756c742d73616c74';
const DEFAULT_HASH_HEX = 'ad64982c121d5b2ada548a3d1f79e9e03ac980c20a7c8976e09da2e953b0d3ae';   // PBKDF2 dari password demo (lihat README)
const PW_KEY       = 'demo_pw';
const SESSION_KEY  = 'demo_admin_session';
const SESSION_DURASI = 8 * 60 * 60 * 1000; // 8 jam
const LOCK_KEY     = 'demo_login_lock';
const MAX_GAGAL    = 5;
const LOCK_MS      = 60 * 1000;

const toHex   = buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
const fromHex = hex => new Uint8Array(hex.match(/.{2}/g).map(h => parseInt(h, 16)));

async function derive(password, saltHex, iter) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations: iter }, key, 256);
  return toHex(bits);
}

// Bandingkan string hex dengan waktu konstan
function samaAman(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

function getKredensial() {
  try {
    const k = JSON.parse(localStorage.getItem(PW_KEY));
    if (k && k.s && k.h && k.i) return k;
  } catch (e) {}
  return { s: DEFAULT_SALT_HEX, h: DEFAULT_HASH_HEX, i: PBKDF2_ITER };
}

async function cekPassword(password) {
  const k = getKredensial();
  return samaAman(await derive(password, k.s, k.i), k.h);
}

/* ── Cek Session ─────────────────────────────────────────── */
function cekSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(SESSION_KEY));
    if (!session || !session.token) return false;
    if (Date.now() > session.expired) { sessionStorage.removeItem(SESSION_KEY); return false; }
    return true;
  } catch (e) { return false; }
}

/* ── Tampilkan Dashboard ─────────────────────────────────── */
function tampilkanDashboard() {
  document.getElementById('login-screen').classList.remove('show');
  document.getElementById('admin-wrap').classList.add('show');
  renderFilterTabs();
  renderTabel();
  renderJamOperasional();
  updateStatCards();
}

/* ── Login ───────────────────────────────────────────────── */
async function login() {
  const input = document.getElementById('input-password').value;
  const errEl = document.getElementById('login-error');

  // Pembatasan percobaan (hanya di klien, sekadar memperlambat tebak-tebakan)
  let lock = {};
  try { lock = JSON.parse(localStorage.getItem(LOCK_KEY)) || {}; } catch (e) {}
  if (lock.until && Date.now() < lock.until) {
    errEl.textContent = '⏳ Terlalu banyak percobaan. Coba lagi sebentar.';
    errEl.classList.add('show');
    setTimeout(() => errEl.classList.remove('show'), 3000);
    return;
  }

  if (await cekPassword(input)) {
    localStorage.removeItem(LOCK_KEY);
    const rnd = crypto.getRandomValues(new Uint8Array(16));
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      token: toHex(rnd), expired: Date.now() + SESSION_DURASI
    }));
    tampilkanDashboard();
  } else {
    const gagal = (lock.gagal || 0) + 1;
    localStorage.setItem(LOCK_KEY, JSON.stringify(
      gagal >= MAX_GAGAL ? { gagal: 0, until: Date.now() + LOCK_MS } : { gagal }));
    errEl.textContent = 'Password salah, coba lagi!';
    errEl.classList.add('show');
    document.getElementById('input-password').value = '';
    document.getElementById('input-password').focus();
    setTimeout(() => errEl.classList.remove('show'), 3000);
  }
}

/* ── Logout ──────────────────────────────────────────────── */
function logout() {
  if (!confirm('Yakin mau logout?')) return;
  sessionStorage.removeItem(SESSION_KEY);
  location.reload();
}

/* ── Toggle Show Password ────────────────────────────────── */
function toggleShowPass() {
  const input = document.getElementById('input-password');
  const icon  = document.getElementById('icon-eye');
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fas fa-eye-slash';
  } else {
    input.type = 'password';
    icon.className = 'fas fa-eye';
  }
}

/* ── Ganti Password ──────────────────────────────────────── */
async function gantiPassword() {
  const pwLama  = document.getElementById('pw-lama').value;
  const pwBaru  = document.getElementById('pw-baru').value;
  const pwUlang = document.getElementById('pw-ulang').value;
  const errEl   = document.getElementById('pw-error');
  const okEl    = document.getElementById('pw-ok');

  errEl.style.display = 'none';
  okEl.style.display  = 'none';

  // Validasi
  if (!pwLama || !pwBaru || !pwUlang) {
    errEl.textContent = '⚠️ Semua field harus diisi.';
    errEl.style.display = 'block'; return;
  }
  if (pwBaru.length < 8) {
    errEl.textContent = '⚠️ Password baru minimal 8 karakter.';
    errEl.style.display = 'block'; return;
  }
  if (pwBaru !== pwUlang) {
    errEl.textContent = '⚠️ Konfirmasi password tidak cocok.';
    errEl.style.display = 'block'; return;
  }

  // Cek password lama
  if (!(await cekPassword(pwLama))) {
    errEl.textContent = '⚠️ Password lama salah.';
    errEl.style.display = 'block'; return;
  }

  // Simpan hash password baru
  const saltBaru = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const hashBaru = await derive(pwBaru, saltBaru, PBKDF2_ITER);
  localStorage.setItem(PW_KEY, JSON.stringify({ s: saltBaru, h: hashBaru, i: PBKDF2_ITER }));
  localStorage.removeItem('demo_pw_hash'); // sisa format lama (SHA-256 tanpa salt)

  document.getElementById('pw-lama').value  = '';
  document.getElementById('pw-baru').value  = '';
  document.getElementById('pw-ulang').value = '';
  okEl.style.display = 'block';
  setTimeout(() => okEl.style.display = 'none', 3500);
}

/* ── Reset Password ke Default ───────────────────────────── */
function resetPasswordDefault() {
  if (!confirm('Reset password ke default "DemoAdmin#2026"?')) return;
  localStorage.removeItem(PW_KEY);
  tampilkanToast('↩️ Password direset ke default');
}

/* ── Init Auth ───────────────────────────────────────────── */
window.addEventListener('load', () => {
  if (cekSession()) {
    tampilkanDashboard();
  } else {
    document.getElementById('login-screen').classList.add('show');
    document.getElementById('admin-wrap').classList.remove('show');
  }
});

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('input-password')
    .addEventListener('keydown', e => { if (e.key === 'Enter') login(); });
});
