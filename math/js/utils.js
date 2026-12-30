// High school lessons use the light canvas palette even if StatPlay is in dark mode.
const palette = {
  cyan:'#1a6b7a', magenta:'#7a2060', yellow:'#6b5a00', purple:'#4a3090',
  green:'#1a6040', orange:'#7a4a00', text:'#1a1a2e', dim:'#5a6275',
  bg:'#ffffff', grid:'rgba(26,26,46,.08)', light:true
};
export function themeColors(){ return palette; }

export function resizeCanvas(c){
  if(!c||typeof c.getContext!=='function') return {ctx:null,w:0,h:0};
  const raw=window.devicePixelRatio||1;
  const dpr=(Number.isFinite(raw)&&raw>0)?Math.min(raw,8):1;
  const w=c.clientWidth||parseInt(c.getAttribute('width')||300,10);
  const h=c.clientHeight||parseInt(c.getAttribute('height')||300,10);
  if(w<=0||h<=0) return {ctx:null,w:0,h:0};
  c.width = w * dpr;
  c.height = h * dpr;
  const ctx=c.getContext('2d');
  if(!ctx) return {ctx:null,w:0,h:0};
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(c.getAttribute('aria-busy')==='true') c.removeAttribute('aria-busy');
  return {ctx,w,h};
}
