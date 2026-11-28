/* Keamanan pesan AI Check-Up.
   Kode sesi tampil di layar, jadi siapa pun di ruangan bisa ikut menerbitkan pesan ke broker.
   Karena itu setiap pesan ditandatangani ECDSA P-256:
   - pesan kontrol (ctl) ditandatangani dashboard; HP mengunci kunci publik dashboard pertama yang ia terima (trust on first use);
   - status peserta ditandatangani HP peserta; dashboard mengunci kunci publik pertama per id peserta.
   Pesan dengan tanda tangan salah atau kunci berbeda diabaikan. */
window.Aman = (function () {
  'use strict';
  const enc = new TextEncoder(), ALG = { name: 'ECDSA', namedCurve: 'P-256' }, SIG = { name: 'ECDSA', hash: 'SHA-256' };
  const b64 = u => { let s = ''; u.forEach(c => s += String.fromCharCode(c)); return btoa(s) };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function kunci(nama) {
    try {
      const j = JSON.parse(localStorage.getItem(nama) || 'null');
      if (j && j.priv && j.pub) return { priv: await crypto.subtle.importKey('jwk', j.priv, ALG, false, ['sign']), pub: j.pub };
    } catch (e) { }
    const kp = await crypto.subtle.generateKey(ALG, true, ['sign', 'verify']);
    const priv = await crypto.subtle.exportKey('jwk', kp.privateKey), pj = await crypto.subtle.exportKey('jwk', kp.publicKey), pub = pj.x + '.' + pj.y;
    try { localStorage.setItem(nama, JSON.stringify({ priv, pub })) } catch (e) { }
    return { priv: kp.privateKey, pub };
  }
  async function tanda(k, obj) {
    const p = JSON.stringify(obj), s = await crypto.subtle.sign(SIG, k.priv, enc.encode(p));
    return { p, k: k.pub, s: b64(new Uint8Array(s)) };
  }
  const cache = new Map();
  // mengembalikan { o: objek, pk: kunci publik } atau null bila tidak sah
  async function periksa(m) {
    if (!m || typeof m.p !== 'string' || typeof m.k !== 'string' || typeof m.s !== 'string' || m.p.length > 300000 || m.k.length > 200) return null;
    let key = cache.get(m.k);
    if (!key) {
      const [x, y] = m.k.split('.');
      try { key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x, y, ext: true }, ALG, false, ['verify']) } catch (e) { return null }
      if (cache.size > 2000) cache.clear(); cache.set(m.k, key);
    }
    let ok = false; try { ok = await crypto.subtle.verify(SIG, key, unb64(m.s), enc.encode(m.p)) } catch (e) { }
    if (!ok) return null;
    try { return { o: JSON.parse(m.p), pk: m.k } } catch (e) { return null }
  }
  return { kunci, tanda, periksa };
})();
