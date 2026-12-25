/* Mesin UAS KopZ Tazkia: pengacak, pembagian soal per NIM, langkah permainan, indikator, skor. */
var KOPZ = window.KOPZ = window.KOPZ || {};

(function (K) {
  // ---------- pengacak deterministik ----------
  function hash(str) { var h = 1779033703 ^ str.length; for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return (h >>> 0); }
  function rng(seedStr) { var a = hash(seedStr); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(arr, r) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  K.hash = hash; K.rng = rng; K.shuffle = shuffle;

  // ---------- bank soal ----------
  K.SOAL = K.SOAL_RAW.map(function (s, i) {
    return { id: s[0].slice(0, 3).toUpperCase() + (i + 1), topik: s[0], lvl: s[1], q: s[2], o: s[3], why: s[4], ref: s[5] };
  });
  K.SOAL_BY_ID = {}; K.SOAL.forEach(function (s) { K.SOAL_BY_ID[s.id] = s; });
  K.LVL = ['', 'Mudah', 'Sedang', 'Sulit'];

  /* Pembagian soal per NIM untuk percobaan 1 dan 2 sekaligus, sehingga keduanya tidak pernah sama.
     Kasus bulanan: 2 soal per bulan (mudah + sedang di bulan ganjil, mudah + sulit di bulan genap).
     Ujian akhir: 6 mudah, 7 sedang, 7 sulit. Total per percobaan 18 mudah, 13 sedang, 13 sulit. */
  K.alokasi = function (nim) {
    var r = rng('kopz-uas-2026|' + nim);
    var pool = {};
    K.SOAL.forEach(function (s) { (pool[s.topik + s.lvl] = pool[s.topik + s.lvl] || []).push(s.id); });
    Object.keys(pool).forEach(function (k) { pool[k] = shuffle(pool[k], r); });
    var used = {}, out = { 1: { bulan: [], akhir: [] }, 2: { bulan: [], akhir: [] } };
    K.BULAN.forEach(function (b, bi) {
      var lv2 = (bi % 2 === 0) ? 2 : 3;
      [1, 2].forEach(function (att) {
        var e = pool[b.topik + 1].shift(), x = pool[b.topik + lv2].shift();
        used[e] = used[x] = 1; out[att].bulan.push([e, x]);
      });
    });
    var sisa = { 1: [], 2: [], 3: [] };
    K.SOAL.forEach(function (s) { if (!used[s.id]) sisa[s.lvl].push(s.id); });
    [1, 2, 3].forEach(function (l) { sisa[l] = shuffle(sisa[l], r); });
    var kuota = { 1: 6, 2: 7, 3: 7 };
    [1, 2].forEach(function (att) {
      var list = [];
      [1, 2, 3].forEach(function (l) { list = list.concat(sisa[l].splice(0, kuota[l])); });
      out[att].akhir = shuffle(list, r);
    });
    return out;
  };

  // ---------- urutan langkah ----------
  K.langkah = function (nim, att) {
    var al = K.alokasi(nim)[att], L = [];
    L.push({ t: 'babak', b: 1 });
    K.PENDIRIAN.forEach(function (p) { L.push({ t: 'pendirian', k: p.id }); });
    L.push({ t: 'babak', b: 2 });
    K.BULAN.forEach(function (b, bi) {
      L.push({ t: 'bulan', m: bi, s: 'utama', k: 'B' + b.no + 'u' });
      L.push({ t: 'bulan', m: bi, s: 'kejutan', k: 'B' + b.no + 'k' });
      L.push({ t: 'soal', m: bi, k: 'S:' + al.bulan[bi][0] });
      L.push({ t: 'soal', m: bi, k: 'S:' + al.bulan[bi][1] });
      L.push({ t: 'tutupbulan', m: bi });
    });
    L.push({ t: 'babak', b: 3 });
    K.GRADUASI.kasus.forEach(function (g) { L.push({ t: 'graduasi', k: g.id }); });
    L.push({ t: 'babak', b: 4 });
    al.akhir.forEach(function (id) { L.push({ t: 'ujian', k: 'S:' + id }); });
    L.push({ t: 'rat' });
    return L;
  };

  K.cariKeputusan = function (key) {
    if (key[0] === 'P') return K.PENDIRIAN.filter(function (p) { return p.id === key; })[0];
    if (key[0] === 'G') return K.GRADUASI.kasus.filter(function (g) { return g.id === key; })[0];
    if (key[0] === 'B') { var m = /^B(\d+)([uk])$/.exec(key); var b = K.BULAN[+m[1] - 1]; return m[2] === 'u' ? b.utama : b.kejutan; }
    return null;
  };

  // ---------- indikator koperasi ----------
  K.AWAL = { kas: 350, sim: 600, pem: 350, npf: 2.0, ang: 300, shu: 0, kpu: 65 };
  function terap(I, d) {
    if (!d) return;
    ['kas', 'sim', 'pem', 'ang', 'shu', 'kpu'].forEach(function (k) { if (d[k]) I[k] += d[k]; });
    if (d.npf) I.npf += d.npf;
  }
  function batas(I) {
    I.kpu = Math.max(0, Math.min(100, I.kpu)); I.npf = Math.max(0.5, Math.min(15, I.npf));
    I.pem = Math.max(0, I.pem); I.ang = Math.max(0, Math.round(I.ang)); I.sim = Math.max(0, I.sim);
  }
  /* Hitung ulang seluruh perjalanan indikator dari jawaban. Mengembalikan riwayat per bulan. */
  K.jalankan = function (ans, sampaiBulan) {
    var I = JSON.parse(JSON.stringify(K.AWAL)), log = [], ev = [];
    K.PENDIRIAN.forEach(function (p) { var c = ans[p.id]; if (c != null) terap(I, p.opsi[c].d); });
    batas(I);
    var last = (sampaiBulan == null) ? 11 : sampaiBulan;
    for (var m = 0; m <= last; m++) {
      var b = K.BULAN[m], cu = ans['B' + b.no + 'u'], ck = ans['B' + b.no + 'k'];
      if (cu == null && ck == null) break;
      var awal = JSON.parse(JSON.stringify(I));
      if (cu != null) terap(I, b.utama.opsi[cu].d);
      if (ck != null) terap(I, b.kejutan.opsi[ck].d);
      // arus bulanan
      var margin = I.pem * 0.013, cad = I.pem * (I.npf / 100) * 0.09, biaya = 3 + I.ang * 0.004;
      var angsur = I.pem * 0.07;
      I.shu += margin - cad - biaya;
      I.kas += margin - biaya + angsur - cad; I.pem -= angsur;
      var tumbuh = 0.6 + I.kpu / 100;
      I.sim += 18 * tumbuh; I.kas += 18 * tumbuh; I.ang += 9 * tumbuh;
      // pembiayaan baru otomatis dari antrean anggota bila kas longgar
      var rasio = I.kas / Math.max(1, I.sim);
      if (rasio > 0.3) { var salur = Math.min(I.kas - 0.3 * I.sim, 90); I.pem += salur; I.kas -= salur; }
      I.npf += (I.kpu < 50 ? 0.25 : I.kpu > 75 ? -0.1 : 0.02);
      if (m === 4) { // Lebaran
        var tarik = I.sim * 0.28; I.sim -= tarik; I.kas -= tarik;
        ev.push('Mei: penarikan Lebaran Rp' + Math.round(tarik) + ' juta');
      }
      if (I.kas < 0) {
        ev.push(b.nama + ': kas tidak cukup membayar penarikan, koperasi gagal bayar sementara');
        I.kpu -= 12; I.npf += 1; I.sim += I.kas; I.kas = 0;
      }
      batas(I);
      log.push({ m: m, awal: awal, akhir: JSON.parse(JSON.stringify(I)) });
    }
    return { I: I, log: log, ev: ev };
  };

  // ---------- skor ----------
  K.BOBOT = { keu: 30, kep: 25, dam: 15, soal: 30 };
  K.skor = function (ans, soalIds) {
    var q0 = 0, q1 = 0, q2 = 0, n01 = 0, n2 = 0, benarK = 0, nK = 0;
    function ambil(obj, key, ikutDam) {
      var c = ans[key]; nK++; if (c == null) { n01++; if (ikutDam) n2++; return; }
      var o = obj.opsi[c]; q0 += o.q[0]; q1 += o.q[1]; n01++;
      if (ikutDam) { q2 += o.q[2]; n2++; }
      if (c === obj.b) benarK++;
    }
    K.PENDIRIAN.forEach(function (p) { ambil(p, p.id, false); });
    K.BULAN.forEach(function (b) { ambil(b.utama, 'B' + b.no + 'u', true); ambil(b.kejutan, 'B' + b.no + 'k', true); });
    var gq = 0; K.GRADUASI.kasus.forEach(function (g) { var c = ans[g.id]; nK++; if (c != null) { gq += g.opsi[c].q[2] + g.opsi[c].q[1]; if (c === g.b) benarK++; } });
    var run = K.jalankan(ans), I = run.I;
    var rasio = I.kas / Math.max(1, I.sim);
    var sShu = Math.max(0, Math.min(1, I.shu / 55)) * 6;
    var sLik = (rasio >= 0.18 && rasio <= 0.45) ? 4.5 : (rasio >= 0.1 && rasio <= 0.6) ? 3 : (rasio > 0 ? 1.5 : 0);
    var sNpf = I.npf <= 3 ? 4.5 : I.npf <= 5 ? 3 : I.npf <= 8 ? 1.5 : 0;
    var keu = 15 * q0 / (n01 * 3) + sShu + sLik + sNpf;
    var kep = 25 * q1 / (n01 * 3);
    var dam = 7 * q2 / (n2 * 3) + 4 * gq / (K.GRADUASI.kasus.length * 6) + 4 * I.kpu / 100;
    var benarS = 0; soalIds.forEach(function (id) { var a = ans['S:' + id]; if (a === 0) benarS++; });
    var soal = 30 * benarS / soalIds.length;
    var r1 = function (x) { return Math.round(x * 10) / 10; };
    var tot = keu + kep + dam + soal;
    return { keu: r1(keu), kep: r1(kep), dam: r1(dam), soal: r1(soal), total: r1(tot), benarS: benarS, nS: soalIds.length, benarK: benarK, nK: nK, I: I, ev: run.ev, rasio: rasio };
  };
})(KOPZ);
