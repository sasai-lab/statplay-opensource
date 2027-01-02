import { msg } from '../../js/modules/strings-workbook.js';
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
  row.innerHTML = `<span></span><div class="track"><div class="band" style="left:${position(low)};width:${(high-low)/0.3*100}%"></div></div>`;
  row.firstElementChild.textContent = msg('bandSampleSize', {n});
  plot.append(row);
  button.addEventListener('click', () => {
    choices.forEach((b,i) => {
      b.setAttribute('aria-pressed', String(button === b));
      plot.children[i].classList.toggle('selected', button === b);
    });
    const separator = document.createElement('span');
    separator.textContent = msg('rangeSeparator');
    byId('interval-result').replaceChildren(pc(low) + '%', separator, pc(high) + '%');
    byId('decision').textContent = n + msg('e0675') + Math.round(n*0.56) + msg('e0676') +
      (low > 0.5 ? msg('e0677') : msg('e0678'));
    byId('margin').textContent = '1.96 × √(0.56 × 0.44 / ' + n + ') ≈ ' + pc((high-low)/2) + msg('e0679');
  });
}
plot.insertAdjacentHTML('beforeend','<div class="scale"><span>40%</span><strong>50%</strong><span>60%</span><span>70%</span></div>');
choices[0].click();
const answers = document.querySelectorAll('[data-answer]');
for (const button of answers) {
  button.addEventListener('click', () => {
    answers.forEach(b => b.setAttribute('aria-pressed', String(button === b)));
    byId('feedback').textContent = ({
      3:msg('e0680'),
      9:msg('e0681'),
      1:msg('e0682')
    })[button.dataset.answer];
  });
}
const slider = byId('value');
const checks = {
  sample:[msg('e0683'),msg('e0684')],
  bernoulli:[msg('e0685'),msg('e0686')],
  binomial:[msg('e0687'),msg('e0688')],
  normal:[msg('e0689'),msg('e0690')],
  mean:[msg('e0691'),msg('e0692')],
  estimate:[msg('e0693'),msg('e0694')],
  test:[msg('e0695'),msg('e0696')]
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
  // The same page can switch topics without reloading the StatPlay shell.
  byId('deeper').parentElement.hidden = document.querySelector('main > [data-review-back]')?.dataset.reviewBack === unit.topic;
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
    document.title = step.querySelector('strong').textContent+msg('e0697');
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
