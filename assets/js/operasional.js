/* ============================================================
   operasional.js — Jam Operasional & Status Toko
   Krispi Demo
   ============================================================ */

const KEY_OPERASIONAL = 'demo_operasional';

const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const DEFAULT_OPERASIONAL = {
  manual_override: false,
  hari: {
    0: { buka: true,  jam_buka: '07:00', jam_tutup: '19:00' },
    1: { buka: true,  jam_buka: '07:00', jam_tutup: '19:00' },
    2: { buka: true,  jam_buka: '07:00', jam_tutup: '19:00' },
    3: { buka: true,  jam_buka: '07:00', jam_tutup: '19:00' },
    4: { buka: true,  jam_buka: '07:00', jam_tutup: '19:00' },
    5: { buka: true,  jam_buka: '07:00', jam_tutup: '19:00' },
    6: { buka: true,  jam_buka: '07:00', jam_tutup: '19:00' },
  }
};

/* ── Ambil Setting ───────────────────────────────────────── */
function getOperasional() {
  const data = localStorage.getItem(KEY_OPERASIONAL);
  if (!data) return JSON.parse(JSON.stringify(DEFAULT_OPERASIONAL));
  try {
    const saved  = JSON.parse(data);
    const merged = { ...JSON.parse(JSON.stringify(DEFAULT_OPERASIONAL)), ...saved };
    if (!saved.hari) merged.hari = JSON.parse(JSON.stringify(DEFAULT_OPERASIONAL.hari));
    return merged;
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_OPERASIONAL));
  }
}

/* ── Cek Apakah Toko Buka (dipakai halaman user) ─────────── */
function tokoSedangBuka() {
  const ops = getOperasional();
  if (ops.manual_override) return false;

  const now     = new Date();
  const hariIni = now.getDay();
  const setting = ops.hari[hariIni];
  if (!setting || !setting.buka) return false;

  const [bukaH,  bukaM]  = setting.jam_buka.split(':').map(Number);
  const [tutupH, tutupM] = setting.jam_tutup.split(':').map(Number);
  const menit            = now.getHours() * 60 + now.getMinutes();
  return menit >= bukaH * 60 + bukaM && menit < tutupH * 60 + tutupM;
}

/* ── Info jam hari ini (untuk halaman user) ──────────────── */
function getInfoHariIni() {
  const ops     = getOperasional();
  const hariIni = new Date().getDay();
  const setting = ops.hari[hariIni];
  if (!setting || !setting.buka) return null;
  return { jam_buka: setting.jam_buka, jam_tutup: setting.jam_tutup };
}

/* ── Render Panel Admin ──────────────────────────────────── */
function renderJamOperasional() {
  const ops  = getOperasional();
  const buka = tokoSedangBuka();

  /* Status badge */
  const statusEl = document.getElementById('status-toko-admin');
  if (buka) {
    statusEl.innerHTML = `
      <div class="ops-status-badge buka">
        <i class="fas fa-circle" style="font-size:9px;"></i> Toko Sedang Buka
      </div>`;
  } else if (ops.manual_override) {
    statusEl.innerHTML = `
      <div class="ops-status-badge tutup">
        <i class="fas fa-ban"></i> Ditutup Manual
      </div>`;
  }

  /* Toggle override */
  document.getElementById('toggle-override').checked = ops.manual_override;

  /* Tabel hari */
  const tbody   = document.getElementById('tabel-hari');
  tbody.innerHTML = '';
  const hariIni = new Date().getDay();

  NAMA_HARI.forEach((nama, idx) => {
    const setting    = ops.hari[idx] || JSON.parse(JSON.stringify(DEFAULT_OPERASIONAL.hari[idx]));
    const isHariIni  = idx === hariIni;

    const tr = document.createElement('tr');
    if (isHariIni) tr.classList.add('hari-ini');

    tr.innerHTML = `
      <td>
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="font-weight:800;color:#1A1A1A;">${nama}</span>
          ${isHariIni
            ? '<span style="font-size:11px;font-weight:800;background:#FF6B00;color:#fff;padding:2px 10px;border-radius:99px;">Hari ini</span>'
            : ''}
        </div>
      </td>
      <td>
        <label class="toggle-wrap toggle-wrap-green" style="gap:10px;">
          <input type="checkbox" id="buka-${idx}" ${setting.buka ? 'checked' : ''}
            onchange="toggleHariBuka(${idx})" />
          <div class="toggle-track"></div>
          <span id="label-buka-${idx}"
            style="font-size:13px;font-weight:800;color:${setting.buka ? '#166534' : '#EF4444'};">
            ${setting.buka ? 'Buka' : 'Libur'}
          </span>
        </label>
      </td>
      <td>
        <div id="jam-row-${idx}"
          style="display:flex;align-items:center;gap:8px;${!setting.buka ? 'opacity:0.35;pointer-events:none;' : ''}">
          <input type="time" id="jam-buka-${idx}"  value="${esc(setting.jam_buka)}"  class="time-input" />
          <span style="color:#9CA3AF;font-weight:800;">–</span>
          <input type="time" id="jam-tutup-${idx}" value="${esc(setting.jam_tutup)}" class="time-input" />
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

/* ── Toggle Hari Buka / Libur ────────────────────────────── */
function toggleHariBuka(idx) {
  const checked = document.getElementById(`buka-${idx}`).checked;
  const labelEl = document.getElementById(`label-buka-${idx}`);
  const jamRow  = document.getElementById(`jam-row-${idx}`);

  labelEl.textContent       = checked ? 'Buka' : 'Libur';
  labelEl.style.color       = checked ? '#166534' : '#EF4444';
  jamRow.style.opacity      = checked ? '1'    : '0.35';
  jamRow.style.pointerEvents= checked ? 'auto' : 'none';
}

/* ── Simpan Operasional ──────────────────────────────────── */
function simpanOperasional() {
  const ops = getOperasional();
  let valid = true;

  NAMA_HARI.forEach((nama, idx) => {
    const buka     = document.getElementById(`buka-${idx}`).checked;
    const jamBuka  = document.getElementById(`jam-buka-${idx}`).value;
    const jamTutup = document.getElementById(`jam-tutup-${idx}`).value;

    if (buka && jamBuka >= jamTutup) {
      tampilkanToast(`❌ ${nama}: jam buka harus lebih awal dari jam tutup!`);
      valid = false;
      return;
    }
    ops.hari[idx] = { buka, jam_buka: jamBuka, jam_tutup: jamTutup };
  });

  if (!valid) return;
  localStorage.setItem(KEY_OPERASIONAL, JSON.stringify(ops));
  renderJamOperasional();
  tampilkanToast('✅ Jam operasional berhasil disimpan!');
}

/* ── Toggle Override Manual ──────────────────────────────── */
function toggleOverride() {
  const ops = getOperasional();
  ops.manual_override = document.getElementById('toggle-override').checked;
  localStorage.setItem(KEY_OPERASIONAL, JSON.stringify(ops));
  renderJamOperasional();
  tampilkanToast(ops.manual_override ? '🔴 Toko dipaksa tutup!' : '🟢 Override dinonaktifkan!');
}
