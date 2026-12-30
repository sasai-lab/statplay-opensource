// Chart coordinates map one x unit to 85px and one y unit to 20px.
export function quadratic(a) {
  return { slope: 2*a, area: a**3/3, height: a*a };
}

export function drawCalculus(a) {
  const get = id => document.getElementById('calc-' + id);
  const {slope, area, height} = quadratic(a);
  const x = 36 + 85*a, y = 200 - 20*height;
  // The horizontal control handle at x = a/2 gives the exact quadratic arc.
  get('fill').setAttribute('d', `M36 200 Q${(36+x)/2} 200 ${x} ${y} V200 Z`);
  get('guide').setAttribute('d', `M${x} ${y} V200`);
  const half = 0.65;
  get('tangent').setAttribute('d', `M${x-85*half} ${y+20*slope*half} L${x+85*half} ${y-20*slope*half}`);
  get('point').setAttribute('cx', x);
  get('point').setAttribute('cy', y);
  get('label').setAttribute('x', x - 15);
  get('label').setAttribute('y', Math.max(15, y - 10));
  get('a').textContent = a.toFixed(1);
  get('slope').textContent = slope.toFixed(1);
  const rounded = Number(area.toFixed(4));
  get('area').textContent = (Math.abs(area - rounded) < 1e-10 ? '= ' : '≈ ') + rounded;
}
