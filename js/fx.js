// Ambient embers, unlock burst and synthesized sound.
window.FX = (() => {
  const canvas = document.getElementById("fx"), g = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const size = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  addEventListener("resize", size); size();
  const make = () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    vx: (Math.random() - .5) * .3, vy: -.2 - Math.random() * .4, life: Infinity });
  let bits = Array.from({ length: 35 }, make);
  function burst(x = innerWidth / 2, y = innerHeight / 2, n = 90, c = "#ffe08a") {
    if (still) return;
    for (let i = 0; i < n; i++) bits.push({ c, x, y,
      vx: (Math.random() - .5) * 9, vy: (Math.random() - .6) * 9, life: 100 });
  }
  (function draw() {
    g.clearRect(0, 0, canvas.width, canvas.height);
    bits = bits.filter(p => p.life-- > 0);
    for (const p of bits) {
      p.x += p.vx; p.y += p.vy;
      if (p.y < 0) { p.y = canvas.height; p.x = Math.random() * canvas.width; }
      g.fillStyle = p.c || "#f2b84b88";
      g.fillRect(p.x & ~1, p.y & ~1, 4, 4);
    }
    if (!still) requestAnimationFrame(draw);
  })();
  let ctx, on = false, hum;
  function tone(freq, at = 0, len = .3, vol = .08, type = "square") {
    if (!on) return;
    const o = ctx.createOscillator(), v = ctx.createGain(), t = ctx.currentTime + at;
    o.type = type; o.frequency.value = freq;
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + len);
  }
  function toggle() {
    on = !on;
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    clearInterval(hum);
    if (on) { const drone = () => tone(82, 0, 4, .05, "triangle"); drone(); hum = setInterval(drone, 3500); }
    return on;
  }
  const unlock = () => { tone(55, 0, 1.6, .15, "sawtooth"); [392, 523, 659, 784].forEach((f, i) => tone(f, .8 + i * .18, .6)); };
  return { burst, toggle, unlock, tone };
})();
