/* Mesin turnamen AI Check-Up. Dijalankan oleh dashboard pemateri (wasit).
   Babak 1 (A): semua peserta diacak berpasangan. Yang indeks duelnya lebih tinggi masuk Jalur Tergantung AI (W),
   yang lebih rendah masuk Jalur Cuek AI (C).
   Babak berikutnya: di W yang lebih tinggi lanjut, di C yang lebih rendah lanjut, sampai tersisa satu juara per jalur.
   Tiap babak memakai set soal duel baru. Jalur yang lebih pendek menunggu, supaya kedua final berlangsung bersamaan. */
(function (root) {
  'use strict';
  const D = () => root.AICHECK;
  const acak = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };
  const sisaBabak = n => n > 1 ? Math.ceil(Math.log2(n)) : 0;

  function pilihSoal(T) {
    const n = D().DUEL.length, pakai = T.pakai || [];
    let pool = acak([...Array(n).keys()].filter(i => !pakai.includes(i)));
    if (pool.length < T.n) pool = pool.concat(acak([...Array(n).keys()].filter(i => !pool.includes(i))));
    const qs = pool.slice(0, T.n); T.pakai = pakai.concat(qs); return qs;
  }
  // pilih penerima bye: di W/A indeks kualifikasi tertinggi, di C terendah, yang belum pernah bye
  function pasangkan(T, jalur, ids) {
    let sisa = acak(ids), bye = null;
    if (sisa.length % 2) {
      const q = id => T.nm[id][2], urut = sisa.slice().sort((a, b) => jalur === 'C' ? q(a) - q(b) : q(b) - q(a));
      bye = urut.find(id => !T.byes.includes(id)) || urut[0];
      T.byes.push(bye); sisa = sisa.filter(id => id !== bye);
    }
    const p = []; for (let i = 0; i < sisa.length; i += 2) p.push([sisa[i], sisa[i + 1]]);
    return { p, bye };
  }

  function babak(T) {
    const W = T.W.length, C = T.C.length, rw = sisaBabak(W), rc = sisaBabak(C);
    T.M = {};
    if (T.k === 1) T.M.A = pasangkan(T, 'A', T.A);
    else {
      if (rw && rw >= rc) T.M.W = pasangkan(T, 'W', T.W);
      if (rc && rc >= rw) T.M.C = pasangkan(T, 'C', T.C);
    }
    T.final = T.k === 1 ? (T.M.A.p.length === 1 && !T.M.A.bye) : ['W', 'C'].every(j => !T.M[j] || (T.M[j].p.length === 1 && !T.M[j].bye));
    T.qs = pilihSoal(T); T.t0 = Date.now(); T.dl = T.t0 + T.n * D().DETIK * 1000 + 5000; T.st = 'main'; // +5 dtk: layar VS 3 dtk dan cadangan jaringan
  }

  /* peserta: [{id, nm, un, q, dt}] dengan q = indeks kualifikasi 0-100 */
  function mulai(peserta, n) {
    const T = { v: 1, id: Date.now().toString(36), n: n || 4, k: 1, st: 'main', nm: {}, A: [], W: [], C: [], byes: [], pakai: [], hist: [], juara: null };
    peserta.forEach(p => { T.nm[p.id] = [p.nm, p.un || '', p.q, p.dt || 0]; T.A.push(p.id) });
    if (T.A.length < 2) return null;
    babak(T); return T;
  }

  // daftar id yang sedang bertanding di babak ini
  function pemain(T) { const o = []; Object.values(T.M || {}).forEach(m => m.p.forEach(x => o.push(...x))); return o }

  /* jawab: { id: [nilai, ...] } untuk babak T.k. Mengembalikan T yang sudah diperbarui. */
  function tutup(T, jawab) {
    const sk = id => { const v = jawab[id]; return v && v.length ? D().indeks(v) : null };
    const q = id => T.nm[id][2], dt = id => T.nm[id][3];
    const rec = { k: T.k, final: T.final, qs: T.qs };
    const menang = (j, a, b, sa, sb) => {
      const naik = j !== 'C'; // A dan W: lebih tinggi menang; C: lebih rendah menang
      if (sa == null && sb == null) return (naik ? q(a) >= q(b) : q(a) <= q(b)) ? a : b;
      if (sa == null) return b; if (sb == null) return a;
      if (sa !== sb) return (naik ? sa > sb : sa < sb) ? a : b;
      if (q(a) !== q(b)) return (naik ? q(a) > q(b) : q(a) < q(b)) ? a : b;
      if (dt(a) !== dt(b)) return dt(a) < dt(b) ? a : b;
      return Math.random() < .5 ? a : b;
    };
    Object.entries(T.M).forEach(([j, m]) => {
      const lanjut = [], kalah = [];
      rec[j] = m.p.map(([a, b]) => { const sa = sk(a), sb = sk(b), w = menang(j, a, b, sa, sb); lanjut.push(w); kalah.push(w === a ? b : a); return [a, b, sa, sb, w] });
      if (m.bye) { rec[j].push([m.bye, null, null, null, m.bye]); lanjut.push(m.bye) }
      if (j === 'A') { T.W = lanjut; T.C = kalah; T.A = [] }
      else T[j] = lanjut;
    });
    T.hist.push(rec);
    if (T.W.length <= 1 && T.C.length <= 1) {
      T.st = 'juara'; T.juara = { W: T.W[0] || null, C: T.C[0] || null }; T.M = {}; T.qs = [];
    } else { T.st = 'hasil'; T.lanjutT = Date.now() + 7000 }
    return T;
  }
  function lanjut(T) { if (T.st !== 'hasil') return T; T.k++; babak(T); return T }

  /* status seorang peserta dari sudut pandangnya sendiri */
  function posisi(T, id) {
    if (!T || !T.nm[id]) return { ikut: false };
    for (const [j, m] of Object.entries(T.M || {})) {
      const x = m.p.find(p => p.includes(id)); if (x) return { ikut: true, main: true, jalur: j, lawan: x[0] === id ? x[1] : x[0] };
      if (m.bye === id) return { ikut: true, bye: true, jalur: j };
    }
    if (T.juara) { if (T.juara.W === id) return { ikut: true, juara: 'W' }; if (T.juara.C === id) return { ikut: true, juara: 'C' } }
    const di = T.W.includes(id) ? 'W' : T.C.includes(id) ? 'C' : null;
    if (di) return { ikut: true, tunggu: true, jalur: di };
    // tersingkir: cari babak terakhir yang ia mainkan
    for (let i = T.hist.length - 1; i >= 0; i--) for (const j of ['W', 'C']) { const d = (T.hist[i][j] || []).find(x => x[0] === id || x[1] === id); if (d) return { ikut: true, keluar: true, jalur: j, k: T.hist[i].k, final: T.hist[i].final } }
    return { ikut: true };
  }
  // jumlah babak total untuk N peserta, dan soal per duel supaya duel muat dalam anggaran detik
  function jumlahBabak(N) { return N < 2 ? 0 : 1 + Math.max(sisaBabak(Math.ceil(N / 2)), sisaBabak(Math.floor(N / 2))) }
  function rencana(N, anggaran) {
    const R = Math.max(1, jumlahBabak(N)), perBabak = anggaran / R;
    // tiap babak: 3 dtk VS + 7 dtk jeda hasil + 3 dtk jaringan; rata-rata menjawab sekitar 8 dtk per soal
    return Math.max(2, Math.min(4, Math.floor((perBabak - 13) / 8)));
  }
  root.AiTur = { mulai, tutup, lanjut, pemain, posisi, sisaBabak, jumlahBabak, rencana };
  if (typeof module !== 'undefined') module.exports = root.AiTur;
})(typeof window !== 'undefined' ? window : globalThis);
