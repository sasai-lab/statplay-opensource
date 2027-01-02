// Column-specific enhancement on top of the shared site controls.
import { initSiteShell } from './site-shell.js';
import { initScrolltop } from './scrolltop.js';
const columnShellInitialized = new WeakSet();
export function initColumnShell() {
  if (columnShellInitialized.has(document) || !document.body.classList.contains('column-page')) return;
  columnShellInitialized.add(document);
  initSiteShell();
  initScrolltop();
}
initColumnShell();

// Compare both values in standard-deviation units, using the examples below.
const heightInput = document.getElementById('compareHeight');
if (heightInput) {
  const compare = () => {
    const { mean, sd, unit } = heightInput.dataset;
    const z = (heightInput.valueAsNumber - Number(mean)) / Number(sd);
    document.getElementById('heightValue').value = heightInput.value + ' ' + unit;
    document.getElementById('heightBar').value = z;
    document.getElementById('heightZ').value = z.toFixed(2) + ' σ';
  };
  heightInput.addEventListener('input', compare);
  compare();
}
