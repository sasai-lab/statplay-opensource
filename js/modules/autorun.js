// StatPlay — module: AUTO-RUN ON SCROLL

export function initAutorun(){
  const panels=document.querySelectorAll('[data-autorun]');
  const seen=new WeakSet();
  const ready=new WeakSet();
  for(const panel of panels){
    document.getElementById(panel.dataset.autorun)?.addEventListener('click',()=>seen.add(panel));
    // A reader who has started editing the experiment owns its state.
    panel.addEventListener('pointerdown',()=>seen.add(panel),{once:true});
    panel.addEventListener('keydown',()=>seen.add(panel),{once:true});
  }
  function visibleEnough(el){
    const r=el.getBoundingClientRect();
    const vh=window.innerHeight||document.documentElement.clientHeight||0;
    if(r.height<=0) return false;
    const overlap=Math.min(r.bottom,vh)-Math.max(r.top,0);
    return overlap>0 && overlap/r.height>=0.35;
  }
  function fire(target){
    if(!ready.has(target) || seen.has(target) || window.__REDUCED_MOTION) return;
    const id=target.getAttribute('data-autorun');
    const btn=document.getElementById(id);
    if(btn){seen.add(target);btn.click();}
  }
  const io=new IntersectionObserver(entries=>{
    entries.forEach(e=>{ if(e.isIntersecting && e.intersectionRatio>=0.35) fire(e.target); });
  },{threshold:0.35});
  panels.forEach(p=>io.observe(p));

  document.addEventListener('statplay:widget-ready',ev=>{
    const sentinel=ev && ev.detail && ev.detail.sentinel;
    const root=sentinel ? document.getElementById(sentinel) : null;
    if(!root) return;
    root.querySelectorAll('[data-autorun]').forEach(p=>{
      ready.add(p);
      if(visibleEnough(p)) fire(p);
    });
  });
}
