/**
 * MbsHub · Peta UMKM Radius 5 km Tazkia — server Google Apps Script
 * Database bersama: Google Sheet (tab "UMKM") + foto di Google Drive.
 *
 * Cara pasang:
 * 1. Buat Google Sheet baru → Ekstensi → Apps Script → tempel seluruh file ini.
 * 2. Ganti KODE_KELAS dan PIN_DOSEN di bawah.
 * 3. Terapkan → Deployment baru → Aplikasi web → Jalankan sebagai: Saya → Akses: Siapa saja.
 * 4. Salin URL /exec ke Dashboard Dosen → Pengaturan → mode Server.
 * Setiap kali kode diubah: Terapkan → Kelola deployment → Edit → Versi baru (URL tetap).
 */
const KODE_KELAS = 'MBS2026';      // dibagikan ke mahasiswa (boleh beberapa: 'MBS2026,MBSA,MBSB')
const PIN_DOSEN  = 'ganti-pin-ini'; // rahasia dosen; minimal 6 karakter
const RADIUS_KM  = 5;
const TAZKIA     = { lat: -6.5687339, lng: 106.8470367 };
const SHEET      = 'UMKM';
const FOLDER     = 'MbsHub UMKM Foto';
const KOLOM = ['id', 'updatedAt', 'json', 'nama', 'pemilik', 'hp', 'kategori', 'omzet', 'mulaiTahun', 'alamatUsaha', 'lat', 'lng', 'jarak', 'rumahAlamat', 'profil', 'onboarding', 'mitra', 'verif', 'nim', 'namaMhs', 'kelas', 'foto', 'createdAt'];

function doGet() { return out({ ok: true, app: 'MbsHub Peta UMKM', hint: 'Gunakan POST dari aplikasi.' }); }

function doPost(e) {
  let q;
  try { q = JSON.parse(e.postData.contents); } catch (err) { return out({ ok: false, error: 'Format permintaan salah' }); }
  const dosen = PIN_DOSEN.length >= 6 && q.pin === PIN_DOSEN;
  const kelasOk = String(KODE_KELAS).split(',').map(s => s.trim().toUpperCase()).includes(String(q.kelas || '').trim().toUpperCase());
  try {
    switch (q.action) {
      case 'hello': return out({ ok: true, app: 'MbsHub Peta UMKM', n: rows_().length, kelasOk, dosen });
      case 'ping': if (!dosen) throw new Error('PIN dosen salah'); return out({ ok: true });
      case 'list': {
        if (!dosen && !kelasOk) throw new Error('Kode kelas salah');
        const all = rows_().map(r => r.rec);
        if (dosen) return out({ ok: true, data: all });
        const nim = String(q.nim || '');
        // mahasiswa: data lengkap miliknya, data orang lain hanya titik & nama (tanpa HP/rumah/omzet)
        return out({ ok: true, data: all.map(r => String(r.nim) === nim && nim ? r : { id: r.id, nama: r.nama, kategori: r.kategori, lat: r.lat, lng: r.lng, jarak: r.jarak, onboarding: r.onboarding, nim: '' }) });
      }
      case 'save': {
        if (!dosen && !kelasOk) throw new Error('Kode kelas salah');
        const r = q.rec || {};
        if (!r.id || typeof r.lat !== 'number' || typeof r.lng !== 'number') throw new Error('Data tidak lengkap');
        if (!dosen && jarak_(TAZKIA, r) > RADIUS_KM + 0.05) throw new Error('Lokasi di luar radius ' + RADIUS_KM + ' km');
        if (!r.nama || !r.pemilik) throw new Error('Nama usaha dan pemilik wajib');
        return withLock_(() => {
          const old = find_(r.id);
          if (old && !dosen && String(old.rec.nim) !== String(r.nim)) throw new Error('Data ini milik mahasiswa lain');
          if (old && !dosen) { r.verif = old.rec.verif && old.rec.verif.status === 'valid' ? old.rec.verif : (r.verif || { status: 'menunggu' }); r.rujukan = old.rec.rujukan || []; r.mitra = r.mitra || old.rec.mitra || []; }
          if (typeof r.foto === 'string' && r.foto.indexOf('data:image/') === 0) r.foto = simpanFoto_(r.foto, r.id);
          r.updatedAt = Date.now();
          r.jarak = Math.round(jarak_(TAZKIA, r) * 100) / 100;
          tulis_(r, old && old.row);
          return out({ ok: true, data: r });
        });
      }
      case 'patch': {
        if (!dosen) throw new Error('Hanya dosen');
        return withLock_(() => {
          const old = find_(q.id); if (!old) throw new Error('Data tidak ditemukan');
          const r = Object.assign(old.rec, q.patch || {}, { updatedAt: Date.now() });
          tulis_(r, old.row); return out({ ok: true, data: r });
        });
      }
      case 'remove': {
        return withLock_(() => {
          const old = find_(q.id); if (!old) return out({ ok: true });
          if (!dosen && !(kelasOk && String(q.nim || '') !== '' && String(old.rec.nim) === String(q.nim) && !(old.rec.verif && old.rec.verif.status === 'valid'))) throw new Error('Tidak diizinkan');
          sheet_().deleteRow(old.row); return out({ ok: true });
        });
      }
      case 'import': {
        if (!dosen) throw new Error('Hanya dosen');
        return withLock_(() => {
          let n = 0;
          (q.recs || []).forEach(r => {
            if (!r || !r.id || typeof r.lat !== 'number') return;
            const old = find_(r.id);
            if (old && (old.rec.updatedAt || 0) > (r.updatedAt || 0)) return;
            if (typeof r.foto === 'string' && r.foto.indexOf('data:image/') === 0) r.foto = simpanFoto_(r.foto, r.id);
            tulis_(r, old && old.row); n++;
          });
          return out({ ok: true, n });
        });
      }
      default: throw new Error('Aksi tidak dikenal');
    }
  } catch (err) { return out({ ok: false, error: String(err.message || err) }); }
}

/* ---------- utilitas ---------- */
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function withLock_(fn) { const l = LockService.getScriptLock(); l.waitLock(20000); try { return fn(); } finally { l.releaseLock(); } }
function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(KOLOM); sh.setFrozenRows(1); sh.getRange(1, 1, 1, KOLOM.length).setFontWeight('bold').setBackground('#0b3d2f').setFontColor('#e6cf94'); sh.hideColumns(3); }
  return sh;
}
function rows_() {
  const sh = sheet_(); const n = sh.getLastRow(); if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, 3).getValues().map((v, i) => { try { return { row: i + 2, rec: JSON.parse(v[2]) }; } catch (e) { return null; } }).filter(Boolean);
}
function find_(id) {
  const sh = sheet_(); if (sh.getLastRow() < 2) return null;
  const f = sh.getRange(2, 1, sh.getLastRow() - 1, 1).createTextFinder(String(id)).matchEntireCell(true).findNext();
  if (!f) return null;
  const row = f.getRow(); return { row, rec: JSON.parse(sh.getRange(row, 3).getValue()) };
}
function tulis_(r, row) {
  const sh = sheet_();
  const v = KOLOM.map(k => {
    if (k === 'json') return JSON.stringify(r);
    if (k === 'mitra') return (r.mitra || []).join(', ');
    if (k === 'verif') return (r.verif && r.verif.status) || 'menunggu';
    if (k === 'updatedAt' || k === 'createdAt') return r[k] ? new Date(r[k]) : '';
    return r[k] == null ? '' : r[k];
  });
  if (row) sh.getRange(row, 1, 1, v.length).setValues([v]); else sh.appendRow(v);
}
function folder_() { const it = DriveApp.getFoldersByName(FOLDER); return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER); }
function simpanFoto_(dataUrl, id) {
  const m = dataUrl.match(/^data:(image\/[a-z+]+);base64,(.+)$/); if (!m) return '';
  const blob = Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], id + '.jpg');
  const f = folder_().createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return 'https://drive.google.com/thumbnail?id=' + f.getId() + '&sz=w900';
}
function jarak_(a, b) {
  const R = 6371, r = d => d * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
