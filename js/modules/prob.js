import { localize } from './localize.js';
// StatPlay — module: Probability Rules (Venn Diagram)
import { $, TAU, canvasPoint, resizeCanvas, drawGrid, themeColors, withAlpha, throttledDraw, debouncedResize, getLang } from '../utils.js';

export function initProb(){
  if(!document.getElementById('probCanvas')) return;
  const canvas=$('probCanvas');
  canvas.style.cursor='ew-resize';

  const slPA=$('probPA'), slPB=$('probPB'), slPAB=$('probPAB');
  const btnIndep=$('probIndep');

  const lang=()=>getLang();
  const lbl=(ja,en)=>lang()==='en'?en:ja;

  function getPA(){return parseFloat(slPA.value);}
  function getPB(){return parseFloat(slPB.value);}
  function getPAB(){return parseFloat(slPAB.value);}
  const formatP = p => Number(p.toFixed(4)).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:4});

  function clampPAB(){
    const a = Math.round(getPA() * 100);
    const b = Math.round(getPB() * 100);
    const value = getPAB();
    const low = Math.max(0, a + b - 100), high = Math.min(a,b);
    slPAB.min = String(low / 100);
    slPAB.max = String(high / 100);
    slPAB.value = String(Math.max(low/100, Math.min(high/100, value)));
  }

  function updateInfo(){
    const pA=getPA(), pB=getPB(), pAB=getPAB();
    const pUnion=pA+pB-pAB;
    for (const el of [slPA,slPB,slPAB]) $(el.id+'Val').textContent = formatP(Number(el.value));
    const pCondAB=pB>0?(pAB/pB):0;
    const pCondBA=pA>0?(pAB/pA):0;
    const indep=Math.round(pAB*10000)===Math.round(pA*100)*Math.round(pB*100);

    if($('probUnion'))  $('probUnion').textContent=pUnion.toFixed(4);
    if($('probCondAB')) $('probCondAB').textContent=pB>0?pCondAB.toFixed(4):'—';
    if($('probCondBA')) $('probCondBA').textContent=pA>0?pCondBA.toFixed(4):'—';
    if($('probIndepCheck')) $('probIndepCheck').textContent=indep
      ?lbl(localize('独立 (Yes)', "独立", "獨立"),'Independent (Yes)')
      :lbl(localize('非独立 (No)', "不独立", "不獨立"),'Not Independent (No)');
  }

  let handle;
  function draw(){
    const {ctx,w,h}=resizeCanvas(canvas);
    drawGrid(ctx,w,h);
    const tc=themeColors();
    const lt=tc.light;

    const pA=getPA(), pB=getPB(), pAB=getPAB();
    const pUnion=pA+pB-pAB;

    // --- sample space rectangle ---
    const pad=w<480?16:30;
    const rw=w-pad*2, rh=h-pad*2;
    ctx.strokeStyle=withAlpha(tc.text,0.3);
    ctx.lineWidth=1;
    ctx.strokeRect(pad,pad,rw,rh);
    ctx.fillStyle=withAlpha(tc.dim,0.06);
    ctx.fillRect(pad,pad,rw,rh);

    // --- circle geometry ---
    const maxR=Math.min(rw/4.05,(rh-10)/2);
    const rA=maxR*Math.sqrt(pA);
    const rB=maxR*Math.sqrt(pB);

    // compute center distance from desired overlap area
    // overlap fraction relative to smaller circle
    const cx=w/2, cy=h/2;
    // position circles so overlap is proportional to P(A∩B)
    // use a heuristic: d = rA + rB - k, where k scales with P(A∩B)
    const maximum = rA+rB, minimum = Math.abs(rA-rB);
    const dxPerUnit = (maximum-minimum) / (2*Math.min(pA,pB));
    const dist = maximum - 2*dxPerUnit*pAB;
    const xA=cx-dist/2, xB=cx+dist/2;
    handle = {x:xB+rB, y:cy, dxPerUnit};

    // --- draw circle fills ---
    // A only (cyan)
    ctx.save();
    ctx.beginPath();ctx.arc(xA,cy,rA,0,TAU);ctx.closePath();ctx.clip();
    // subtract B
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.arc(xB,cy,rB,0,TAU,true);ctx.closePath();
    ctx.fillStyle=withAlpha(tc.cyan,lt?0.25:0.18);
    ctx.shadowBlur=lt?2:10;ctx.shadowColor=tc.cyan;
    ctx.fill();
    ctx.restore();

    // B only (magenta)
    ctx.save();
    ctx.beginPath();ctx.arc(xB,cy,rB,0,TAU);ctx.closePath();ctx.clip();
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.arc(xA,cy,rA,0,TAU,true);ctx.closePath();
    ctx.fillStyle=withAlpha(tc.magenta,lt?0.25:0.18);
    ctx.shadowBlur=lt?2:10;ctx.shadowColor=tc.magenta;
    ctx.fill();
    ctx.restore();

    // Intersection (yellow)
    if(pAB>0 && dist<rA+rB){
      ctx.save();
      ctx.beginPath();ctx.arc(xA,cy,rA,0,TAU);ctx.closePath();ctx.clip();
      ctx.beginPath();ctx.arc(xB,cy,rB,0,TAU);ctx.closePath();
      ctx.fillStyle=withAlpha(tc.yellow,lt?0.4:0.3);
      ctx.shadowBlur=lt?2:14;ctx.shadowColor=tc.yellow;
      ctx.fill();
      ctx.restore();
    }

    // --- circle outlines ---
    ctx.lineWidth=2;
    ctx.shadowBlur=lt?1:8;
    ctx.shadowColor=tc.cyan;ctx.strokeStyle=tc.cyan;
    ctx.beginPath();ctx.arc(xA,cy,rA,0,TAU);ctx.stroke();
    ctx.shadowColor=tc.magenta;ctx.strokeStyle=tc.magenta;
    ctx.beginPath();ctx.arc(xB,cy,rB,0,TAU);ctx.stroke();
    ctx.shadowBlur=0;

    ctx.beginPath(); ctx.arc(handle.x,cy,5,0,TAU);
    ctx.fillStyle=tc.magenta; ctx.fill();
    // --- labels on diagram ---
    const fs=Math.max(11,Math.min(14,w/40));
    ctx.font=`bold ${Math.max(fs,13)}px sans-serif`;
    ctx.textAlign='center';ctx.textBaseline='middle';

    // A label
    ctx.fillStyle=tc.cyan;
    ctx.fillText('A',xA-rA*0.45,cy-rA*0.5);
    ctx.font=`${fs-1}px "Courier New",monospace`;
    if(w>520) ctx.fillText('P(A)='+pA.toFixed(2),xA-rA*0.3,cy+rA*0.65);

    // B label
    ctx.fillStyle=tc.magenta;
    ctx.font=`bold ${Math.max(fs,13)}px sans-serif`;
    ctx.fillText('B',xB+rB*0.45,cy-rB*0.5);
    ctx.font=`${fs-1}px "Courier New",monospace`;
    if(w>520) ctx.fillText('P(B)='+pB.toFixed(2),xB+rB*0.3,cy+rB*0.65);

    // In a small diagram the numeric readouts are already directly below.
    if(w>520 && pAB>0 && dist<rA+rB){
      ctx.fillStyle=tc.yellow;
      ctx.font=`${fs-1}px "Courier New",monospace`;
      ctx.fillText('P(A\u2229B)',cx,cy-8);
      ctx.fillText('='+formatP(pAB),cx,cy+8);
    }

    // --- formulas at bottom ---
    const fmtY=h-8;
    ctx.fillStyle=withAlpha(tc.text,0.8);
    ctx.font=`${Math.max(10,fs-2)}px "Courier New",monospace`;
    ctx.textAlign='left';
    ctx.fillText('P(A\u222aB) = P(A)+P(B)\u2212P(A\u2229B) = '+pUnion.toFixed(4),pad+4,fmtY);

    ctx.textAlign='right';
    const condStr=pB>0
      ?'P(A|B) = P(A\u2229B)/P(B) = '+(pAB/pB).toFixed(4)
      :'P(A|B) = —';
    if(w>550) ctx.fillText(condStr,w-pad-4,fmtY);

    // sample space label
    ctx.textAlign='left';
    ctx.fillStyle=withAlpha(tc.text,0.4);
    ctx.font=`${fs-2}px "Courier New",monospace`;
    ctx.fillText(lbl(localize('\u03a9 (\u6a19\u672c\u7a7a\u9593)', "Ω（样本空间）", "Ω（樣本空間）"),'\u03a9 (Sample Space)'),pad+4,pad+12);
  }

  // --- event handlers ---
  const sched=throttledDraw(()=>draw());
  slPA.oninput=()=>{clampPAB();updateInfo();sched();};
  slPB.oninput=()=>{clampPAB();updateInfo();sched();};
  slPAB.oninput=()=>{updateInfo();sched();};

  btnIndep.onclick=()=>{
    const pA=getPA(), pB=getPB();
    const indepVal=Math.min(pA*pB, Math.min(pA,pB));
    slPAB.value=indepVal.toFixed(4);
    clampPAB();
    updateInfo();
    draw();
  };

  canvas.style.touchAction='none';
  let drag=null;
  canvas.addEventListener('pointerdown', e=>{
    if(drag || !handle) return;
    const point=canvasPoint(canvas,e.clientX,e.clientY);
    const overlap=Math.hypot(point.x-handle.x,point.y-handle.y)<=16;
    drag={id:e.pointerId, slider:overlap?slPAB:(e.shiftKey?slPB:slPA), start:point.x,
      overlap:getPAB(), scale:handle.dxPerUnit};
    canvas.setPointerCapture(e.pointerId);
    move(e);
  });
  function move(e){
    if(!drag || drag.id!==e.pointerId) return;
    const {x}=canvasPoint(canvas,e.clientX,e.clientY);
    const slider=drag.slider;
    slider.value=slider===slPAB ? Math.round((drag.overlap-(x-drag.start)/drag.scale)*100)/100 :
      Number(slider.min)+x/canvas.clientWidth*(Number(slider.max)-Number(slider.min));
    slider.dispatchEvent(new Event('input',{bubbles:true}));
  }
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});

  // initial
  clampPAB();
  updateInfo();
  draw();

  // redraw on resize
  window.addEventListener('resize',debouncedResize(draw));
}
