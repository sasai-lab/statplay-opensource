import { msg } from '../../js/modules/strings-workbook.js';
/* Small MathPlay entrance preview. The full lesson owns the detailed 3D controls. */
import { surface, partialX, partialY, fmt } from './partial-derivative-model.js';
import { resizeCanvas, themeColors } from './utils.js';

const LIMIT = 1.5;
const TANGENT_REACH = .45;

export function previewProjector(width, height) {
  // Fit the far corner and both tangent tips, using one scale for the entire slider range.
  const extent = 2 * LIMIT + TANGENT_REACH;
  const topZ = surface(LIMIT, LIMIT) + partialX(LIMIT, LIMIT) * TANGENT_REACH;
  const scale = Math.min((width / 2 - 12) / extent, 80);
  const originY = height * .82;
  const depth = scale * .28;
  const rise = Math.min((originY - 12 - extent * depth) / topZ, 31);
  return (a, b, z = surface(a, b)) => ({
    x: width / 2 + (a - b) * scale,
    y: originY + (a + b) * depth - z * rise,
  });
}

const canvas = typeof document !== 'undefined' && document.getElementById('mathplayPreview');
if (canvas) {
  const xInput = document.getElementById('mp-x');
  const yInput = document.getElementById('mp-y');
  const signed = value => `${value > 0 ? '+' : ''}${fmt(value)}`;

  function draw() {
    const { ctx: context, w: width, h: height } = resizeCanvas(canvas);
    if (!context) return;
    context.clearRect(0, 0, width, height);

    const { cyan, magenta, yellow, dim } = themeColors();
    const x = Number(xInput.value);
    const y = Number(yInput.value);
    const project = previewProjector(width, height);
    const stroke = (points, color, lineWidth, alpha = 1) => {
      context.beginPath();
      points.forEach((point, index) => index ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y));
      context.strokeStyle = color;
      context.lineWidth = lineWidth;
      context.globalAlpha = alpha;
      context.stroke();
      context.globalAlpha = 1;
    };
    const line = (fixed, alongX, samples = 45) => Array.from({ length: samples + 1 }, (_, index) => {
      const value = -LIMIT + 2 * LIMIT * index / samples;
      return alongX ? project(value, fixed) : project(fixed, value);
    });

    for (let i = -LIMIT; i <= LIMIT + .001; i += .3) {
      stroke(line(i, true), dim, .7, .24);
      stroke(line(i, false), dim, .7, .24);
    }
    stroke(line(y, true, 70), cyan, 2.5);
    stroke(line(x, false, 70), magenta, 2.5);
    const z = surface(x, y);
    const tangent = (alongX, derivative) => [-TANGENT_REACH, TANGENT_REACH].map(t => alongX
      ? project(x + t, y, z + derivative * t)
      : project(x, y + t, z + derivative * t));
    stroke(tangent(true, partialX(x, y)), cyan, 4);
    stroke(tangent(false, partialY(x, y)), magenta, 4);

    const point = project(x, y, z);
    context.beginPath();
    context.arc(point.x, point.y, 7, 0, Math.PI * 2);
    context.fillStyle = yellow;
    context.shadowColor = yellow;
    context.shadowBlur = 18;
    context.fill();
    context.shadowBlur = 0;
    context.font = '700 13px "Courier New", monospace';
    context.fillText('P', point.x + 12, point.y - 10);

    document.getElementById('mp-x-value').textContent = fmt(x);
    document.getElementById('mp-y-value').textContent = fmt(y);
    document.getElementById('mp-fx').textContent = signed(partialX(x, y));
    document.getElementById('mp-fy').textContent = signed(partialY(x, y));
    document.getElementById('mp-demo-summary-lead').textContent = `${msg('e0725')}${fmt(x)}, ${fmt(y)}${msg('e0736')}`;
  }

  xInput.addEventListener('input', draw);
  yInput.addEventListener('input', draw);
  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  draw();
}
