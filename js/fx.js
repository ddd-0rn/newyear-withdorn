
// THE SECRET TEMPLE — Optimized FX
// Ambient embers, unlock burst and synthesized sound.

window.FX = (() => {
  const canvas = document.getElementById("fx");
  const g = canvas.getContext("2d");

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PARTICLES_ENABLED = false;
  // Performance settings
  const FPS = 30;
  const FRAME_TIME = 1000 / FPS;
  const MAX_PARTICLES = 140;
  const MAX_BURST = 35;
  const MAX_DPR = 1.5;

  let width = innerWidth;
  let height = innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

  function size() {
    width = innerWidth;
    height = innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  addEventListener("resize", size, { passive: true });
  size();

  const make = () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - .5) * .3,
    vy: -.2 - Math.random() * .4,
    life: Infinity,
    ambient: true
  });

  let bits = Array.from({ length: 35 }, make);

  // Particle burst
  function burst(
    x = width / 2,
    y = height / 2,
    n = 90,
    c = "#ffe08a"
  ) {
    if (!PARTICLES_ENABLED || still) return;
  
    n = Math.min(Math.max(0, Math.floor(n)), MAX_BURST);

    for (let i = 0; i < n; i++) {
      // Keep the particle count under control.
      if (bits.length >= MAX_PARTICLES) {
        const index = bits.findIndex(p => !p.ambient);

        if (index !== -1) {
          bits.splice(index, 1);
        } else {
          break;
        }
      }

      bits.push({
        c,
        x,
        y,
        vx: (Math.random() - .5) * 9,
        vy: (Math.random() - .6) * 9,
        life: 65,
        ambient: false
      });
    }

    start();
  }

  // Animation loop
  let raf = 0;
  let lastFrame = 0;

  function draw(now) {
    raf = 0;

    if (document.hidden) return;

    if (now - lastFrame < FRAME_TIME) {
      raf = requestAnimationFrame(draw);
      return;
    }

    const delta = lastFrame
      ? Math.min((now - lastFrame) / (1000 / 60), 2)
      : 1;

    lastFrame = now;

    g.clearRect(0, 0, width, height);

    const alive = [];

    for (const p of bits) {
      p.x += p.vx * delta;
      p.y += p.vy * delta;

      if (p.y < 0) {
        p.y = height;
        p.x = Math.random() * width;
      }

      if (!p.ambient) {
        p.life -= delta;

        if (p.life <= 0) continue;
      }

      g.fillStyle = p.c || "#f2b84b88";

      const px = Math.floor(p.x / 2) * 2;
      const py = Math.floor(p.y / 2) * 2;

      g.fillRect(px, py, 4, 4);

      alive.push(p);
    }

    bits = alive;

    raf = requestAnimationFrame(draw);
  }

  function start() {
    if (still || document.hidden || raf) return;

    lastFrame = 0;
    raf = requestAnimationFrame(draw);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      lastFrame = 0;
    } else {
      start();
    }
  });

  if (!still) start();
  else {
    g.clearRect(0, 0, width, height);

    for (const p of bits) {
      g.fillStyle = p.c || "#f2b84b88";
      g.fillRect(p.x, p.y, 4, 4);
    }
  }

  // Sound system
  let ctx, on = false, hum;

  function tone(
    freq,
    at = 0,
    len = .3,
    vol = .08,
    type = "square"
  ) {
    if (!on) return;

    const o = ctx.createOscillator();
    const v = ctx.createGain();
    const t = ctx.currentTime + at;

    o.type = type;
    o.frequency.value = freq;

    v.gain.setValueAtTime(vol, t);
    v.gain.exponentialRampToValueAtTime(.001, t + len);

    o.connect(v).connect(ctx.destination);

    o.start(t);
    o.stop(t + len);
  }

  function toggle() {
    on = !on;

    ctx ||= new (
      window.AudioContext ||
      window.webkitAudioContext
    )();

    ctx.resume();

    clearInterval(hum);

    if (on) {
      const drone = () => tone(82, 0, 4, .05, "triangle");

      drone();
      hum = setInterval(drone, 3500);
    }

    return on;
  }

  const unlock = () => {
    tone(55, 0, 1.6, .15, "sawtooth");

    [392, 523, 659, 784].forEach((f, i) => {
      tone(f, .8 + i * .18, .6);
    });
  };

  return {
    burst,
    toggle,
    unlock,
    tone
  };
})();
