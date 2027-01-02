import { msg } from '../../js/modules/strings-workbook.js';
// Numerical routines are kept separate from rendering. The unit exercises all
// use these bounded ranges, so the binomial recurrence starts safely at k = 0.
const fixed = x => x.toFixed(2);
const pct = x => (100 * x).toFixed(1) + '%';
export function proportionCI(n, p = 0.56) {
  const margin = 1.96 * Math.sqrt(p * (1 - p) / n);
  return { low: p - margin, high: p + margin, margin };
}
export function binomial(n, p) {
  const mass = [(1 - p) ** n];
  for (let k = 1; k <= n; k++) mass.push(mass[k-1] * (n-k+1) / k * p / (1-p));
  return mass;
}
export const density = z => Math.exp(-z*z/2) / Math.sqrt(2*Math.PI);
export function normalCDF(z) {
  // Composite Simpson rule keeps Φ(2) on the correct side of the 4-place rounding boundary.
  const h = z / 256;
  let total = density(0) + density(z);
  for (let i=1; i<256; i++) total += (i%2 ? 4 : 2) * density(i*h);
  return 0.5 + total * h / 3;
}
const curve = (sd, step) => Array.from({length: 81}, (_, i) => density((i - 40) * step / sd) / sd);
const fair = binomial(100, 0.5);
// Scores are N(60, 10²). Integrate each one-point band once; the slider only changes the cutoff.
const scoreEdges = Array.from({length:81}, (_,i) => normalCDF((i-40)/10));
const scoreMass = scoreEdges.slice(1).map((p,i) => p-scoreEdges[i]);
export const lessons = [
  {
    id:'sample', name:msg('e0032'), topic:'proptest', prompt:msg('e0603'),
    intro:msg('e0604'),
    watch:msg('e0605'),
    bridge:msg('e0606'),
    context:msg('e0607'),
    variable:msg('e0608'), unit:'%', range:[0,100,5,80],
    compute(x) {
      const w = x/100;
      const rate = 0.8*w + 0.2*(1-w);
      return {values:[0.5,rate], labels:[msg('e0609'), msg('e0610') + pct(rate)], max:1,
        result:'0.8 × ' + fixed(w) + ' + 0.2 × ' + fixed(1-w) + ' = ' + pct(rate),
        explain:msg('e0611')};
    }
  },
  {
    id:'bernoulli', name:msg('e0612'), topic:'morep', prompt:msg('e0613'),
    intro:msg('e0614'),
    watch:msg('e0615'),
    bridge:msg('e0616'),
    context:msg('e0617'),
    variable:msg('e0618'), unit:'%', range:[0,100,1,56],
    compute(x) {
      const p = x/100, v = p*(1-p);
      return {values:[1-p,p], labels:['X = 0　' + pct(1-p),'X = 1　' + pct(p)], max:1,
        result:'E(X) = ' + fixed(p) + '　V(X) = p(1−p) = ' + v.toFixed(4) + msg('e0619') + fixed(Math.sqrt(v)),
        explain:msg('e0620')};
    }
  },
  {
    id:'binomial', name:msg('e0043'), topic:'morep', prompt:msg('e0621'),
    intro:msg('e0622'),
    watch:msg('e0623'),
    bridge:msg('e0624'),
    context:msg('e0625'),
    variable:msg('e0626'), unit:msg('e0529'), range:[20,100,10,40],
    compute(n) {
      const sd = Math.sqrt(n/4), values = binomial(n,0.5);
      const approx = normalCDF(0.5/sd) - normalCDF(-0.5/sd);
      return {values, max:0.2, highlight:i => i === n/2, labels:[msg('e0627'), n/2 + msg('e0529'), n + msg('e0529')],
        result:'P(X = ' + n/2 + ') ≈ ' + pct(values[n/2]) + msg('e0628') + pct(approx),
        explain:msg('e0629') + n/2 + msg('e0630') + fixed(sd) + msg('e0631')};
    }
  },
  {
    id:'normal', name:msg('e0048'), topic:'stdnorm', prompt:msg('e0632'),
    intro:msg('e0633'),
    watch:msg('e0634'),
    bridge:msg('e0635'),
    context:msg('e0636'),
    variable:msg('e0637'), unit:msg('e0571'), range:[30,90,1,70],
    compute(x) {
      const z = (x-60)/10;
      // One bar per score interval [20+i, 21+i). The threshold is an edge, not a bar center.
      return {prompt:msg('e0638', {score:x}), values:scoreMass, highlight:i => i+20 >= x, labels:[msg('e0639'),msg('e0640'),msg('e0641')],
        result:'z = (' + x + ' − 60) / 10 = ' + fixed(z) + msg('e0642') + pct(1-normalCDF(z)),
        explain:msg('e0643')};
    }
  },
  {
    id:'mean', name:msg('e0052'), topic:'clt', prompt:msg('e0644'),
    intro:msg('e0645'),
    watch:msg('e0646'),
    bridge:msg('e0647'),
    context:msg('e0648'),
    variable:msg('e0626'), unit:msg('e0529'), range:[100,900,100,100],
    compute(n) {
      const se = 0.5/Math.sqrt(n);
      return {values:curve(se,0.005), max:density(0)*60, labels:['30%','50%','70%'],
        result:msg('e0649') + n + ' ≈ ' + (100*se).toFixed(1) + msg('e0679'),
        explain:msg('e0650')};
    }
  },
  {
    id:'estimate', name:msg('e0651'), topic:'ci', prompt:msg('e0652'),
    intro:msg('e0653'),
    watch:msg('e0654'),
    bridge:msg('e0655'),
    context:msg('e0656'),
    variable:msg('e0657'), unit:msg('e0529'), range:[25,400,25,100],
    compute(n) {
      const half = 1.96*10/Math.sqrt(n);
      return {values:curve(10/Math.sqrt(n),0.15), highlight:i => Math.abs(i-40)*0.15 <= half, labels:[msg('e0658'),msg('e0640'),msg('e0659')],
        result:'60 ± 1.96 × 10 / √' + n + '　→　' + fixed(60-half) + msg('rangeSeparator') + fixed(60+half) + msg('e0571'),
        explain:msg('e0660')};
    }
  },
  {
    id:'test', name:msg('e0476'), topic:'proptest', prompt:msg('e0661'),
    intro:msg('e0662'),
    watch:msg('e0663'),
    bridge:msg('e0664'),
    context:msg('e0665'),
    variable:msg('e0666'), unit:msg('e0529'), range:[45,65,1,56],
    compute(k) {
      const prob = fair.slice(k).reduce((a,b) => a+b,0);
      return {values:fair.slice(25,76), highlight:i => i+25 >= k, labels:[msg('e0667'),msg('e0668'),msg('e0669')],
        result:msg('e0670') + k + ') ≈ ' + (prob*100).toFixed(2) + '%',
        explain:(prob <= 0.05 ? msg('e0671') : msg('e0672')) + msg('e0673')};
    }
  }
];
