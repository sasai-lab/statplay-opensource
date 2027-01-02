import { msg } from './strings-general.js';
// StatPlay - module: A11Y - keyboard support + focus-visible plumbing.
//
// 1. Makes draggable canvases keyboard-operable (Arrow keys / Home / End /
//    PageUp / PageDown). The visual drag handlers live in graphDrag.js;
//    this module just gives keyboard users an equivalent path.
// 2. Mirrors each linked slider's value to aria-valuenow on its canvas so
//    screen readers can announce updates.
//
// Canvas -> slider(s) mapping table mirrors what graphDrag.js binds. If you
// add a new draggable canvas there, append it here too.

export function initA11y(){
  // [canvasId, primarySliderId, secondarySliderId|null]
  const MAP = [
    ['snCanvas', 'snK', null],
    ['snMorphCanvas', 'snT', null],
    ['normalCanvas', 'nA', 'nB'],
    ['testCanvas', 'tZ', null],
    ['errCanvas', 'eA', null],
    ['tDistCanvas', 'tN', null],
    ['chiCanvas', 'chiDf', null],
    ['fCanvas', 'fGroupN', null],
    ['binomCanvas', 'binomN', 'binomP'],
    ['poissonCanvas', 'poisL', null],
    ['expCanvas', 'expL', null],
    ['descCanvas', 'descN', 'descSkew'],
    ['corrCanvas', 'corrR', null],
    ['probCanvas', 'probPA', 'probPB'],
    ['chitestCanvas', 'gofA', null],
    ['indCanvas', 'indA', null],
    ['anovaCanvas', 'anovaEffect', 'anovaWithin'],
    ['ptCiCanvas', 'ptCiN', 'ptCiX'],
    ['ptTestCanvas', 'ptTN', 'ptTP'],
    ['ptTwoCanvas', 'ptTwoN1', 'ptTwoP1'],
  ];

  function controlName(input){
    return input.getAttribute('aria-label') || input.labels?.[0]?.querySelector('span')?.textContent || '';
  }

  function step(slider, dir, big){
    if(!slider) return;
    const min = parseFloat(slider.min);
    const max = parseFloat(slider.max);
    const cur = parseFloat(slider.value);
    if(!isFinite(min)||!isFinite(max)||!isFinite(cur)) return;
    const nativeStep = parseFloat(slider.step) || (max - min) / 100;
    // "big" = PageUp/PageDown -> ~10% of range, snap to nativeStep.
    const delta = big
      ? Math.max(nativeStep, (max - min) / 10)
      : nativeStep;
    let nv = cur + dir * delta;
    nv = Math.max(min, Math.min(max, nv));
    nv = Math.round(nv / nativeStep) * nativeStep;
    if(String(nv) !== slider.value){
      slider.value = nv;
      slider.dispatchEvent(new Event('input', {bubbles:true}));
    }
  }

  function syncAria(cv, slider){
    if(!cv || !slider) return;
    cv.setAttribute('aria-valuemin', slider.min);
    cv.setAttribute('aria-valuemax', slider.max);
    cv.setAttribute('aria-valuenow', slider.value);
  }

  MAP.forEach(([cvId, slAId, slBId]) => {
    const cv = document.getElementById(cvId);
    const slA = document.getElementById(slAId);
    const slB = slBId ? document.getElementById(slBId) : null;
    if(!cv || !slA) return;

    cv.setAttribute('tabindex', '0');
    cv.setAttribute('role', 'slider');
    const graph = cv.getAttribute('aria-label') || '';
    const primary = controlName(slA);
    const secondary = slB ? controlName(slB) : '';
    const label = slB
      ? msg('a11y.drag-pair', {graph, primary, secondary})
      : msg('a11y.drag-one', {graph, primary});
    cv.setAttribute('aria-label', label);
    function sync(){
      syncAria(cv, slA);
      if(slB) cv.setAttribute('aria-valuetext', primary + ' ' + slA.value + ', ' + secondary + ' ' + slB.value);
    }
    sync();
    slA.addEventListener('input', sync);
    if(slB) slB.addEventListener('input', sync);

    cv.addEventListener('keydown', (e) => {
      // SHIFT modifies which slider for two-axis canvases (F df1 vs df2,
      // normal a vs b). For F we use Arrow Up/Down for the secondary; for
      // normalCanvas (a, b) we use Arrow Up/Down too.
      const useSecondary = slB && (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.shiftKey);
      const target = useSecondary ? slB : slA;
      let handled = true;
      switch(e.key){
        case 'ArrowRight':
        case 'ArrowUp':   step(target, +1, false); break;
        case 'ArrowLeft':
        case 'ArrowDown': step(target, -1, false); break;
        case 'PageUp':    step(target, +1, true);  break;
        case 'PageDown':  step(target, -1, true);  break;
        case 'Home':      target.value = target.min; target.dispatchEvent(new Event('input',{bubbles:true})); break;
        case 'End':       target.value = target.max; target.dispatchEvent(new Event('input',{bubbles:true})); break;
        default: handled = false;
      }
      if(handled){ e.preventDefault(); }
    });
  });
}
