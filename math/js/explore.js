import { drawCalculus } from './calculus.js';
import { lessons, proportionCI } from './lessons.js';

const byId = id => document.getElementById(id);
const positionSlider = byId('calc-position');
positionSlider.addEventListener('input', () => drawCalculus(positionSlider.valueAsNumber));
drawCalculus(positionSlider.valueAsNumber);

const pc = v => (100*v).toFixed(1);
const position = p => ((p - 0.4) / 0.3 * 100) + '%';
const choices = document.querySelectorAll('[data-n]');
const plot = byId('bands');
for (const button of choices) {
  const n = Number(button.dataset.n);
  const {low,high} = proportionCI(n);
  const row = document.createElement('div');
  row.className = 'row';
  row.innerHTML = `<span>${n}人</span><div class="track"><div class="band" style="left:${position(low)};width:${(high-low)/0.3*100}%"></div></div>`;
  plot.append(row);
  button.addEventListener('click', () => {
    choices.forEach((b,i) => {
      b.setAttribute('aria-pressed', String(button === b));
      plot.children[i].classList.toggle('selected', button === b);
    });
    byId('interval-result').innerHTML = pc(low) + '<span> 〜 </span>' + pc(high) + '%';
    byId('decision').textContent = n + '人中' + Math.round(n*0.56) + '人が賛成。' +
      (low > 0.5 ? '区間全体が50%を超え、市全体でも過半数が賛成と考えられます。' : '区間は50%を含むので、過半数とは言い切れません。');
    byId('margin').textContent = '1.96 × √(0.56 × 0.44 / ' + n + ') ≈ ' + pc((high-low)/2) + ' ポイント';
  });
}
plot.insertAdjacentHTML('beforeend','<div class="scale"><span>40%</span><strong>50%</strong><span>60%</span><span>70%</span></div>');
choices[0].click();
const answers = document.querySelectorAll('[data-answer]');
for (const button of answers) {
  button.addEventListener('click', () => {
    answers.forEach(b => b.setAttribute('aria-pressed', String(button === b)));
    byId('feedback').textContent = ({
      3:'正解です。√900 ÷ √100 = 3。分母が3倍なので、幅は1/3倍です。人数を9倍にしても、観測のばらつきは平方根の分だけ小さくなります。',
      9:'人数は9倍です。式では人数の平方根で割るので、√9 を考えてみましょう。',
      1:'56%の位置は同じです。上の図で、100人と900人の左右の端を比べてみましょう。'
    })[button.dataset.answer];
  });
}
const slider = byId('value');
const checks = {
  sample:['利用者とそれ以外の人を半数ずつ選ぶと？','0.8 × 0.5 + 0.2 × 0.5 = 0.5。期待される賛成率は市全体と同じ50%です。人数が同じでも、誰に聞いたかで答えの出方が変わります。'],
  bernoulli:['全員が賛成するなら分散は？','必ず1になるため、平均は1、分散は0です。どの人を選んでも答えが同じなら、散らばる余地がありません。'],
  binomial:['100人が独立に確率0.5で賛成するときの標準偏差は？','分散は100 × 0.5 × 0.5 = 25。平方根を取ると5人です。50人を中心にどれくらい散らばるかを、人の数で読めます。'],
  normal:['平均より標準偏差2個分だけ高いのは何点？','60 + 2 × 10 = 80点です。同じ20点差でも、この例では標準偏差10点の2個分と読めます。次は表から右側の面積を求めてみましょう。'],
  mean:['100人から400人に増やすと、標本比率の標準偏差は？','0.5 ÷ √100 = 0.05 から 0.5 ÷ √400 = 0.025 へ。5ポイントから2.5ポイントに半減します。人数が4倍でも、横の散らばりは4分の1まで縮みません。'],
  estimate:['標本平均60点、100人なら区間の両端は？','60 ± 1.96 × 10 ÷ √100 なので58.04点と61.96点です。平均60点を真ん中に置いたまま、左右に1.96点ずつ取っています。'],
  test:['賛成者が58人と59人で判断が変わるのはなぜ？','片側の確率は58人以上で約6.66%、59人以上で約4.43%。あらかじめ定めた5%を境に判定が分かれます。58人と59人の差が急に大きくなったというより、ここで判断の線をまたいだわけです。']
};
function show(unit) {
  [byId('check-question').textContent,byId('check-answer').textContent] = checks[unit.id];
  byId('check-question').parentElement.open = false;
  byId('unit').textContent = unit.name;
  byId('unit-intro').textContent = unit.intro;
  byId('context').textContent = unit.context;
  byId('unit-watch').textContent = unit.watch;
  byId('deeper').textContent = unit.bridge;
  const home = document.querySelector('nav [data-statplay]').href;
  byId('deeper').href = new URL('topics/' + unit.topic + '.html', home).href;
  [slider.min,slider.max,slider.step,slider.value] = unit.range;
  function refresh() {
    const x = Number(slider.value);
    const r = unit.compute(x);
    byId('variable').textContent = unit.variable + '　' + x + unit.unit;
    byId('prompt').textContent = r.prompt || unit.prompt;
    byId('result').textContent = r.result;
    byId('interpret').textContent = r.explain;
    const max = r.max || Math.max(...r.values);
    const bars = r.values.map((v,i) => `<i class="${r.highlight?.(i) ? 'marked' : ''}" style="height:${100*v/max}%"></i>`);
    byId('graph').innerHTML = '<div class="bars">' + bars.join('') + '</div><div class="ticks">' +
      r.labels.map(label => '<span>' + label + '</span>').join('') + '</div>';
  }
  slider.dataset.spControl = 'unit_' + unit.id;
  slider.oninput = refresh;
  refresh();
}

const originalTitle = document.title;
const guideById = new Map([...document.querySelectorAll('[data-guide]')].map(t=>[t.dataset.guide,t]));
const courseLinks = document.querySelectorAll('[data-course]');
function route(initial=false) {
  const hash = location.hash.slice(1);
  if (hash==='main' && !initial) return;
  const id = hash==='topics' || hash==='experiment' ? 'sample' : hash;
  const unit = lessons.find(item=>item.id===id);
  const guide = guideById.get(id);
  const step = [...document.querySelectorAll('[data-step]')].find(a=>a.dataset.step===id);
  const chapter = id.startsWith('chapter-') ? byId(id) : null;
  const course = (chapter || step)?.closest('[data-outline]')?.dataset.outline ||
    (['functions','extension'].includes(id) ? id : 'practice');
  byId('practice').hidden = !!guide;
  byId('reading').hidden = !guide;
  for (const pane of document.querySelectorAll('[data-pane]')) pane.hidden = pane.dataset.pane !== (unit?'topics':id);
  for (const section of document.querySelectorAll('[data-outline]')) section.hidden = section.dataset.outline !== course;
  for (const a of [...courseLinks,...document.querySelectorAll('.mp-local-nav a')]) {
    if ((a.dataset.course || a.dataset.spUnit)===course) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
  if (guide) {
    const [head,end] = guide.content.children;
    byId('lesson-head').replaceChildren(head.cloneNode(true));
    byId('lesson-end').replaceChildren(end.cloneNode(true));
    if (unit) show(unit);
    document.title = step.querySelector('strong').textContent+' | 高校数学';
  } else document.title = originalTitle;
  if (!initial || hash) {
    const target = chapter || byId(guide?'reading':'practice');
    if (hash==='main') return;
    if (!initial) target.focus({preventScroll:true});
    if (chapter) chapter.scrollIntoView({block:'start'});
    else window.scrollTo(0,0);
  }
}
window.addEventListener('hashchange',()=>route());
route(true);
