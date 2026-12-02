/* MbsHub · Peta UMKM Radius 5 km Tazkia — lapisan data bersama (mahasiswa & dosen).
   Dua mode:
   - lokal  : IndexedDB di perangkat ini (uji coba, kelas kecil, atau tanpa internet); bisa ekspor/impor paket JSON.
   - server : Google Apps Script + Google Sheet + Google Drive (lihat server/Code.gs). Semua HP dan dashboard dosen berbagi satu database. */
(function () {
  'use strict';
  const TAZKIA = { lat: -6.5687339, lng: 106.8470367, nama: 'Universitas Tazkia, Sentul City' };
  const RADIUS_KM = 5;

  const KATEGORI = ['Kuliner', 'Minuman & Jajanan', 'Warung & Toko Kelontong', 'Fashion & Konveksi', 'Kerajinan & Suvenir', 'Jasa', 'Pertanian & Peternakan', 'Kosmetik & Herbal', 'Usaha Digital/Online', 'Lainnya'];
  const ONBOARD = [
    { k: 'didata', t: 'Baru didata', c: '#9aa39d' },
    { k: 'pendampingan', t: 'Pendampingan', c: '#c9a24a' },
    { k: 'onboarding', t: 'Onboarding mitra', c: '#1f6fb2' },
    { k: 'terhubung', t: 'Terhubung lembaga', c: '#0f8a5f' }
  ];
  const LEMBAGA = [
    { k: 'laz', t: 'LAZ', d: 'Zakat produktif & modal usaha mustahik' },
    { k: 'baznas', t: 'BAZNAS', d: 'Zmart, ZChicken, Balai Ternak, modal bergulir' },
    { k: 'nazhir', t: 'Nazhir Wakaf', d: 'Wakaf produktif: kios, alat, lahan, wakaf uang' },
    { k: 'bmt', t: 'BMT / Koperasi Syariah', d: 'Pembiayaan mikro & tabungan anggota' },
    { k: 'bank', t: 'Bank Syariah / BPRS', d: 'KUR syariah, pembiayaan usaha, QRIS' },
    { k: 'pindar', t: 'Fintech Syariah', d: 'Pindar/urun dana syariah berizin OJK' },
    { k: 'halal', t: 'Pendamping Halal (PPH)', d: 'Sertifikasi halal self-declare BPJPH' }
  ];
  const KEBUTUHAN = ['Modal usaha', 'Pemasaran digital', 'Pencatatan keuangan', 'Sertifikasi halal', 'Legalitas (NIB)', 'Kemasan & merek', 'Alat produksi', 'Tempat usaha', 'Pelatihan SDM'];
  const PROFIL = [
    { k: 'mustahik', t: 'Mustahik', d: 'Penghasilan rumah tangga di bawah had kifayah' },
    { k: 'rentan', t: 'Rentan', d: 'Di atas garis miskin tapi mudah jatuh' },
    { k: 'mandiri', t: 'Mandiri', d: 'Usaha stabil, siap pembiayaan komersial' }
  ];
  const HALAL = [{ k: 'belum', t: 'Belum' }, { k: 'proses', t: 'Dalam proses' }, { k: 'ada', t: 'Bersertifikat' }, { k: 'na', t: 'Tidak relevan' }];

  /* ---------- util ---------- */
  const R = 6371;
  const rad = d => d * Math.PI / 180;
  function jarak(a, b) {
    if (!a || !b || a.lat == null || b.lat == null) return null;
    const dLa = rad(b.lat - a.lat), dLo = rad(b.lng - a.lng);
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const jarakTazkia = p => jarak(TAZKIA, p);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const rupiah = n => n == null || n === '' || isNaN(n) ? '—' : 'Rp' + Math.round(+n).toLocaleString('id-ID');
  const rupiahPendek = n => { n = +n || 0; if (n >= 1e9) return 'Rp' + (n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' M'; if (n >= 1e6) return 'Rp' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt'; if (n >= 1e3) return 'Rp' + Math.round(n / 1e3) + ' rb'; return 'Rp' + n };
  /* Kelas usaha menurut PP 7/2021 (hasil penjualan tahunan) */
  function skala(omzetBulan) {
    const th = (+omzetBulan || 0) * 12;
    if (!th) return '—';
    if (th <= 2e9) return 'Mikro'; if (th <= 15e9) return 'Kecil'; if (th <= 50e9) return 'Menengah'; return 'Besar';
  }
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tgl = t => t ? new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  const lamaUsaha = r => { const y = +r.mulaiTahun; if (!y) return '—'; const n = new Date().getFullYear() - y; return n <= 0 ? '< 1 tahun' : n + ' tahun' };

  /* Saran lembaga: aturan sederhana yang bisa dibaca dosen, bukan kotak hitam */
  function saranLembaga(r) {
    const s = [], need = r.kebutuhan || [], om = +r.omzet || 0;
    if (r.profil === 'mustahik') { s.push({ k: 'baznas', why: 'Profil mustahik: layak zakat produktif' }); s.push({ k: 'laz', why: 'Modal usaha dari dana zakat/infak' }) }
    if (r.profil === 'rentan' && need.includes('Modal usaha')) s.push({ k: 'laz', why: 'Rentan + butuh modal: qardhul hasan dari infak' });
    if (need.includes('Tempat usaha') || need.includes('Alat produksi')) s.push({ k: 'nazhir', why: 'Butuh aset: kios/alat dari wakaf produktif' });
    if (r.profil === 'rentan' || (r.profil === 'mandiri' && om < 15e6)) s.push({ k: 'bmt', why: 'Pembiayaan mikro bertahap via BMT' });
    if (r.profil === 'mandiri' && om >= 15e6 && r.nib) s.push({ k: 'bank', why: 'Omzet stabil + NIB: siap KUR syariah' });
    if (r.profil === 'mandiri' && om >= 30e6) s.push({ k: 'pindar', why: 'Omzet besar: opsi urun dana syariah' });
    if (need.includes('Sertifikasi halal') || (r.halal === 'belum' && /Kuliner|Minuman|Kosmetik/.test(r.kategori || ''))) s.push({ k: 'halal', why: 'Produk pangan/kosmetik belum bersertifikat halal' });
    const seen = new Set(); return s.filter(x => !seen.has(x.k) && seen.add(x.k));
  }

  /* Perkecil foto di HP sebelum disimpan/diunggah (maks 900 px, JPEG) */
  function kecilkanFoto(file, max = 900, q = 0.72) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        res(c.toDataURL('image/jpeg', q));
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Foto tidak bisa dibaca')) };
      img.src = url;
    });
  }

  /* ---------- konfigurasi ---------- */
  const CFG_KEY = 'mbshub-umkm-cfg';
  const DEF = { mode: 'lokal', url: '', kelas: 'MBS2026', pinLokal: 'tazkia' };
  function cfg() { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(CFG_KEY) || '{}')) } catch (e) { return Object.assign({}, DEF) } }
  function setCfg(p) { const c = Object.assign(cfg(), p); try { localStorage.setItem(CFG_KEY, JSON.stringify(c)) } catch (e) { } return c }
  /* Tautan undangan: ?srv=<url apps script>&kelas=<kode> agar mahasiswa langsung tersambung */
  (function bacaUndangan() {
    try {
      const q = new URLSearchParams(location.search);
      if (q.get('srv')) setCfg({ mode: 'server', url: q.get('srv'), kelas: q.get('kelas') || cfg().kelas });
      else if (q.get('kelas')) setCfg({ kelas: q.get('kelas') });
    } catch (e) { }
  })();

  /* ---------- mode lokal: IndexedDB ---------- */
  let _db;
  function idb() {
    if (_db) return _db;
    _db = new Promise((res, rej) => {
      const o = indexedDB.open('mbshub-umkm', 1);
      o.onupgradeneeded = () => o.result.createObjectStore('rec', { keyPath: 'id' });
      o.onsuccess = () => res(o.result); o.onerror = () => rej(o.error);
    });
    return _db;
  }
  async function tx(mode, fn) {
    const db = await idb();
    return new Promise((res, rej) => { const t = db.transaction('rec', mode); const st = t.objectStore('rec'); const out = fn(st); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error) });
  }
  const Lokal = {
    list: () => tx('readonly', st => st.getAll()),
    put: r => tx('readwrite', st => { st.put(r) }).then(() => r),
    del: id => tx('readwrite', st => { st.delete(id) }),
    clear: () => tx('readwrite', st => { st.clear() })
  };

  /* ---------- mode server: Google Apps Script ---------- */
  async function api(action, data = {}) {
    const c = cfg();
    if (!c.url) throw new Error('Alamat server belum diisi');
    const body = JSON.stringify(Object.assign({ action, kelas: c.kelas, pin: sessionStorage.getItem('mbshub-pin') || '' }, data));
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 45000);
    try {
      const r = await fetch(c.url, { method: 'POST', body, signal: ctl.signal, redirect: 'follow' }); // text/plain → tanpa preflight CORS
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'Server menolak permintaan');
      return j;
    } catch (e) { if (e.name === 'AbortError') throw new Error('Server tidak menjawab (45 dtk). Cek sinyal.'); throw e }
    finally { clearTimeout(tm) }
  }

  /* ---------- API publik ---------- */
  const UM = {
    TAZKIA, RADIUS_KM, KATEGORI, ONBOARD, LEMBAGA, KEBUTUHAN, PROFIL, HALAL,
    jarak, jarakTazkia, uid, rupiah, rupiahPendek, skala, esc, tgl, lamaUsaha, saranLembaga, kecilkanFoto, cfg, setCfg,
    onb: k => ONBOARD.find(o => o.k === k) || ONBOARD[0],
    lem: k => LEMBAGA.find(o => o.k === k) || { k, t: k, d: '' },
    mode: () => cfg().mode,

    async list(opt = {}) {
      if (cfg().mode === 'server') return (await api('list', { nim: opt.nim || '' })).data;
      return (await Lokal.list()).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    },
    async save(r) {
      const now = Date.now();
      r = Object.assign({}, r); r.id = r.id || uid(); r.createdAt = r.createdAt || now; r.updatedAt = now;
      r.jarak = Math.round((jarakTazkia(r) || 0) * 100) / 100;
      if (cfg().mode === 'server') return (await api('save', { rec: r })).data;
      return Lokal.put(r);
    },
    async patch(id, p) {
      if (cfg().mode === 'server') return (await api('patch', { id, patch: p })).data;
      const all = await Lokal.list(); const r = all.find(x => x.id === id); if (!r) throw new Error('Data tidak ditemukan');
      Object.assign(r, p, { updatedAt: Date.now() }); return Lokal.put(r);
    },
    async remove(id, nim) { if (cfg().mode === 'server') return api('remove', { id, nim: nim || '' }); return Lokal.del(id) },
    async loginDosen(pin) {
      if (cfg().mode === 'server') { sessionStorage.setItem('mbshub-pin', pin); try { await api('ping', {}); return true } catch (e) { sessionStorage.removeItem('mbshub-pin'); throw e } }
      if (pin !== cfg().pinLokal) throw new Error('PIN salah'); sessionStorage.setItem('mbshub-pin', pin); return true;
    },
    async cekServer() { return api('hello', {}) },
    /* Paket JSON: mahasiswa tanpa server mengirim file ini ke dosen; dosen mengimpor */
    async ekspor(filter) { const all = await UM.list(); return (filter ? all.filter(filter) : all) },
    async impor(arr) {
      let n = 0;
      if (cfg().mode === 'server') { const j = await api('import', { recs: arr }); return j.n }
      const cur = new Map((await Lokal.list()).map(r => [r.id, r]));
      for (const r of arr) { if (!r || !r.id || r.lat == null) continue; const o = cur.get(r.id); if (!o || (r.updatedAt || 0) >= (o.updatedAt || 0)) { await Lokal.put(r); n++ } }
      return n;
    },
    hapusSemuaLokal: () => Lokal.clear(),
    async muatContoh() { const d = contoh(); for (const r of d) await Lokal.put(r); return d.length },
    async hapusContoh() { const all = await Lokal.list(); let n = 0; for (const r of all) if (r.demo) { await Lokal.del(r.id); n++ } return n },

    toCSV(rows) {
      const cols = [['id', 'ID'], ['nama', 'Nama usaha'], ['pemilik', 'Pemilik'], ['hp', 'No HP'], ['kategori', 'Kategori'], ['produk', 'Produk'], ['omzet', 'Penjualan/bulan (Rp)'], ['skala', 'Skala PP 7/2021'], ['mulaiTahun', 'Mulai usaha'], ['lama', 'Lama usaha'], ['karyawan', 'Tenaga kerja'], ['alamatUsaha', 'Alamat usaha'], ['lat', 'Lat'], ['lng', 'Lng'], ['jarak', 'Jarak ke Tazkia (km)'], ['rumahAlamat', 'Alamat rumah pemilik'], ['rumahLat', 'Lat rumah'], ['rumahLng', 'Lng rumah'], ['profil', 'Profil sosial'], ['nib', 'Punya NIB'], ['halal', 'Status halal'], ['digital', 'Kanal digital'], ['kebutuhan', 'Kebutuhan'], ['onboarding', 'Status onboarding'], ['mitra', 'Lembaga terhubung'], ['rujukan', 'Riwayat rujukan'], ['verif', 'Verifikasi dosen'], ['namaMhs', 'Pendata'], ['nim', 'NIM'], ['createdAt', 'Tanggal didata'], ['foto', 'Foto']];
      const val = (r, k) => {
        switch (k) {
          case 'skala': return skala(r.omzet); case 'lama': return lamaUsaha(r);
          case 'nib': return r.nib ? 'Ya' : 'Tidak'; case 'halal': return (HALAL.find(h => h.k === r.halal) || {}).t || '';
          case 'kebutuhan': case 'digital': return (r[k] || []).join('; ');
          case 'mitra': return (r.mitra || []).map(m => UM.lem(m).t).join('; ');
          case 'rujukan': return (r.rujukan || []).map(x => `${UM.lem(x.lembaga).t}${x.nama ? ' (' + x.nama + ')' : ''}: ${x.status}`).join('; ');
          case 'onboarding': return UM.onb(r.onboarding).t; case 'verif': return (r.verif && r.verif.status) || 'menunggu';
          case 'profil': return (PROFIL.find(p => p.k === r.profil) || {}).t || '';
          case 'createdAt': return r.createdAt ? new Date(r.createdAt).toISOString().slice(0, 10) : '';
          case 'foto': return /^https?:/.test(r.foto || '') ? r.foto : (r.foto ? '(tersimpan di perangkat)' : '');
          default: return r[k] ?? '';
        }
      };
      const q = v => { v = String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v };
      return '﻿' + [cols.map(c => q(c[1])).join(',')].concat(rows.map(r => cols.map(c => q(val(r, c[0]))).join(','))).join('\r\n');
    },
    unduh(nama, isi, tipe = 'text/plain') { const b = new Blob([isi], { type: tipe }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 500) },

    /* Ikon foto pengganti (tanpa foto) */
    fotoPengganti(r) {
      const i = KATEGORI.indexOf(r.kategori); const hue = [32, 12, 145, 300, 45, 210, 95, 330, 190, 60][i < 0 ? 9 : i];
      const ini = (r.nama || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${hue},45%,30%)'/><stop offset='1' stop-color='hsl(${hue + 30},50%,14%)'/></linearGradient></defs><rect width='400' height='300' fill='url(#g)'/><g fill='none' stroke='#c9a24a' stroke-opacity='.35'><rect x='150' y='100' width='100' height='100' transform='rotate(45 200 150)'/><rect x='150' y='100' width='100' height='100'/></g><text x='200' y='168' text-anchor='middle' font-family='Georgia,serif' font-size='54' fill='#f0dc9c'>${esc(ini)}</text></svg>`;
      return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    }
  };

  /* ---------- data contoh (fiktif) untuk mencoba dashboard ---------- */
  function contoh() {
    let s = 20261202; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
    const pick = a => a[Math.floor(rnd() * a.length)];
    const kamp = ['Citaringgul', 'Babakan Madang', 'Cijayanti', 'Karang Tengah', 'Kadumanggu', 'Sentul', 'Cipambuan', 'Bojong Koneng', 'Sumur Batu', 'Cikeas'];
    const U = [
      ['Nasi Uduk Teh Imas', 'Imas Rohimah', 'Kuliner', 'Nasi uduk, gorengan, lontong sayur'],
      ['Keripik Singkong Mang Ujang', 'Ujang Suherman', 'Kuliner', 'Keripik singkong balado & original'],
      ['Warung Berkah Bu Enok', 'Enok Kurniasih', 'Warung & Toko Kelontong', 'Sembako, gas 3 kg, kebutuhan harian'],
      ['Es Cincau Hijau Sentul', 'Dede Supriatna', 'Minuman & Jajanan', 'Cincau hijau, es doger'],
      ['Jahit Rapi Neng Lilis', 'Lilis Suryani', 'Fashion & Konveksi', 'Jahit seragam, permak, gamis'],
      ['Madu Hutan Hambalang', 'Asep Saepudin', 'Kosmetik & Herbal', 'Madu hutan, propolis'],
      ['Bengkel Motor Barokah', 'Rudi Hartono', 'Jasa', 'Servis motor, tambal ban'],
      ['Kebun Sayur Hidroponik Cijayanti', 'Yayan Sopyan', 'Pertanian & Peternakan', 'Selada, pakcoy, kangkung hidroponik'],
      ['Ternak Lele Pak Oman', 'Oman Abdurahman', 'Pertanian & Peternakan', 'Lele konsumsi & bibit'],
      ['Anyaman Bambu Kadumanggu', 'Iyos Rosita', 'Kerajinan & Suvenir', 'Besek, tampah, suvenir bambu'],
      ['Dimsum Ummi Sentul', 'Siti Nurhaliza', 'Kuliner', 'Dimsum frozen & siap saji'],
      ['Kopi Gunung Pancar', 'Fajar Ramadhan', 'Minuman & Jajanan', 'Kopi bubuk robusta lokal'],
      ['Laundry Kiloan Amanah', 'Rina Marlina', 'Jasa', 'Cuci kiloan & setrika'],
      ['Toko Online Hijab Zahra', 'Zahra Aulia', 'Usaha Digital/Online', 'Hijab instan via Shopee & TikTok'],
      ['Rengginang Bu Odah', 'Odah Juariah', 'Kuliner', 'Rengginang ketan, opak'],
      ['Seblak Prasmanan Teh Rani', 'Rani Septiani', 'Kuliner', 'Seblak, cuanki, basreng'],
      ['Pangkas Rambut Akang', 'Ahmad Fauzi', 'Jasa', 'Pangkas rambut pria'],
      ['Sabun Herbal Sereh Wangi', 'Nurjanah', 'Kosmetik & Herbal', 'Sabun batang sereh & zaitun'],
      ['Warung Kopi & Mie Kang Dadan', 'Dadan Hamdani', 'Warung & Toko Kelontong', 'Kopi, mie rebus, pulsa'],
      ['Kue Basah Ibu Yati', 'Suryati', 'Kuliner', 'Kue lapis, bolu kukus, pastel'],
      ['Konveksi Kaos Sentul', 'Hendra Gunawan', 'Fashion & Konveksi', 'Kaos sablon, seragam komunitas'],
      ['Ayam Kampung Pak Udin', 'Saepudin', 'Pertanian & Peternakan', 'Ayam kampung & telur'],
      ['Jasa Desain & Cetak Kreatif', 'Rizky Pratama', 'Usaha Digital/Online', 'Desain logo, cetak banner'],
      ['Gorengan & Bala-bala Mak Icih', 'Icih Sukaesih', 'Minuman & Jajanan', 'Gorengan, bala-bala, cireng'],
      ['Tanaman Hias Bojong Koneng', 'Euis Komariah', 'Pertanian & Peternakan', 'Tanaman hias & pot'],
      ['Batik Ciprat Karang Tengah', 'Yuli Astuti', 'Kerajinan & Suvenir', 'Batik ciprat karya warga'],
      ['Sambal Botol Ceu Nining', 'Nining Ningsih', 'Kuliner', 'Sambal bawang & cumi botol'],
      ['Air Isi Ulang Tirta Sentul', 'Wawan Setiawan', 'Jasa', 'Depot air minum isi ulang']
    ];
    const mhs = [['Aisyah Putri', '2301101'], ['Muhammad Rafi', '2301117'], ['Nabila Khairunnisa', '2301123'], ['Fikri Haikal', '2301134'], ['Salsabila Az-Zahra', '2301142'], ['Hanif Ramadhan', '2301158']];
    const t0 = Date.now() - 40 * 864e5;
    return U.map((u, i) => {
      const ang = rnd() * Math.PI * 2, d = 0.35 + Math.pow(rnd(), 0.8) * 4.5;
      const lat = TAZKIA.lat + (d / 111) * Math.sin(ang), lng = TAZKIA.lng + (d / (111 * Math.cos(rad(TAZKIA.lat)))) * Math.cos(ang);
      const prof = rnd() < 0.3 ? 'mustahik' : rnd() < 0.55 ? 'rentan' : 'mandiri';
      const om = Math.round((prof === 'mustahik' ? 1.5e6 + rnd() * 4e6 : prof === 'rentan' ? 4e6 + rnd() * 9e6 : 1e7 + rnd() * 5e7) / 50000) * 50000;
      const need = KEBUTUHAN.filter(() => rnd() < 0.28); if (!need.length) need.push(pick(KEBUTUHAN));
      const ob = ONBOARD[Math.min(3, Math.floor(rnd() * 4.3))].k;
      const m = mhs[i % mhs.length]; const kp = pick(kamp);
      const r = {
        id: 'demo-' + (i + 1), demo: true, nama: u[0], pemilik: u[1], hp: '08' + Math.floor(1e9 + rnd() * 8e9), kategori: u[2], produk: u[3],
        lat: +lat.toFixed(6), lng: +lng.toFixed(6), alamatUsaha: `Kp. ${kp} RT 0${1 + Math.floor(rnd() * 6)}/RW 0${1 + Math.floor(rnd() * 9)}, Babakan Madang`,
        rumahSama: rnd() < 0.6, rumahAlamat: '', omzet: om, mulaiTahun: 2026 - Math.floor(1 + rnd() * 14), karyawan: Math.floor(rnd() * (prof === 'mandiri' ? 8 : 3)),
        profil: prof, nib: prof === 'mandiri' ? rnd() < 0.8 : rnd() < 0.25, halal: /Kuliner|Minuman|Kosmetik/.test(u[2]) ? pick(['belum', 'belum', 'proses', 'ada']) : 'na',
        digital: ['WhatsApp', 'Instagram', 'Shopee', 'TikTok Shop', 'QRIS', 'GoFood/GrabFood'].filter(() => rnd() < 0.35), kebutuhan: need,
        onboarding: ob, mitra: [], rujukan: [], catatan: '', persetujuan: true,
        nim: m[1], namaMhs: m[0], kelas: 'MBS2026', foto: '',
        createdAt: t0 + Math.floor(rnd() * 38) * 864e5, verif: { status: rnd() < 0.65 ? 'valid' : 'menunggu', oleh: 'Dosen pengampu', at: Date.now() }
      };
      r.updatedAt = r.createdAt;
      if (!r.rumahSama) { r.rumahAlamat = `Kp. ${pick(kamp)}, Babakan Madang`; const a2 = ang + 0.5, d2 = Math.max(0.2, d - 0.6 + rnd()); r.rumahLat = +(TAZKIA.lat + (d2 / 111) * Math.sin(a2)).toFixed(6); r.rumahLng = +(TAZKIA.lng + (d2 / (111 * Math.cos(rad(TAZKIA.lat)))) * Math.cos(a2)).toFixed(6) }
      if (ob === 'onboarding' || ob === 'terhubung') {
        const sg = saranLembaga(r)[0] || { k: 'bmt' };
        r.rujukan.push({ id: uid(), lembaga: sg.k, nama: '', status: ob === 'terhubung' ? 'disalurkan' : 'dirujuk', program: ob === 'terhubung' ? 'Modal usaha bergulir' : '', nilai: ob === 'terhubung' ? Math.round((2 + rnd() * 8)) * 1e6 : 0, at: r.createdAt + 7 * 864e5 });
        if (ob === 'terhubung') r.mitra.push(sg.k);
      }
      r.jarak = Math.round(jarakTazkia(r) * 100) / 100;
      return r;
    });
  }

  window.UM = UM;
})();
