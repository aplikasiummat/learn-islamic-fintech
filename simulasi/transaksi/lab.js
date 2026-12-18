/* Lab Transaksi Fintech Syariah: mesin buku besar, jurnal, dokumen akad, misi, laporan.
   Setiap model bisnis mendaftar lewat LAB.add({...}) di berkas m-*.js. */
(function () {
  'use strict';
  const MODELS = [], BY = {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rp = n => (n < 0 ? '−' : '') + 'Rp' + Math.round(Math.abs(n)).toLocaleString('id-ID');
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch (e) { return d } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } };
  const $ = id => document.getElementById(id);

  // ---------- helper tampilan untuk layar aplikasi (dipakai model)
  const H = {
    esc, rp, md,
    pct: (n, d = 1) => (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('id-ID') + '%',
    jt: n => 'Rp' + (Math.round(n / 1e5) / 10).toLocaleString('id-ID') + ' jt',
    btn: (label, act, arg, cls) => `<button type="button" class="pb ${cls || ''}" data-act="${act}"${arg != null ? ` data-arg="${esc(arg)}"` : ''}>${label}</button>`,
    form: (act, inner, submit, arg, cls) => `<form class="pf" data-act="${act}"${arg != null ? ` data-arg="${esc(arg)}"` : ''}>${inner}<button type="submit" class="pb ${cls || 'pri'}">${submit}</button></form>`,
    num: (name, label, val, o) => { o = o || {}; return `<label class="fl"><span>${label}</span><input type="number" name="${name}" value="${val}" ${o.min != null ? `min="${o.min}"` : ''} ${o.max != null ? `max="${o.max}"` : ''} step="${o.step || 1}" inputmode="numeric" required>${o.hint ? `<small>${o.hint}</small>` : ''}</label>` },
    txt: (name, label, val, o) => { o = o || {}; return `<label class="fl"><span>${label}</span><input type="text" name="${name}" value="${esc(val || '')}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} ${o.req === false ? '' : 'required'}>${o.hint ? `<small>${o.hint}</small>` : ''}</label>` },
    sel: (name, label, opts, val, hint) => `<label class="fl"><span>${label}</span><select name="${name}">${opts.map(o => `<option value="${esc(o[0])}"${String(o[0]) === String(val) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>${hint ? `<small>${hint}</small>` : ''}</label>`,
    chk: (name, label, on) => `<label class="ck"><input type="checkbox" name="${name}"${on ? ' checked' : ''}><span>${label}</span></label>`,
    radio: (name, opts, val) => `<div class="rd">${opts.map(o => `<label class="rdo"><input type="radio" name="${name}" value="${esc(o[0])}"${String(o[0]) === String(val) ? ' checked' : ''}><span><b>${o[1]}</b>${o[2] ? `<small>${o[2]}</small>` : ''}</span></label>`).join('')}</div>`,
    kv: rows => `<dl class="kv">${rows.filter(Boolean).map(r => `<dt>${r[0]}</dt><dd${r[2] ? ` class="${r[2]}"` : ''}>${r[1]}</dd>`).join('')}</dl>`,
    card: (inner, cls) => `<div class="pc ${cls || ''}">${inner}</div>`,
    h: (t, sub) => `<div class="ph"><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</div>`,
    note: (html, cls) => `<div class="pn ${cls || 'info'}">${html}</div>`,
    row: (...x) => `<div class="prow">${x.join('')}</div>`,
    bar: (v, max, label) => `<div class="pbar"><i style="width:${Math.max(0, Math.min(100, max ? v / max * 100 : 0))}%"></i></div>${label ? `<small class="dim">${label}</small>` : ''}`,
    tbl: (head, rows) => `<div class="ptw"><table class="pt"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    empty: t => `<div class="pe">${t}</div>`,
  };
  window.H = H;

  // ---------- generator acak berbenih (agar hasil dapat diulang dalam pengujian)
  function rnd(S) { let t = (S.seed = (S.seed + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

  let M = null, S = null, flash = {}, lastTx = [];
  const ERRS = [];
  const ID = get('ifl-lab-id', { nama: '', nim: '' });

  function fresh(m) {
    const s = { v: 1, mo: 1, bal: {}, jr: [], vio: [], docs: [], done: {}, role: m.roles[0][0], seed: 20261219, say: '', d: m.init ? m.init() : {} };
    m.acc.forEach(a => { s.bal[a[0]] = a[3] || 0 });
    return s;
  }
  const acc = id => M.acc.find(a => a[0] === id);
  const accName = id => { const a = acc(id); return a ? a[1] : id };

  function api(tmp) {
    const X = {
      get d() { return S.d }, get S() { return S }, get mo() { return S.mo }, get role() { return S.role },
      rp, md, H,
      bal: id => S.bal[id],
      pay(from, to, amt, akad, ket) {
        amt = Math.round(amt); if (!(amt > 0)) return 0;
        const a = acc(from), b = acc(to);
        if (!a || !b) throw new Error('Rekening tidak dikenal: ' + (!a ? from : to));
        if (a[4] !== 'x' && S.bal[from] < amt) throw new Error('Saldo ' + a[1] + ' tidak cukup (' + rp(S.bal[from]) + ', perlu ' + rp(amt) + ').');
        S.bal[from] -= amt; S.bal[to] += amt;
        const e = { no: S.jr.length + 1, mo: S.mo, from, to, amt, akad: akad || '', ket: ket || '' };
        S.jr.push(e); tmp.tx.push(e); return amt;
      },
      say(html) { S.say = html },
      toast(m, k) { tmp.toast.push([m, k || 'ok']) },
      vio(code, msg) { if (!S.vio.some(v => v.c === code)) S.vio.push({ c: code, m: msg, mo: S.mo }); tmp.toast.push(['⚠ ' + msg, 'err']) },
      doc(title, html) { S.docs.push({ t: title, h: html, mo: S.mo }); tmp.doc = S.docs.length - 1 },
      go(scr, role) { S.d.scr = S.d.scr || {}; S.d.scr[role || S.role] = scr },
      scr(role) { return (S.d.scr || {})[role || S.role] },
      switchRole(r) { S.role = r },
      rnd: () => rnd(S),
      fail(m) { throw new Error(m) },
    };
    return X;
  }

  function run(fn) {
    const snap = JSON.stringify(S), tmp = { tx: [], toast: [], doc: null };
    try { fn(api(tmp)) } catch (e) { S = JSON.parse(snap); ERRS.push(e.message || String(e)); toast(e.message || String(e), 'err'); if (!(e instanceof Error) || !e.message) console.error(e); render(); return false }
    lastTx = tmp.tx; flash = {};
    tmp.tx.forEach(t => { flash[t.from] = (flash[t.from] || 0) - t.amt; flash[t.to] = (flash[t.to] || 0) + t.amt });
    tmp.toast.forEach(t => toast(t[0], t[1]));
    checkMissions(); save(); render();
    if (tmp.doc != null) showDoc(tmp.doc);
    return true;
  }
  function act(name, arg, f) {
    const h = M.act && M.act[name];
    if (!h) { toast('Aksi belum tersedia: ' + name, 'err'); return false }
    return run(X => h(arg, f || {}, X));
  }
  function tick() {
    if (!M.tick) return;
    run(X => { S.mo += 1; M.tick(X) });
  }
  function checkMissions() {
    M.missions.forEach((m, i) => {
      if (!S.done[i]) { let ok = false; try { ok = !!m[1](S.d, S) } catch (e) { } if (ok) { S.done[i] = S.mo; toast('✓ Misi selesai: ' + m[0].replace(/\*\*/g, ''), 'ok') } }
    });
    const n = M.missions.length, k = Object.keys(S.done).length;
    if (k === n && !S.allDone) { S.allDone = true; setTimeout(() => toast('🎉 Semua misi ' + M.name + ' selesai. Cetak laporan transaksi untuk diunggah ke LMS.', 'ok'), 400) }
  }
  const key = m => 'ifl-lab-' + m.id;
  const save = () => put(key(M), S);

  // ---------- render
  function toast(m, k) {
    const box = $('toasts'); if (!box) return;
    const t = document.createElement('div'); t.className = 'toast ' + (k || 'ok'); t.textContent = m; box.appendChild(t);
    while (box.children.length > 4) box.firstElementChild.remove();
    setTimeout(() => t.classList.add('out'), 4200); setTimeout(() => t.remove(), 4700);
  }
  function sideHtml() {
    const groups = [];
    MODELS.forEach(m => { let g = groups.find(x => x[0] === m.grp); if (!g) groups.push(g = [m.grp, []]); g[1].push(m) });
    return groups.map(g => `<div class="sg"><div class="sgt">${esc(g[0])}</div>${g[1].map(m => {
      const st = get(key(m), null), n = m.missions.length, k = st ? Object.keys(st.done || {}).length : 0;
      return `<a href="#${m.id}" class="si${M && m.id === M.id ? ' on' : ''}"><span class="ic">${m.icon}</span><span><b>${esc(m.name)}</b><small>${esc(m.brand)}</small></span><em class="${k === n ? 'full' : ''}">${k}/${n}</em></a>`
    }).join('')}</div>`).join('');
  }
  function accHtml() {
    const parties = [];
    M.acc.forEach(a => { let p = parties.find(x => x[0] === a[2]); if (!p) parties.push(p = [a[2], []]); p[1].push(a) });
    return parties.map(p => `<div class="party"><div class="pty">${esc(p[0])}</div>${p[1].map(a => {
      const f = flash[a[0]], kind = a[4] || 'p';
      return `<div class="acc k-${kind}${f ? (f > 0 ? ' up' : ' dn') : ''}" title="${esc(KIND[kind] || '')}"><span>${esc(a[1])}<small>${esc(KIND[kind] || '')}</small></span><b>${kind === 'x' ? '—' : rp(S.bal[a[0]])}</b>${f ? `<i>${f > 0 ? '+' : '−'}${rp(Math.abs(f)).replace('−', '')}</i>` : ''}</div>`
    }).join('')}</div>`).join('');
  }
  const KIND = { p: 'rekening pribadi', e: 'rekening titipan, bukan milik platform', f: 'dana kelolaan milik peserta/pemodal', c: 'kas perusahaan', s: 'dana sosial', x: 'pihak luar', b: 'aset/kepemilikan' };
  function txHtml(list) {
    return list.length ? list.map(t => `<div class="tx"><span>${esc(accName(t.from))}</span><i>→</i><span>${esc(accName(t.to))}</span><b>${rp(t.amt)}</b>${t.akad ? `<em>${esc(t.akad)}</em>` : ''}<small>${esc(t.ket)}</small></div>`).join('') : '<p class="dim">Belum ada aliran dana pada langkah terakhir.</p>';
  }
  function jrHtml() {
    if (!S.jr.length) return '<p class="dim">Jurnal masih kosong. Lakukan transaksi pertama di layar aplikasi.</p>';
    return `<div class="jw"><table class="jr"><thead><tr><th>#</th><th>Bln</th><th>Dari</th><th>Ke</th><th class="r">Jumlah</th><th>Akad</th><th>Keterangan</th></tr></thead><tbody>${S.jr.slice().reverse().slice(0, 300).map(t =>
      `<tr><td>${t.no}</td><td>${t.mo}</td><td>${esc(accName(t.from))}</td><td>${esc(accName(t.to))}</td><td class="r">${rp(t.amt)}</td><td>${esc(t.akad)}</td><td>${esc(t.ket)}</td></tr>`).join('')}</tbody></table></div>${S.jr.length > 300 ? '<p class="dim">Ditampilkan 300 baris terakhir. Laporan dan CSV memuat semuanya.</p>' : ''}`;
  }
  function render() {
    if (!M) return;
    document.title = M.name + ' · Lab Transaksi Fintech Syariah';
    $('side').innerHTML = sideHtml();
    $('mSel').innerHTML = MODELS.map(m => `<option value="${m.id}"${m.id === M.id ? ' selected' : ''}>${esc(m.grp)} · ${esc(m.name)}</option>`).join('');
    const role = M.roles.find(r => r[0] === S.role) || M.roles[0];
    let view = '';
    try { view = M.view(S.role, S.d, S) } catch (e) { console.error(e); view = H.note('Layar gagal dimuat: ' + esc(e.message), 'warn') }
    const n = M.missions.length, k = Object.keys(S.done).length;
    $('main').innerHTML = `
      <header class="mh">
        <div><div class="eb">${esc(M.grp)} · ${M.icon} ${esc(M.brand)}</div><h1>${esc(M.name)}</h1><p>${md(M.tag)}</p></div>
        <div class="mtools">
          <div class="clock"><small>Waktu simulasi</small><b>Bulan ke-${S.mo}</b></div>
          ${M.tick ? '<button class="btn pri" id="bTick" type="button">⏩ Bulan berikutnya</button>' : ''}
          <button class="btn" id="bRep" type="button">🖨 Laporan</button>
          <button class="btn" id="bCsv" type="button">⬇ CSV jurnal</button>
          <button class="btn ghost" id="bReset" type="button">↺ Ulangi model ini</button>
        </div>
      </header>
      <details class="intro"${S.jr.length ? '' : ' open'}><summary>Cara kerja model bisnis ini</summary><div class="ib">${M.intro}
        <div class="akad">${M.akad.map(a => `<div><b>${esc(a[0])}</b><span>${md(a[1])}</span></div>`).join('')}</div>
        <p class="reg"><b>Dasar hukum:</b> ${M.reg.map(esc).join(' · ')}</p></div></details>
      <div class="grid">
        <section class="colA">
          <div class="roles" role="tablist">${M.roles.map(r => `<button type="button" role="tab" class="rt${r[0] === S.role ? ' on' : ''}" data-role="${r[0]}"><span>${r[2]}</span>${esc(r[1])}</button>`).join('')}</div>
          <div class="phone"><div class="notch"></div><div class="pbarTop"><span>${M.icon} ${esc(M.brand)}</span><span>${esc(role[1])}</span></div><div class="screen" id="screen">${view}</div></div>
          <p class="dim tip">Ganti peran di tab atas untuk melihat transaksi dari sisi pihak lain.</p>
        </section>
        <section class="colB">
          <div class="box"><div class="bt">Aliran dana <small>saldo setiap rekening</small></div><div class="accs">${accHtml()}</div></div>
          <div class="box"><div class="bt">Langkah terakhir</div><div class="say">${S.say || '<p class="dim">Penjelasan setiap transaksi muncul di sini.</p>'}</div><div class="txs">${txHtml(lastTx)}</div></div>
        </section>
        <section class="colC">
          <div class="box"><div class="bt">Misi <small>${k}/${n}</small></div><div class="prog"><i style="width:${n ? k / n * 100 : 0}%"></i></div>
            <ol class="ms">${M.missions.map((m, i) => `<li class="${S.done[i] ? 'ok' : ''}">${md(m[0])}</li>`).join('')}</ol></div>
          <div class="box"><div class="bt">Dokumen <small>${S.docs.length}</small></div>${S.docs.length ? `<div class="docs">${S.docs.map((d, i) => `<button type="button" class="doc" data-doc="${i}">📄 ${esc(d.t)}<small>bulan ${d.mo}</small></button>`).join('')}</div>` : '<p class="dim">Polis, akad, sertifikat, dan bukti bayar akan tersimpan di sini.</p>'}</div>
          <div class="box ${S.vio.length ? 'bad' : ''}"><div class="bt">Catatan kepatuhan <small>${S.vio.length ? S.vio.length + ' pelanggaran' : 'bersih'}</small></div>${S.vio.length ? `<ul class="vio">${S.vio.map(v => `<li><b>Bulan ${v.mo}.</b> ${esc(v.m)}</li>`).join('')}</ul>` : '<p class="dim">Belum ada pelanggaran. Sebagian aksi di aplikasi sengaja menggoda: coba pikirkan dulu sebelum menekan.</p>'}</div>
        </section>
      </div>
      <section class="box jbox"><div class="bt">Jurnal transaksi <small>${S.jr.length} baris</small></div>${jrHtml()}</section>`;
    bindMain();
  }
  function bindMain() {
    const sc = $('screen');
    sc.querySelectorAll('[data-act]').forEach(el => {
      if (el.tagName === 'FORM') el.addEventListener('submit', e => { e.preventDefault(); act(el.dataset.act, el.dataset.arg, formVals(el)) });
      else if (!el.closest('form') || el.type !== 'submit') el.addEventListener('click', e => { e.preventDefault(); const f = el.closest('form'); act(el.dataset.act, el.dataset.arg, f ? formVals(f) : {}) });
    });
    document.querySelectorAll('[data-role]').forEach(b => b.onclick = () => { S.role = b.dataset.role; save(); render() });
    document.querySelectorAll('[data-doc]').forEach(b => b.onclick = () => showDoc(+b.dataset.doc));
    if ($('bTick')) $('bTick').onclick = tick;
    $('bReset').onclick = () => { if ($('bReset').dataset.sure) { S = fresh(M); lastTx = []; flash = {}; save(); render(); toast('Model ' + M.name + ' dimulai ulang.') } else { $('bReset').dataset.sure = 1; $('bReset').textContent = 'Tekan lagi untuk mengulang'; setTimeout(() => { const b = $('bReset'); if (b) { delete b.dataset.sure; b.textContent = '↺ Ulangi model ini' } }, 3000) } };
    $('bRep').onclick = report; $('bCsv').onclick = csv;
  }
  function formVals(f) {
    const o = {};
    Array.from(f.elements).forEach(el => {
      if (!el.name) return;
      if (el.type === 'checkbox') o[el.name] = el.checked;
      else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; else if (!(el.name in o)) o[el.name] = '' }
      else if (el.type === 'number') o[el.name] = el.value === '' ? NaN : Number(el.value);
      else o[el.name] = el.value.trim();
    });
    return o;
  }
  function showDoc(i) {
    const d = S.docs[i]; if (!d) return;
    const v = $('modal'); v.innerHTML = `<div class="mdl" role="dialog" aria-modal="true"><div class="mdh"><b>${esc(d.t)}</b><button type="button" class="btn ghost" id="mdX">✕ Tutup</button></div><div class="mdb doctext">${d.h}</div><div class="mdf"><button type="button" class="btn" id="mdP">🖨 Cetak dokumen</button></div></div>`;
    v.hidden = false; $('mdX').onclick = () => { v.hidden = true }; v.onclick = e => { if (e.target === v) v.hidden = true };
    $('mdP').onclick = () => printHtml(`<h1>${esc(d.t)}</h1><p class="sm">${esc(M.brand)} · Lab Transaksi Fintech Syariah · bulan simulasi ${d.mo}</p>${d.h}`);
  }
  function printHtml(html) {
    const r = $('report'); r.innerHTML = html; document.body.classList.add('printing');
    const done = () => { document.body.classList.remove('printing'); window.removeEventListener('afterprint', done) };
    window.addEventListener('afterprint', done); setTimeout(() => { window.print(); setTimeout(done, 1500) }, 50);
  }
  function reportHtml() {
    const n = M.missions.length, k = Object.keys(S.done).length;
    return `<h1>Laporan Lab Transaksi: ${esc(M.name)}</h1>
      <p class="sm">Learn Islamic Fintech with Tazkia · ${esc(M.brand)} (fiktif) · dicetak ${new Date().toLocaleString('id-ID')}</p>
      <table class="meta"><tr><td>Nama</td><td>${esc(ID.nama || '-')}</td><td>NIM</td><td>${esc(ID.nim || '-')}</td></tr>
      <tr><td>Bulan simulasi</td><td>${S.mo}</td><td>Misi selesai</td><td>${k} dari ${n}</td></tr>
      <tr><td>Jumlah transaksi</td><td>${S.jr.length}</td><td>Pelanggaran</td><td>${S.vio.length}</td></tr></table>
      <h2>Misi</h2><ol>${M.missions.map((m, i) => `<li>${S.done[i] ? '✔' : '✘'} ${md(m[0])}${S.done[i] ? ` <span class="sm">(bulan ${S.done[i]})</span>` : ''}</li>`).join('')}</ol>
      <h2>Akad yang digunakan</h2><ul>${M.akad.map(a => `<li><b>${esc(a[0])}</b>: ${md(a[1])}</li>`).join('')}</ul>
      <h2>Saldo akhir</h2><table class="t"><tr><th>Pihak</th><th>Rekening</th><th>Jenis</th><th class="r">Saldo awal</th><th class="r">Saldo akhir</th></tr>${M.acc.filter(a => a[4] !== 'x').map(a => `<tr><td>${esc(a[2])}</td><td>${esc(a[1])}</td><td>${esc(KIND[a[4] || 'p'])}</td><td class="r">${rp(a[3] || 0)}</td><td class="r">${rp(S.bal[a[0]])}</td></tr>`).join('')}</table>
      <h2>Catatan kepatuhan</h2>${S.vio.length ? `<ul>${S.vio.map(v => `<li>Bulan ${v.mo}: ${esc(v.m)}</li>`).join('')}</ul>` : '<p>Tidak ada pelanggaran.</p>'}
      <h2>Dokumen</h2>${S.docs.length ? S.docs.map(d => `<div class="pdoc"><h3>${esc(d.t)} <span class="sm">(bulan ${d.mo})</span></h3>${d.h}</div>`).join('') : '<p>Belum ada dokumen.</p>'}
      <h2>Jurnal transaksi</h2><table class="t"><tr><th>#</th><th>Bln</th><th>Dari</th><th>Ke</th><th class="r">Jumlah</th><th>Akad</th><th>Keterangan</th></tr>${S.jr.map(t => `<tr><td>${t.no}</td><td>${t.mo}</td><td>${esc(accName(t.from))}</td><td>${esc(accName(t.to))}</td><td class="r">${rp(t.amt)}</td><td>${esc(t.akad)}</td><td>${esc(t.ket)}</td></tr>`).join('')}</table>
      <p class="sm">Semua nama lembaga dan angka dalam simulasi ini fiktif atau ilustratif untuk pembelajaran, kecuali rujukan regulasi dan fatwa.</p>`;
  }
  function report() {
    if (!ID.nama || !ID.nim) { toast('Isi nama dan NIM di kolom atas agar laporan bisa diunggah ke LMS.', 'err'); $('iNama').focus(); return }
    printHtml(reportHtml());
  }
  function csv() {
    const q = s => '"' + String(s).replace(/"/g, '""') + '"';
    const lines = [['no', 'bulan', 'dari', 'ke', 'jumlah', 'akad', 'keterangan'].join(',')].concat(S.jr.map(t => [t.no, t.mo, q(accName(t.from)), q(accName(t.to)), t.amt, q(t.akad), q(t.ket)].join(',')));
    const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'jurnal-' + M.id + (ID.nim ? '-' + ID.nim : '') + '.csv';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 500);
  }

  function open(id) {
    const m = BY[id] || MODELS[0]; M = m; lastTx = []; flash = {};
    $('modal').hidden = true; $('toasts').innerHTML = '';
    const st = get(key(m), null);
    S = st && st.v === 1 && st.bal ? st : fresh(m);
    m.acc.forEach(a => { if (!(a[0] in S.bal)) S.bal[a[0]] = a[3] || 0 });
    render(); window.scrollTo(0, 0);
  }
  function boot() {
    $('iNama').value = ID.nama || ''; $('iNim').value = ID.nim || '';
    const sv = () => { ID.nama = $('iNama').value.trim(); ID.nim = $('iNim').value.trim(); put('ifl-lab-id', ID) };
    $('iNama').oninput = sv; $('iNim').oninput = sv;
    $('mSel').onchange = () => { location.hash = $('mSel').value };
    window.addEventListener('hashchange', () => open(location.hash.slice(1)));
    open(location.hash.slice(1));
  }

  window.LAB = {
    add(m) { MODELS.push(m); BY[m.id] = m },
    boot,
    // kait pengujian otomatis
    get model() { return M }, get state() { return S }, models: () => MODELS.map(m => m.id),
    open(id) { location.hash = id; open(id) }, act, tick, render,
    reset() { S = fresh(M); save(); render() },
    errs: ERRS,
  };
})();
