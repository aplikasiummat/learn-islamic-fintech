/* Efek AI Check-Up: bunyi (disintesis dengan WebAudio, tanpa berkas), getar, dan konfeti.
   Bunyi baru bisa diputar setelah ketukan pertama pengguna, jadi panggil Efek.buka() dari sebuah klik. */
window.Efek = (function () {
  'use strict';
  let ctx = null, nyala = true;
  try { nyala = localStorage.getItem('aicek.suara') !== '0' } catch (e) { }
  function buka() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume() } catch (e) { } }
  function nada(f, dur, tipe, vol, mulai, keF) {
    if (!nyala || !ctx) return;
    const t = ctx.currentTime + (mulai || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipe || 'sine'; o.frequency.setValueAtTime(f, t); if (keF) o.frequency.exponentialRampToValueAtTime(keF, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .15, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .05);
  }
  function desis(dur, vol, mulai, hp) {
    if (!nyala || !ctx) return;
    const t = ctx.currentTime + (mulai || 0), n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 800;
    s.buffer = b; g.gain.value = vol || .12; s.connect(f).connect(g).connect(ctx.destination); s.start(t);
  }
  const getar = p => { try { if (nyala && navigator.vibrate) navigator.vibrate(p) } catch (e) { } };
  const E = {
    buka,
    get nyala() { return nyala },
    atur(v) { nyala = v; try { localStorage.setItem('aicek.suara', v ? '1' : '0') } catch (e) { } if (v) { buka(); E.tap() } },
    tap() { nada(720, .07, 'triangle', .12); getar(12) },
    // pilihan check-up: nada naik untuk jawaban "bergantung AI", nada hangat untuk jawaban "mandiri"
    pilih(v) { if (v >= 2) { nada(880, .07, 'square', .05); nada(1320, .09, 'square', .05, .06) } else { nada(392, .09, 'triangle', .14); nada(523, .12, 'triangle', .12, .07) } getar(15) },
    tonggak() { [659, 784, 988].forEach((f, i) => nada(f, .12, 'triangle', .11, i * .07)); getar([20, 40, 20]) },
    hasil() { [523, 659, 784, 1047, 1319].forEach((f, i) => nada(f, .22, 'triangle', .13, i * .09)); desis(.5, .05, .4, 3000); getar([30, 60, 30, 60, 80]) },
    gong() { nada(110, 1.4, 'sine', .25); nada(220, 1, 'sine', .12); nada(330, .7, 'triangle', .05); getar([60, 40, 60]) },
    vs() { desis(.25, .12, 0, 1500); nada(160, .35, 'sawtooth', .08, 0, 60); nada(90, .5, 'sine', .25, .05) ; getar(80) },
    tik(akhir) { nada(akhir ? 1200 : 900, .05, 'square', .06); if (akhir) getar(25) },
    menang() { [523, 659, 784].forEach((f, i) => nada(f, .14, 'square', .07, i * .08)); nada(1047, .5, 'triangle', .14, .26); getar([40, 50, 40, 50, 120]) },
    kalah() { [392, 330, 262].forEach((f, i) => nada(f, .22, 'triangle', .12, i * .14)); getar(250) },
    pop() { nada(600 + Math.random() * 500, .06, 'sine', .08, 0, 1400) },
    whoosh() { desis(.45, .1, 0, 600) },
    drum(det) { for (let i = 0; i < det * 14; i++) desis(.05, .06 + i / (det * 14) * .1, i / 14, 200) },
    fanfare() { [[523, 0], [523, .15], [523, .3], [659, .45], [784, .75], [659, 1.0], [784, 1.15], [1047, 1.4]].forEach(([f, t]) => { nada(f, .3, 'square', .07, t); nada(f / 2, .3, 'triangle', .08, t) }); desis(1.2, .06, 1.4, 4000); getar([80, 60, 80, 60, 200]) },
    konfeti(n, warna) {
      let c = document.getElementById('konfeti');
      if (!c) { c = document.createElement('canvas'); c.id = 'konfeti'; c.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:20'; document.body.appendChild(c) }
      const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
      const W = warna || ['#f3d58a', '#e2b552', '#38d6ff', '#5fd08a', '#ffffff', '#8f8bff'];
      const bit = [...Array(n || 160)].map(() => ({ x: c.width / 2 + (Math.random() - .5) * 80, y: c.height * .45, vx: (Math.random() - .5) * 16, vy: -6 - Math.random() * 12, r: 4 + Math.random() * 6, a: Math.random() * 6, c: W[Math.floor(Math.random() * W.length)] }));
      let f = 0; cancelAnimationFrame(E._raf);
      (function jalan() { x.clearRect(0, 0, c.width, c.height); bit.forEach(b => { b.vy += .35; b.vx *= .99; b.x += b.vx; b.y += b.vy; b.a += .15; x.fillStyle = b.c; x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.fillRect(-b.r / 2, -b.r / 2, b.r, b.r * 1.6); x.restore() }); if (++f < 200) E._raf = requestAnimationFrame(jalan); else x.clearRect(0, 0, c.width, c.height) })();
    },
  };
  // tombol suara di bilah atas, bila ada
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('suara'); if (!b) return;
    const set = () => b.textContent = nyala ? '🔊' : '🔇'; set();
    b.onclick = () => { E.atur(!nyala); set() };
  });
  document.addEventListener('pointerdown', buka, { once: true });
  return E;
})();
