// Shared lighting maths for the tehnii concepts.
window.L = {
  // Colour temperature (Kelvin) to RGB, after Tanner Helland's fit of the blackbody curve.
  kelvin(K) {
    const t = K / 100, c = v => Math.max(0, Math.min(255, Math.round(v)));
    const r = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332;
    const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -0.0755;
    const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
    return [c(r), c(g), c(b)];
  },
  rgba(K, a = 1) { const [r, g, b] = L.kelvin(K); return `rgba(${r},${g},${b},${a})`; },
  // A filament dims warmer: brightness 0..1 to Kelvin (warm-dim, like incandescent).
  dimK(b) { return 1700 + 1000 * Math.sqrt(Math.max(0, b)); },
  // Switch-on curve over t = 0..1: fast rise, two small mains flickers, settles.
  warm(t) {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let b = 1 - (1 - t) ** 3;
    if (t > .1 && t < .16) b *= .3;
    if (t > .24 && t < .28) b *= .65;
    return b;
  },
  // Radial light pool with inverse-square-like falloff that reaches zero at R (no hard edge, no banding ring).
  pool(ctx, x, y, R, K, I = 1, sx = 1, sy = 1, core = .12) {
    if (I <= 0 || R <= 0) return;
    const [r, g, b] = L.kelvin(K), gr = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
    for (let i = 0; i <= 16; i++) {
      const f = i / 16, a = I * (1 / (1 + (f / core) ** 2)) * (1 - f * f) ** 2;
      gr.addColorStop(f, `rgba(${r},${g},${b},${Math.min(1, a)})`);
    }
    ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
    ctx.fillStyle = gr; ctx.fillRect(-R, -R, 2 * R, 2 * R); ctx.restore();
  },
  // Canvas sized to its box at device pixel ratio (capped at 2 for phones).
  fit(cv) {
    const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const ctx = cv.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); return { ctx, w, h };
  },
  still: matchMedia('(prefers-reduced-motion: reduce)').matches,
  load(src) { return new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); },
};
// Static film grain over the page: breaks up gradient banding on 8-bit phone screens.
{
  const c = document.createElement('canvas'); c.width = c.height = 160;
  const x = c.getContext('2d'), d = x.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 22; }
  x.putImageData(d, 0, 0);
  document.documentElement.style.setProperty('--grain', `url(${c.toDataURL()})`);
}
