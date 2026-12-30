// Exercise controls are created once. Only the figure and the live result change.
export const byId = id => document.getElementById(id);
export const seq = (n, fn) => Array.from({length:n}, (_,i) => fn(i));
export const teal = 'var(--cyan)', rose = 'var(--magenta)', ink = 'var(--text)', dim = 'var(--dim)';
export const svg = (label, shapes, h = 198) =>
  `<svg role="img" aria-label="${label}" viewBox="0 0 360 ${h}">${shapes}</svg>`;
export const line = (x,y,a,b,c=dim,dash='') =>
  `<path d="M${x} ${y}L${a} ${b}" stroke="${c}" fill="none" stroke-dasharray="${dash || 'none'}"/>`;
export const label = (x,y,word,c=ink,align='middle') =>
  `<text x="${x}" y="${y}" text-anchor="${align}" fill="${c}">${word}</text>`;
export const dot = (x,y,c=teal,r=5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
export const bar = (x,y,w,h,c=teal) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="2"/>`;
export const poly = (path,c,fill=false) =>
  `<path d="${path}" fill="${fill ? c : 'none'}" fill-opacity=".21" stroke="${c}" stroke-width="${fill ? 1 : 2.5}"/>`;
export const readout = (title, value, alt=false) =>
  `<div class="wb-row"><span>${title}</span><strong${alt?' class="wb-accent"':''}>${value}</strong></div>`;
export const range = (id, title, min, max, step, value, format=String) => ({id,title,min,max,step,value,format});
export const options = (id,title,choices,value=0) => ({id,title,choices,value});
export const action = (id,title) => ({id,title,action:true});

export function mount(activities, onRun) {
  const root = document.querySelector('[data-exercise]');
  const {controls,draw} = activities[root.dataset.exercise];
  const host = byId('wb-controls');
  const state = Object.fromEntries(controls.map(c => [c.id,c.value]));
  const refresh = changed => {
    const [chart,rows,explanation] = draw(state,changed);
    byId('wb-chart').innerHTML = chart;
    byId('wb-result').innerHTML = rows + '<p>'+explanation+'</p>';
  };
  for (const c of controls) {
    const {id,title} = c;
    if (c.action) {
      host.insertAdjacentHTML('beforeend', `<button type="button" class="wb-run" id="${id}">${title}</button>`);
      byId(id).addEventListener('click', event => {
        const complete = onRun?.(event);
        refresh(id);
        complete?.();
      });
    } else if (c.choices) {
      host.insertAdjacentHTML('beforeend', `<fieldset id="${id}"><legend>${title}</legend><div class="wb-options">
        ${c.choices.map((item,i) => `<button type="button" data-option="${i}" aria-pressed="${c.value===i}">${item}</button>`).join('')}
      </div></fieldset>`);
      const buttons = byId(id).querySelectorAll('button');
      buttons.forEach((button,i) => button.addEventListener('click', () => {
        buttons.forEach(b => b.setAttribute('aria-pressed',String(b===button)));
        state[id] = i;
        refresh(id);
      }));
    } else {
      host.insertAdjacentHTML('beforeend', `<label for="${id}">${title}<output for="${id}" id="${id}-out"></output></label>
        <input type="range" id="${id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}">`);
      const input = byId(id);
      const sync = () => {
        state[id] = input.valueAsNumber;
        const display = c.format(state[id]);
        byId(id+'-out').textContent = display;
        input.setAttribute('aria-valuetext',display);
      };
      sync();
      input.addEventListener('input', () => {sync(); refresh(id);});
    }
  }
  refresh();
}
