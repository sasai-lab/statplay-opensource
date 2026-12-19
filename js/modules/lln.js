import { localize } from './localize.js';
// StatPlay — module: 3) LLN
import { $, canvasPoint, resizeCanvas, drawGrid, neonLine, themeColors, withAlpha, isEn } from '../utils.js';

import { lessonAnimation } from './lesson-animation.js';

export function initLln(){
  if(!document.getElementById('llnCanvas')) return;
  const canvas = $('llnCanvas');
  const history = [];
  let running = false, selected=0;
  const animation=lessonAnimation(draw);
  const marks=[...document.querySelectorAll('#llnMarks button')];
  marks.forEach(btn=>{btn.onclick=()=>{selected=Number(btn.value);draw();};});
  let head = 0, n = 0;
  const pSlider=$('llnP');pSlider.oninput=()=>{$('llnPVal').textContent=parseFloat(pSlider.value).toFixed(2);$('llnTrue').textContent=parseFloat(pSlider.value).toFixed(2);reset();};
  const LLN_MAX=3000;
  const trialX=(count,width)=>26+Math.log10(count)/Math.log10(LLN_MAX)*(width-44);
  const ratioY=(ratio,height)=>height-30-ratio*(height-60);
  $('llnRun').onclick=()=>{if(running) return; if(n>=LLN_MAX) reset(); running=true; run();};
  $('llnReset').onclick=reset;
  function reset(){animation.stop();history.length=0;head=0;n=0;selected=0;running=false;draw();}
  function run(){
    const p = parseFloat(pSlider.value);
    const MAX = LLN_MAX;
    const TARGET_MS = 10000;
    animation.play(TARGET_MS,frac=>{
      // 3-segment piecewise easing — slow slow slow … then どどど
      let eased;
      if(frac<0.45){
        eased = Math.pow(frac/0.45, 4) * 0.05;
      } else if(frac<0.75){
        const r=(frac-0.45)/0.30;
        eased = 0.05 + r*r * 0.25;
      } else {
        const r=(frac-0.75)/0.25;
        eased = 0.30 + (1 - Math.pow(1-r, 2)) * 0.70;
      }
      const targetN=Math.min(MAX,Math.ceil(eased*MAX));
      while(n<targetN){head+=Math.random()<p?1:0; n++; history.push(head);}
      draw();
      if(frac===1){running=false;window.__notifyDone?.('llnRun');}
    });
  }
  function draw(){
    $('llnN').textContent=n;
    $('llnCur').textContent=n?(head/n).toFixed(4):'—';
    marks.forEach(btn=>{
      btn.disabled=Number(btn.value)>n;
      btn.setAttribute('aria-pressed',String(Number(btn.value)===selected));
    });
    $('llnSnapshot').textContent=selected?history[selected-1]+' / '+selected:'';
    $('llnFlips').textContent=history.slice(0,10).map((v,i)=>v>(history[i-1]||0)?
      (isEn()?'H':localize('表', "正面", "正面")):(isEn()?'T':localize('裏', "反面", "反面"))).join(' ');
    const {ctx,w,h} = resizeCanvas(canvas);
    drawGrid(ctx,w,h);
    const tc = themeColors();
    const p=parseFloat(pSlider.value);
    // Each decade gets equal space: the first ten flips remain readable at 3,000.
    const left=26,right=w-18,top=30,bottom=h-30;
    const x=count=>trialX(count,w);
    const y=ratio=>ratioY(ratio,h);
    const font='11px sans-serif';
    ctx.font=font;ctx.fillStyle=tc.yellow;ctx.textAlign='left';
    ctx.fillText('μ = '+p.toFixed(2),left,15);
    if(n){
      ctx.fillStyle=tc.cyan;ctx.textAlign='right';
      ctx.fillText('X̄ = '+(head/n).toFixed(4),right,15);
    }
    ctx.strokeStyle=withAlpha(tc.yellow,.75);ctx.setLineDash([6,4]);
    ctx.beginPath();ctx.moveTo(left,y(p));ctx.lineTo(right,y(p));ctx.stroke();ctx.setLineDash([]);
    const pts=history.map((heads,i)=>[x(i+1),y(heads/(i+1))]);
    if(n>1) neonLine(ctx,pts,tc.cyan,8,2);
    for(const btn of marks){
      const count=Number(btn.value);
      if(count>n) continue;
      const [px,py]=pts[count-1];
      ctx.beginPath();ctx.arc(px,py,count===selected?5:3,0,2*Math.PI);
      ctx.fillStyle=count===selected?tc.yellow:tc.cyan;ctx.fill();
    }
    ctx.fillStyle=tc.dim;ctx.font=font;ctx.textAlign='right';
    ctx.fillText('1',left-6,top+3);ctx.fillText('0',left-6,bottom+3);
    ctx.textAlign='center';
    for(const count of [1,10,100,1000,LLN_MAX]) ctx.fillText(String(count),x(count),bottom+12);
    ctx.fillText(isEn()?'Trials (log scale)':localize('試行回数（対数目盛）', "试验次数（对数刻度）", "試驗次數（對數刻度）"),w/2,h-3);
  }
  canvas.addEventListener('click',e=>{
    const point=canvasPoint(canvas,e.clientX,e.clientY);
    const w=canvas.clientWidth, h=canvas.clientHeight;
    for(const btn of marks){
      const count=Number(btn.value);
      if(count>n) continue;
      const x=trialX(count,w);
      const y=ratioY(history[count-1]/count,h);
      if(Math.hypot(point.x-x,point.y-y)<=14){btn.click();break;}
    }
  });
  draw();
}
