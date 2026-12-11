/* Mode kelas simulasi crowdfunding (P2P dan SCF): dashboard dosen/fasilitator dan pemain.
   Disalin dari kelas.js AI Check-Up (versi dengan detak koneksi dan anti-pantulan relay). Transport: broker MQTT publik lewat WebSocket.
   Isi pesan dienkripsi AES-GCM dengan kunci dari kode kelas, dan nama topik di-hash. */
window.CfKelas = (function () {
  'use strict';
  const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  const enc = new TextEncoder(), dec = new TextDecoder();
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const b64 = u => { let s = ''; u.forEach(c => s += String.fromCharCode(c)); return btoa(s) };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  function newCode() { const r = crypto.getRandomValues(new Uint8Array(5)); return [...r].map(x => ALPHA[x % ALPHA.length]).join('') }
  function cleanCode(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) }
  async function sha(t) { return hex(await crypto.subtle.digest('SHA-256', enc.encode(t))) }
  async function keyFor(code) {
    const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('cf-kelas-v1'), iterations: 100000, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function seal(key, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj))));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return b64(out);
  }
  async function open(key, txt) {
    const u = unb64(txt); const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12));
    return JSON.parse(dec.decode(pt));
  }
  function tryBroker(url, ms) {
    return new Promise(res => {
      let c; try { c = window.mqtt.connect(url, { connectTimeout: ms, reconnectPeriod: 3000, clean: true, keepalive: 30 }); c.__url = url } catch (e) { res(null); return }
      const t = setTimeout(() => { try { c.end(true) } catch (e) { } res(null) }, ms + 500);
      c.once('connect', () => { clearTimeout(t); res(c) });
      c.once('error', () => { });
    });
  }

  /* join(code, {role:'host'|'player', findOnly, onCtl, onStatus, onPair, onConn}) -> channel
     host  : membuka kelas di SEMUA broker yang dapat dijangkau, lalu meneruskan (relay) pesan kontrol dan paket pasangan
             antar-broker, sehingga dua gawai yang tersambung ke broker berbeda tetap dapat bertukar paket.
     player: mencari pesan kontrol kelas di tiap broker; menerima kontrol (ctl) dan semua paket pasangan (p/+). */
  async function join(code, h) {
    for (let i = 0; i < 50 && !window.mqtt; i++) await new Promise(r => setTimeout(r, 200));
    if (!window.mqtt) throw new Error('lib');
    code = cleanCode(code); const key = await keyFor(code);
    const base = 'cfkelas/v1/' + (await sha('cf|' + (h.game || '') + '|' + code)).slice(0, 24);
    const hasCtl = c => new Promise(res => {
      // Jangan unsubscribe: subscribe ulang ke topik yang sama tepat setelahnya bisa dilewati pustaka MQTT
      // (topik dianggap masih terdaftar), lalu UNSUBACK datang dan HP tidak lagi menerima pesan kontrol.
      let done = false; const fin = v => { if (!done) { done = true; c.removeListener('message', onm); res(v) } };
      const onm = (t, m) => { if (t === base + '/ctl' && m.length) fin(m) };
      c.on('message', onm); c.subscribe(base + '/ctl', { qos: 1 }); setTimeout(() => fin(false), h.role === 'host' ? 5000 : 9000);
    });
    let clients = [], awal = null;
    if (h.role === 'host') {
      clients = (await Promise.all(BROKERS.map(u => tryBroker(u, 6000)))).filter(Boolean);
      if (!clients.length) throw new Error('net');
      if (h.findOnly) { const f = await Promise.all(clients.map(hasCtl)); if (!f.some(Boolean)) { clients.forEach(c => c.end(true)); throw new Error('notfound') } }
    } else {
      // Banyak HP di satu Wi-Fi kampus berbagi satu IP publik, dan broker publik memperlambat lonjakan koneksi dari satu IP.
      // Karena itu kedua broker dicoba bersamaan, dan percobaan diulang dengan jeda acak sampai sekitar 2 menit.
      // Kode dianggap salah hanya bila broker tersambung dua kali tetapi tidak ada pesan kontrol sesi.
      let kosong = 0;
      for (let round = 0; round < 8 && !clients.length; round++) {
        if (round) await new Promise(r => setTimeout(r, 1500 + Math.random() * 2500 * Math.min(round, 3)));
        h.onTry && h.onTry(round + 1);
        const cs = (await Promise.all(BROKERS.map(u => tryBroker(u, 8000)))).filter(Boolean);
        if (!cs.length) continue;
        const ada = await Promise.all(cs.map(hasCtl));
        // Satu broker per HP supaya jumlah koneksi dari satu IP (Wi-Fi kampus) tidak berlipat;
        // broker cadangan disambung hanya bila broker utama putus lebih dari 8 detik (lihat di bawah)
        const i = ada.findIndex(Boolean);
        if (i >= 0) { clients = [cs[i]]; awal = ada[i]; cs.forEach((c, j) => { if (j !== i) c.end(true) }) }
        else {
          cs.forEach(c => c.end(true));
          // "tidak ditemukan" hanya bila SEMUA broker tersambung dan tak satu pun memuat sesi
          if (cs.length === BROKERS.length && ++kosong >= 2) throw new Error('notfound');
        }
      }
      if (!clients.length) throw new Error('net');
    }
    // Setiap pesan terenkripsi unik (IV acak), jadi isi mentah yang pernah dilihat cukup diproses sekali.
    // Ini mencegah pantulan relay antarbroker menimpa status yang lebih baru dengan status lama.
    const seen = new Set(), lihat = raw => { seen.add(raw); if (seen.size > 4000) seen.delete(seen.values().next().value) };
    const last = {}, milik = new Set();
    const handle = async (t, m, from) => {
      const raw = m.toString();
      if (raw.length) { if (seen.has(raw)) return; lihat(raw) } else { if (last[t] === '') return }
      last[t] = raw;
      const sub = t.slice(base.length + 1);
      // kontrol hanya ditulis pengajar langsung ke semua broker, jadi tidak perlu diteruskan; kanal pasangan diteruskan
      if (h.role === 'host' && clients.length > 1 && sub.startsWith('p/'))
        clients.forEach(c => { if (c !== from) c.publish(t, raw, { qos: 1, retain: true }) });
      if (!raw.length) { if (sub.startsWith('s/') && h.onStatus) h.onStatus(sub.slice(2), null); return }
      let o; try { o = await open(key, raw) } catch (e) { return }
      if (sub === 'ctl' && h.onCtl) h.onCtl(o);
      else if (sub.startsWith('s/') && h.onStatus) h.onStatus(sub.slice(2), o);
      else if (sub.startsWith('p/') && h.onPair) h.onPair(sub.slice(2), o);
    };
    const up = () => clients.some(c => c.connected);
    // catatan sambungan untuk diagnosis (window.__mq), tidak memuat isi pesan
    const catat = (c, e) => { const L = window.__mq = window.__mq || []; L.push(new Date().toISOString().slice(11, 19) + ' ' + (c.__url || '').replace(/^wss:\/\/|:\d+\/mqtt$/g, '') + ' ' + e); if (L.length > 200) L.shift() };
    const pasang = c => {
      c.on('close', () => catat(c, 'close'));
      c.on('error', e => catat(c, 'error ' + (e && e.message)));
      c.on('disconnect', p => catat(c, 'disconnect ' + (p && p.reasonCode)));
      c.on('message', (t, m) => handle(t, m, c));
      c.on('connect', () => { h.onConn && h.onConn(true) });
      c.on('offline', () => { h.onConn && h.onConn(up()) });
      c.on('reconnect', () => { h.onConn && h.onConn(up()) });
      c.subscribe([base + '/ctl', base + '/p/+'].concat(h.role === 'host' ? [base + '/s/+'] : []), { qos: 1 });
    };
    clients.forEach(pasang);
    // Detak jantung: koneksi yang diam ditutup sekitar 50 detik kemudian (pemeriksaan keepalive pustaka MQTT tidak mengirim PINGREQ).
    // Publikasi kecil QoS 1 tiap 15 detik membuat koneksi tidak pernah diam; topik ini tidak dilanggan siapa pun.
    const detak = setInterval(() => { if (tutup) return clearInterval(detak); clients.forEach(c => { if (c.connected) c.publish(base + '/hb', '1', { qos: 1 }) }) }, 15000);
    if (/[?&]debug/.test(location.search)) window.__cl = clients; // hanya untuk diagnosis: ?debug
    if (awal) setTimeout(() => handle(base + '/ctl', awal, clients[0]), 0);
    // Broker yang hilang disambung lagi, lalu semua pesan milik sendiri (kontrol, kanal kecil, atau status) diterbitkan ulang di sana.
    // Pengajar: selalu menjaga kedua broker. Peserta: hanya bila broker yang ada putus lebih dari 8 detik.
    let tutup = false, putusSejak = 0;
    {
      const kurang = () => BROKERS.filter(u => !clients.some(c => c.__url === u));
      const ulang = async () => {
        if (tutup) return;
        putusSejak = up() ? 0 : (putusSejak || Date.now());
        const perlu = h.role === 'host' || (putusSejak && Date.now() - putusSejak > 8000);
        if (perlu) for (const u of kurang()) {
          const c = await tryBroker(u, 8000); if (!c || tutup) { if (c) c.end(true); continue }
          c.__url = u; clients.push(c); pasang(c);
          milik.forEach(t => { if (last[t] != null) c.publish(t, last[t], { qos: 1, retain: true }) });
        }
        if (!tutup) setTimeout(ulang, h.role === 'host' ? 10000 : 3000);
      };
      setTimeout(ulang, 3000);
    }
    const pub = async (path, obj, retain) => { const raw = obj === null ? '' : await seal(key, obj); if (raw) lihat(raw); last[base + '/' + path] = raw; milik.add(base + '/' + path); clients.forEach(c => c.publish(base + '/' + path, raw, { qos: 1, retain: !!retain })) };
    return {
      code, brokers: clients.length, get up() { return up() }, get url() { return clients.map(c => (c.__url || '').replace(/^wss:\/\/|:\d+\/mqtt$/g, '') + (c.connected ? '' : '(putus)')).join(',') },
      setCtl: o => pub('ctl', o, true),
      setStatus: (id, o) => pub('s/' + id, o, true),
      setPair: (k, o) => pub('p/' + k, o, true),
      clear: id => pub('s/' + id, null, true),
      clearPair: k => pub('p/' + k, null, true),
      close: () => { tutup = true; clients.forEach(c => c.end()) },
    };
  }
  return { newCode, cleanCode, join, sha };
})();
