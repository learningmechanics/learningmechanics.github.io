// Interactive version of the Section 3.2.1 figure: f*(x) = g(<x,u>) with g = tanh.
// Panel (a): heatmap of f*; drag the u arrow (direction and length).
// Panel (b) (display only): contributions x f*(x), weighted by the Gaussian density, and their
// average E[x f*(x)] = E[g'(<x,u>)] u (Stein's lemma), recomputed as u moves.
(function () {
  const root = document.getElementById('stein-widget');
  if (!root) return;

  const BLUE = [61, 111, 176];
  const WHITE = [247, 247, 247];
  const RED = [196, 80, 74];
  const INK = '#222';
  const MUTED = '#777';
  const FONT = "Georgia, 'Times New Roman', serif";

  const U_MIN = 0.4;
  const U_MAX = 2.6;
  let u = [1.13, 0.65]; // |u| ≈ 1.3, matching the original static figure

  const g = Math.tanh;
  const gPrime = (z) => 1 - Math.tanh(z) ** 2;
  const f = (x1, x2) => g(x1 * u[0] + x2 * u[1]);

  // E[g'(z)] for z ~ N(0, s^2), by quadrature on a fine grid.
  function expectedGPrime(s) {
    let total = 0;
    const h = 0.01;
    for (let t = -7; t <= 7; t += h) total += Math.exp(-t * t / 2) * gPrime(s * t);
    return (total * h) / Math.sqrt(2 * Math.PI);
  }

  function lerpColor(v) {
    // v in [-1, 1]: blue -> white -> red
    const a = Math.min(1, Math.abs(v));
    const end = v < 0 ? BLUE : RED;
    return [0, 1, 2].map((k) => Math.round(WHITE[k] + (end[k] - WHITE[k]) * a));
  }

  // ---------- canvas plumbing ----------

  function makePanel(canvas, extent, padRight = 10) {
    const panel = { canvas, ctx: canvas.getContext('2d'), extent, size: 0, pad: { l: 38, r: padRight, t: 8, b: 34 } };
    panel.toPx = (x, y) => {
      const { l, t } = panel.pad;
      const w = panel.size - panel.pad.l - panel.pad.r;
      return [l + ((x + extent) / (2 * extent)) * w, t + ((extent - y) / (2 * extent)) * w];
    };
    panel.toData = (px, py) => {
      const { l, t } = panel.pad;
      const w = panel.size - panel.pad.l - panel.pad.r;
      return [((px - l) / w) * 2 * extent - extent, extent - ((py - t) / w) * 2 * extent];
    };
    return panel;
  }

  function resize(panel) {
    const dpr = window.devicePixelRatio || 1;
    const cssW = panel.canvas.clientWidth;
    const plotW = cssW - panel.pad.l - panel.pad.r;
    const cssH = plotW + panel.pad.t + panel.pad.b;
    panel.size = cssW;
    panel.cssH = cssH;
    panel.canvas.style.height = cssH + 'px';
    panel.canvas.width = Math.round(cssW * dpr);
    panel.canvas.height = Math.round(cssH * dpr);
    panel.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawAxes(panel, ticks) {
    const { ctx, extent } = panel;
    const [x0, y0] = panel.toPx(-extent, extent);
    const [x1, y1] = panel.toPx(extent, -extent);
    ctx.save();
    ctx.strokeStyle = '#bbb';
    ctx.lineWidth = 1;
    ctx.strokeRect(x0 + 0.5, y0 + 0.5, x1 - x0 - 1, y1 - y0 - 1);
    ctx.fillStyle = MUTED;
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const t of ticks) {
      const [px] = panel.toPx(t, 0);
      ctx.fillText(t < 0 ? '−' + Math.abs(t) : String(t), px, y1 + 5);
    }
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const t of ticks) {
      const [, py] = panel.toPx(0, t);
      ctx.fillText(t < 0 ? '−' + Math.abs(t) : String(t), x0 - 6, py);
    }
    ctx.font = `italic 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('x₁', (x0 + x1) / 2, y1 + 18);
    ctx.save();
    ctx.translate(x0 - 28, (y0 + y1) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textBaseline = 'middle';
    ctx.fillText('x₂', 0, 0);
    ctx.restore();
    ctx.restore();
  }

  function clipToPlot(panel) {
    const { ctx, extent } = panel;
    const [x0, y0] = panel.toPx(-extent, extent);
    const [x1, y1] = panel.toPx(extent, -extent);
    ctx.beginPath();
    ctx.rect(x0, y0, x1 - x0, y1 - y0);
    ctx.clip();
  }

  function arrow(ctx, ax, ay, bx, by, { color, width, head }) {
    const ang = Math.atan2(by - ay, bx - ax);
    const len = Math.hypot(bx - ax, by - ay);
    const h = Math.min(head, len * 0.6);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx - Math.cos(ang) * h * 0.7, by - Math.sin(ang) * h * 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - h * Math.cos(ang - 0.42), by - h * Math.sin(ang - 0.42));
    ctx.lineTo(bx - h * Math.cos(ang + 0.42), by - h * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
  }

  // ---------- panel (a): heatmap of f* ----------

  const target = makePanel(root.querySelector('[data-panel="target"]'), 3, 68); // room for the colorbar
  const heat = document.createElement('canvas');
  const HEAT_RES = 220;
  heat.width = heat.height = HEAT_RES;
  const heatCtx = heat.getContext('2d');
  const heatImg = heatCtx.createImageData(HEAT_RES, HEAT_RES);

  function drawTarget() {
    const p = target;
    const { ctx, extent } = p;
    ctx.clearRect(0, 0, p.size, p.cssH);

    for (let j = 0; j < HEAT_RES; j++) {
      const y = extent - ((j + 0.5) / HEAT_RES) * 2 * extent;
      for (let i = 0; i < HEAT_RES; i++) {
        const x = ((i + 0.5) / HEAT_RES) * 2 * extent - extent;
        const [r, gg, b] = lerpColor(f(x, y));
        const k = 4 * (j * HEAT_RES + i);
        heatImg.data[k] = r;
        heatImg.data[k + 1] = gg;
        heatImg.data[k + 2] = b;
        heatImg.data[k + 3] = 255;
      }
    }
    heatCtx.putImageData(heatImg, 0, 0);

    const [x0, y0] = p.toPx(-extent, extent);
    const [x1, y1] = p.toPx(extent, -extent);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(heat, x0, y0, x1 - x0, y1 - y0);

    // Level sets of f* are lines orthogonal to u: <x, u/|u|> = atanh(c) / |u|.
    clipToPlot(p);
    const norm = Math.hypot(u[0], u[1]);
    const uh = [u[0] / norm, u[1] / norm];
    const perp = [-uh[1], uh[0]];
    ctx.strokeStyle = 'rgba(0,0,0,0.13)';
    ctx.lineWidth = 1;
    for (const c of [-0.9, -0.6, -0.3, 0.3, 0.6, 0.9]) {
      const s = Math.atanh(c) / norm;
      const a = p.toPx(s * uh[0] - 10 * perp[0], s * uh[1] - 10 * perp[1]);
      const b = p.toPx(s * uh[0] + 10 * perp[0], s * uh[1] + 10 * perp[1]);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }

    const [ox, oy] = p.toPx(0, 0);
    const [tx, ty] = p.toPx(u[0], u[1]);
    arrow(ctx, ox, oy, tx, ty, { color: INK, width: 2.5, head: 12 });
    // drag handle
    ctx.beginPath();
    ctx.arc(tx, ty, dragging === target ? 8 : 6, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.font = `bold italic 17px ${FONT}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('u', tx + uh[0] * 18 + perp[0] * 10, ty - uh[1] * 18 - perp[1] * 10);
    ctx.restore();

    drawAxes(p, [-2, 0, 2]);
    drawColorbar(p);
  }

  // Colorbar legend for f*(x), to the right of the heatmap.
  function drawColorbar(p) {
    const { ctx, extent } = p;
    const [, top] = p.toPx(-extent, extent);
    const [right, bottom] = p.toPx(extent, -extent);
    const x = right + 12;
    const w = 12;
    const grad = ctx.createLinearGradient(0, top, 0, bottom);
    for (let k = 0; k <= 20; k++) {
      const [r, gg, b] = lerpColor(1 - k / 10);
      grad.addColorStop(k / 20, `rgb(${r},${gg},${b})`);
    }
    ctx.save();
    ctx.fillStyle = grad;
    ctx.fillRect(x, top, w, bottom - top);
    ctx.strokeStyle = '#bbb';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, top + 0.5, w - 1, bottom - top - 1);
    ctx.fillStyle = MUTED;
    ctx.strokeStyle = MUTED;
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (const [v, label] of [[1, '1'], [0, '0'], [-1, '−1']]) {
      const y = top + ((1 - v) / 2) * (bottom - top);
      ctx.beginPath();
      ctx.moveTo(x + w, y);
      ctx.lineTo(x + w + 4, y);
      ctx.stroke();
      ctx.fillText(label, x + w + 6, Math.min(bottom - 6, Math.max(top + 6, y)));
    }
    ctx.font = `italic 13px ${FONT}`;
    ctx.fillStyle = INK;
    ctx.translate(x + w + 30, (top + bottom) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('f*(x)', 0, 0);
    ctx.restore();
  }

  // ---------- panel (b): contributions x f*(x) ----------

  const contrib = makePanel(root.querySelector('[data-panel="contrib"]'), 2.4);

  function drawContrib(meanCoef) {
    const p = contrib;
    const { ctx, extent } = p;
    ctx.clearRect(0, 0, p.size, p.cssH);
    const [x0, y0] = p.toPx(-extent, extent);
    const [x1, y1] = p.toPx(extent, -extent);
    const pxPerUnit = (x1 - x0) / (2 * extent);
    const [ox, oy] = p.toPx(0, 0);

    ctx.save();
    ctx.fillStyle = '#fff';
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    clipToPlot(p);

    // Gaussian density shading and 1σ / 2σ / 3σ circles
    const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, 3 * pxPerUnit);
    for (let r = 0; r <= 3; r += 0.25) {
      grad.addColorStop(r / 3, `rgba(0,0,0,${(0.13 * Math.exp(-r * r / 2)).toFixed(4)})`);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 1;
    for (const r of [1, 2, 3]) {
      ctx.beginPath();
      ctx.arc(ox, oy, r * pxPerUnit, 0, 2 * Math.PI);
      ctx.stroke();
    }

    // dashed line along u
    const norm = Math.hypot(u[0], u[1]);
    const uh = [u[0] / norm, u[1] / norm];
    const a = p.toPx(-10 * uh[0], -10 * uh[1]);
    const b = p.toPx(10 * uh[0], 10 * uh[1]);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
    ctx.setLineDash([]);

    // per-point contributions, faded by the Gaussian density
    const step = 0.4;
    const scale = 0.2;
    for (let gx = -extent + 0.2; gx <= extent; gx += step) {
      for (let gy = -extent + 0.2; gy <= extent; gy += step) {
        const fx = f(gx, gy);
        const vx = gx * fx * scale;
        const vy = gy * fx * scale;
        if (Math.hypot(vx, vy) < 1e-3) continue;
        const dens = Math.exp(-(gx * gx + gy * gy) / 2);
        const [r, gg, bb] = lerpColor(Math.sign(fx) * Math.max(0.8, Math.abs(fx)));
        const alpha = 0.3 + 0.7 * Math.sqrt(dens);
        const [sx, sy] = p.toPx(gx, gy);
        const [ex, ey] = p.toPx(gx + vx, gy + vy);
        arrow(ctx, sx, sy, ex, ey, { color: `rgba(${r},${gg},${bb},${alpha.toFixed(3)})`, width: 1.3, head: 5.5 });
      }
    }

    // the average, E[x f*(x)] = E[g'(<x,u>)] u
    const m = [meanCoef * u[0], meanCoef * u[1]];
    const [mx, my] = p.toPx(m[0], m[1]);
    arrow(ctx, ox, oy, mx, my, { color: INK, width: 4, head: 14 });
    ctx.font = `15px ${FONT}`;
    ctx.fillStyle = INK;
    // anchor the label just past the arrow tip, on the side the arrow points to
    ctx.textAlign = Math.abs(uh[0]) < 0.3 ? 'center' : uh[0] > 0 ? 'left' : 'right';
    ctx.textBaseline = Math.abs(uh[1]) < 0.3 ? 'middle' : uh[1] > 0 ? 'bottom' : 'top';
    const lx = mx + uh[0] * 10;
    const ly = my - uh[1] * 10;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.strokeText('𝔼[x f*(x)]', lx, ly);
    ctx.fillText('𝔼[x f*(x)]', lx, ly);
    ctx.restore();

    drawAxes(p, [-2, 0, 2]);
  }

  // ---------- readout ----------

  const coefEl = root.querySelector('[data-readout="coef"]');
  const normEl = root.querySelector('[data-readout="norm"]');

  let dragging = null;
  let frame = 0;
  function render() {
    frame = 0;
    const norm = Math.hypot(u[0], u[1]);
    const c = expectedGPrime(norm);
    drawTarget();
    drawContrib(c);
    if (coefEl) coefEl.textContent = c.toFixed(2);
    if (normEl) normEl.textContent = norm.toFixed(2);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  // ---------- interaction ----------

  function setU(x, y) {
    const n = Math.hypot(x, y);
    if (n < 1e-6) return;
    const len = Math.min(U_MAX, Math.max(U_MIN, n));
    u = [(x / n) * len, (y / n) * len];
    schedule();
  }

  function pointerData(panel, e) {
    const rect = panel.canvas.getBoundingClientRect();
    return panel.toData(e.clientX - rect.left, e.clientY - rect.top);
  }

  function bind(panel) {
    const c = panel.canvas;
    c.addEventListener('pointerdown', (e) => {
      dragging = panel;
      try { c.setPointerCapture(e.pointerId); } catch (_) {}
      const [x, y] = pointerData(panel, e);
      setU(x, y);
      e.preventDefault();
    });
    c.addEventListener('pointermove', (e) => {
      if (dragging !== panel) return;
      const [x, y] = pointerData(panel, e);
      setU(x, y);
    });
    const end = () => {
      if (dragging === panel) {
        dragging = null;
        schedule();
      }
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
  }
  bind(target); // drag in panel (a) sets both direction and length of u

  target.canvas.addEventListener('keydown', (e) => {
    const n = Math.hypot(u[0], u[1]);
    const ang = Math.atan2(u[1], u[0]);
    const dA = Math.PI / 36;
    let next = null;
    if (e.key === 'ArrowLeft') next = [n, ang + dA];
    else if (e.key === 'ArrowRight') next = [n, ang - dA];
    else if (e.key === 'ArrowUp') next = [Math.min(U_MAX, n + 0.1), ang];
    else if (e.key === 'ArrowDown') next = [Math.max(U_MIN, n - 0.1), ang];
    if (!next) return;
    e.preventDefault();
    u = [next[0] * Math.cos(next[1]), next[0] * Math.sin(next[1])];
    schedule();
  });

  function layout() {
    resize(target);
    resize(contrib);
    render();
  }
  let lastWidth = 0;
  new ResizeObserver(() => {
    if (root.clientWidth === lastWidth) return;
    lastWidth = root.clientWidth;
    layout();
  }).observe(root);
  layout();
})();
