// Section 4.1 figure: the normalized (probabilists') Hermite polynomials h_0..h_3,
// drawn as inline SVG into each <svg data-k="k"> inside #hermite-plots.
(function () {
  const root = document.getElementById('hermite-plots');
  if (!root) return;

  const SQRT = Math.sqrt;
  const SPECS = {
    0: { h: () => 1, y: [-1.5, 1.5], ticks: [-1, 0, 1], color: '#3a3f4b' },
    1: { h: (z) => z, y: [-3.4, 3.4], ticks: [-2, 0, 2], color: '#3d6fb0' },
    2: { h: (z) => (z * z - 1) / SQRT(2), y: [-1.5, 6.2], ticks: [0, 2, 4, 6], color: '#c8622a' },
    3: { h: (z) => (z ** 3 - 3 * z) / SQRT(6), y: [-8, 8], ticks: [-5, 0, 5], color: '#3f9a74' },
  };

  const W = 220;
  const H = 170;
  const PAD = { l: 30, r: 8, t: 6, b: 34 };
  const Z = [-3.2, 3.2];
  const FONT = "Georgia, 'Times New Roman', serif";
  const NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs, parent) {
    const node = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (parent) parent.appendChild(node);
    return node;
  }

  const fmt = (t) => (t < 0 ? '−' + Math.abs(t) : String(t));

  for (const svg of root.querySelectorAll('svg[data-k]')) {
    const spec = SPECS[svg.dataset.k];
    if (!spec) continue;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const sx = (z) => PAD.l + ((z - Z[0]) / (Z[1] - Z[0])) * (W - PAD.l - PAD.r);
    const sy = (y) => PAD.t + ((spec.y[1] - y) / (spec.y[1] - spec.y[0])) * (H - PAD.t - PAD.b);
    const [x0, x1, y0, y1] = [sx(Z[0]), sx(Z[1]), sy(spec.y[1]), sy(spec.y[0])];

    const id = `hermite-clip-${svg.dataset.k}`;
    const clip = el('clipPath', { id }, el('defs', {}, svg));
    el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }, clip);

    // gridlines at the ticks, with the y = 0 and z = 0 axes slightly darker
    for (const t of spec.ticks) {
      el('line', { x1: x0, x2: x1, y1: sy(t), y2: sy(t), stroke: t === 0 ? '#bbb' : '#e6e6e6', 'stroke-width': 1 }, svg);
    }
    for (const t of [-3, 0, 3]) {
      el('line', { x1: sx(t), x2: sx(t), y1: y0, y2: y1, stroke: t === 0 ? '#bbb' : '#e6e6e6', 'stroke-width': 1 }, svg);
    }

    // axes (left and bottom only)
    el('path', { d: `M${x0},${y0} V${y1} H${x1}`, fill: 'none', stroke: '#999', 'stroke-width': 1 }, svg);

    const label = (txt, x, y, extra = {}) => {
      const t = el('text', { x, y, fill: '#777', 'font-size': 10.5, 'font-family': FONT, ...extra }, svg);
      t.textContent = txt;
      return t;
    };
    for (const t of spec.ticks) label(fmt(t), x0 - 5, sy(t) + 3.5, { 'text-anchor': 'end' });
    for (const t of [-3, 0, 3]) label(fmt(t), sx(t), y1 + 14, { 'text-anchor': 'middle' });
    label('z', (x0 + x1) / 2, y1 + 29, { 'text-anchor': 'middle', 'font-style': 'italic', 'font-size': 12, fill: '#444' });

    // the curve
    const pts = [];
    for (let i = 0; i <= 240; i++) {
      const z = Z[0] + (i / 240) * (Z[1] - Z[0]);
      pts.push(`${sx(z).toFixed(2)},${sy(spec.h(z)).toFixed(2)}`);
    }
    el('polyline', {
      points: pts.join(' '),
      fill: 'none',
      stroke: spec.color,
      'stroke-width': 2.4,
      'stroke-linejoin': 'round',
      'clip-path': `url(#${id})`,
    }, svg);
  }
})();
