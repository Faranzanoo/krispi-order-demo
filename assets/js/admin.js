/* ============================================================
   admin.js — Logika Admin Dashboard (admin.html)
   Krispi Demo
   ============================================================ */

/* ── Stat Cards ──────────────────────────────────────────── */
function updateStatCards() {
  const stokData   = JSON.parse(localStorage.getItem('demo_stok'))  || {};
  const statusData = JSON.parse(localStorage.getItem('demo_status'))|| {};

  let totalMenu = MENU_DATA.length;
  let aktifCount = 0, habisCount = 0, menipisCount = 0;

  MENU_DATA.forEach(item => {
    const stokAktif   = stokData[item.nama]   !== undefined ? stokData[item.nama]   : item.stok;
    const statusAktif = statusData[item.nama] !== undefined ? statusData[item.nama] : item.status;
    if (statusAktif === 'aktif') aktifCount++;
    if (stokAktif <= 0)  habisCount++;
    else if (stokAktif <= 10) menipisCount++;
  });

  setEl('stat-total',   totalMenu);
  setEl('stat-aktif',   aktifCount);
  setEl('stat-habis',   habisCount);
  setEl('stat-menipis', menipisCount);
}

/* ── Render Tabel Menu ───────────────────────────────────── */
let filterKategoriAktif = 'Semua';

function renderTabel() {
  const stokData   = JSON.parse(localStorage.getItem('demo_stok'))  || {};
  const hargaData  = JSON.parse(localStorage.getItem('demo_harga')) || {};
  const statusData = JSON.parse(localStorage.getItem('demo_status'))|| {};
  const imgData    = JSON.parse(localStorage.getItem('demo_img'))   || {};
  const descrData  = JSON.parse(localStorage.getItem('demo_deskripsi')) || {};
  const tbody      = document.getElementById('tabel-menu');
  tbody.innerHTML  = '';

  const filtered = MENU_DATA.filter(item =>
    filterKategoriAktif === 'Semua' || item.kategori === filterKategoriAktif
  );

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="7" style="text-align:center;padding:32px;color:#9CA3AF;font-weight:700;font-size:14px;">
        Tidak ada menu di kategori ini.
      </td></tr>`;
    return;
  }

  filtered.forEach(item => {
    const stokAktif   = stokData[item.nama]   !== undefined ? stokData[item.nama]   : item.stok;
    const hargaAktif  = hargaData[item.nama]  !== undefined ? hargaData[item.nama]  : item.harga;
    const statusAktif = statusData[item.nama] !== undefined ? statusData[item.nama] : item.status;
    const imgUrl      = imgData[item.nama]    || '';
    const descrAktif  = descrData[item.nama]  !== undefined ? descrData[item.nama]  : (item.deskripsi || '');
    const isAktif     = statusAktif === 'aktif';

    let badgeClass, badgeLabel;
    if (!isAktif) {
      badgeClass = 'badge-nonaktif'; badgeLabel = '— Nonaktif';
    } else if (stokAktif <= 0) {
      badgeClass = 'badge-habis';  badgeLabel = '🔴 Habis';
    } else if (stokAktif <= 10) {
      badgeClass = 'badge-low';    badgeLabel = '🟡 Menipis';
    } else {
      badgeClass = 'badge-ok';     badgeLabel = '🟢 Tersedia';
    }

    const tr = document.createElement('tr');
    tr.style.opacity = isAktif ? '1' : '0.6';
    tr.innerHTML = `
      <td style="padding:12px 16px;">
        ${imgUrl
          ? `<img src="${esc(safeImg(imgUrl))}" alt="${esc(item.nama)}" style="width:44px;height:44px;object-fit:cover;border-radius:10px;border:2px solid #FF6B00;">`
          : `<div style="width:44px;height:44px;border-radius:10px;background:#F3F4F6;display:flex;align-items:center;justify-content:center;font-size:20px;">🍽️</div>`
        }
      </td>
      <td style="padding:12px 16px;">
        <div style="font-size:14px;font-weight:800;color:#1A1A1A;">${esc(item.nama)}</div>
        ${descrAktif ? `<div style="font-size:11px;font-weight:600;color:#9CA3AF;margin-top:2px;">${descrAktif}</div>` : ''}
      </td>
      <td style="padding:12px 16px;font-size:13px;font-weight:700;color:#6B7280;">${esc(item.kategori)}</td>
      <td style="padding:12px 16px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="badge ${badgeClass}">${badgeLabel}</span>
          <span style="font-size:13px;font-weight:800;color:#374151;">${stokAktif} porsi</span>
        </div>
      </td>
      <td style="padding:12px 16px;font-size:14px;font-weight:800;color:#FF6B00;">
        Rp ${hargaAktif.toLocaleString('id-ID')}
      </td>
      <td style="padding:12px 16px;">
        <div style="display:flex;align-items:center;gap:6px;">
          <span class="status-dot ${isAktif ? 'aktif' : 'nonaktif'}"></span>
          <span style="font-size:12px;font-weight:800;color:${isAktif ? '#166534' : '#6B7280'};">
            ${isAktif ? 'Aktif' : 'Nonaktif'}
          </span>
        </div>
      </td>
      <td style="padding:12px 16px;">
        <div style="display:flex;gap:6px;">
          <button onclick="bukaModalEdit(${item.id_menu})" class="btn btn-primary btn-sm">
            <i class="fas fa-edit"></i> Edit
          </button>
          <button onclick="hapusMenu(${item.id_menu})" class="btn btn-danger btn-sm" title="Hapus Menu">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  updateStatCards();
}

/* ── Filter Kategori ─────────────────────────────────────── */
function renderFilterTabs() {
  const container = document.getElementById('filter-tabs');
  container.innerHTML = '';

  const tabs = ['Semua', ...KATEGORI_CONFIG.map(k => k.nama)];
  tabs.forEach(nama => {
    const btn = document.createElement('button');
    btn.className = 'filter-tab' + (nama === filterKategoriAktif ? ' aktif' : '');
    btn.textContent = nama;
    btn.onclick = () => {
      filterKategoriAktif = nama;
      renderFilterTabs();
      renderTabel();
    };
    container.appendChild(btn);
  });
}

/* ── Hapus Menu ──────────────────────────────────────────── */
function hapusMenu(idMenu) {
  const item = MENU_DATA.find(m => m.id_menu === idMenu);
  if (!item) return;
  if (!confirm(`Hapus menu "${esc(item.nama)}"?\nTindakan ini tidak bisa dibatalkan.`)) return;

  MENU_DATA = MENU_DATA.filter(m => m.id_menu !== idMenu);
  saveMenuData();
  renderFilterTabs();
  renderTabel();
  tampilkanToast('🗑️ ' + item.nama + ' berhasil dihapus!');
}

/* ── Tambah Menu Baru ────────────────────────────────────── */
function bukaModalTambah() {
  document.getElementById('modal-tambah').classList.add('show');
  // Reset form
  setVal('tambah-nama', '');
  setVal('tambah-kat', KATEGORI_CONFIG[0]?.nama || '');
  setVal('tambah-harga', '');
  setVal('tambah-stok', '50');
  setVal('tambah-deskripsi', '');
  document.getElementById('tambah-status-toggle').checked = true;
  document.getElementById('tambah-img-preview').style.display = 'none';
  document.getElementById('tambah-img-url').value = '';
  renderKategoriOptions('tambah-kat');
}
function tutupModalTambah() {
  document.getElementById('modal-tambah').classList.remove('show');
}

function simpanMenuBaru() {
  const nama     = getVal('tambah-nama').trim();
  const kat      = getVal('tambah-kat').trim();
  const harga    = parseInt(getVal('tambah-harga'));
  const stok     = parseInt(getVal('tambah-stok'));
  const deskripsi= getVal('tambah-deskripsi').trim();
  const isAktif  = document.getElementById('tambah-status-toggle').checked;
  const imgUrl   = getVal('tambah-img-url').trim();

  if (!nama) { tampilkanToast('❌ Nama menu wajib diisi!'); return; }
  if (!kat)  { tampilkanToast('❌ Kategori wajib dipilih!'); return; }
  if (isNaN(harga) || harga <= 0) { tampilkanToast('❌ Harga harus > 0!'); return; }
  if (isNaN(stok) || stok < 0)   { tampilkanToast('❌ Stok harus ≥ 0!'); return; }

  const maxId = MENU_DATA.reduce((max, m) => Math.max(max, m.id_menu), 0);
  const newItem = {
    id_menu: maxId + 1,
    nama, harga, kategori: kat,
    icon: "fas fa-bowl-food", icon_color: "text-orange-600",
    bg_color: "from-orange-100 to-orange-50",
    deskripsi,
    status: isAktif ? 'aktif' : 'nonaktif',
    stok, is_stok_aktif: true
  };

  MENU_DATA.push(newItem);
  saveMenuData();

  // Simpan gambar
  if (imgUrl) {
    const imgData = JSON.parse(localStorage.getItem('demo_img')) || {};
    imgData[nama] = imgUrl;
    localStorage.setItem('demo_img', JSON.stringify(imgData));
  }

  // Pastikan kategori ada di KATEGORI_CONFIG
  if (!KATEGORI_CONFIG.find(k => k.nama === kat)) {
    KATEGORI_CONFIG.push({ nama: kat, icon: "fas fa-utensils", icon_color: "text-orange-500" });
    saveKategoriConfig();
  }

  tutupModalTambah();
  renderFilterTabs();
  renderTabel();
  tampilkanToast('✅ Menu "' + nama + '" berhasil ditambahkan!');
}

/* ── Modal Edit ──────────────────────────────────────────── */
function bukaModalEdit(idMenu) {
  const stokData   = JSON.parse(localStorage.getItem('demo_stok'))  || {};
  const hargaData  = JSON.parse(localStorage.getItem('demo_harga')) || {};
  const statusData = JSON.parse(localStorage.getItem('demo_status'))|| {};
  const imgData    = JSON.parse(localStorage.getItem('demo_img'))   || {};
  const descrData  = JSON.parse(localStorage.getItem('demo_deskripsi')) || {};
  const item       = MENU_DATA.find(m => m.id_menu === idMenu);
  if (!item) return;

  const stokAktif   = stokData[item.nama]   !== undefined ? stokData[item.nama]   : item.stok;
  const hargaAktif  = hargaData[item.nama]  !== undefined ? hargaData[item.nama]  : item.harga;
  const statusAktif = statusData[item.nama] !== undefined ? statusData[item.nama] : item.status;
  const descrAktif  = descrData[item.nama]  !== undefined ? descrData[item.nama]  : (item.deskripsi || '');
  const imgUrl      = imgData[item.nama]    || '';

  setVal('modal-nama',    item.nama);
  setVal('modal-kat',     item.kategori);
  setVal('modal-stok',    stokAktif);
  setVal('modal-harga',   hargaAktif);
  setVal('modal-id',      idMenu);
  setVal('modal-deskripsi', descrAktif);
  setVal('modal-img-url', imgUrl);

  renderKategoriOptions('modal-kat');
  document.getElementById('modal-kat').value = item.kategori;

  const prevEl = document.getElementById('modal-img-preview');
  if (imgUrl) {
    prevEl.src = safeImg(imgUrl);
    prevEl.style.display = 'block';
  } else {
    prevEl.style.display = 'none';
  }

  document.getElementById('modal-status-toggle').checked = (statusAktif === 'aktif');
  updateModalStatusLabel();

  document.getElementById('modal-edit').classList.add('show');
}

function tutupModal() {
  document.getElementById('modal-edit').classList.remove('show');
  clearFieldErrors();
}

function updateModalStatusLabel() {
  const checked = document.getElementById('modal-status-toggle').checked;
  const label   = document.getElementById('modal-status-label');
  label.textContent = checked ? 'Menu aktif & tampil di halaman' : 'Menu disembunyikan (nonaktif)';
  label.style.color = checked ? '#166534' : '#6B7280';
}

function simpanPerubahan() {
  clearFieldErrors();
  const idMenu    = parseInt(getVal('modal-id'));
  const namaBaru  = getVal('modal-nama').trim();
  const katBaru   = getVal('modal-kat').trim();
  const stokBaru  = parseInt(getVal('modal-stok'));
  const hargaBaru = parseInt(getVal('modal-harga'));
  const descrBaru = getVal('modal-deskripsi').trim();
  const imgUrl    = getVal('modal-img-url').trim();
  const isAktif   = document.getElementById('modal-status-toggle').checked;
  const item      = MENU_DATA.find(m => m.id_menu === idMenu);
  if (!item) return;

  let valid = true;
  if (!namaBaru) { tampilkanToast('❌ Nama menu wajib diisi!'); valid = false; }
  if (isNaN(stokBaru) || stokBaru < 0) {
    setFieldError('modal-stok', 'Stok harus ≥ 0'); valid = false;
  }
  if (isNaN(hargaBaru) || hargaBaru <= 0) {
    setFieldError('modal-harga', 'Harga harus > 0'); valid = false;
  }
  if (!valid) return;

  const namaLama = item.nama;

  const stokData   = JSON.parse(localStorage.getItem('demo_stok'))  || {};
  const hargaData  = JSON.parse(localStorage.getItem('demo_harga')) || {};
  const statusData = JSON.parse(localStorage.getItem('demo_status'))|| {};
  const imgData    = JSON.parse(localStorage.getItem('demo_img'))   || {};
  const descrData  = JSON.parse(localStorage.getItem('demo_deskripsi')) || {};

  // Jika nama berubah, migrate keys
  if (namaBaru !== namaLama) {
    if (stokData[namaLama] !== undefined) { stokData[namaBaru] = stokData[namaLama]; delete stokData[namaLama]; }
    if (hargaData[namaLama] !== undefined){ hargaData[namaBaru] = hargaData[namaLama]; delete hargaData[namaLama]; }
    if (statusData[namaLama] !== undefined){statusData[namaBaru] = statusData[namaLama]; delete statusData[namaLama];}
    if (imgData[namaLama])   { imgData[namaBaru] = imgData[namaLama]; delete imgData[namaLama]; }
    if (descrData[namaLama] !== undefined){ descrData[namaBaru] = descrData[namaLama]; delete descrData[namaLama];}
    item.nama = namaBaru;
  }

  stokData[namaBaru]   = stokBaru;
  hargaData[namaBaru]  = hargaBaru;
  statusData[namaBaru] = isAktif ? 'aktif' : 'nonaktif';
  descrData[namaBaru]  = descrBaru;
  item.deskripsi = descrBaru;
  item.kategori  = katBaru;

  if (imgUrl) { imgData[namaBaru] = imgUrl; }
  else { delete imgData[namaBaru]; }

  localStorage.setItem('demo_stok',      JSON.stringify(stokData));
  localStorage.setItem('demo_harga',     JSON.stringify(hargaData));
  localStorage.setItem('demo_status',    JSON.stringify(statusData));
  localStorage.setItem('demo_img',       JSON.stringify(imgData));
  localStorage.setItem('demo_deskripsi', JSON.stringify(descrData));
  saveMenuData();

  // Pastikan kategori ada
  if (!KATEGORI_CONFIG.find(k => k.nama === katBaru)) {
    KATEGORI_CONFIG.push({ nama: katBaru, icon: "fas fa-utensils", icon_color: "text-orange-500" });
    saveKategoriConfig();
  }

  tutupModal();
  renderFilterTabs();
  renderTabel();
  tampilkanToast('✅ ' + namaBaru + ' berhasil diperbarui!');
}

/* ── Preview Gambar ──────────────────────────────────────── */
function previewGambar(inputId, previewId) {
  const url = getVal(inputId).trim();
  const prev = document.getElementById(previewId);
  if (url) {
    prev.src = safeImg(url);
    prev.style.display = 'block';
    prev.onerror = () => { prev.style.display = 'none'; };
  } else {
    prev.style.display = 'none';
  }
}

function handleFileUpload(inputEl, urlInputId, previewId) {
  const file = inputEl.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    setVal(urlInputId, e.target.result);
    const prev = document.getElementById(previewId);
    prev.src = e.target.result;
    prev.style.display = 'block';
  };
  reader.readAsDataURL(file);
}

/* ── Render Kategori Options ─────────────────────────────── */
function renderKategoriOptions(selectId) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  const currentVal = sel.value;
  sel.innerHTML = '';
  KATEGORI_CONFIG.forEach(k => {
    const opt = document.createElement('option');
    opt.value = k.nama;
    opt.textContent = k.nama;
    sel.appendChild(opt);
  });
  if (currentVal) sel.value = currentVal;
}

/* ══════════════════════════════════════════════════════════
   MANAJEMEN KATEGORI
══════════════════════════════════════════════════════════ */
function renderKategoriAdmin() {
  const list = document.getElementById('kategori-list');
  if (!list) return;
  list.innerHTML = '';
  KATEGORI_CONFIG.forEach((k, idx) => {
    const div = document.createElement('div');
    div.style.cssText = 'display:flex;align-items:center;gap:10px;padding:10px 14px;background:#F9FAFB;border-radius:12px;margin-bottom:8px;';
    div.innerHTML = `
      <i class="${esc(k.icon)} ${esc(k.icon_color)}" style="font-size:16px;width:20px;text-align:center;"></i>
      <span style="flex:1;font-weight:700;font-size:14px;color:#1A1A1A;">${esc(k.nama)}</span>
      <button onclick="hapusKategori(${idx})" class="btn btn-danger btn-sm" title="Hapus Kategori"
        style="padding:4px 10px;font-size:11px;">
        <i class="fas fa-trash"></i>
      </button>
    `;
    list.appendChild(div);
  });
}

function tambahKategoriBaru() {
  const nama = getVal('input-kat-baru').trim();
  if (!nama) { tampilkanToast('❌ Nama kategori wajib diisi!'); return; }
  if (KATEGORI_CONFIG.find(k => k.nama === nama)) {
    tampilkanToast('⚠️ Kategori sudah ada!'); return;
  }
  KATEGORI_CONFIG.push({ nama, icon: "fas fa-utensils", icon_color: "text-orange-500" });
  saveKategoriConfig();
  setVal('input-kat-baru', '');
  renderKategoriAdmin();
  renderFilterTabs();
  renderTabel();
  tampilkanToast('✅ Kategori "' + nama + '" berhasil ditambahkan!');
}

function hapusKategori(idx) {
  const k = KATEGORI_CONFIG[idx];
  const adaMenu = MENU_DATA.some(m => m.kategori === k.nama);
  if (adaMenu) {
    tampilkanToast('⚠️ Kategori masih digunakan oleh beberapa menu!');
    return;
  }
  if (!confirm(`Hapus kategori "${esc(k.nama)}"?`)) return;
  KATEGORI_CONFIG.splice(idx, 1);
  saveKategoriConfig();
  renderKategoriAdmin();
  renderFilterTabs();
  renderTabel();
  tampilkanToast('🗑️ Kategori dihapus!');
}

/* ══════════════════════════════════════════════════════════
   PAKET CATERING ADMIN
══════════════════════════════════════════════════════════ */
function renderPaketAdmin() {
  const container = document.getElementById('paket-admin-list');
  if (!container) return;
  const pakets = loadPaketCatering();
  container.innerHTML = '';
  pakets.forEach((p, idx) => {
    const div = document.createElement('div');
    div.style.cssText = 'background:#F9FAFB;border-radius:14px;padding:16px;margin-bottom:12px;border:1.5px solid #E5E7EB;';
    div.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
        <div>
          <div style="font-size:15px;font-weight:800;color:#1A1A1A;">${esc(p.nama)}</div>
          <div style="font-size:12px;color:#9CA3AF;">Rp ${p.harga.toLocaleString('id-ID')} / porsi · Min. ${p.min_porsi} porsi</div>
        </div>
        <div style="display:flex;gap:8px;">
          <button onclick="bukaEditPaket(${idx})" class="btn btn-primary btn-sm"><i class="fas fa-edit"></i> Edit</button>
          <button onclick="hapusPaket(${idx})" class="btn btn-danger btn-sm"><i class="fas fa-trash"></i></button>
        </div>
      </div>
      <div style="font-size:12px;color:#6B7280;">${esc(p.sub)}</div>
    `;
    container.appendChild(div);
  });
}

function bukaEditPaket(idx) {
  const pakets = loadPaketCatering();
  const p = pakets[idx];
  setVal('paket-edit-idx', idx);
  setVal('paket-edit-nama', p.nama);
  setVal('paket-edit-sub', p.sub);
  setVal('paket-edit-harga', p.harga);
  setVal('paket-edit-min', p.min_porsi);
  setVal('paket-edit-menu', p.menu_list.map(m => m.teks).join('\n'));
  document.getElementById('paket-edit-unggulan').checked = p.unggulan;
  document.getElementById('modal-paket-edit').classList.add('show');
}

function tutupModalPaketEdit() {
  document.getElementById('modal-paket-edit').classList.remove('show');
}

function simpanPaketEdit() {
  const idx     = parseInt(getVal('paket-edit-idx'));
  const nama    = getVal('paket-edit-nama').trim();
  const sub     = getVal('paket-edit-sub').trim();
  const harga   = parseInt(getVal('paket-edit-harga'));
  const min     = parseInt(getVal('paket-edit-min'));
  const menuRaw = getVal('paket-edit-menu');
  const unggulan= document.getElementById('paket-edit-unggulan').checked;

  if (!nama || isNaN(harga) || isNaN(min)) { tampilkanToast('❌ Isi semua field!'); return; }

  const pakets = loadPaketCatering();
  const menuLines = menuRaw.split('\n').filter(s => s.trim()).map(s => ({ teks: s.trim(), tipe: 'include' }));

  pakets[idx] = { ...pakets[idx], nama, sub, harga, min_porsi: min, unggulan, menu_list: menuLines };
  savePaketCatering(pakets);
  tutupModalPaketEdit();
  renderPaketAdmin();
  tampilkanToast('✅ Paket "' + nama + '" disimpan!');
}

function hapusPaket(idx) {
  const pakets = loadPaketCatering();
  if (!confirm(`Hapus paket "${pakets[idx].nama}"?`)) return;
  pakets.splice(idx, 1);
  savePaketCatering(pakets);
  renderPaketAdmin();
  tampilkanToast('🗑️ Paket dihapus!');
}

function tambahPaketBaru() {
  const pakets = loadPaketCatering();
  pakets.push({
    id: 'paket_' + Date.now(),
    nama: "Paket Baru", sub: "Deskripsi paket",
    harga: 25000, min_porsi: 50, unggulan: false, badge: "",
    menu_list: [{ teks: "Isi menu", tipe: "include" }],
    chips: [], min_hari: 3
  });
  savePaketCatering(pakets);
  renderPaketAdmin();
  bukaEditPaket(pakets.length - 1);
  tampilkanToast('➕ Paket baru ditambahkan, silakan edit!');
}

/* ══════════════════════════════════════════════════════════
   AREA CATERING ADMIN
══════════════════════════════════════════════════════════ */
function renderAreaAdmin() {
  const container = document.getElementById('area-admin-list');
  if (!container) return;
  const areas = loadAreaCatering();
  container.innerHTML = '';
  areas.forEach((a, idx) => {
    const div = document.createElement('div');
    div.style.cssText = 'display:flex;align-items:center;gap:12px;padding:12px 14px;background:#F9FAFB;border-radius:12px;margin-bottom:8px;border:1.5px solid #E5E7EB;';
    div.innerHTML = `
      <div style="font-size:24px;">${esc(a.icon)}</div>
      <div style="flex:1;">
        <input value="${esc(a.nama)}" onchange="updateArea(${idx},'nama',this.value)"
          style="font-weight:700;font-size:14px;color:#1A1A1A;border:none;background:transparent;outline:none;width:100%;" />
        <input value="${esc(a.deskripsi)}" onchange="updateArea(${idx},'deskripsi',this.value)"
          style="font-size:12px;color:#6B7280;border:none;background:transparent;outline:none;width:100%;" />
      </div>
      <input value="${esc(a.icon)}" onchange="updateArea(${idx},'icon',this.value)"
        style="width:50px;text-align:center;font-size:18px;border:1.5px solid #E5E7EB;border-radius:8px;padding:4px;" placeholder="🍗" />
      <button onclick="hapusArea(${idx})" class="btn btn-danger btn-sm"><i class="fas fa-trash"></i></button>
    `;
    container.appendChild(div);
  });
}

function updateArea(idx, field, val) {
  const areas = loadAreaCatering();
  areas[idx][field] = val;
  saveAreaCatering(areas);
}

function tambahAreaBaru() {
  const areas = loadAreaCatering();
  areas.push({ id: Date.now(), icon: "📍", nama: "Area Baru", deskripsi: "Deskripsi area" });
  saveAreaCatering(areas);
  renderAreaAdmin();
  tampilkanToast('➕ Area baru ditambahkan!');
}

function hapusArea(idx) {
  const areas = loadAreaCatering();
  if (!confirm(`Hapus area "${areas[idx].nama}"?`)) return;
  areas.splice(idx, 1);
  saveAreaCatering(areas);
  renderAreaAdmin();
  tampilkanToast('🗑️ Area dihapus!');
}

function simpanArea() {
  tampilkanToast('✅ Area layanan disimpan!');
}

/* ══════════════════════════════════════════════════════════
   MENU HIGHLIGHT ADMIN
══════════════════════════════════════════════════════════ */
function renderHighlightAdmin() {
  const container = document.getElementById('highlight-admin-list');
  if (!container) return;
  const highlights = loadMenuHighlight();
  container.innerHTML = '';
  highlights.forEach((h, idx) => {
    const div = document.createElement('div');
    div.style.cssText = 'background:#F9FAFB;border-radius:14px;padding:14px;margin-bottom:10px;border:1.5px solid #E5E7EB;';
    div.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
        <div style="font-size:28px;">${esc(h.icon)}</div>
        <div style="flex:1;">
          <div style="font-size:14px;font-weight:800;color:#1A1A1A;">${esc(h.nama)}</div>
          <div style="font-size:12px;color:#9CA3AF;">${esc(h.badge)} · Rp ${Number(h.harga).toLocaleString('id-ID')}</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button onclick="bukaEditHighlight(${idx})" class="btn btn-primary btn-sm"><i class="fas fa-edit"></i></button>
          <button onclick="hapusHighlight(${idx})" class="btn btn-danger btn-sm"><i class="fas fa-trash"></i></button>
        </div>
      </div>
      <div style="font-size:12px;color:#6B7280;">${esc(h.deskripsi)}</div>
    `;
    container.appendChild(div);
  });
}

function bukaEditHighlight(idx) {
  const highlights = loadMenuHighlight();
  const h = highlights[idx];
  setVal('hl-edit-idx', idx);
  setVal('hl-edit-icon', h.icon);
  setVal('hl-edit-badge', h.badge);
  setVal('hl-edit-nama', h.nama);
  setVal('hl-edit-deskripsi', h.deskripsi);
  setVal('hl-edit-harga', h.harga);
  document.getElementById('hl-edit-featured').checked = h.featured;
  document.getElementById('modal-highlight-edit').classList.add('show');
}

function tutupModalHighlightEdit() {
  document.getElementById('modal-highlight-edit').classList.remove('show');
}

function simpanHighlightEdit() {
  const idx  = parseInt(getVal('hl-edit-idx'));
  const icon = getVal('hl-edit-icon').trim();
  const badge= getVal('hl-edit-badge').trim();
  const nama = getVal('hl-edit-nama').trim();
  const desc = getVal('hl-edit-deskripsi').trim();
  const harga= parseInt(getVal('hl-edit-harga'));
  const feat = document.getElementById('hl-edit-featured').checked;

  if (!nama || isNaN(harga)) { tampilkanToast('❌ Isi semua field!'); return; }

  const highlights = loadMenuHighlight();
  highlights[idx] = { ...highlights[idx], icon, badge, nama, deskripsi: desc, harga, featured: feat };
  saveMenuHighlight(highlights);
  tutupModalHighlightEdit();
  renderHighlightAdmin();
  tampilkanToast('✅ Menu highlight disimpan!');
}

function hapusHighlight(idx) {
  const highlights = loadMenuHighlight();
  if (!confirm(`Hapus "${highlights[idx].nama}" dari highlight?`)) return;
  highlights.splice(idx, 1);
  saveMenuHighlight(highlights);
  renderHighlightAdmin();
  tampilkanToast('🗑️ Highlight dihapus!');
}

function tambahHighlightBaru() {
  const highlights = loadMenuHighlight();
  highlights.push({ id: Date.now(), badge: "🌟 Baru", badge_color: "", icon: "🍗", nama: "Menu Baru", deskripsi: "Deskripsi menu", harga: 10000, featured: false });
  saveMenuHighlight(highlights);
  renderHighlightAdmin();
  bukaEditHighlight(highlights.length - 1);
}

/* ══════════════════════════════════════════════════════════
   PENGUMUMAN ADMIN
══════════════════════════════════════════════════════════ */
function renderPengumumanAdmin() {
  const p = loadPengumuman();
  const toggleEl = document.getElementById('pengumuman-aktif');
  if (toggleEl) toggleEl.checked = p.aktif;
  setVal('pengumuman-teks', p.teks);
  const tipeEl = document.getElementById('pengumuman-tipe');
  if (tipeEl) tipeEl.value = p.tipe;
  updatePengumumanPreview();
}

function simpanPengumuman() {
  const aktif = document.getElementById('pengumuman-aktif').checked;
  const teks  = getVal('pengumuman-teks').trim();
  const tipe  = getVal('pengumuman-tipe');
  savePengumuman({ aktif, teks, tipe });
  updatePengumumanPreview();
  tampilkanToast('✅ Pengumuman disimpan!');
}

function updatePengumumanPreview() {
  const prev = document.getElementById('pengumuman-preview');
  if (!prev) return;
  const teks = getVal('pengumuman-teks');
  const tipe = getVal('pengumuman-tipe');
  const aktif= document.getElementById('pengumuman-aktif')?.checked;
  const colors = { info:'#EFF6FF;color:#1D4ED8', promo:'#FFF7ED;color:#C2410C', warning:'#FEF9C3;color:#92400E' };
  const col = colors[tipe] || colors.info;
  if (!aktif || !teks) {
    prev.innerHTML = '<em style="color:#9CA3AF;">Pengumuman tidak aktif</em>';
  } else {
    prev.innerHTML = `<div style="background:${col};padding:10px 16px;border-radius:10px;font-weight:700;font-size:14px;">${esc(teks)}</div>`;
  }
}

/* ── Reset Semua Data ────────────────────────────────────── */
function resetSemuaData() {
  if (!confirm('Reset semua stok, harga & status menu ke default?\nTindakan ini tidak bisa dibatalkan.')) return;
  localStorage.removeItem('demo_stok');
  localStorage.removeItem('demo_harga');
  localStorage.removeItem('demo_status');
  localStorage.removeItem('demo_img');
  localStorage.removeItem('demo_deskripsi');
  renderTabel();
  tampilkanToast('🔄 Semua data menu direset ke default!');
}

function resetMenuCustom() {
  if (!confirm('Reset menu ke default bawaan?\nMenu yang ditambah akan hilang.')) return;
  localStorage.removeItem('demo_menu_custom');
  localStorage.removeItem('demo_kategori_custom');
  MENU_DATA = JSON.parse(JSON.stringify(MENU_DATA_DEFAULT));
  KATEGORI_CONFIG = JSON.parse(JSON.stringify(KATEGORI_CONFIG_DEFAULT));
  renderFilterTabs();
  renderTabel();
  renderKategoriAdmin();
  tampilkanToast('🔄 Menu direset ke default!');
}

/* ── Toast ───────────────────────────────────────────────── */
let toastTimer = null;
function tampilkanToast(pesan) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-text').textContent = pesan;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

/* ── Helpers ─────────────────────────────────────────────── */
function setEl(id, val)  { const el = document.getElementById(id); if (el) el.textContent = val; }
function setVal(id, val) { const el = document.getElementById(id); if (el) el.value = val; }
function getVal(id)      { const el = document.getElementById(id); return el ? el.value : ''; }

function setFieldError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.classList.add('error');
  const meta = document.getElementById(id + '-meta');
  if (meta) { meta.textContent = msg; meta.style.color = '#EF4444'; }
}
function clearFieldErrors() {
  document.querySelectorAll('.field-input.error').forEach(el => el.classList.remove('error'));
  document.querySelectorAll('.field-meta').forEach(el => {
    el.style.color = '#6B7280';
    if (el.id === 'modal-stok-meta')  el.textContent = 'Masukkan 0 jika stok habis';
    if (el.id === 'modal-harga-meta') el.textContent = 'Harga dalam Rupiah (tanpa titik/koma)';
  });
}

/* ── Tutup modal klik overlay ────────────────────────────── */
document.addEventListener('click', (e) => {
  ['modal-edit','modal-tambah','modal-paket-edit','modal-highlight-edit'].forEach(id => {
    const overlay = document.getElementById(id);
    if (overlay && e.target === overlay) overlay.classList.remove('show');
  });
});

/* ══════════════════════════════════════════════════════════
   INFO KONTAK & SOSIAL MEDIA
══════════════════════════════════════════════════════════ */
const KONTAK_DEFAULT = {
  wa:         "6280000000000",
  wa_tampil:  "0800-0000-0000",
  ig:         "https://www.instagram.com/example/",
  ig_handle:  "@demo.food",
  yt:         "https://www.youtube.com/@example",
  yt_handle:  "@demo.food",
  tokped:     "https://example.com/tokopedia",
  shopee:     "https://example.com/shopee",
  alamat:     "Jl. Contoh No. 1, Kecamatan Contoh, Kota Contoh, 00000",
  maps:       "https://maps.google.com/?q=Jl.+Contoh+No.+1",
};

function loadInfoKontak() {
  try {
    const saved = localStorage.getItem('demo_kontak');
    if (saved) return Object.assign({}, KONTAK_DEFAULT, JSON.parse(saved));
  } catch(e) {}
  return Object.assign({}, KONTAK_DEFAULT);
}

function renderInfoKontakAdmin() {
  const k = loadInfoKontak();
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
  set('kontak-wa',        k.wa);
  set('kontak-wa-tampil', k.wa_tampil);
  set('kontak-ig',        k.ig);
  set('kontak-ig-handle', k.ig_handle);
  set('kontak-yt',        k.yt);
  set('kontak-yt-handle', k.yt_handle);
  set('kontak-tokped',    k.tokped);
  set('kontak-shopee',    k.shopee);
  set('kontak-alamat',    k.alamat);
  set('kontak-maps',      k.maps);
}

function simpanInfoKontak() {
  const get = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
  const data = {
    wa:        get('kontak-wa'),
    wa_tampil: get('kontak-wa-tampil'),
    ig:        get('kontak-ig'),
    ig_handle: get('kontak-ig-handle'),
    yt:        get('kontak-yt'),
    yt_handle: get('kontak-yt-handle'),
    tokped:    get('kontak-tokped'),
    shopee:    get('kontak-shopee'),
    alamat:    get('kontak-alamat'),
    maps:      get('kontak-maps'),
  };
  localStorage.setItem('demo_kontak', JSON.stringify(data));
  tampilkanToast('✅ Info kontak berhasil disimpan!');
}

function resetInfoKontak() {
  if (!confirm('Reset semua info kontak ke nilai default?')) return;
  localStorage.removeItem('demo_kontak');
  renderInfoKontakAdmin();
  tampilkanToast('↩️ Info kontak direset ke default');
}

/* ── Init ────────────────────────────────────────────────── */
window.addEventListener('load', () => {
  renderFilterTabs();
  renderTabel();
  renderKategoriAdmin();
  renderPaketAdmin();
  renderAreaAdmin();
  renderHighlightAdmin();
  renderPengumumanAdmin();
  renderInfoKontakAdmin();
});
