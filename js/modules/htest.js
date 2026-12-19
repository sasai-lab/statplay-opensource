import { localize } from './localize.js';
// StatPlay — module: 5) HYPOTHESIS TEST
import { $, normCDF, normPDF, zCritical, resizeCanvas, drawGrid, neonLine, neonFill, themeColors, withAlpha, throttledDraw, isEn, makeAxisMap } from '../utils.js';

export function initHtest(){
  if(!document.getElementById('testCanvas')) return;
  const canvas=$('testCanvas');
  const z=$('tZ'),a=$('tA'),type=$('tType');
  const sched=throttledDraw(()=>draw());
  [z,a].forEach(s=>s.oninput=()=>{$('tZVal').textContent=parseFloat(z.value).toFixed(2);$('tAVal').textContent=parseFloat(a.value).toFixed(3);sched();});
  window.addEventListener('resize',sched);
  type.onchange=draw;
  function draw(){
    const {ctx,w,h} = resizeCanvas(canvas);
    drawGrid(ctx,w,h);
    const tc = themeColors();
    const zObs = parseFloat(z.value);
    const alpha = parseFloat(a.value);
    const t = type.value;
    const lo = -4.5, hi = 4.5;
    const peak = normPDF(0);
    const { xToPx, yToPx } = makeAxisMap({ w, h, lo, hi, peak, marginTop: 40, marginBottom: 20 });
    // critical
    let crit;let rejection;
    if(t==='two'){crit=zCritical(alpha);rejection=[[-hi,-crit],[crit,hi]];}
    else if(t==='right'){crit=zCritical(alpha*2);rejection=[[crit,hi]];}
    else {crit=-zCritical(alpha*2);rejection=[[lo,crit]];}

    // rejection fills
    const axisY=h-20;
    rejection.forEach(r=>{
      const pts=[[xToPx(r[0]),axisY]];
      for(let x=r[0];x<=r[1];x+=0.05) pts.push([xToPx(x),yToPx(normPDF(x))]);
      pts.push([xToPx(r[1]),axisY]);
      ctx.save();
      ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.closePath();ctx.clip();ctx.strokeStyle=withAlpha(tc.magenta,.85);
      ctx.beginPath();
      for(let x=xToPx(r[0])-h;x<xToPx(r[1]);x+=6){
        ctx.moveTo(x,axisY);ctx.lineTo(x+h,axisY-h);
      }
      ctx.stroke();ctx.restore();
    });
    // annotation: rejection region labels
    const greekFont10='bold 10px "Courier New","Segoe UI","Hiragino Sans",sans-serif';
    ctx.fillStyle=withAlpha(tc.magenta,.85);ctx.font=greekFont10;
    const rejLabel=isEn()?'Reject H₀':localize('棄却域', "拒绝域", "拒絕域");
    if(w>=520 && t==='two'){
      ctx.fillText(rejLabel,xToPx(-4.3),h-28);
      ctx.fillText(rejLabel,xToPx(2.6),h-28);
    } else if(w>=520 && t==='right'){
      ctx.fillText(rejLabel,xToPx(2.6),h-28);
    } else if(w>=520){
      ctx.fillText(rejLabel,xToPx(-4.3),h-28);
    }

    // curve
    const curve=[];for(let px=0;px<=w;px+=1){const x=lo+px/w*(hi-lo);curve.push([px,yToPx(normPDF(x))]);}
    neonLine(ctx,curve,tc.cyan,14,2.5);

    // critical value vertical marker (yellow dashed)
    ctx.strokeStyle=withAlpha(tc.yellow,.8);ctx.setLineDash([4,4]);ctx.lineWidth=1.5;
    if(t==='two'){[-crit,crit].forEach(cv=>{ctx.beginPath();ctx.moveTo(xToPx(cv),12);ctx.lineTo(xToPx(cv),h-20);ctx.stroke();});}
    else{ctx.beginPath();ctx.moveTo(xToPx(crit),12);ctx.lineTo(xToPx(crit),h-20);ctx.stroke();}
    ctx.setLineDash([]);
    // annotation: critical value labels
    ctx.fillStyle=tc.yellow;ctx.font='bold 11px "Courier New"';
    if(w>=520 && t==='two'){
      ctx.fillText(`−${Math.abs(crit).toFixed(2)}`,xToPx(-crit)-36,h-24);
      ctx.fillText(`+${Math.abs(crit).toFixed(2)}`,xToPx(crit)+4,h-24);
    } else if(w>=520){
      ctx.fillText(crit.toFixed(2),xToPx(crit)+(t==='left'?-32:4),h-24);
    }

    // z marker (observed) — dash-dot line + diamond for color-blind accessibility
    ctx.strokeStyle=tc.green;ctx.lineWidth=tc.light?2.5:2;ctx.shadowBlur=tc.light?2:14;ctx.shadowColor=tc.green;
    ctx.setLineDash([10,3,2,3]);
    ctx.beginPath();ctx.moveTo(xToPx(zObs),10);ctx.lineTo(xToPx(zObs),h-20);ctx.stroke();ctx.shadowBlur=0;
    ctx.setLineDash([]);
    // diamond marker at top of Z line
    const zPx=xToPx(zObs),dm=5;
    ctx.fillStyle=tc.green;
    ctx.beginPath();ctx.moveTo(zPx,10);ctx.lineTo(zPx+dm,10+dm);ctx.lineTo(zPx,10+dm*2);ctx.lineTo(zPx-dm,10+dm);ctx.closePath();ctx.fill();
    ctx.font='bold 12px "Courier New"';if(w>=520) ctx.fillText(`Z = ${zObs.toFixed(2)}`,xToPx(zObs)+4,24);

    // p-value shading (orange, distinct from rejection region magenta)
    let pval;
    if(t==='two'){
      pval=2*(1-normCDF(Math.abs(zObs)));
      const az=Math.abs(zObs);
      [[-hi,-az],[az,hi]].forEach(r=>{
        const pp=[[xToPx(r[0]),axisY]];
        for(let x=r[0];x<=r[1];x+=0.05) pp.push([xToPx(x),yToPx(normPDF(x))]);
        pp.push([xToPx(r[1]),axisY]);
        neonFill(ctx,pp,tc.orange,.25);
      });
    } else if(t==='right'){
      pval=1-normCDF(zObs);
      const pp=[[xToPx(zObs),axisY]];
      for(let x=zObs;x<=hi;x+=0.05) pp.push([xToPx(x),yToPx(normPDF(x))]);
      pp.push([xToPx(hi),axisY]);
      neonFill(ctx,pp,tc.orange,.25);
    } else {
      pval=normCDF(zObs);
      const pp=[[xToPx(lo),axisY]];
      for(let x=lo;x<=zObs;x+=0.05) pp.push([xToPx(x),yToPx(normPDF(x))]);
      pp.push([xToPx(zObs),axisY]);
      neonFill(ctx,pp,tc.orange,.25);
    }

    // p-value label on canvas
    ctx.fillStyle=tc.orange;ctx.font='bold 11px "Courier New"';
    const pLabel='p = '+pval.toFixed(4);
    const pLabelX=t==='left'?xToPx(zObs)-ctx.measureText(pLabel).width-6:xToPx(zObs)+6;
    if(w>=520) ctx.fillText(pLabel,pLabelX,40);

    // decision: does z fall in rejection region?
    let reject=false;
    if(t==='two') reject=Math.abs(zObs)>=crit;
    else if(t==='right') reject=zObs>=crit;
    else reject=zObs<=crit;
    $('tZstat').textContent=zObs.toFixed(3);
    $('tCrit').textContent=(t==='two'?'±':'')+crit.toFixed(3);
    $('tPval').textContent=pval.toFixed(4);
    $('tPval').style.color=pval<parseFloat(a.value)?'var(--magenta)':'var(--green)';
    $('tDecision').textContent=(isEn())?(reject?'Reject H₀':'Fail to reject H₀'):(reject?localize('H₀ 棄却', "拒绝 H₀", "拒絕 H₀"):localize('H₀ 棄却できず', "未能拒绝 H₀", "未能拒絕 H₀"));
    $('tDecision').style.color=reject?'var(--magenta)':'var(--green)';

    // axis
    ctx.fillStyle=tc.dim;ctx.font='10px "Courier New"';
    for(let x=-4;x<=4;x+=1)ctx.fillText(x.toString(),xToPx(x)-4,h-6);
  }
  draw();
}
