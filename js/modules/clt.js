import { localize } from './localize.js';
import { $, rng_exp, rng_uniform, rng_bimodal, bimodalPopulation, normPDF, isEn } from '../utils.js';
import { lessonAnimation, observeLessonView } from './lesson-animation.js';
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
    button.textContent = isEn() ? 'Average ' + n + ' draws' : n + localize('個とって平均する', " 个数求平均", " 個數求平均");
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
    $('cltStory').textContent = previous ? (isEn() ? 'Dashed outline: previous sample size ' : localize('破線は変更前の分布　n = ', "虚线为调整前的分布　n = ", "虛線為調整前的分配　n = ")) + previous.n : '';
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
      $('cltStory').textContent = isEn()
        ? 'Mean of ' + current.n + ' draws = ' + sample.mean.toFixed(3) + '. One entry added to the histogram.'
        : current.n + localize('個の平均は ', " 个数的均值为 ", " 個數的平均數為 ") + sample.mean.toFixed(3) + localize('。この値の入る棒に、1回分が加わりました。', "。这个值所在的柱子增加了 1 次。", "。這個值所在的柱子增加了 1 次。");
      update();
    });
  };
  function runBatch(compare) {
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
          ? (isEn() ? 'Each distribution contains 3,000 means. Compare their widths on the same scale.' : localize('どちらも3,000組の平均です。同じ目盛りで山の幅を比べられます。', "两组各有 3,000 个样本均值。用同一刻度比较两座峰的宽度。", "兩組各有 3,000 個樣本平均數。用同一刻度比較兩座峰的寬度。"))
          : (isEn() ? '3,000 sample means. Each group contributed one entry.' : localize('3,000組の平均が集まりました。1組につき、棒に加わるのは1回分です。', "已得到 3,000 组样本的均值。每组只给一根柱子增加 1 次计数。", "已得到 3,000 組樣本的平均數。每組只給一根柱子增加 1 次計數。"));
        window.__notifyDone?.('cltRun');
      }
      update();
    });
  }
  $('cltRun').onclick = () => { takeControl(); runBatch(false); };
  $('cltCompare').onclick = () => { takeControl(); runBatch(true); };
  $('cltClear').onclick = () => { takeControl(); reset(); };
  update();
}
