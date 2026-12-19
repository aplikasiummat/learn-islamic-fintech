/* Lab Transaksi Fintech Syariah
   Mesin: buku besar, jurnal, dokumen akad, misi per peran, penilaian keputusan,
   mode lawan komputer (peran lain dijalankan bot) dan mode role play kelompok (ruang lewat cf/kelas.js).
   Setiap model bisnis mendaftar lewat LAB.add({...}) di berkas m-*.js. */
(function () {
  'use strict';
  const MODELS = [], BY = {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rp = n => (n < 0 ? '−' : '') + 'Rp' + Math.round(Math.abs(n)).toLocaleString('id-ID');
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const plain = s => String(s).replace(/\*\*/g, '');
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch (e) { return d } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } };
  const $ = id => document.getElementById(id);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const KAT = { platform: 'Platform', pengaju: 'Pengaju', pendana: 'Pendana' };

  // ---------- helper tampilan layar aplikasi (dipakai model)
  const H = {
    esc, rp, md,
    pct: (n, d = 1) => (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('id-ID') + '%',
    jt: n => 'Rp' + (Math.round(n / 1e5) / 10).toLocaleString('id-ID') + ' jt',
    btn: (label, act, arg, cls) => `<button type="button" class="pb ${cls || ''}" data-act="${act}"${arg != null ? ` data-arg="${esc(arg)}"` : ''}>${label}</button>`,
    form: (act, inner, submit, arg, cls) => `<form class="pf" data-act="${act}"${arg != null ? ` data-arg="${esc(arg)}"` : ''}>${inner}<button type="submit" class="pb ${cls || 'pri'}">${submit}</button></form>`,
    num: (name, label, val, o) => { o = o || {}; return `<label class="fl"><span>${label}</span><input type="number" name="${name}" value="${val}" ${o.min != null ? `min="${o.min}"` : ''} ${o.max != null ? `max="${o.max}"` : ''} step="${o.step || 1}" inputmode="numeric" required>${o.hint ? `<small>${o.hint}</small>` : ''}</label>` },
    txt: (name, label, val, o) => { o = o || {}; return `<label class="fl"><span>${label}</span><input type="text" name="${name}" value="${esc(val || '')}" ${o.req === false ? '' : 'required'}>${o.hint ? `<small>${o.hint}</small>` : ''}</label>` },
    sel: (name, label, opts, val, hint) => `<label class="fl"><span>${label}</span><select name="${name}">${opts.map(o => `<option value="${esc(o[0])}"${String(o[0]) === String(val) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>${hint ? `<small>${hint}</small>` : ''}</label>`,
    chk: (name, label, on) => `<label class="ck"><input type="checkbox" name="${name}"${on ? ' checked' : ''}><span>${label}</span></label>`,
    radio: (name, opts, val) => `<div class="rd">${opts.map(o => `<label class="rdo"><input type="radio" name="${name}" value="${esc(o[0])}"${String(o[0]) === String(val) ? ' checked' : ''}><span><b>${o[1]}</b>${o[2] ? `<small>${o[2]}</small>` : ''}</span></label>`).join('')}</div>`,
    kv: rows => `<dl class="kv">${rows.filter(Boolean).map(r => `<dt>${r[0]}</dt><dd${r[2] ? ` class="${r[2]}"` : ''}>${r[1]}</dd>`).join('')}</dl>`,
    card: (inner, cls) => `<div class="pc ${cls || ''}">${inner}</div>`,
    h: (t, sub) => `<div class="ph"><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</div>`,
    note: (html, cls) => `<div class="pn ${cls || 'info'}">${html}</div>`,
    row: (...x) => `<div class="prow">${x.join('')}</div>`,
    bar: (v, max, label) => `<div class="pbar"><i style="width:${Math.max(0, Math.min(100, max ? v / max * 100 : 0))}%"></i></div>${label ? `<small class="dim">${label}</small>` : ''}`,
    tbl: (head, rows) => `<div class="ptw"><table class="pt"><thead><tr>${head.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    empty: t => `<div class="pe">${t}</div>`,
  };
  window.H = H;

  function rnd(S) { let t = (S.seed = (S.seed + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

  let M = null, S = null, flash = {}, lastTx = [], busy = false, view = null, accOpen = !(window.innerWidth < 900);
  const ERRS = [];
  const ID = get('ifl-lab-id', { nama: '', nim: '' });
  const PID = get('ifl-lab-pid', null) || (() => { const p = Math.random().toString(36).slice(2, 10); put('ifl-lab-pid', p); return p })();
  const OPT = { fast: false, seed: null };

  function fresh(m) {
    const s = { v: 2, mo: 1, bal: {}, jr: [], vio: [], docs: [], done: {}, seed: OPT.seed != null ? OPT.seed : (Date.now() % 100000) + 7, say: '', feed: [], sc: {}, mode: null, me: null };
    m.acc.forEach(a => { s.bal[a[0]] = a[3] || 0 });
    s.d = m.init ? m.init(() => rnd(s)) : {};
    return s;
  }
  const acc = id => M.acc.find(a => a[0] === id);
  const accName = id => { const a = acc(id); return a ? a[1] : id };
  const roleOf = id => M.roles.find(r => r.id === id);
  const katLabel = r => r.katLabel || KAT[r.kat];

  // ---------- ruang role play
  const R = { on: false, host: false, ch: null, code: '', seats: {}, last: {}, q: [], seq: 0, my: null, want: null, conn: '' };
  const myRole = () => S.mode === 'solo' ? S.me : S.mode === 'room' ? R.my : null;
  const isBot = r => S.mode === 'solo' ? r !== S.me : S.mode === 'room' ? (R.host && !R.seats[r]) : false;
  const whoIs = r => S.mode === 'solo' ? (r === S.me ? 'Kamu' : 'Komputer') : S.mode === 'room' ? (R.seats[r] ? (R.seats[r].pid === PID ? 'Kamu' : R.seats[r].n) : 'Komputer') : '';

  function api(tmp, actor, bot) {
    return {
      get d() { return S.d }, get S() { return S }, get mo() { return S.mo }, actor, bot,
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
      say(html) { S.say = html; S.sayBy = actor },
      toast(m, k) { tmp.toast.push([m, k || 'ok']) },
      vio(code, msg) { if (!S.vio.some(v => v.c === code)) S.vio.push({ c: code, m: msg, mo: S.mo, r: actor }); tmp.toast.push([(bot ? 'Komputer sebagai ' + ((roleOf(actor) || {}).label || '') + ' melanggar: ' : 'Pelanggaran: ') + msg, 'err']) },
      nilai(ok, msg, role) { const r = role || actor; if (!r) return; const s = S.sc[r] = S.sc[r] || { g: 0, b: 0, log: [] }; ok ? s.g++ : s.b++; s.log.push({ ok, m: msg, mo: S.mo }); if (!bot) tmp.toast.push([(ok ? 'Keputusan tepat. ' : 'Keputusan kurang tepat. ') + msg, ok ? 'ok' : 'err']) },
      doc(title, html) { S.docs.push({ t: title, h: html, mo: S.mo }); tmp.doc = S.docs.length - 1 },
      go(scr, role) { S.d.scr = S.d.scr || {}; S.d.scr[role || actor] = scr },
      rnd: () => rnd(S),
      fail(m) { throw new Error(m) },
    };
  }

  function apply(fn, actor, bot, quiet) {
    const snap = JSON.stringify(S), tmp = { tx: [], toast: [], doc: null };
    try { fn(api(tmp, actor, bot)) } catch (e) { S = JSON.parse(snap); ERRS.push((actor || 'tick') + ': ' + (e.message || String(e))); if (!quiet && !bot) toast(e.message || String(e), 'err'); if (!(e instanceof Error)) console.error(e); return false }
    lastTx = tmp.tx; flash = {};
    tmp.tx.forEach(t => { flash[t.from] = (flash[t.from] || 0) - t.amt; flash[t.to] = (flash[t.to] || 0) + t.amt });
    if (!quiet) tmp.toast.forEach(t => toast(t[0], t[1]));
    checkMissions(quiet);
    if (tmp.doc != null && !bot && !quiet) setTimeout(() => showDoc(tmp.doc), 50);
    return true;
  }
  function owner(name) { const o = M.own && M.own[name]; return o == null ? null : [].concat(o) }
  function doAct(name, arg, f, actor, opt) {
    opt = opt || {};
    const h = M.act && M.act[name];
    if (!h) { ERRS.push('aksi tidak dikenal ' + name); return false }
    const o = owner(name);
    if (o && !o.includes(actor)) { const msg = 'Aksi ini milik peran ' + o.map(r => (roleOf(r) || {}).label).join('/') + '.'; ERRS.push(msg); if (!opt.quiet) toast(msg, 'err'); return false }
    const ok = apply(X => h(arg, f || {}, X), actor, !!opt.bot, opt.quiet);
    if (ok && (opt.bot || opt.remote)) {
      S.feed.push({ mo: S.mo, r: actor, who: opt.bot ? 'Komputer' : opt.who, t: opt.text || (M.ket && M.ket[name]) || name });
      if (S.feed.length > 80) S.feed.shift();
    }
    return ok;
  }
  const attKey = () => 'ifl-lab-att-' + M.id;
  const atts = () => get(attKey(), []);
  function archive() {
    if (!S || !S.mode || S.mode === 'room' && !R.host) return;
    const rs = S.mode === 'solo' ? [S.me] : M.roles.map(r => r.id).filter(r => R.seats[r] && R.seats[r].pid === PID);
    if (!S.jr.length && !Object.keys(S.done).length) return;
    const L = atts(); rs.forEach(r => { const k = skor(r); L.push({ n: L.filter(x => x.r === r).length + 1, r, mode: S.mode, sc: k.total, misi: k.misi + '/' + k.nMisi, kep: k.g + '/' + (k.g + k.b), v: k.v, mo: S.mo, t: Date.now() }) });
    put(attKey(), L.slice(-60));
  }
  const attNo = r => atts().filter(x => x.r === r).length + 1;
  const best = r => Math.max(0, ...atts().filter(x => x.r === r).map(x => x.sc));
  const save = () => { if (M && S && !(S.mode === 'room' && !R.host)) put('ifl-lab2-' + M.id, S) };

  // ---------- aksi manusia
  async function act(name, arg, f) {
    if (busy) { toast('Tunggu, pihak lain sedang bertindak.', 'err'); return false }
    if (!S.mode) { toast('Pilih peran dulu.', 'err'); return false }
    const me = myRole();
    if (!me) { toast('Ambil kursi peran dulu untuk bertindak.', 'err'); return false }
    if (S.mode === 'room' && !R.host) { roomSend({ a: name, g: arg, f }); return true }
    const ok = doAct(name, arg, f, me);
    save(); render(); broadcast();
    if (ok) await runBots();
    return ok;
  }
  async function tick() {
    if (!M.tick || busy || !S.mode) return;
    if (S.mode === 'room' && !R.host) { toast('Waktu dimajukan oleh pembuat ruang.', 'err'); return }
    apply(X => { S.mo += 1; M.tick(X) }, null, true);
    save(); render(); broadcast();
    await runBots();
  }
  // ---------- bot
  function botMove(r, baik) { const f = M.bot && M.bot[r]; if (!f) return null; const d = baik && M.baik ? Object.assign({}, S.d, M.baik) : S.d; try { return f(d, S, { rnd: () => rnd(S), bal: id => S.bal[id], mo: S.mo }) } catch (e) { console.error(e); return null } }
  async function runBots() {
    if (busy || !S.mode) return; busy = true;
    try {
      const tried = {};
      for (let step = 0; step < 40; step++) {
        let moved = false;
        for (const r of M.roles) {
          if (!isBot(r.id)) continue;
          const mv = botMove(r.id); if (!mv) continue;
          const k = r.id + JSON.stringify(mv.slice(0, 3)) + S.jr.length + S.mo;
          if (tried[k]) continue; tried[k] = 1;
          setBusy(r);
          if (!OPT.fast) await wait(700);
          const ok = doAct(mv[0], mv[1], mv[2] || {}, r.id, { bot: true, text: mv[3] });
          if (!ok) continue;
          moved = true; save(); render(); broadcast(); break;
        }
        if (!moved) break;
      }
    } finally { busy = false; setBusy(null) }
  }
  function setBusy(r) { const b = $('busy'); if (!b) return; b.hidden = !r; if (r) b.textContent = 'Komputer sebagai ' + r.label + ' sedang bertindak…' }

  function checkMissions(quiet) {
    M.missions.forEach((m, i) => {
      if (!S.done[i]) { let ok = false; try { ok = !!m[1](S.d, S) } catch (e) { } if (ok) { S.done[i] = S.mo; if (!quiet && m[2] === myRole()) toast('Misi selesai: ' + plain(m[0]), 'ok') } }
    });
  }
  function skor(r) {
    const ms = M.missions.map((m, i) => [m, i]).filter(x => x[0][2] === r), md_ = ms.filter(x => S.done[x[1]]).length;
    const sc = S.sc[r] || { g: 0, b: 0, log: [] }, kep = sc.g + sc.b ? sc.g / (sc.g + sc.b) : 1;
    const v = S.vio.filter(x => x.r === r).length;
    const a = ms.length ? md_ / ms.length : 1, total = Math.round(a * 50 + kep * 30 + Math.max(0, 20 - 10 * v));
    return { total, misi: md_, nMisi: ms.length, g: sc.g, b: sc.b, v, log: sc.log };
  }

  // ---------- render
  function toast(m, k) {
    const box = $('toasts'); if (!box) return;
    const t = document.createElement('div'); t.className = 'toast ' + (k || 'ok'); t.textContent = m; box.appendChild(t);
    while (box.children.length > 4) box.firstElementChild.remove();
    setTimeout(() => t.classList.add('out'), 4500); setTimeout(() => t.remove(), 5000);
  }
  function sideHtml() {
    const groups = [];
    MODELS.forEach(m => { let g = groups.find(x => x[0] === m.grp); if (!g) groups.push(g = [m.grp, []]); g[1].push(m) });
    return groups.map(g => `<div class="sg"><div class="sgt">${esc(g[0])}</div>${g[1].map(m => {
      const st = get('ifl-lab2-' + m.id, null), me = st && st.mode === 'solo' && st.me, mi = me ? m.missions.map((x, i) => [x, i]).filter(x => x[0][2] === me) : [], k = me ? mi.filter(x => st.done && st.done[x[1]]).length : 0;
      return `<a href="#${m.id}" class="si${M && m.id === M.id ? ' on' : ''}"><span class="ic">${m.code}</span><span><b>${esc(m.name)}</b><small>${esc(m.brand)}</small></span><em class="${me && k === mi.length ? 'full' : ''}">${me ? k + '/' + mi.length : ''}</em></a>`
    }).join('')}</div>`).join('');
  }
  const KIND = { p: 'rekening pribadi', e: 'rekening titipan, bukan milik platform', f: 'dana kelolaan milik peserta/pemodal', c: 'kas lembaga', s: 'dana sosial', x: 'pihak luar' };
  function accHtml() {
    const parties = [];
    M.acc.forEach(a => { let p = parties.find(x => x[0] === a[2]); if (!p) parties.push(p = [a[2], []]); p[1].push(a) });
    return parties.map(p => `<div class="party"><div class="pty">${esc(p[0])}</div>${p[1].map(a => {
      const f = flash[a[0]], kind = a[4] || 'p';
      return `<div class="acc k-${kind}${f ? (f > 0 ? ' up' : ' dn') : ''}"><span>${esc(a[1])}<small>${esc(KIND[kind] || '')}</small></span><b>${kind === 'x' ? '—' : rp(S.bal[a[0]])}</b>${f ? `<i>${f > 0 ? '+' : '−'}${rp(Math.abs(f)).replace('−', '')}</i>` : ''}</div>`
    }).join('')}</div>`).join('');
  }
  function txHtml(list) {
    return list.length ? list.map(t => `<div class="tx"><span>${esc(accName(t.from))}</span><i>→</i><span>${esc(accName(t.to))}</span><b>${rp(t.amt)}</b>${t.akad ? `<em>${esc(t.akad)}</em>` : ''}<small>${esc(t.ket)}</small></div>`).join('') : '<p class="dim">Belum ada aliran dana pada langkah terakhir.</p>';
  }
  function jrHtml() {
    if (!S.jr.length) return '<p class="dim">Jurnal masih kosong.</p>';
    return `<div class="jw"><table class="jr"><thead><tr><th>#</th><th>Bln</th><th>Dari</th><th>Ke</th><th class="r">Jumlah</th><th>Akad</th><th>Keterangan</th></tr></thead><tbody>${S.jr.slice().reverse().slice(0, 300).map(t =>
      `<tr><td>${t.no}</td><td>${t.mo}</td><td>${esc(accName(t.from))}</td><td>${esc(accName(t.to))}</td><td class="r">${rp(t.amt)}</td><td>${esc(t.akad)}</td><td>${esc(t.ket)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function startHtml() {
    return `<section class="start">
      <div class="box"><div class="bt">Main Lawan Komputer</div><p class="dim">Pilih satu peran. Peran lainnya dijalankan komputer, dan komputer tidak selalu berlaku benar. Setiap keputusanmu dinilai.</p>
        <div class="rcards">${M.roles.map(r => `<div class="rc k-${r.kat}"><div class="rk">${esc(katLabel(r))}</div><b>${esc(r.label)}</b><p>${esc(r.tugas)}</p><button type="button" class="btn pri" data-solo="${r.id}">Main sebagai ${esc(katLabel(r))}</button></div>`).join('')}</div></div>
      ${atts().length ? `<div class="box"><div class="bt">Riwayat Percobaan</div>${histHtml(null)}</div>` : ''}
      <div class="box"><div class="bt">Role Play Kelompok</div><p class="dim">Satu perangkat membuat ruang dan menampilkan kodenya. Anggota kelompok bergabung dari HP masing-masing, lalu mengambil kursi Platform, Pengaju, atau Pendana. Kursi yang kosong dijalankan komputer.</p>
        <div class="roomrow"><button type="button" class="btn pri" id="bRoomNew">Buat ruang</button><span class="dim">atau</span><input id="iRoom" maxlength="8" placeholder="Kode ruang" autocapitalize="characters"><button type="button" class="btn" id="bRoomJoin">Gabung</button></div><p class="err" id="roomErr"></p></div>
    </section>`;
  }
  function seatsHtml() {
    if (S.mode !== 'room') return '';
    return `<div class="box room"><div class="bt">Ruang ${esc(R.code)} <small>${esc(R.conn)}</small></div>
      <div class="roomgrid"><div><div class="code">${esc(R.code)}</div><p class="dim">Buka Lab Transaksi, pilih Role Play Kelompok, lalu masukkan kode ini${R.host ? ' atau pindai QR' : ''}.</p>${R.host ? '<div id="qr"></div>' : ''}</div>
      <div class="seats">${M.roles.map(r => { const s = R.seats[r.id]; return `<div class="seat k-${r.kat}"><span class="rk">${esc(katLabel(r))}</span><b>${esc(r.label)}</b><small>${s ? esc(s.n) + (s.pid === PID ? ' (kamu)' : '') : 'Komputer'}</small>${!s ? `<button type="button" class="btn sm" data-seat="${r.id}">Ambil kursi</button>` : ''}</div>` }).join('')}</div></div></div>`;
  }
  function rapHtml() {
    const rs = S.mode === 'room' ? M.roles.map(r => r.id) : [S.me];
    return rs.map(r => { const k = skor(r), ro = roleOf(r); return `<div class="rap${r === myRole() ? ' mine' : ''}"><div><small>${esc(katLabel(ro))} · ${esc(whoIs(r))}</small><b>${esc(ro.label)}</b><span class="dim">misi ${k.misi}/${k.nMisi} · keputusan tepat ${k.g}/${k.g + k.b} · pelanggaran ${k.v}${S.mode === 'solo' ? ' · percobaan ke-' + attNo(r) + (best(r) ? ' · terbaik sebelumnya ' + best(r) : '') : ''}</span></div><strong>${k.total}</strong></div>` }).join('') + histHtml(S.mode === 'solo' ? S.me : null);
  }
  function histHtml(r) {
    const L = atts().filter(x => !r || x.r === r).slice(-8).reverse();
    return L.length ? `<details class="hist"><summary>Riwayat percobaan (${atts().filter(x => !r || x.r === r).length})</summary><table class="pt"><tr><th>Ke</th><th>Peran</th><th>Nilai</th><th>Misi</th></tr>${L.map(x => `<tr><td>${x.n}</td><td>${esc((roleOf(x.r) || {}).label || x.r)}</td><td>${x.sc}</td><td>${x.misi}</td></tr>`).join('')}</table></details>` : '';
  }
  function render() {
    if (!M || !S) return;
    document.title = M.name + ' · Lab Transaksi Fintech Syariah';
    $('side').innerHTML = sideHtml();
    $('mSel').innerHTML = MODELS.map(m => `<option value="${m.id}"${m.id === M.id ? ' selected' : ''}>${esc(m.grp)} · ${esc(m.name)}</option>`).join('');
    const intro = `<details class="intro"${S.mode ? '' : ' open'}><summary>Cara Kerja Model Bisnis</summary><div class="ib">${M.intro}
        <div class="akad">${M.akad.map(a => `<div><b>${esc(a[0])}</b><span>${md(a[1])}</span></div>`).join('')}</div>
        <p class="reg"><b>Dasar hukum:</b> ${M.reg.map(esc).join(' · ')}</p></div></details>`;
    const head = `<header class="mh">
        <div><div class="eb">${esc(M.grp)} · ${esc(M.brand)}</div><h1>${esc(M.name)}</h1><p>${md(M.tag)}</p></div>
        ${S.mode ? `<div class="mtools">
          <div class="clock"><small>Waktu simulasi</small><b>Bulan ke-${S.mo}</b></div>
          ${M.tick && !(S.mode === 'room' && !R.host) ? '<button class="btn pri" id="bTick" type="button">Bulan berikutnya</button>' : ''}
          <button class="btn" id="bRep" type="button">Laporan</button>
          <button class="btn" id="bCsv" type="button">CSV jurnal</button>
          ${S.mode === 'solo' ? '<button class="btn" id="bRetake" type="button">Main lagi (retake)</button>' : ''}
          <button class="btn ghost" id="bReset" type="button">${S.mode === 'room' ? 'Keluar ruang' : 'Ganti peran'}</button>
        </div>` : ''}
      </header>`;
    if (!S.mode) { $('main').innerHTML = head + intro + startHtml(); bindStart(); return }
    const me = myRole();
    if (!view || !roleOf(view)) view = me || M.roles[0].id;
    const vr = roleOf(view), ctrl = view === me;
    let scr = '';
    try { scr = M.view(view, S.d, S) } catch (e) { console.error(e); scr = H.note('Layar gagal dimuat: ' + esc(e.message), 'warn') }
    const order = M.roles.map(r => r.id).sort((a, b) => (b === me) - (a === me));
    $('main').innerHTML = head + `
      <div class="who">${me ? `Kamu memegang peran <b>${esc(katLabel(roleOf(me)))}: ${esc(roleOf(me).label)}</b>. ${S.mode === 'solo' ? 'Peran lain dijalankan komputer.' : 'Kursi kosong dijalankan komputer.'}` : 'Kamu pengamat di ruang ini. Ambil kursi untuk ikut bertindak.'} <span id="busy" class="busy" hidden></span></div>
      ${seatsHtml()}${intro}
      <div class="grid">
        <section class="colA">
          <div class="roles" role="tablist">${M.roles.map(r => `<button type="button" role="tab" class="rt k-${r.kat}${r.id === view ? ' on' : ''}" data-view="${r.id}"><small>${esc(katLabel(r))} · ${esc(whoIs(r.id))}</small>${esc(r.label)}</button>`).join('')}</div>
          <div class="phone"><div class="notch"></div><div class="pbarTop"><span>${esc(M.brand)}</span><span>${vr.label === M.brand ? esc(katLabel(vr)) : esc(vr.label)}</span></div>
            ${ctrl ? '' : `<div class="ro-note">Layar ini dijalankan ${esc(whoIs(view))}. Kamu hanya melihat.</div>`}
            ${ctrl && S.say && S.sayBy === me ? `<div class="say-m">${S.say}</div>` : ''}<div class="screen${ctrl ? '' : ' ro'}" id="screen">${scr}</div></div>
        </section>
        <section class="colB">
          <details class="box fold" id="foldAcc"${accOpen ? ' open' : ''}><summary class="bt">Aliran Dana <small>saldo setiap rekening</small></summary><div class="accs">${accHtml()}</div></details>
          <div class="box"><div class="bt">Langkah Terakhir</div><div class="say">${S.say || '<p class="dim">Penjelasan setiap transaksi muncul di sini.</p>'}</div><div class="txs">${txHtml(lastTx)}</div></div>
          <div class="box"><div class="bt">Tindakan Pihak Lain</div>${S.feed.length ? `<ol class="feed">${S.feed.slice(-12).reverse().map(x => `<li><small>Bulan ${x.mo} · ${esc(x.who)} sebagai ${esc((roleOf(x.r) || {}).label || x.r)}</small>${esc(x.t)}</li>`).join('')}</ol>` : '<p class="dim">Belum ada.</p>'}</div>
        </section>
        <section class="colC">
          <div class="box"><div class="bt">Rapor</div>${rapHtml()}</div>
          <div class="box"><div class="bt">Misi</div>${order.map(r => `<div class="mg${r === me ? ' mine' : ''}"><div class="mgt">${esc(katLabel(roleOf(r)))} · ${esc(whoIs(r))}</div><ol class="ms">${M.missions.map((m, i) => [m, i]).filter(x => x[0][2] === r).map(x => `<li class="${S.done[x[1]] ? 'ok' : ''}">${md(x[0][0])}</li>`).join('')}</ol></div>`).join('')}</div>
          <div class="box"><div class="bt">Dokumen <small>${S.docs.length}</small></div>${S.docs.length ? `<div class="docs">${S.docs.map((d, i) => `<button type="button" class="doc" data-doc="${i}">${esc(d.t)}<small>bulan ${d.mo}</small></button>`).join('')}</div>` : '<p class="dim">Polis, akad, sertifikat, dan bukti bayar tersimpan di sini.</p>'}</div>
          <div class="box ${S.vio.length ? 'bad' : ''}"><div class="bt">Catatan Kepatuhan <small>${S.vio.length ? S.vio.length + ' pelanggaran' : 'bersih'}</small></div>${S.vio.length ? `<ul class="vio">${S.vio.map(v => `<li><b>Bulan ${v.mo}, ${esc((roleOf(v.r) || { label: 'sistem' }).label)}.</b> ${esc(v.m)}</li>`).join('')}</ul>` : '<p class="dim">Belum ada pelanggaran.</p>'}</div>
        </section>
      </div>
      <section class="box jbox"><div class="bt">Jurnal Transaksi <small>${S.jr.length} baris</small></div>${jrHtml()}</section>`;
    bindMain(ctrl);
    if (R.host && $('qr') && window.QRCode) { try { new QRCode($('qr'), { text: location.href.split('#')[0].split('?')[0] + '?ruang=' + R.code + '#' + M.id, width: 128, height: 128 }) } catch (e) { } }
  }
  function bindStart() {
    document.querySelectorAll('[data-solo]').forEach(b => b.onclick = () => startSolo(b.dataset.solo));
    $('bRoomNew').onclick = roomCreate;
    $('bRoomJoin').onclick = () => roomJoin($('iRoom').value);
    const q = new URLSearchParams(location.search).get('ruang'); if (q && !$('iRoom').value) $('iRoom').value = q;
  }
  function bindMain(ctrl) {
    const sc = $('screen');
    if (ctrl) sc.querySelectorAll('[data-act]').forEach(el => {
      if (el.tagName === 'FORM') el.addEventListener('submit', e => { e.preventDefault(); act(el.dataset.act, el.dataset.arg, formVals(el)) });
      else el.addEventListener('click', e => { e.preventDefault(); const f = el.closest('form'); act(el.dataset.act, el.dataset.arg, f ? formVals(f) : {}) });
    });
    else sc.querySelectorAll('button,input,select,textarea').forEach(el => { el.disabled = true });
    document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { view = b.dataset.view; render() });
    if ($('foldAcc')) $('foldAcc').ontoggle = () => { accOpen = $('foldAcc').open };
    document.querySelectorAll('[data-doc]').forEach(b => b.onclick = () => showDoc(+b.dataset.doc));
    document.querySelectorAll('[data-seat]').forEach(b => b.onclick = () => roomSeat(b.dataset.seat));
    if ($('bTick')) $('bTick').onclick = tick;
    $('bReset').onclick = () => {
      const b = $('bReset');
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tekan lagi untuk memulai ulang'; setTimeout(() => { const x = $('bReset'); if (x) { delete x.dataset.sure; x.textContent = S.mode === 'room' ? 'Keluar ruang' : 'Ganti peran' } }, 3000); return }
      archive(); roomLeave(); S = fresh(M); lastTx = []; flash = {}; view = null; save(); render();
    };
    if ($('bRetake')) $('bRetake').onclick = () => {
      const b = $('bRetake');
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tekan lagi: nilai ini disimpan, lalu mulai ulang'; setTimeout(() => { const x = $('bRetake'); if (x) { delete x.dataset.sure; x.textContent = 'Main lagi (retake)' } }, 3000); return }
      const r = S.me; archive(); toast('Percobaan disimpan. Percobaan ke-' + attNo(r) + ' dimulai.'); startSolo(r);
    };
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
    const v = $('modal'); v.innerHTML = `<div class="mdl" role="dialog" aria-modal="true"><div class="mdh"><b>${esc(d.t)}</b><button type="button" class="btn ghost" id="mdX">Tutup</button></div><div class="mdb doctext">${d.h}</div><div class="mdf"><button type="button" class="btn" id="mdP">Cetak dokumen</button></div></div>`;
    v.hidden = false; $('mdX').onclick = () => { v.hidden = true }; v.onclick = e => { if (e.target === v) v.hidden = true };
    $('mdP').onclick = () => printHtml(`<h1>${esc(d.t)}</h1><p class="sm">${esc(M.brand)} · Lab Transaksi Fintech Syariah · bulan simulasi ${d.mo}</p>${d.h}`);
  }
  function printHtml(html) {
    const r = $('report'); r.innerHTML = html; document.body.classList.add('printing');
    const done = () => { document.body.classList.remove('printing'); window.removeEventListener('afterprint', done) };
    window.addEventListener('afterprint', done); setTimeout(() => { window.print(); setTimeout(done, 1500) }, 50);
  }
  function reportHtml() {
    const me = myRole(), rs = S.mode === 'room' ? M.roles.map(r => r.id) : [me];
    return `<h1>Laporan Lab Transaksi: ${esc(M.name)}</h1>
      <p class="sm">Learn Islamic Fintech with Tazkia · ${esc(M.brand)} (fiktif) · dicetak ${new Date().toLocaleString('id-ID')}</p>
      <table class="meta"><tr><td>Nama</td><td>${esc(ID.nama || '-')}</td><td>NIM</td><td>${esc(ID.nim || '-')}</td></tr>
      <tr><td>Mode</td><td>${S.mode === 'room' ? 'Role play kelompok, ruang ' + esc(R.code) : 'Lawan komputer'}</td><td>Peran</td><td>${me ? esc(katLabel(roleOf(me)) + ': ' + roleOf(me).label) : 'Pengamat'}</td></tr>
      <tr><td>Bulan simulasi</td><td>${S.mo}</td><td>Percobaan ke-</td><td>${me ? attNo(me) : '-'}</td></tr></table>
      <h2>Rapor</h2><table class="t"><tr><th>Peran</th><th>Dimainkan</th><th class="r">Nilai</th><th>Misi</th><th>Keputusan tepat</th><th>Pelanggaran</th></tr>${rs.map(r => { const k = skor(r); return `<tr><td>${esc(roleOf(r).label)}</td><td>${esc(whoIs(r))}</td><td class="r">${k.total}</td><td>${k.misi}/${k.nMisi}</td><td>${k.g}/${k.g + k.b}</td><td>${k.v}</td></tr>` }).join('')}</table>
      <p class="sm">Nilai = 50% misi peran + 30% ketepatan keputusan + 20% kepatuhan (dikurangi 10 per pelanggaran).</p>
      ${rs.map(r => { const k = skor(r); return k.log.length ? `<h3>Catatan Keputusan ${esc(roleOf(r).label)}</h3><ul>${k.log.map(l => `<li>Bulan ${l.mo}: ${l.ok ? 'tepat' : 'kurang tepat'}. ${esc(l.m)}</li>`).join('')}</ul>` : '' }).join('')}
      ${atts().length ? `<h2>Riwayat Percobaan</h2><table class="t"><tr><th>Ke</th><th>Peran</th><th>Mode</th><th class="r">Nilai</th><th>Misi</th><th>Keputusan tepat</th><th>Pelanggaran</th><th>Waktu</th></tr>${atts().map(x => `<tr><td>${x.n}</td><td>${esc((roleOf(x.r) || {}).label || x.r)}</td><td>${x.mode === 'room' ? 'Kelompok' : 'Lawan komputer'}</td><td class="r">${x.sc}</td><td>${x.misi}</td><td>${x.kep}</td><td>${x.v}</td><td>${new Date(x.t).toLocaleString('id-ID')}</td></tr>`).join('')}</table><p class="sm">Percobaan yang sedang berjalan tercantum pada tabel Rapor di atas.</p>` : ''}
      <h2>Misi</h2><ol>${M.missions.map((m, i) => `<li>${S.done[i] ? '✔' : '✘'} [${esc(roleOf(m[2]).label)}] ${md(m[0])}</li>`).join('')}</ol>
      <h2>Akad</h2><ul>${M.akad.map(a => `<li><b>${esc(a[0])}</b>: ${md(a[1])}</li>`).join('')}</ul>
      <h2>Tindakan Pihak Lain</h2>${S.feed.length ? `<ul>${S.feed.map(x => `<li>Bulan ${x.mo}, ${esc(x.who)} sebagai ${esc((roleOf(x.r) || {}).label || x.r)}: ${esc(x.t)}</li>`).join('')}</ul>` : '<p>-</p>'}
      <h2>Saldo Akhir</h2><table class="t"><tr><th>Pihak</th><th>Rekening</th><th class="r">Awal</th><th class="r">Akhir</th></tr>${M.acc.filter(a => a[4] !== 'x').map(a => `<tr><td>${esc(a[2])}</td><td>${esc(a[1])}</td><td class="r">${rp(a[3] || 0)}</td><td class="r">${rp(S.bal[a[0]])}</td></tr>`).join('')}</table>
      <h2>Catatan Kepatuhan</h2>${S.vio.length ? `<ul>${S.vio.map(v => `<li>Bulan ${v.mo}, ${esc((roleOf(v.r) || { label: 'sistem' }).label)}: ${esc(v.m)}</li>`).join('')}</ul>` : '<p>Tidak ada pelanggaran.</p>'}
      <h2>Dokumen</h2>${S.docs.length ? S.docs.map(d => `<div class="pdoc"><h3>${esc(d.t)} <span class="sm">(bulan ${d.mo})</span></h3>${d.h}</div>`).join('') : '<p>Belum ada dokumen.</p>'}
      <h2>Jurnal Transaksi</h2><table class="t"><tr><th>#</th><th>Bln</th><th>Dari</th><th>Ke</th><th class="r">Jumlah</th><th>Akad</th><th>Keterangan</th></tr>${S.jr.map(t => `<tr><td>${t.no}</td><td>${t.mo}</td><td>${esc(accName(t.from))}</td><td>${esc(accName(t.to))}</td><td class="r">${rp(t.amt)}</td><td>${esc(t.akad)}</td><td>${esc(t.ket)}</td></tr>`).join('')}</table>
      <p class="sm">Nama lembaga dan angka dalam simulasi ini fiktif atau ilustratif, kecuali rujukan regulasi dan fatwa.</p>`;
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

  // ---------- mode lawan komputer
  async function startSolo(r) {
    roomLeave(); S = fresh(M); S.mode = 'solo'; S.me = r; view = r; lastTx = []; flash = {};
    save(); render(); await runBots();
  }

  // ---------- mode ruang (role play kelompok)
  async function roomCreate() {
    if (!window.CfKelas) { $('roomErr').textContent = 'Modul ruang belum termuat. Periksa internet lalu muat ulang.'; return }
    $('roomErr').textContent = 'Membuat ruang…';
    const code = window.CfKelas.newCode();
    try { R.ch = await window.CfKelas.join(code, { role: 'host', game: 'lab', onStatus: (p, o) => roomStatus(p, o), onConn: u => { R.conn = u ? 'tersambung' : 'menyambung ulang' } }) }
    catch (e) { $('roomErr').textContent = 'Tidak dapat tersambung ke server ruang. Coba lagi.'; return }
    S = fresh(M); S.mode = 'room'; Object.assign(R, { on: true, host: true, code, seats: {}, last: {}, my: null, conn: 'tersambung' });
    view = M.roles[0].id; save(); broadcast(); render();
  }
  let bcT = null;
  function broadcast() {
    if (!(S && S.mode === 'room' && R.host && R.ch)) return;
    clearTimeout(bcT); bcT = setTimeout(() => { R.ch.setCtl({ model: M.id, seats: R.seats, t: Date.now() }); R.ch.setPair('st', { m: M.id, S, seats: R.seats, t: Date.now() }) }, OPT.fast ? 0 : 150);
  }
  const qStatus = []; let qBusy = false;
  async function roomStatus(pid, o) {
    qStatus.push([pid, o]); if (qBusy) return; qBusy = true;
    try {
      while (qStatus.length) {
        const [p, x] = qStatus.shift(); if (!x || !R.host) continue;
        while (busy) await wait(100);
        let changed = false;
        if (x.want && roleOf(x.want) && (!R.seats[x.want] || R.seats[x.want].pid === p)) {
          Object.keys(R.seats).forEach(k => { if (R.seats[k].pid === p && k !== x.want) delete R.seats[k] });
          if (!R.seats[x.want]) { R.seats[x.want] = { pid: p, n: x.n || 'Peserta' }; changed = true }
        }
        const seat = Object.keys(R.seats).find(k => R.seats[k].pid === p);
        for (const it of (x.q || [])) {
          if (it.s <= (R.last[p] || 0)) continue; R.last[p] = it.s;
          if (!seat) continue;
          doAct(it.a, it.g, it.f, seat, { remote: true, who: R.seats[seat].n, quiet: true }); changed = true;
        }
        if (changed) { save(); render(); broadcast(); await runBots() }
      }
    } finally { qBusy = false }
  }
  async function roomJoin(code) {
    if (!window.CfKelas) { $('roomErr').textContent = 'Modul ruang belum termuat. Periksa internet lalu muat ulang.'; return }
    code = window.CfKelas.cleanCode(code);
    if (code.length < 4) { $('roomErr').textContent = 'Isi kode ruang.'; return }
    $('roomErr').textContent = 'Mencari ruang…';
    const sync = () => { R.my = Object.keys(R.seats).find(k => R.seats[k].pid === PID) || null; if (R.my && R.want === R.my) R.want = null };
    try {
      R.ch = await window.CfKelas.join(code, {
        role: 'player', game: 'lab',
        onCtl: o => { if (!o) return; if (o.model && BY[o.model] && (!M || M.id !== o.model)) { M = BY[o.model]; history.replaceState(null, '', '#' + o.model) } R.seats = o.seats || {}; sync(); if (S && S.mode === 'room') render() },
        onPair: (k, o) => { if (k !== 'st' || !o || !o.S) return; if (o.m && BY[o.m]) M = BY[o.m]; S = o.S; S.mode = 'room'; R.seats = o.seats || {}; sync(); lastTx = S.jr.slice(-3); flash = {}; if (!view || !roleOf(view)) view = R.my || M.roles[0].id; render() },
        onConn: u => { R.conn = u ? 'tersambung' : 'menyambung ulang' },
      });
    } catch (e) { $('roomErr').textContent = e.message === 'notfound' ? 'Ruang tidak ditemukan. Periksa kodenya.' : 'Tidak dapat tersambung ke server ruang.'; return }
    Object.assign(R, { on: true, host: false, code, q: [], seq: 0, conn: 'tersambung' });
    if (!S || S.mode !== 'room') { S = fresh(M); S.mode = 'room' }
    render(); roomPush();
  }
  function roomPush() { if (!R.ch || R.host) return; R.ch.setStatus(PID, { n: ID.nama || 'Peserta', nim: ID.nim || '', want: R.want || R.my || null, q: R.q.slice(-30), t: Date.now() }) }
  function roomSeat(r) {
    if (R.host) { Object.keys(R.seats).forEach(k => { if (R.seats[k].pid === PID) delete R.seats[k] }); R.seats[r] = { pid: PID, n: ID.nama || 'Pembuat ruang' }; R.my = r; view = r; save(); render(); broadcast(); return }
    R.want = r; view = r; roomPush(); toast('Meminta kursi ' + roleOf(r).label + '…');
  }
  function roomSend(it) { R.q.push(Object.assign({ s: ++R.seq }, it)); roomPush(); toast('Terkirim. Menunggu ruang memproses…') }
  function roomLeave() { if (R.ch) { try { R.ch.close() } catch (e) { } } Object.assign(R, { on: false, host: false, ch: null, code: '', seats: {}, my: null, want: null }) }

  function open(id) {
    const m = BY[id] || MODELS[0];
    if (R.on && M && m.id !== M.id) roomLeave();
    M = m; lastTx = []; flash = {}; view = null;
    $('modal').hidden = true; $('toasts').innerHTML = '';
    const st = get('ifl-lab2-' + m.id, null);
    S = st && st.v === 2 && st.bal ? st : fresh(m);
    if (S.mode === 'room') S.mode = null;
    m.acc.forEach(a => { if (!(a[0] in S.bal)) S.bal[a[0]] = a[3] || 0 });
    render(); window.scrollTo(0, 0);
    if (S.mode === 'solo') runBots();
  }
  function boot() {
    $('iNama').value = ID.nama || ''; $('iNim').value = ID.nim || '';
    const sv = () => { ID.nama = $('iNama').value.trim(); ID.nim = $('iNim').value.trim(); put('ifl-lab-id', ID) };
    $('iNama').oninput = sv; $('iNim').oninput = sv;
    $('mSel').onchange = () => { location.hash = $('mSel').value };
    window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (!M || id !== M.id) { if (R.on && !R.host) return; open(id) } });
    open(location.hash.slice(1));
  }

  window.LAB = {
    add(m) { MODELS.push(m); BY[m.id] = m },
    boot,
    // kait pengujian otomatis
    get model() { return M }, get state() { return S }, get room() { return R }, models: () => MODELS.map(m => m.id),
    open(id) { location.hash = id; open(id) }, act, tick, render, runBots, startSolo, skor, botMove,
    roomCreate, roomJoin, roomSeat, pid: PID,
    reset() { roomLeave(); S = fresh(M); save(); render() }, archive, atts,
    errs: ERRS, set fast(v) { OPT.fast = !!v }, set seed(v) { OPT.seed = v }, get busy() { return busy },
  };
})();
