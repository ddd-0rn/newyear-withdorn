// Decoration only: backdrop, carved details and sparks. Safe to remove.
(() => {
  const q = s => document.querySelector(s), r = (n) => Math.random() * n;
  const stars = n => `<svg class="stars" width="100%" height="100%">${Array.from({ length: n }, (_, i) =>
    `<circle cx="${r(100)}%" cy="${r(75)}%" r="${i % 11 ? .5 + r(.8) : 2}" style="animation-delay:-${r(5)}s"/>`).join("")}</svg>`;
  const column = x => `<g transform="translate(${x})"><path d="M0 90h90v22H78v400h14v30H-2v-30h14V112H0Z"/><path d="M28 120v380M46 120v380M64 120v380" stroke="#0b0e17" stroke-width="5"/></g>`;
  q("#scene").innerHTML = stars(90) + `<i class="fog"></i><i class="fog two"></i>
    <svg class="ruins" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMax slice">${column(5)}${column(905)}
    <path d="M0 560v-60l90-20 60 40 90-12 40 52ZM1000 560v-80l-100 10-40 45-110-8-30 33Z"/></svg><i class="vignette"></i>`;

  const flame = (c, d) => `<path class="f f${c}" d="${d}"/>`;
  document.querySelectorAll(".torch").forEach(t => t.innerHTML = `<svg viewBox="0 0 40 100">
    ${flame(1, "M20 2L27 18 34 30 30 46H10L6 30 15 20Z")}${flame(2, "M25 6L26 20 33 34 30 46H10L7 28 17 24Z")}${flame(3, "M13 5L22 18 33 28 30 46H10L6 34 14 22Z")}
    <path fill="#fff1b0" d="M20 24L27 38 24 46H16L13 38Z"/><path fill="#e09f3e" stroke="#000" stroke-width="2" d="M5 46h30l-6 12H11ZM17 58h6v32h-6ZM9 90h22v8H9Z"/><path stroke="#ffd166" stroke-width="2" d="M7 49h26M17 68h6M17 78h6"/></svg>`);

  q(".seal").innerHTML = `<svg viewBox="-50 -50 100 100" fill="none" stroke="#ffd166" stroke-width="2">
    <circle r="46" fill="#141926" stroke="#8c5a14" stroke-width="7"/><circle r="38" stroke-dasharray="3 5"/><circle r="27"/>
    <path fill="#e09f3e" d="M0-44L7-9 44 0 7 9 0 44-7 9-44 0-7-9Z"/><path d="M-22-22L22 22M22-22L-22 22"/><circle r="7" fill="#4ef2c2"/></svg>`;

  const step = (i) => `<rect x="${36 - i * 12}" y="${i * 14}" width="${388 + i * 24}" height="14" fill="${i % 2 ? "#2b3040" : "#383d4e"}" stroke="#000" stroke-width="2"/>
    <path d="M${37 - i * 12} ${i * 14 + 2}h${386 + i * 24}" stroke="#e09f3e" stroke-width="2"/>`;
  q(".steps").innerHTML = `<svg viewBox="0 0 460 56">${[0, 1, 2, 3].map(step).join("")}
    <path fill="none" stroke="#05070c" stroke-width="2" d="M90 2l8 12-5 9 9 11M350 16l-9 10 6 9-4 12M210 44l12 5 3 7"/>
    <path fill="#4f6b3a" d="M36 14h22v4h-8v4h-6v-4h-8ZM390 28h34v4h-10v6h-8v-6h-16ZM2 52h40v4H2Z"/></svg>`;

  q("#moon").insertAdjacentHTML("afterend", `<svg class="sky" viewBox="0 0 200 40" aria-hidden="true"><path fill="#ffffff14" d="M10 30h20v-6h30v-6h24v6h30v6h30v6H10Z"/><path stroke="#ffd16666" fill="none" d="M110 8l24 10 22-14 30 12"/><path fill="#ffd166" d="M108 6h4v4h-4ZM132 16h4v4h-4ZM154 2h4v4h-4ZM184 14h4v4h-4Z"/></svg>`);

  const sparks = (el, n) => { const b = el.getBoundingClientRect(); FX.burst(b.x + b.width / 2, b.y + b.height / 2, n); };
  q(".doorway").addEventListener("pointerenter", () => sparks(q(".seal"), 18));
  q("#open").addEventListener("click", () => sparks(q(".seal"), 25));
  new MutationObserver(() => {
    const b = q("#open"); b.classList.remove("bad");
    if (q("#msg").textContent && !q("#msg").textContent.startsWith("ดวงจันทร์")) { void b.offsetWidth; b.classList.add("bad"); }
  }).observe(q("#msg"), { childList: true });

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    addEventListener("pointermove", e => {
      q("#scene").style.setProperty("--px", (e.clientX / innerWidth - .5).toFixed(3));
      q("#scene").style.setProperty("--py", (e.clientY / innerHeight - .5).toFixed(3));
    }, { passive: true });
})();

// New Year fireworks: now and then at the gate, a full show when the greeting opens.
(() => {
  const colors = ["#ffd166", "#4ef2c2", "#ff7a59", "#fff4d0", "#e09f3e"];
  const boom = () => !document.hidden && FX.burst(innerWidth * (.1 + Math.random() * .8),
    innerHeight * (.08 + Math.random() * .35), 60, colors[Math.random() * colors.length | 0]);
  const chamber = document.getElementById("chamber");
  const show = n => { for (let i = 0; i < n; i++) setTimeout(boom, i * 380); };
  setInterval(() => chamber.hidden && boom(), 3500);
  new MutationObserver(() => !chamber.hidden && show(14)).observe(chamber, { attributeFilter: ["hidden"] });
  document.getElementById("seal").addEventListener("click", () => show(8));
})();
