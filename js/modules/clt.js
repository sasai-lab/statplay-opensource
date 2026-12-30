import { lessonText, $, rng_exp, rng_uniform, rng_bimodal, bimodalPopulation, normPDF } from '../utils.js';
import { lessonAnimation, manualSimulation, observeLessonView } from './lesson-animation.js';
import { drawCltLesson } from './clt-plot.js';

const { lower, upper, sd } = bimodalPopulation;
const cltPopulations = {
  exp: { sample: rng_exp, mean: 1, variance: 1, range: [0, 4], pdf: x => x < 0 ? 0 : Math.exp(-x) },
  uniform: { sample: rng_uniform, mean: 0.5, variance: 1 / 12, range: [0, 1], pdf: x => x >= 0 && x <= 1 ? 1 : 0 },
  bimodal: { sample: rng_bimodal, mean: (lower + upper) / 2, variance: sd ** 2 + ((upper - lower) / 2) ** 2,
    range: [lower - 4 * sd, upper + 4 * sd], pdf: x => (normPDF(x, lower, sd) + normPDF(x, upper, sd)) / 2 }
};

export function initClt(){
  if(!document.getElementById('cltCanvas')) return;
  const slider = $('cltN'), selector = $('cltDist'), button = $('cltOne');
  const limit = 3000;
  const empty = n => ({ n, raw: [], means: [], sum: 0, sumSquares: 0 });
  let population = cltPopulations[selector.value] || cltPopulations.exp;
  let current = empty(Number(slider.value)), previous = null, sample = null, phase = 1;
  const animation = lessonAnimation(draw);
  const demo = observeLessonView($('cltCanvas'), 0.15, () => {
    if (current.means.length < limit) runBatch(false);
  }, stop);
  function takeControl() {
    demo?.disconnect();
    demo?.takeRecords();
  }
  function draw() {
    drawCltLesson($('cltCanvas'), population, current, previous, sample, phase);
  }
  function take(n) {
    const values = Array.from({length: n}, () => population.sample());
    return {values, mean: values.reduce((sum, x) => sum + x, 0) / n};
  }
  function record(series, group) {
    series.raw.push(group.values[0]);
    series.means.push(group.mean);
    series.sum += group.mean;
    series.sumSquares += group.mean ** 2;
  }
  function update() {
    const count = current.means.length, n = current.n;
    const mean = current.sum / count;
    $('cltNVal').textContent = n;
    button.textContent = lessonText('clt', 'average', { n });
    $('cltCount').textContent = count;
    $('cltMean').textContent = count ? mean.toFixed(3) : '—';
    $('cltSD').textContent = count > 1 ? Math.sqrt(Math.max(0, current.sumSquares / count - mean ** 2)).toFixed(3) : '—';
    $('cltSE').textContent = Math.sqrt(population.variance / n).toFixed(3);
    draw();
  }
  function stop() {
    animation.stop();
    button.disabled = false;
    $('cltRun').disabled = false;
    phase = 1;
  }
  function reset() {
    stop();
    current = empty(Number(slider.value));
    previous = sample = null;
    $('cltStory').textContent = '';
    update();
  }
  slider.oninput = () => {
    if (Number(slider.value) === current.n) return;
    takeControl();
    stop();
    const saved = previous;
    if (current.means.length) previous = current;
    sample = null;
    const n = Number(slider.value);
    current = saved?.n === n ? saved : empty(n);
    if (current === previous) previous = null;
    $('cltStory').textContent = previous ? (lessonText('clt', 'dashed')) + previous.n : '';
    update();
  };
  selector.onchange = () => {
    const next = cltPopulations[selector.value] || cltPopulations.exp;
    if (next !== population) { takeControl(); population = next; reset(); }
  };
  button.onclick = () => {
    takeControl();
    stop();
    if (current.means.length >= limit) current = empty(current.n);
    sample = take(current.n);
    button.disabled = $('cltRun').disabled = true;
    animation.play(1050, t => {
      phase = t;
      if (t < 1) { draw(); return; }
      record(current, sample);
      button.disabled = $('cltRun').disabled = false;
      $('cltStory').textContent = lessonText('clt', 'oneMean', { n: current.n, mean: sample.mean.toFixed(3) });
      update();
    });
  };
  function runBatch(compare, event) {
    const complete = manualSimulation(event);
    stop();
    sample = null;
    if (compare) {
      slider.value = '30';
      previous = empty(5);
      current = empty(30);
    } else if (current.means.length >= limit) {
      current = empty(current.n);
    }
    const initial = current.means.length;
    const slowGroups = Math.min(3, limit - initial);
    const slowTime = 0.34;
    sample = take(current.n);
    $('cltRun').disabled = true;
    $('cltStory').textContent = '';
    animation.play(9200, t => {
      // Follow three real groups, then accelerate the rest of the very same experiment.
      const first = Math.min(1, t / slowTime) * slowGroups;
      while (sample && current.means.length < initial + Math.floor(first)) {
        record(current, sample);
        if (compare) record(previous, take(previous.n));
        sample = current.means.length < initial + slowGroups ? take(current.n) : null;
      }
      phase = sample ? first - Math.floor(first) : 1;
      const sweep = Math.max(0, (t - slowTime) / (1 - slowTime));
      const target = t === 1 ? limit : initial + Math.floor(first) + Math.floor((limit - initial - slowGroups) * sweep ** 2.5);
      while (current.means.length < target) {
        record(current, take(current.n));
        if (compare) record(previous, take(previous.n));
      }
      if (t === 1) {
        button.disabled = $('cltRun').disabled = false;
        $('cltStory').textContent = compare
          ? (lessonText('clt', 'compare'))
          : (lessonText('clt', 'complete'));
        complete();
        window.__notifyDone?.('cltRun');
      }
      update();
    });
  }
  $('cltRun').onclick = event => { takeControl(); runBatch(false, event); };
  $('cltCompare').onclick = event => { takeControl(); runBatch(true, event); };
  $('cltClear').onclick = () => { takeControl(); reset(); };
  update();
}
