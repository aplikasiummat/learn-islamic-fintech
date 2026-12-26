/* UAS KopZ Tazkia: antarmuka permainan. */
(function () {
  var K = KOPZ;
  var API = new URLSearchParams(location.search).get('api') || ''; // URL aplikasi web Apps Script (berakhiran /exec)
  var BUKA = new Date('2026-12-27T05:00:00+07:00'), TUTUP = new Date('2026-12-27T23:59:59+07:00');
  var NIM_HASH = [2731254293,3709962369,773846333,2422334301,84783158,3020899194,2640764203,890041331,1868749407,3337668332,4097954698,3119246622,3990036310,3011328234,1434055265]; // hash NIM kelas untuk mode darurat tanpa server
  var S = { user: null, st: null, L: null, sel: null, paused: false, inGame: false, server: true, out: false, percobaan: [] };
  var app = document.getElementById('app');

  // ---------- util ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rp(x) { return 'Rp' + Math.round(x).toLocaleString('id-ID') + ' jt'; }
  function pct(x) { return (Math.round(x * 10) / 10).toLocaleString('id-ID') + '%'; }
  function menit(ms) { var m = Math.floor(ms / 60000); return Math.floor(m / 60) + ' j ' + (m % 60) + ' m'; }
  function huruf(i) { return 'ABCDE'[i]; }
  var LS = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  function api(body) {
    if (!API) return Promise.reject(new Error('server belum dipasang'));
    return fetch(API, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  function modal(html) { document.getElementById('mbody').innerHTML = html; document.getElementById('modal').hidden = false; }
  function tutupModal() { document.getElementById('modal').hidden = true; }
  window.kopzTutup = tutupModal;
  function urutan(key, n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return K.shuffle(a, K.rng(S.user.nim + '|' + S.st.no + '|' + key)); }

  // ---------- simpan ----------
  var tSimpan = null, sibuk = false, antre = false;
  function kunciLS() { return 'kopz-uas-' + S.user.nim + '-' + S.st.no; }
  function simpan(segera) {
    S.st.diperbarui = Date.now(); LS.set(kunciLS(), S.st);
    if (!S.server) return;
    clearTimeout(tSimpan); tSimpan = setTimeout(kirim, segera ? 0 : 700);
  }
  function kirim() {
    if (sibuk) { antre = true; return; }
    sibuk = true;
    api({ act: 'simpan', nim: S.user.nim, no: S.st.no, state: S.st }).then(function (r) { net(r.ok ? 'Tersimpan di server' : r.err, !r.ok); })
      .catch(function () { net('Server tidak terjangkau, progres aman di perangkat ini', true); })
      .then(function () { sibuk = false; if (antre) { antre = false; kirim(); } });
  }
  function net(t, bad) { var e = document.getElementById('net'); if (e) { e.textContent = t; e.style.color = bad ? '#C8372D' : '#1E8A5B'; } }

  // ---------- header dan watermark ----------
  function header() {
    var w = document.getElementById('who');
    if (!S.user) { w.innerHTML = ''; return; }
    w.innerHTML = '<b>' + esc(S.user.nama) + '</b><br>' + esc(S.user.nim) + (S.st ? ' · Percobaan ' + S.st.no + ' · aktif <span id="tmr">' + menit(S.st.aktifMs) + '</span>' : '');
  }
  function watermark() {
    var c = document.createElement('canvas'); c.width = 420; c.height = 220; var g = c.getContext('2d');
    g.translate(210, 110); g.rotate(-0.42); g.fillStyle = '#0E2557'; g.font = '700 17px Plus Jakarta Sans, sans-serif'; g.textAlign = 'center';
    g.fillText(S.user.nama + ' · ' + S.user.nim, 0, -8); g.font = '600 13px Plus Jakarta Sans, sans-serif'; g.fillText('UAS KopZ Tazkia · dilarang disalin', 0, 14);
    document.getElementById('wm').style.backgroundImage = 'url(' + c.toDataURL() + ')';
  }

  // ---------- pelindung ----------
  ['copy', 'cut', 'contextmenu', 'dragstart', 'paste'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); });
  });
  document.addEventListener('selectstart', function (e) { if (!(e.target.closest && e.target.closest('input'))) e.preventDefault(); });
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && ['c', 'x', 's', 'p', 'u', 'a'].indexOf(k) > -1) e.preventDefault();
    if (e.key === 'F12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c', 's'].indexOf(k) > -1)) e.preventDefault();
    if (e.key === 'PrintScreen') { e.preventDefault(); keluar('tangkap layar'); }
  });
  document.addEventListener('keyup', function (e) {
    if (e.key === 'PrintScreen') { try { navigator.clipboard.writeText('Tangkapan layar UAS KopZ tidak diizinkan.'); } catch (x) { } keluar('tangkap layar'); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) keluar('pindah tab'); });
  window.addEventListener('blur', function () { keluar('keluar jendela'); });
  function keluar(sebab) {
    if (!S.inGame || S.paused || S.out) return;
    S.out = true; S.st.keluar = (S.st.keluar || 0) + 1;
    (S.st.jejak = S.st.jejak || []).push([Date.now(), sebab]);
    document.body.classList.add('kabur'); document.getElementById('tirai').hidden = false; simpan(true);
  }
  document.getElementById('tiraiOk').onclick = function () { S.out = false; document.body.classList.remove('kabur'); document.getElementById('tirai').hidden = true; };

  setInterval(function () {
    if (S.inGame && !S.paused && !S.out && !document.hidden) {
      S.st.aktifMs += 1000;
      var t = document.getElementById('tmr'); if (t) t.textContent = menit(S.st.aktifMs);
      if (S.st.aktifMs % 30000 === 0) simpan();
    }
  }, 1000);

  // ---------- login ----------
  function renderLogin(pesan) {
    S.inGame = false; header();
    app.innerHTML =
      '<div class="hero"><div class="cover">' +
      '<div class="eyebrow">Ujian Akhir Semester</div><h1>Game Simulasi KopZ Tazkia</h1>' +
      '<p>Kamu berperan sebagai Manajer KopZ Tazkia, Koperasi Syariah Multi Pihak Gen Z yang didirikan Inkubator Tazkia. Mulai dari pendirian, dua belas bulan operasi, sampai graduasi bisnis binaan. Setiap keputusan berdampak pada kesehatan keuangan, kepatuhan syariah, dan kesejahteraan anggota.</p>' +
      '<div class="jad"><div><small>Hari</small><b>Minggu, 27 Desember 2026</b></div><div><small>Waktu</small><b>05.00 – 23.59 WIB</b></div><div><small>Durasi</small><b>±2,5 jam, boleh dijeda</b></div></div>' +
      '</div><div class="card"><h2>Masuk</h2><p class="muted">Masukkan NIM sesuai daftar kelas Islamic Fintech S1.</p>' +
      '<input class="inp" id="nim" inputmode="numeric" autocomplete="off" placeholder="Contoh: 2410101034">' +
      (pesan ? '<div class="err">' + esc(pesan) + '</div>' : '') +
      '<div class="aksi" style="justify-content:flex-start"><button class="btn navy" id="masuk">Masuk</button></div>' +
      '<p class="small muted" style="margin-top:14px">Satu NIM mendapat dua kali kesempatan bermain. Nilai yang dipakai adalah skor tertinggi. Soal kuis setiap orang berbeda.</p></div></div>';
    var go = function () { login(document.getElementById('nim').value.trim().toUpperCase()); };
    document.getElementById('masuk').onclick = go;
    document.getElementById('nim').onkeydown = function (e) { if (e.key === 'Enter') go(); };
  }

  function login(nim) {
    if (!nim) return renderLogin('NIM belum diisi.');
    var mb = app.querySelector('#masuk'); if (mb) mb.disabled = true;
    api({ act: 'login', nim: nim, ua: navigator.userAgent.slice(0, 120) }).then(function (r) {
      if (!r.ok) return renderLogin(r.err);
      S.server = true;
      S.user = { nim: nim, nama: r.nama, uji: r.uji };
      S.percobaan = r.percobaan || []; S.boleh = r.boleh; S.belum = r.belum;
      watermark(); renderBeranda();
    }).catch(function () {
      if (NIM_HASH.indexOf(K.hash(nim)) > -1 || /^UJI/.test(nim)) {
        modal((!API ? '<h2>Tulis nama lengkap</h2><p>Tulis nama lengkap persis seperti di daftar kelas. Nama ini dicetak di SOP dan laporan PDF yang nanti kamu unggah ke LMS.</p><p class="small muted">Progres tersimpan di HP atau laptop ini. Selesaikan kedua percobaan di perangkat dan browser yang sama, dan jangan hapus riwayat browser sebelum laporan terunduh.</p>' : '<h2>Server tidak terjangkau</h2><p>Aplikasi tidak dapat terhubung ke server nilai. Kamu tetap bisa bermain dalam <b>mode darurat</b>: progres tersimpan di perangkat ini dan laporan PDF memuat kode verifikasi untuk diunggah ke LMS.</p>') + '<input class="inp" id="nmDarurat" placeholder="Tulis nama lengkap"><div class="aksi"><button class="btn" onclick="kopzTutup()">Batal</button><button class="btn navy" id="okDarurat">' + (API ? 'Masuk mode darurat' : 'Masuk') + '</button></div>');
        document.getElementById('okDarurat').onclick = function () {
          var nm = document.getElementById('nmDarurat').value.trim(); if (nm.length < 3) return;
          tutupModal(); S.server = false; S.user = { nim: nim, nama: nm, uji: /^UJI/.test(nim) };
          S.percobaan = LS.get('kopz-att-' + nim) || []; var now = new Date(); S.boleh = S.user.uji || (now >= BUKA && now <= TUTUP); S.belum = now < BUKA;
          watermark(); renderBeranda();
        };
      } else renderLogin('Server tidak terjangkau dan NIM tidak dikenali. Periksa koneksi lalu coba lagi.');
    });
  }

  // ---------- beranda ----------
  function renderBeranda() {
    S.inGame = false; S.st = null; header();
    var aktif = S.percobaan.filter(function (p) { return p.status === 'berjalan'; })[0];
    var selesai = S.percobaan.filter(function (p) { return p.status === 'selesai'; });
    var sisa = 2 - S.percobaan.length;
    var list = S.percobaan.map(function (p) {
      return '<div class="att"><div><b>Percobaan ' + p.no + '</b><br><span class="small muted">' + (p.status === 'selesai' ? 'Selesai' : 'Sedang berjalan, bisa dilanjutkan') + '</span></div><div>' + (p.status === 'selesai' ? '<span class="pill">Skor ' + p.total + '</span>' : '<span class="pill m2">Belum dikumpulkan</span>') + '</div></div>';
    }).join('') || '<p class="muted">Belum ada percobaan.</p>';
    var tombol = '';
    if (!S.boleh) tombol = '<div class="err">' + (S.belum ? 'UAS belum dibuka. Dibuka Minggu, 27 Desember 2026 pukul 05.00 WIB.' : 'UAS sudah ditutup pukul 23.59 WIB.') + '</div>';
    else if (aktif) tombol = '<button class="btn gold" id="mulai">Lanjutkan percobaan ' + aktif.no + '</button>';
    else if (sisa > 0) tombol = '<button class="btn gold" id="mulai">Mulai percobaan ' + (S.percobaan.length + 1) + '</button>' + (selesai.length ? '<button class="btn" id="cukup">Saya sudah selesai</button><p class="small muted" style="flex-basis:100%;margin:8px 0 0">Percobaan kedua tidak wajib. Selesai lebih cepat juga tidak apa-apa.</p>' : '');
    else tombol = '<div class="ok">Dua kesempatan sudah dipakai. Nilai UAS memakai skor tertinggi.</div>';
    var best = selesai.reduce(function (m, p) { return Math.max(m, +p.total || 0); }, 0);
    app.innerHTML = '<div class="grid2"><div class="card"><div class="eyebrow">Assalamu\'alaikum</div><h2>' + esc(S.user.nama) + '</h2>' +
      '<p class="muted">NIM ' + esc(S.user.nim) + (S.user.uji ? ' · mode uji coba dosen' : '') + (S.server ? '' : API ? ' · <b style="color:#C8372D">mode darurat tanpa server</b>' : '') + '</p>' +
      '<h3 style="margin-top:14px">Riwayat percobaan</h3>' + list + (selesai.length ? '<p class="small">Skor tertinggi sementara: <b>' + best + '</b></p>' : '') +
      '<div class="aksi" style="justify-content:flex-start">' + tombol + '</div></div>' +
      '<div class="card"><h3>Sebelum mulai</h3><p>Sebelum percobaan dimulai, kamu wajib membaca ikrar dan mengunduh <b>SOP dan Panduan Bermain</b>. Panduan ini memuat aturan, alur empat babak, dan cara penilaian.</p>' +
      '<p>Selama bermain, teks tidak dapat disalin. Bila kamu berpindah tab, membuka aplikasi lain, atau menangkap layar, layar akan disembunyikan dan kejadiannya tercatat ' + (S.server ? 'di dashboard dosen' : 'di laporan PDF kamu') + '.</p>' +
      '<p class="small muted">Gunakan tombol <b>Jeda</b> bila ingin istirahat atau salat. Progres tersimpan otomatis dan bisa dilanjutkan ' + (S.server ? 'dari perangkat lain' : 'di perangkat dan browser yang sama') + ' sebelum pukul 23.59 WIB.</p>' + (S.server ? '' : '<div class="ikrar" style="margin-top:10px"><b>Cara mengumpulkan:</b> setelah selesai, tekan <b>Kumpulkan dan unduh laporan PDF</b>, lalu unggah PDF tersebut ke LMS sebelum pukul 23.59 WIB. Bila main dua kali, unggah kedua laporan. Nilai memakai skor tertinggi.</div>') +
      '<div class="aksi" style="justify-content:flex-start"><button class="btn" id="keluarAkun">Keluar</button></div></div></div>';
    var m = document.getElementById('mulai'); if (m) m.onclick = function () { aktif ? mulai(true) : renderIkrar(); };
    var ck = document.getElementById('cukup'); if (ck) ck.onclick = function () {
      app.innerHTML = '<div class="card" style="max-width:640px;margin:20px auto;text-align:center"><div class="eyebrow">UAS selesai</div><h2>Terima kasih, ' + esc(S.user.nama.split(' ')[0]) + '</h2>' +
        '<p>' + (S.server ? 'Nilai kamu sudah tersimpan.' : 'Pastikan laporan PDF yang sudah terunduh diunggah ke LMS sebelum pukul 23.59 WIB.') + ' Setelah itu kamu boleh menutup halaman ini.</p>' +
        '<p class="small muted">Kalau berubah pikiran, percobaan kedua masih bisa dimulai sampai pukul 23.59 WIB.</p><div class="aksi" style="justify-content:center"><button class="btn" id="balik">Kembali ke beranda</button></div></div>';
      document.getElementById('balik').onclick = renderBeranda; window.scrollTo({ top: 0 });
    };
    document.getElementById('keluarAkun').onclick = function () { S.user = null; renderLogin(); };
  }

  // ---------- ikrar dan SOP ----------
  var SUMPAH = 'Saya bersumpah atas nama Allah bahwa saya tidak menggunakan AI untuk mengerjakan UAS ini.';
  function renderIkrar() {
    app.innerHTML = '<div class="card" style="max-width:820px;margin:0 auto"><div class="eyebrow">Wajib sebelum bermain</div><h2>Ikrar dan SOP Panduan Bermain</h2>' +
      '<p>UAS ini menguji kemampuan kamu sendiri dalam mengambil keputusan sebagai pengelola koperasi syariah. Oleh karena itu, sebelum mengunduh SOP, bacalah ikrar berikut dengan sungguh-sungguh.</p>' +
      '<div class="ikrar"><div class="sumpah">"' + SUMPAH + '"</div><p class="small muted" style="margin:8px 0 0">Ikrar ini dicetak di SOP ' + (S.server ? 'atas nama kamu dan tercatat di server beserta waktunya.' : 'dan laporan PDF atas nama kamu beserta waktunya.') + '</p></div>' +
      '<label class="cek"><input type="checkbox" id="cek1"> Saya telah membaca ikrar di atas dan bersedia menanggung konsekuensinya bila melanggar.</label>' +
      '<p class="small" style="margin:6px 0">Ketik nama lengkap kamu persis seperti di daftar kelas sebagai tanda persetujuan:</p>' +
      '<input class="inp" id="ttd" autocomplete="off" placeholder="' + esc(S.user.nama) + '">' +
      '<div id="ikErr"></div>' +
      '<div class="aksi"><button class="btn" id="batal">Kembali</button><button class="btn gold" id="unduhSop" disabled>Unduh SOP dan mulai bermain</button></div></div>';
    var cek = document.getElementById('cek1'), ttd = document.getElementById('ttd'), b = document.getElementById('unduhSop');
    var norm = function (s) { return s.toLowerCase().replace(/\s+/g, ' ').trim(); };
    var upd = function () { b.disabled = !(cek.checked && norm(ttd.value) === norm(S.user.nama)); };
    cek.onchange = upd; ttd.oninput = upd;
    document.getElementById('batal').onclick = renderBeranda;
    b.onclick = function () {
      var waktu = new Date();
      try { pdfSOP(waktu); } catch (e) { document.getElementById('ikErr').innerHTML = '<div class="err">PDF gagal dibuat: ' + esc(e.message) + '</div>'; return; }
      LS.set('kopz-sop-' + S.user.nim, waktu.getTime());
      if (S.server) api({ act: 'sop', nim: S.user.nim, teks: SUMPAH + ' | ' + ttd.value.trim() }).catch(function () { });
      mulai(false, waktu.getTime());
    };
  }

  // ---------- mulai percobaan ----------
  function mulai(lanjut, ikrarAt) {
    var siapkan = function (no, srvState) {
      var lokal = LS.get('kopz-uas-' + S.user.nim + '-' + no);
      var srv = null; try { srv = srvState ? (typeof srvState === 'string' ? JSON.parse(srvState) : srvState) : null; } catch (e) { }
      var st = [srv, lokal].filter(Boolean).sort(function (a, b) { return (b.step || 0) - (a.step || 0); })[0];
      S.st = st || { nim: S.user.nim, no: no, step: 0, ans: {}, aktifMs: 0, keluar: 0, jejak: [], mulai: Date.now(), ikrar: ikrarAt || LS.get('kopz-sop-' + S.user.nim) };
      S.L = K.langkah(S.user.nim, no); S.paused = false; S.inGame = true; S.sel = null;
      header(); simpan(true); render();
    };
    if (!S.server) {
      var att = LS.get('kopz-att-' + S.user.nim) || [];
      var a = att.filter(function (p) { return p.status === 'berjalan'; })[0];
      if (!a) { if (att.length >= 2) return renderBeranda(); a = { no: att.length + 1, status: 'berjalan' }; att.push(a); LS.set('kopz-att-' + S.user.nim, att); S.percobaan = att; }
      return siapkan(a.no, null);
    }
    app.innerHTML = '<div class="card"><p>Menghubungkan ke server…</p></div>';
    api({ act: 'mulai', nim: S.user.nim }).then(function (r) {
      if (!r.ok) { modal('<h2>Tidak dapat memulai</h2><p>' + esc(r.err) + '</p><div class="aksi"><button class="btn navy" onclick="kopzTutup()">Tutup</button></div>'); return renderBeranda(); }
      siapkan(r.no, r.state);
    }).catch(function () { modal('<h2>Server tidak terjangkau</h2><p>Periksa koneksi internet lalu coba lagi.</p><div class="aksi"><button class="btn navy" onclick="kopzTutup()">Tutup</button></div>'); renderBeranda(); });
  }

  // ---------- kerangka permainan ----------
  var NAMA_BABAK = ['', 'Pendirian KMP', 'Operasi 12 Bulan', 'Graduasi', 'Ujian Akhir'];
  function babakDari(i) { var b = 1; for (var j = 0; j <= i && j < S.L.length; j++) if (S.L[j].t === 'babak') b = S.L[j].b; if (S.L[i] && S.L[i].t === 'rat') b = 5; return b; }
  function sisi() {
    var run = K.jalankan(S.st.ans), I = run.I, r = I.kas / Math.max(1, I.sim);
    var bab = babakDari(S.st.step), pr = Math.round(100 * S.st.step / (S.L.length - 1));
    var bb = ''; for (var i = 1; i <= 4; i++) bb += '<i class="' + (i < bab ? 'done' : i === bab ? 'on' : '') + '"></i>';
    return '<aside class="side"><div class="card"><div class="eyebrow">Babak ' + Math.min(bab, 4) + ' · ' + (NAMA_BABAK[bab] || 'RAT') + '</div>' +
      '<div class="prog"><i style="width:' + pr + '%"></i></div><div class="small muted">Kemajuan ' + pr + '% · langkah ' + (S.st.step + 1) + ' dari ' + S.L.length + '</div>' +
      '<div class="babakbar">' + bb + '</div></div>' +
      '<div class="card"><h3>Dashboard KopZ</h3><div class="ind">' +
      '<span>Anggota</span><b>' + I.ang.toLocaleString('id-ID') + ' orang</b>' +
      '<span>Simpanan</span><b>' + rp(I.sim) + '</b>' +
      '<span>Pembiayaan</span><b>' + rp(I.pem) + '</b>' +
      '<span>Kas</span><b>' + rp(I.kas) + '</b>' +
      '<span>Rasio kas/simpanan</span><b class="' + (r < 0.15 ? 'bad' : r <= 0.45 ? 'good' : '') + '">' + pct(r * 100) + '</b>' +
      '<span>Pembiayaan bermasalah</span><b class="' + (I.npf > 5 ? 'bad' : I.npf <= 3 ? 'good' : '') + '">' + pct(I.npf) + '</b>' +
      '<span>SHU berjalan</span><b class="' + (I.shu < 0 ? 'bad' : '') + '">' + rp(I.shu) + '</b>' +
      '<span>Kepuasan anggota</span><b class="' + (I.kpu < 50 ? 'bad' : I.kpu >= 75 ? 'good' : '') + '">' + Math.round(I.kpu) + '/100</b>' +
      '</div></div>' +
      '<div class="card"><div class="row"><button class="btn" id="jeda">⏸ Jeda</button><button class="btn" id="panduan">Panduan</button></div>' +
      '<p class="small muted" style="margin:10px 0 0">Keluar layar: <b>' + (S.st.keluar || 0) + ' kali</b><br><span id="net">' + (S.server ? 'Tersambung ke server' : 'Mode darurat: tersimpan di perangkat') + '</span></p></div></aside>';
  }
  function render() {
    tutupModal();
    if (S.paused) return renderJeda();
    var L = S.L[S.st.step], isi;
    if (L.t === 'babak') isi = vBabak(L.b);
    else if (L.t === 'pendirian' || L.t === 'bulan' || L.t === 'graduasi') isi = vKeputusan(L);
    else if (L.t === 'soal' || L.t === 'ujian') isi = vSoal(L);
    else if (L.t === 'tutupbulan') isi = vTutupBulan(L.m);
    else if (L.t === 'rat') return renderRAT();
    app.innerHTML = '<div class="game">' + sisi() + '<section class="main">' + isi + '</section></div>';
    document.getElementById('jeda').onclick = jeda;
    document.getElementById('panduan').onclick = panduan;
    pasang(L);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function maju() { S.st.step = Math.min(S.st.step + 1, S.L.length - 1); S.sel = null; simpan(); render(); }

  function jeda() { S.paused = true; simpan(true); renderJeda(); }
  function renderJeda() {
    app.innerHTML = '<div class="card" style="max-width:640px;margin:30px auto;text-align:center"><div class="eyebrow">Permainan dijeda</div><h2>Silakan istirahat dulu..</h2>' +
      '<p>Progres percobaan ' + S.st.no + ' sudah tersimpan. Kamu boleh menutup halaman ini dan masuk lagi dengan NIM yang sama, dari perangkat ini atau perangkat lain, selama belum pukul 23.59 WIB.</p>' +
      '<p class="small muted">Waktu aktif sejauh ini: ' + menit(S.st.aktifMs) + '. Waktu jeda tidak dihitung.</p>' +
      '<div class="aksi" style="justify-content:center"><button class="btn gold" id="lanjut">Lanjutkan permainan</button></div></div>';
    document.getElementById('lanjut').onclick = function () { S.paused = false; render(); };
  }
  function panduan() {
    modal('<h2>Panduan Singkat</h2><ol>' +
      '<li>Baca latar masalah, data pendukung, serta plus dan minus setiap pilihan. Pilihan dibuat mirip, sehingga perlu ditimbang dengan teori dan regulasi.</li>' +
      '<li>Klik satu pilihan, lalu tekan <b>Kunci keputusan</b>. Keputusan yang sudah dikunci tidak dapat diubah.</li>' +
      '<li>Setelah dikunci, pembahasan muncul: mana yang paling tepat, alasannya, dan rujukannya.</li>' +
      '<li>Ujian akhir di Babak 4 tidak langsung dibahas. Pembahasannya ada di halaman RAT dan laporan PDF.</li>' +
      '<li>Skor: kesehatan keuangan 30, kepatuhan syariah dan hukum 25, dampak anggota dan graduasi 15, soal kasus dan ujian akhir 30.</li>' +
      '<li>Gunakan <b>Jeda</b> untuk istirahat. Berpindah tab atau aplikasi tanpa jeda tercatat sebagai keluar layar.</li></ol>' +
      '<div class="aksi"><button class="btn" id="sopLagi">Unduh ulang SOP</button><button class="btn navy" onclick="kopzTutup()">Tutup</button></div>');
    document.getElementById('sopLagi').onclick = function () { pdfSOP(new Date(LS.get('kopz-sop-' + S.user.nim) || Date.now())); };
  }

  // ---------- tampilan langkah ----------
  function vBabak(b) {
    var t = {
      1: ['Babak 1', 'Pendirian Koperasi Multi Pihak', 'Delapan keputusan pendirian.. baca teorinya dulu sebelum memilih..', 'Setiap keputusan pendirian dilengkapi teori singkat, perbedaan antarpilihan, dan implikasinya. Pendirian yang keliru akan terasa sepanjang tahun, sedangkan pendirian yang rapi membuat KopZ tumbuh di dalam pagar closed loop.'],
      2: ['Babak 2', 'Dua Belas Bulan Operasi', 'Kamu decision maker-nya.. tiap bulan ada masalah dan kejutan..', 'Setiap bulan terdiri dari satu keputusan utama sesuai model bisnis bulan itu, satu kartu kejutan, dan dua soal kasus. Setelah itu kamu melihat ringkasan pergerakan indikator koperasi. Ingat, menjelang Lebaran di bulan Mei biasanya terjadi penarikan besar.'],
      3: ['Babak 3', 'Graduasi Bisnis Binaan', 'Dana sosial dulu.. dana komersial setelah terbukti amanah..', K.GRADUASI.pengantar],
      4: ['Babak 4', 'Ujian Akhir', 'Dua puluh soal.. pembahasannya di akhir..', 'Ujian akhir berisi 20 soal konsep, akad, dan regulasi. Berbeda dengan soal kasus bulanan, jawaban tidak langsung dibahas. Pembahasan lengkap muncul di halaman Rapat Anggota Tahunan dan laporan PDF.']
    }[b];
    return '<div class="card"><div class="eyebrow">' + t[0] + '</div><h1>' + t[1] + '</h1><p style="font-style:italic;color:#F47C20;font-weight:700">' + t[2] + '</p><p class="latar">' + esc(t[3]) + '</p>' +
      '<div class="aksi"><button class="btn gold" id="maju">Mulai ' + t[0] + '</button></div></div>';
  }

  function kepOf(L) {
    if (L.t === 'pendirian') return K.PENDIRIAN.filter(function (p) { return p.id === L.k; })[0];
    if (L.t === 'graduasi') return K.GRADUASI.kasus.filter(function (g) { return g.id === L.k; })[0];
    var b = K.BULAN[L.m]; return L.s === 'utama' ? b.utama : b.kejutan;
  }
  function vKeputusan(L) {
    var o = kepOf(L), jaw = S.st.ans[L.k], kunci = jaw != null, ord = urutan(L.k, o.opsi.length), atas, judul;
    if (L.t === 'pendirian') { atas = 'Babak 1 · Pendirian · Keputusan ' + L.k.slice(1) + ' dari 8'; judul = o.judul; }
    else if (L.t === 'graduasi') { atas = 'Babak 3 · Graduasi · ' + o.tahap; judul = o.nama; }
    else { var b = K.BULAN[L.m]; atas = 'Bulan ' + b.no + ' · ' + b.nama + ' · ' + b.model; judul = (L.s === 'utama' ? 'Keputusan Utama: ' : 'Kartu Kejutan: ') + o.judul; }
    var h = '<div class="card"><div class="head"><div><div class="eyebrow">' + esc(atas) + '</div><h2>' + esc(judul) + '</h2></div>' + (L.s === 'kejutan' ? '<span class="pill m2">Kejutan</span>' : '') + '</div>';
    if (o.teori) {
      h += '<h3>Teori singkat</h3><div class="teori">' + o.teori.map(function (t) { return '<div><b>' + esc(t[0]) + '.</b> ' + esc(t[1]) + '</div>'; }).join('') + '</div>';
      h += '<div class="impl">Implikasinya: ' + esc(o.implikasi) + '</div>';
    }
    h += '<h3>Latar masalah</h3><p class="latar">' + esc(o.situasi || o.latar) + '</p>';
    h += '<h3>Data pendukung</h3><table class="data">' + o.data.map(function (d) { return '<tr><td>' + esc(d[0]) + '</td><td>' + esc(d[1]) + '</td></tr>'; }).join('') + '</table></div>';
    h += '<div class="card"><h3>' + (kunci ? 'Keputusan kamu' : 'Pilih keputusan terbaik') + '</h3><div class="opsi">';
    ord.forEach(function (oi, di) {
      var op = o.opsi[oi], cls = 'op' + (kunci ? ' locked' : '') + (!kunci && S.sel === oi ? ' sel' : '');
      var tag = '';
      if (kunci) {
        if (oi === o.b) { cls += ' benar'; tag = '<span class="tag b">Keputusan terbaik</span>'; }
        if (oi === jaw && oi !== o.b) { cls += ' salah'; tag = '<span class="tag ' + (oi === o.b2 ? 'k' : 's') + '">Pilihan kamu' + (oi === o.b2 ? ': cukup baik, belum terbaik' : ': kurang tepat') + '</span>'; }
        if (oi === jaw && oi === o.b) tag = '<span class="tag b">Pilihan kamu: tepat</span>';
      }
      h += '<div class="' + cls + '" data-oi="' + oi + '"><span class="huruf">' + huruf(di) + '</span><div class="t">' + esc(op.t) + '</div>' +
        '<div class="pm"><div class="p"><b>Plus</b>' + esc(op.plus) + '</div><div class="m"><b>Minus</b>' + esc(op.minus) + '</div></div>' + tag + '</div>';
    });
    h += '</div>';
    if (kunci) {
      var tepat = jaw === o.b;
      h += '<div class="bahas ' + (tepat ? 'b' : 's') + '"><h3>' + (tepat ? 'Tepat. ' : jaw === o.b2 ? 'Cukup baik, tetapi belum yang terbaik. ' : 'Kurang tepat. ') + 'Pembahasan</h3><p>' + esc(o.bahas) + '</p><div class="ref">Rujukan: ' + esc(o.ref) + '</div></div>';
      h += '<div class="aksi"><button class="btn gold" id="maju">Lanjut</button></div>';
    } else h += '<div class="aksi"><button class="btn navy" id="kunci" ' + (S.sel == null ? 'disabled' : '') + '>Kunci keputusan</button></div>';
    return h + '</div>';
  }

  function vSoal(L) {
    var id = L.k.slice(2), s = K.SOAL_BY_ID[id], jaw = S.st.ans[L.k], kunci = jaw != null, ord = urutan(L.k, 4), ujian = L.t === 'ujian';
    var atas;
    if (ujian) { var n = 0, tot = 0; S.L.forEach(function (x, i) { if (x.t === 'ujian') { tot++; if (i <= S.st.step) n++; } }); atas = 'Babak 4 · Ujian Akhir · Soal ' + n + ' dari ' + tot; }
    else { var b = K.BULAN[L.m]; atas = 'Bulan ' + b.no + ' · ' + b.nama + ' · Soal Kasus'; }
    var h = '<div class="card"><div class="head"><div class="eyebrow">' + atas + '</div><span class="pill m' + s.lvl + '">' + K.LVL[s.lvl] + '</span></div><h2 style="font-size:20px;line-height:1.4">' + esc(s.q) + '</h2><div class="soalop">';
    ord.forEach(function (oi, di) {
      var cls = 'so';
      if (!ujian && kunci) { if (oi === 0) cls += ' benar'; else if (oi === jaw) cls += ' salah'; }
      else if (S.sel === oi || (ujian && kunci && jaw === oi)) cls += ' sel';
      h += '<div class="' + cls + '" data-oi="' + oi + '"><span class="h">' + huruf(di) + '</span><span>' + esc(s.o[oi]) + '</span></div>';
    });
    h += '</div>';
    if (kunci && !ujian) {
      var ok = jaw === 0;
      h += '<div class="bahas ' + (ok ? 'b' : 's') + '"><h3>' + (ok ? 'Jawaban kamu benar.' : 'Jawaban kamu belum tepat.') + '</h3>' +
        (ok ? '' : '<p><b>Jawaban yang benar:</b> ' + esc(s.o[0]) + '</p>') + '<p>' + esc(s.why) + '</p><div class="ref">Rujukan: ' + esc(s.ref) + '</div></div>' +
        '<div class="aksi"><button class="btn gold" id="maju">Lanjut</button></div>';
    } else h += '<div class="aksi"><button class="btn navy" id="kunci" ' + (S.sel == null ? 'disabled' : '') + '>' + (ujian ? 'Simpan jawaban dan lanjut' : 'Kunci jawaban') + '</button></div>';
    return h + '</div>';
  }

  function vTutupBulan(m) {
    var run = K.jalankan(S.st.ans, m), lg = run.log[run.log.length - 1], b = K.BULAN[m];
    var it = [['Anggota', 'ang', 'org'], ['Simpanan', 'sim'], ['Pembiayaan', 'pem'], ['Kas', 'kas'], ['SHU berjalan', 'shu'], ['Pembiayaan bermasalah', 'npf', '%'], ['Kepuasan anggota', 'kpu', '/100']];
    var cards = it.map(function (x) {
      var a = lg.awal[x[1]], z = lg.akhir[x[1]], d = z - a, fmt = function (v) { return x[2] === '%' ? pct(v) : x[2] === 'org' ? Math.round(v).toLocaleString('id-ID') : x[2] === '/100' ? Math.round(v) : rp(v); };
      var baik = x[1] === 'npf' ? d < 0 : d > 0;
      return '<div><small>' + x[0] + '</small><b>' + fmt(z) + '</b><em class="' + (Math.abs(d) < 0.05 ? '' : baik ? 'up' : 'down') + '">' + (d >= 0 ? '+' : '') + (x[2] === '%' ? (Math.round(d * 10) / 10) + ' poin' : x[2] === 'org' || x[2] === '/100' ? Math.round(d) : Math.round(d).toLocaleString('id-ID')) + '</em></div>';
    }).join('');
    var ev = run.ev.filter(function (e) { return e.indexOf(b.nama) === 0; });
    return '<div class="card"><div class="eyebrow">Tutup buku bulanan</div><h2>Ringkasan ' + b.nama + '</h2>' +
      '<p class="muted">Pergerakan indikator setelah keputusan bulan ini, angsuran pembiayaan, pendapatan, biaya, dan pertumbuhan anggota.</p><div class="delta">' + cards + '</div>' +
      (ev.length ? '<div class="bahas s"><b>Catatan:</b> ' + ev.map(esc).join('<br>') + '</div>' : '') +
      '<div class="aksi"><button class="btn gold" id="maju">' + (m < 11 ? 'Lanjut ke ' + K.BULAN[m + 1].nama : 'Lanjut ke Babak 3') + '</button></div></div>';
  }

  function pasang(L) {
    var mj = document.getElementById('maju'); if (mj) mj.onclick = maju;
    var opts = app.querySelectorAll('.op:not(.locked), .so');
    var kunci = S.st.ans[L.k] != null;
    if (!kunci) opts.forEach(function (el) {
      el.onclick = function () { S.sel = +el.getAttribute('data-oi'); opts.forEach(function (x) { x.classList.toggle('sel', x === el); }); document.getElementById('kunci').disabled = false; };
    });
    var kb = document.getElementById('kunci');
    if (kb) kb.onclick = function () {
      if (S.sel == null) return;
      S.st.ans[L.k] = S.sel; S.sel = null;
      if (L.t === 'ujian') return maju();
      simpan(); render();
    };
  }

  // ---------- RAT dan laporan ----------
  function soalIds() { return S.L.filter(function (x) { return x.t === 'soal' || x.t === 'ujian'; }).map(function (x) { return x.k.slice(2); }); }
  function hitung() { return K.skor(S.st.ans, soalIds()); }
  function daftarReview() {
    var kep = [], so = [];
    S.L.forEach(function (L) {
      if (L.t === 'pendirian' || L.t === 'bulan' || L.t === 'graduasi') {
        var o = kepOf(L), j = S.st.ans[L.k]; if (j == null) return;
        var label = L.t === 'pendirian' ? 'Pendirian: ' + o.judul : L.t === 'graduasi' ? 'Graduasi: ' + o.nama : 'Bulan ' + K.BULAN[L.m].no + ' ' + (L.s === 'utama' ? 'keputusan utama' : 'kejutan') + ': ' + o.judul;
        kep.push({ label: label, tepat: j === o.b, cukup: j === o.b2, kamu: o.opsi[j].t, benar: o.opsi[o.b].t, why: o.bahas, ref: o.ref });
      } else if (L.t === 'soal' || L.t === 'ujian') {
        var s = K.SOAL_BY_ID[L.k.slice(2)], a = S.st.ans[L.k];
        so.push({ ujian: L.t === 'ujian', lvl: s.lvl, q: s.q, tepat: a === 0, kamu: a == null ? '(tidak dijawab)' : s.o[a], benar: s.o[0], why: s.why, ref: s.ref });
      }
    });
    return { kep: kep, so: so };
  }
  function renderRAT() {
    var sk = hitung(), rv = daftarReview(), I = sk.I;
    var salahK = rv.kep.filter(function (x) { return !x.tepat; }), salahS = rv.so.filter(function (x) { return !x.tepat; });
    var plus = [], minus = [];
    if (sk.kep >= 20) plus.push('Kepatuhan syariah dan hukum kuat'); else minus.push('Kepatuhan syariah dan hukum masih perlu dipertajam');
    if (I.npf <= 3) plus.push('Pembiayaan bermasalah terkendali di ' + pct(I.npf)); else minus.push('Pembiayaan bermasalah ' + pct(I.npf) + ' di atas batas sehat 3%');
    if (sk.rasio >= 0.18 && sk.rasio <= 0.45) plus.push('Likuiditas seimbang, rasio kas ' + pct(sk.rasio * 100)); else minus.push('Likuiditas belum seimbang, rasio kas ' + pct(sk.rasio * 100));
    if (I.shu >= 40) plus.push('SHU sehat ' + rp(I.shu)); else minus.push('SHU masih rendah ' + rp(I.shu));
    if (I.kpu >= 75) plus.push('Kepuasan anggota tinggi'); else minus.push('Kepuasan anggota perlu ditingkatkan');
    if (sk.benarS / sk.nS >= 0.75) plus.push('Penguasaan konsep baik: ' + sk.benarS + ' dari ' + sk.nS + ' soal benar'); else minus.push('Penguasaan konsep perlu diulang: ' + sk.benarS + ' dari ' + sk.nS + ' soal benar');
    var sudah = !!S.st.selesai;
    var h = '<div class="card"><div class="eyebrow">Rapat Anggota Tahunan</div><h1>Laporan Pertanggungjawaban Manajer KopZ</h1>' +
      '<p>Satu tahun pengelolaan KopZ Tazkia telah selesai. Berikut skor percobaan ' + S.st.no + ' beserta catatan plus dan minus.</p>' +
      '<div class="skor"><div class="tot"><small>Skor total</small><b>' + sk.total + '</b></div><div><small>Kesehatan keuangan /30</small><b>' + sk.keu + '</b></div><div><small>Kepatuhan syariah dan hukum /25</small><b>' + sk.kep + '</b></div><div><small>Dampak anggota dan graduasi /15</small><b>' + sk.dam + '</b></div><div><small>Soal kasus dan ujian /30</small><b>' + sk.soal + '</b></div></div>' +
      '<div class="grid2"><div class="bahas b"><h3>Plus</h3>' + plus.map(function (x) { return '• ' + esc(x); }).join('<br>') + '</div><div class="bahas s"><h3>Minus</h3>' + (minus.map(function (x) { return '• ' + esc(x); }).join('<br>') || '-') + '</div></div>' +
      '<p class="small muted" style="margin-top:12px">Keputusan tepat ' + sk.benarK + ' dari ' + sk.nK + ' · waktu aktif ' + menit(S.st.aktifMs) + ' · keluar layar ' + (S.st.keluar || 0) + ' kali</p>' +
      (!S.server ? '<div class="ikrar" style="margin-top:12px"><b>' + (sudah ? 'Laporan sudah terunduh. Unggah file PDF-nya ke LMS sekarang' : 'Setelah menekan Kumpulkan, laporan PDF terunduh otomatis. Unggah file itu ke LMS') + ' sebelum pukul 23.59 WIB.</b> Nama file: Laporan UAS KopZ - ' + esc(S.user.nim) + ' - P' + S.st.no + '.pdf</div>' : '') +
      '<div class="aksi">' + (sudah ? '<button class="btn" id="pdf">Unduh ulang laporan PDF</button><button class="btn gold" id="beranda">Kembali ke beranda</button>' : '<button class="btn gold" id="kumpul">Kumpulkan dan unduh laporan PDF</button>') + '</div><div id="kmsg"></div></div>';
    h += '<div class="card"><h2>Pembahasan keputusan yang belum tepat (' + salahK.length + ')</h2>' + (salahK.map(function (x) {
      return '<div class="rev s"><b>' + esc(x.label) + '</b><br><span class="small"><b>Pilihan kamu:</b> ' + esc(x.kamu) + '</span><br><span class="small"><b>Yang terbaik:</b> ' + esc(x.benar) + '</span><p class="small" style="margin:6px 0 0">' + esc(x.why) + '</p><div class="ref">' + esc(x.ref) + '</div></div>';
    }).join('') || '<p>Semua keputusan sudah tepat. Masya Allah.</p>') + '</div>';
    h += '<div class="card"><h2>Pembahasan soal yang salah (' + salahS.length + ')</h2>' + (salahS.map(function (x) {
      return '<div class="rev s"><span class="pill m' + x.lvl + '">' + K.LVL[x.lvl] + '</span> ' + (x.ujian ? '<span class="pill">Ujian akhir</span>' : '<span class="pill">Soal kasus</span>') + '<p style="margin:6px 0"><b>' + esc(x.q) + '</b></p><span class="small"><b>Jawaban kamu:</b> ' + esc(x.kamu) + '</span><br><span class="small"><b>Jawaban yang benar:</b> ' + esc(x.benar) + '</span><p class="small" style="margin:6px 0 0">' + esc(x.why) + '</p><div class="ref">' + esc(x.ref) + '</div></div>';
    }).join('') || '<p>Semua soal dijawab benar.</p>') + '</div>';
    app.innerHTML = '<div class="game">' + sisi() + '<section class="main">' + h + '</section></div>';
    document.getElementById('jeda').onclick = jeda; document.getElementById('panduan').onclick = panduan;
    var k = document.getElementById('kumpul');
    if (k) k.onclick = function () {
      k.disabled = true; var hasil = { total: sk.total, keu: sk.keu, kep: sk.kep, dam: sk.dam, soal: sk.soal, aktif: Math.round(S.st.aktifMs / 60000), keluar: S.st.keluar || 0, benarS: sk.benarS, nS: sk.nS, salah: salahS.map(function (x) { return x.q.slice(0, 60); }).length };
      hasil.salahId = soalIds().filter(function (id) { return S.st.ans['S:' + id] !== 0; });
      var selesaiLokal = function () {
        S.st.selesai = Date.now(); S.st.hasil = hasil; LS.set(kunciLS(), S.st);
        var att = S.percobaan.map(function (p) { if (p.no === S.st.no) { p.status = 'selesai'; p.total = sk.total; } return p; });
        if (!S.server) LS.set('kopz-att-' + S.user.nim, att);
        try { pdfLaporan(sk, rv, plus, minus); } catch (e) { }
        if (S.server) try { api({ act: 'lapor', nim: S.user.nim, no: S.st.no, pdf: pdfLaporan(sk, rv, plus, minus, true) }).catch(function () { }); } catch (e) { }
        S.inGame = false; renderRAT();
      };
      if (!S.server) return selesaiLokal();
      api({ act: 'kumpul', nim: S.user.nim, no: S.st.no, hasil: hasil, state: S.st }).then(function (r) {
        if (!r.ok) { k.disabled = false; document.getElementById('kmsg').innerHTML = '<div class="err">' + esc(r.err) + '</div>'; return; }
        selesaiLokal();
      }).catch(function () { k.disabled = false; document.getElementById('kmsg').innerHTML = '<div class="err">Server tidak terjangkau. Periksa koneksi lalu tekan Kumpulkan lagi. Jawaban kamu aman di perangkat ini.</div>'; });
    };
    var p = document.getElementById('pdf'); if (p) p.onclick = function () { pdfLaporan(sk, rv, plus, minus); };
    var bb = document.getElementById('beranda'); if (bb) bb.onclick = function () { login(S.user.nim); };
    window.scrollTo({ top: 0 });
  }

  // ---------- PDF ----------
  function Doc() {
    var J = window.jspdf.jsPDF, d = new J({ unit: 'mm', format: 'a4' }), self = this;
    this.d = d; this.y = 22; this.W = 210; this.M = 18;
    this.wm = function () {
      d.saveGraphicsState && d.saveGraphicsState();
      try { d.setGState(new d.GState({ opacity: 0.06 })); } catch (e) { }
      d.setFont('helvetica', 'bold'); d.setFontSize(26); d.setTextColor(14, 37, 87);
      for (var yy = 40; yy < 290; yy += 55) d.text(S.user.nama + ' · ' + S.user.nim, 25, yy, { angle: 28 });
      try { d.setGState(new d.GState({ opacity: 1 })); } catch (e) { }
      d.restoreGraphicsState && d.restoreGraphicsState();
    };
    this.kop = function (judul) {
      d.setFillColor(14, 37, 87); d.rect(0, 0, 210, 14, 'F'); d.setTextColor(255, 255, 255); d.setFont('helvetica', 'bold'); d.setFontSize(10);
      d.text('UAS KopZ Tazkia · Islamic Fintech S1 · Universitas Tazkia 2026', 18, 9); d.setFont('helvetica', 'normal'); d.text(judul, 192, 9, { align: 'right' });
      self.y = 24; self.wm();
    };
    this.cek = function (h) { if (self.y + h > 282) { d.addPage(); self.kop(self.judul); } };
    this.h = function (t, sz) { self.cek(12); d.setFont('helvetica', 'bold'); d.setFontSize(sz || 13); d.setTextColor(14, 37, 87); d.text(t, self.M, self.y); self.y += (sz || 13) * 0.5 + 2; };
    this.p = function (t, opt) {
      opt = opt || {}; d.setFont('helvetica', opt.b ? 'bold' : 'normal'); d.setFontSize(opt.sz || 10.5); d.setTextColor.apply(d, opt.c || [30, 40, 60]);
      var lines = d.splitTextToSize(String(t), 174 - (opt.in || 0)), lh = (opt.sz || 10.5) * 0.45;
      lines.forEach(function (ln) { self.cek(lh + 1); d.text(ln, self.M + (opt.in || 0), self.y); self.y += lh; }); self.y += opt.gap == null ? 2.5 : opt.gap;
    };
    this.box = function (t, rgb) {
      d.setFont('helvetica', 'bold'); d.setFontSize(12); var lines = d.splitTextToSize(t, 164), h = lines.length * 5.6 + 8; self.cek(h + 2);
      d.setFillColor.apply(d, rgb || [255, 246, 221]); d.setDrawColor(242, 183, 5); d.roundedRect(self.M, self.y - 4, 174, h, 3, 3, 'FD');
      d.setTextColor(14, 37, 87); lines.forEach(function (ln, i) { d.text(ln, self.M + 5, self.y + 2 + i * 5.6); }); self.y += h + 3;
    };
    this.foot = function () {
      var n = d.getNumberOfPages();
      for (var i = 1; i <= n; i++) { d.setPage(i); d.setFont('helvetica', 'normal'); d.setFontSize(8.5); d.setTextColor(120, 130, 150); d.text('Halaman ' + i + ' dari ' + n + ' · ' + S.user.nama + ' (' + S.user.nim + ')', 105, 290, { align: 'center' }); }
    };
  }
  function tgl(dt) { return dt.toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Jakarta' }) + ' WIB'; }

  function pdfSOP(waktu) {
    var D = new Doc(), d = D.d; D.judul = 'SOP dan Panduan Bermain'; D.kop(D.judul);
    D.h('SOP dan Panduan Bermain UAS KopZ Tazkia', 17);
    D.p('Mata kuliah Islamic Fintech S1, Universitas Tazkia, Semester Ganjil 2026', { c: [93, 107, 133] });
    D.box('"' + SUMPAH + '"\n\nNama: ' + S.user.nama + '   NIM: ' + S.user.nim + '\nDiikrarkan pada ' + tgl(waktu));
    D.h('1. Ketentuan Umum');
    D.p('Yang pertama, UAS dibuka pada hari Minggu, 27 Desember 2026, mulai pukul 05.00 sampai 23.59 WIB. Kamu dapat memulai kapan saja di dalam rentang waktu tersebut, sehingga atur waktu dengan baik dan jangan menunggu malam.');
    D.p('Selanjutnya, setiap NIM mendapat dua kali kesempatan bermain. Nilai yang dipakai adalah skor tertinggi dari kedua percobaan. Soal kuis setiap mahasiswa berbeda dan soal pada percobaan kedua tidak sama dengan percobaan pertama, sedangkan kasus keputusan dan kejutan sama untuk semua agar adil.');
    D.p('Satu percobaan dirancang selesai dalam waktu aktif sekitar 2,5 jam. Permainan boleh dijeda kapan saja untuk istirahat atau salat. Progres tersimpan otomatis dan dapat dilanjutkan ' + (S.server ? 'dari perangkat lain dengan NIM yang sama.' : 'di perangkat dan browser yang sama.') + '');
    D.h('2. Larangan dan Pengawasan');
    D.p('Dalam hal ini, kamu dilarang menggunakan AI dalam bentuk apa pun, misalnya ChatGPT, Gemini, Copilot, Claude, atau Meta AI, dilarang bekerja sama dengan teman, serta dilarang menyalin atau memotret soal.');
    D.p('Teks di aplikasi tidak dapat disalin. Bila kamu berpindah tab, membuka aplikasi lain, atau menekan tombol tangkap layar, layar akan disembunyikan dan kejadiannya tercatat sebagai keluar layar. Jumlah keluar layar ' + (S.server ? 'beserta waktunya terlihat di dashboard dosen' : 'dicetak di laporan PDF') + ' dan menjadi bahan pertimbangan nilai. Bila ingin berhenti sejenak, gunakan tombol Jeda.');
    D.h('3. Alur Permainan');
    D.p('Babak 1, Pendirian Koperasi Multi Pihak (±15 menit): delapan keputusan pendirian, masing-masing dilengkapi teori singkat, perbedaan antarpilihan, dan implikasinya.');
    D.p('Babak 2, Operasi Dua Belas Bulan (±90 menit): setiap bulan berisi satu keputusan utama sesuai model bisnis bulan itu, satu kartu kejutan, dua soal kasus, dan ringkasan indikator. Urutan model mengikuti materi: Funding, Financing, Payment, Patungan Proyek, Likuiditas, SCF, Tokenisasi RWA, DBCF, RBCF, Dana Ta\'awun, Tata Kelola, serta Tutup Buku dan RAT.');
    D.p('Babak 3, Graduasi Bisnis Binaan (±15 menit): menilai empat usaha mahasiswa binaan Inkubator Tazkia dengan pola rekomendasi ala OJK, yaitu Lulus, Perbaikan, atau Tidak Lulus, beserta instrumen dananya.');
    D.p('Babak 4, Ujian Akhir (±20 menit): dua puluh soal konsep, akad, dan regulasi tanpa pembahasan langsung. Setelah itu halaman Rapat Anggota Tahunan menampilkan skor, plus dan minus, serta pembahasan seluruh jawaban yang belum tepat.');
    D.h('4. Cara Menjawab');
    D.p('Bacalah latar masalah dan data pendukung, lalu timbang plus dan minus setiap pilihan. Pilihan sengaja dibuat mirip, sehingga yang terbaik hanya bisa ditemukan dengan teori, fatwa DSN-MUI, dan regulasi yang sudah dibahas di kelas. Keputusan yang sudah dikunci tidak dapat diubah. Setelah dikunci, aplikasi menampilkan keputusan terbaik, alasannya, dan rujukannya.');
    D.h('5. Penilaian');
    D.p('Skor total 100 terdiri dari kesehatan keuangan koperasi 30 poin (SHU, likuiditas, pembiayaan bermasalah), kepatuhan syariah dan hukum 25 poin, dampak anggota dan graduasi 15 poin, serta soal kasus dan ujian akhir 30 poin. Nilai UAS diskalakan: skor tertinggi di kelas menjadi 100 dan skor lainnya proporsional terhadap skor tertinggi tersebut.');
    D.h('6. Bila Terjadi Kendala');
    D.p(S.server ? 'Bila koneksi terputus, jangan panik. Jawaban tersimpan di perangkat dan akan terkirim ke server saat koneksi pulih. Masuk kembali dengan NIM yang sama untuk melanjutkan. Bila server tidak dapat dihubungi sama sekali, aplikasi menyediakan mode darurat, dan laporan PDF yang dihasilkan diunggah ke LMS. Setelah selesai, tekan Kumpulkan dan unduh laporan PDF sebelum pukul 23.59 WIB.' : 'Progres tersimpan di perangkat ini, jadi selesaikan permainan di HP atau laptop dan browser yang sama, dan jangan menghapus riwayat browser sebelum laporan terunduh. Bila halaman tertutup, buka lagi dan masuk dengan NIM yang sama untuk melanjutkan. Setelah selesai, tekan Kumpulkan dan unduh laporan PDF, lalu unggah file PDF tersebut ke LMS sebelum pukul 23.59 WIB. Bila bermain dua kali, unggah kedua laporan.');
    D.p('Pada akhirnya, UAS ini menguji kemampuan mengelola: yang paling sehat keuangannya, paling patuh syariah, dan paling berdampak bagi anggota, dialah juaranya. Selamat mengerjakan, semoga Allah memudahkan.. Wallahu a\'lam bishawab.', { gap: 4 });
    D.p('Dosen pengampu: Assoc. Prof. Dr. Yaser Taufik Syamlan, M.E., CIFP', { c: [93, 107, 133], sz: 9.5 });
    D.foot(); d.save('SOP UAS KopZ - ' + S.user.nim + '.pdf');
  }

  function pdfLaporan(sk, rv, plus, minus, kirim) {
    var D = new Doc(), d = D.d, I = sk.I; D.judul = 'Laporan Percobaan ' + S.st.no; D.kop(D.judul);
    D.h('Laporan Hasil UAS KopZ Tazkia', 17);
    D.p(S.user.nama + ' · NIM ' + S.user.nim + ' · Percobaan ' + S.st.no + ' · dikumpulkan ' + tgl(new Date(S.st.selesai || Date.now())), { c: [93, 107, 133] });
    D.box('Skor total: ' + sk.total + ' dari 100\nKeuangan ' + sk.keu + '/30 · Kepatuhan ' + sk.kep + '/25 · Dampak ' + sk.dam + '/15 · Soal ' + sk.soal + '/30');
    D.p('Waktu aktif ' + menit(S.st.aktifMs) + ' · keluar layar ' + (S.st.keluar || 0) + ' kali · keputusan tepat ' + sk.benarK + ' dari ' + sk.nK + ' · soal benar ' + sk.benarS + ' dari ' + sk.nS);
    D.p('Ikrar: "' + SUMPAH + '"' + (S.st.ikrar ? ' Diikrarkan ' + tgl(new Date(S.st.ikrar)) + '.' : ''), { sz: 9.5, c: [93, 107, 133] });
    var kode = (K.hash(S.user.nim + '|' + S.st.no + '|' + sk.total + '|' + JSON.stringify(S.st.ans)) >>> 0).toString(36).toUpperCase();
    D.p('Kode verifikasi: ' + kode, { b: true, sz: 10 });
    D.h('Kondisi KopZ di akhir tahun');
    D.p('Anggota ' + I.ang.toLocaleString('id-ID') + ' orang · simpanan ' + rp(I.sim) + ' · pembiayaan ' + rp(I.pem) + ' · kas ' + rp(I.kas) + ' · rasio kas ' + pct(sk.rasio * 100) + ' · pembiayaan bermasalah ' + pct(I.npf) + ' · SHU ' + rp(I.shu) + ' · kepuasan anggota ' + Math.round(I.kpu) + '/100');
    if (sk.ev.length) D.p('Catatan peristiwa: ' + sk.ev.join('; '));
    D.h('Plus'); plus.forEach(function (x) { D.p('• ' + x, { gap: 1 }); }); D.y += 2;
    D.h('Minus'); (minus.length ? minus : ['-']).forEach(function (x) { D.p('• ' + x, { gap: 1 }); }); D.y += 2;
    var sk2 = rv.kep.filter(function (x) { return !x.tepat; });
    D.h('Pembahasan keputusan yang belum tepat (' + sk2.length + ')');
    sk2.forEach(function (x, i) {
      D.p((i + 1) + '. ' + x.label, { b: true, gap: 1 });
      D.p('Pilihan kamu: ' + x.kamu + (x.cukup ? ' (cukup baik, belum terbaik)' : ''), { in: 4, gap: 1, c: [200, 55, 45] });
      D.p('Yang terbaik: ' + x.benar, { in: 4, gap: 1, c: [30, 138, 91] });
      D.p('Alasan: ' + x.why, { in: 4, gap: 1 });
      D.p('Rujukan: ' + x.ref, { in: 4, sz: 9, c: [93, 107, 133] });
    });
    var ss = rv.so.filter(function (x) { return !x.tepat; });
    D.h('Pembahasan soal yang salah (' + ss.length + ')');
    ss.forEach(function (x, i) {
      D.p((i + 1) + '. [' + K.LVL[x.lvl] + (x.ujian ? ', ujian akhir' : ', soal kasus') + '] ' + x.q, { b: true, gap: 1 });
      D.p('Jawaban kamu: ' + x.kamu, { in: 4, gap: 1, c: [200, 55, 45] });
      D.p('Jawaban yang benar: ' + x.benar, { in: 4, gap: 1, c: [30, 138, 91] });
      D.p('Alasan: ' + x.why, { in: 4, gap: 1 });
      D.p('Rujukan: ' + x.ref, { in: 4, sz: 9, c: [93, 107, 133] });
    });
    D.h('Riwayat percobaan');
    S.percobaan.forEach(function (p) { D.p('Percobaan ' + p.no + ': ' + (p.status === 'selesai' ? 'skor ' + p.total : 'belum dikumpulkan'), { gap: 1 }); });
    D.y += 3; D.p('Nilai UAS memakai skor tertinggi dari dua percobaan dan diskalakan terhadap skor tertinggi kelas. Wallahu a\'lam bishawab.', { sz: 9.5, c: [93, 107, 133] });
    D.foot(); if (kirim) return d.output('datauristring').split(',')[1];
    d.save('Laporan UAS KopZ - ' + S.user.nim + ' - P' + S.st.no + '.pdf');
  }

  renderLogin();
})();
