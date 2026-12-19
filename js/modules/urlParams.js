// Restore each control once, before the owning lesson starts its automatic demo.
export function initUrlParams(roots = new Map()){
  const pending = new Map();
  const params = new URLSearchParams(location.search);
  // The overlap slider normally starts with a maximum of 0.30. The Venn
  // module derives its real bounds from the two restored marginals.
  if(params.has('probPAB') && document.getElementById('probPAB')){
    document.getElementById('probPAB').max='1';
  }
  const count=document.getElementById('ptCiX');
  if(count){
    const sampleSize=document.getElementById('ptCiN');
    const n=params.get('ptCiN');
    if(n?.trim() && Number.isFinite(Number(n))) sampleSize.value=n;
    count.max=sampleSize.value;
    const oldRatio=params.get('ptCiP');
    const x=params.get('ptCiX');
    if(!(x?.trim() && Number.isFinite(Number(x))) && oldRatio?.trim() && Number.isFinite(Number(oldRatio))){
      const ratio=Math.max(0,Math.min(1,Number(oldRatio)));
      params.set('ptCiX',String(Math.round(ratio*Number(sampleSize.value))));
    }
  }
  for(const [id,value] of params){
    const el=document.getElementById(id);
    if(!el || !el.matches('input[type="range"],select')) continue;
    if(el.tagName==='SELECT' && ![...el.options].some(o=>o.value===value)) continue;
    if(el.type==='range' && (!value.trim() || !Number.isFinite(Number(value)))) continue;
    el.value=value;
    // Nested panels (the errors experiment within hypothesis testing) own
    // their own inputs. Choose the closest registered ancestor.
    let owner=el;
    while(owner && !roots.has(owner)) owner=owner.parentElement;
    const key=roots.get(owner);
    if(!pending.has(key)) pending.set(key,new Set());
    pending.get(key).add(el);
  }
  function notify(key){
    const controls=pending.get(key);
    if(!controls) return;
    pending.delete(key);
    // These lessons read every control and update their own labels at init.
    // Synthetic user input here would cancel their visibility-driven demos.
    if(['clt','ci','prob','anova'].includes(key)) return;
    for(const el of controls){
      // The simulation reads restored settings on startup. Only real edits should stop its demo.
      if(key==='proptest' && ['ptCiSimP','ptCiSimN','ptCiSimLvl'].includes(el.id)) continue;
      el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));
    }
  }
  notify(undefined);
  return notify;
}
