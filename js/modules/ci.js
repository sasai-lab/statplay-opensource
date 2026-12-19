import { localize } from './localize.js';
import { $, rng_normal, zCritical, resizeCanvas, themeColors, withAlpha, makeAxisMap, isEn } from '../utils.js';
import { lessonAnimation, onLessonView } from './lesson-animation.js';
import { drawLessonField, drawSignal } from './lesson-drawing.js';

export function initCi(){
  if(!document.getElementById('ciCanvas')) return;
  const canvas = $('ciCanvas'), slider = $('ciN'), level = $('ciLvl');
  const intervals = [], misses = [], limit = 300;
  let n = Number(slider.value), confidence = Number(level.value);
  let width = halfWidth(), focus = -1, reveal = 1, running = false, extent = 0;
  let comparison = null;
  const animation = lessonAnimation(draw);
  function halfWidth() { return zCritical(1 - confidence / 100) / Math.sqrt(n); }
  function showSettings() {
    $('ciNVal').textContent = n;
    $('ciLvlVal').textContent = $('ciExp').textContent = confidence + '%';
  }
  function add() {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += rng_normal(0, 1);
    const mean = sum / n, lo = mean-width, hi = mean+width, hit = lo <= 0 && hi >= 0;
    if (!hit) misses.push(intervals.length);
    intervals.push({mean,lo,hi,hit});
    extent = Math.max(extent, 1.1*Math.abs(lo), 1.1*Math.abs(hi));
  }
  function refresh() {
    const count = intervals.length;
    $('ciMade').textContent = count;
    $('ciCov').textContent = count >= 30 ? (100 * (count-misses.length) / count).toFixed(1) + '%' : '—';
    $('ciMiss').disabled = !misses.length;
    $('ciCompare').disabled = !count;
    canvas.setAttribute('aria-valuemax', String(Math.max(1,count)));
    canvas.setAttribute('aria-valuenow', String(Math.max(1,focus+1)));
    canvas.setAttribute('aria-disabled', String(!count));
    canvas.setAttribute('aria-valuetext', count ? (isEn()?'Interval ':localize('区間 ', "区间 ", "區間 "))+(focus+1)+' / '+count : (isEn()?'No intervals':localize('区間はまだありません', "尚未生成区间", "尚未產生區間")));
    draw();
  }
  function formatBound(value) {
    // Keep the side of zero visible for intervals with an endpoint very near μ.
    if (value === 0 || Math.abs(value) >= 0.005) return value.toFixed(2);
    return Math.abs(value) < 0.0001 ? value.toExponential(1) : value.toPrecision(2);
  }
  function describe() {
    const iv = intervals[focus];
    const prefix = isEn() ? 'Interval ' : localize('区間 ', "区间 ", "區間 ");
    $('ciResult').textContent = iv ? prefix + (focus+1) + '　[' + formatBound(iv.lo) + ', ' + formatBound(iv.hi) + ']　' +
      (iv.hit ? (isEn() ? 'contains μ = 0.' : localize('母平均 0 を含みます。', "包含总体均值 0。", "包含母體平均數 0。")) : (isEn() ? 'misses μ = 0.' : localize('母平均 0 は区間の外です。', "总体均值 0 在区间外。", "母體平均數 0 在區間外。"))) : '';
  }
  function applyConfidence(value) {
    confidence=value; level.value=String(Math.round(value)); width=halfWidth(); showSettings();
    misses.length=0;
    intervals.forEach((iv,i)=>{
      iv.lo=iv.mean-width; iv.hi=iv.mean+width;
      iv.hit=iv.lo<=0 && iv.hi>=0;
      if(!iv.hit) misses.push(i);
      extent=Math.max(extent,1.1*(Math.abs(iv.mean)+width));
    });
  }
  function stop() {
    animation.stop(); running=false; reveal=1; comparison=null;
    if(!Number.isInteger(confidence)) applyConfidence(Math.round(confidence));
  }
  function reset() {
    stop(); intervals.length=misses.length=0; focus=-1; extent=0; describe(); refresh();
  }
  function inspect(i) {
    if (i < 0 || i >= intervals.length) return;
    stop(); focus=i; describe(); refresh();
    animation.play(760, t=>{reveal=t; draw();});
  }
  function one(animate=true) {
    stop();
    if (intervals.length >= limit) reset();
    add(); focus=intervals.length-1; describe(); refresh();
    if (animate) inspect(focus);
  }
  function run() {
    stop();
    if (intervals.length >= limit) reset();
    const initial=intervals.length;
    running=true; $('ciResult').textContent='';
    let heldMiss = misses[0] ?? -1, selectedAt=0;
    // Leave enough time to follow the first few intervals, then weave the full set.
    animation.play(7300, t=>{
      const ramp=t<=0.28 ? 0.018*t/0.28 : 0.018 + 0.982*((t-0.28)/0.72)**1.7;
      const target=Math.min(limit,initial+Math.ceil((limit-initial)*ramp));
      while (intervals.length < target) add();
      if (heldMiss < 0 && misses.length) heldMiss=misses[0];
      const nextFocus=heldMiss >= 0 ? heldMiss : intervals.length-1;
      if(nextFocus!==focus) selectedAt=t;
      focus=nextFocus;
      reveal=window.__REDUCED_MOTION || t===1 ? 1 : Math.min(1,(t-selectedAt)*14);
      if (t===1) {
        running=false;
        const hits=intervals.length-misses.length;
        $('ciResult').textContent=isEn() ? hits+' of 300 intervals contain μ = 0. Misses: '+misses.length+'.' :
          localize('母平均 0 を含む区間は ', "包含总体均值 0 的区间有 ", "包含母體平均數 0 的區間有 ")+hits+localize('本。外れた区間は ', " 个，未包含的有 ", " 個，未包含的有 ")+misses.length+localize('本です。', " 个。", " 個。");
        window.__notifyDone?.('ciRun');
      }
      refresh();
    });
  }
  function configure() {
    const nextN=Number(slider.value), nextLevel=Number(level.value);
    if(n===nextN && Math.round(confidence)===nextLevel) { draw(); return; }
    stop();
    if(n===nextN){
      applyConfidence(nextLevel); describe(); refresh();
    } else {
      n=nextN; reset(); applyConfidence(nextLevel); one(false);
    }
  }
  function compareConfidence() {
    if(!intervals.length) return;
    stop();
    const width95=zCritical(0.05)/Math.sqrt(n);
    // Fix the axis for the whole replay. Only the interval widths change.
    for(const iv of intervals) extent=Math.max(extent,1.1*(Math.abs(iv.mean)+width95));
    applyConfidence(80);
    const crossing=intervals.findIndex(iv=>!iv.hit && Math.abs(iv.mean)<=width95);
    if(crossing>=0) focus=crossing;
    comparison={width80:width, hits80:intervals.length-misses.length};
    $('ciResult').textContent=isEn()?'The sample means stay in place.':localize('標本平均の位置はそのままです。', "样本均值的位置不变。", "樣本平均數的位置不變。");
    animation.play(3600,t=>{
      const u=Math.max(0,Math.min(1,(t-0.24)/0.64));
      const next=Math.round(10*(80+15*u*u*(3-2*u)))/10;
      if(next!==confidence) applyConfidence(next);
      if(t===1){
        const pair=comparison.hits80+' → '+(intervals.length-misses.length)+' / '+intervals.length;
        $('ciResult').textContent=(isEn()?'Intervals covering μ, 80% → 95%: ':localize('同じ標本で母平均を含む本数　80% → 95%　', "同一批样本中覆盖总体均值的区间数　80% → 95%　", "同一批樣本中覆蓋母體平均數的區間數　80% → 95%　"))+pair;
      }
      refresh();
    });
  }
  // Place the entire run in order. Reserve space around the selected line so
  // its endpoints and its distance from the true mean remain visible.
  function rowY(index,h) {
    const count=Math.max(1,intervals.length);
    const gap=count>10 && focus>=0 ? 26 : 0;
    const position=(index+0.5)/count;
    const offset=index<focus?0:index===focus?gap/2:gap;
    return 84+position*(h-52-84-gap)+offset;
  }
  function draw() {
    const {ctx,w,h}=resizeCanvas(canvas);
    if (!ctx || !w) return;
    const tc=themeColors(), en=isEn(), count=intervals.length, hits=count-misses.length;
    drawLessonField(ctx,w,h);
    const edge=w<370?16:24, plotTop=80, plotBottom=h-48;
    const radius=Math.max(4.8/Math.sqrt(n),extent);
    const {xToPx}=makeAxisMap({w,h,lo:-radius,hi:radius,peak:1,marginLeft:edge,marginRight:edge});
    const mid=xToPx(0);
    ctx.fillStyle=tc.text; ctx.font=w<300?'650 15px system-ui':'650 19px system-ui';
    ctx.fillText(confidence+(en?'% intervals':localize('% 信頼区間', "% 置信区间", "% 信賴區間")),edge,29);
    ctx.font='12px system-ui'; ctx.fillStyle=tc.dim;
    ctx.fillText(comparison ? (en?'Dotted caps: 80%':localize('点線の端は80%の幅', "虚线标出 80% 区间的两端", "虛線標出 80% 區間的兩端")) : (en?'Sample size n = ':localize('標本サイズ n = ', "样本量 n = ", "樣本數 n = "))+n,edge,49);
    ctx.textAlign='right'; ctx.fillStyle=tc.cyan; ctx.font='bold 19px monospace';
    ctx.fillText(hits+' / '+count,w-edge,29); ctx.fillStyle=tc.dim; ctx.font='11px system-ui';
    ctx.fillText(en?'cover μ / total':localize('母平均を含む / 全区間', "覆盖总体均值的区间数 / 总区间数", "覆蓋母體平均數的區間數 / 總區間數"),w-edge,49);
    ctx.textAlign='left';
    ctx.fillStyle=withAlpha(tc.yellow,0.10); ctx.fillRect(mid-4,plotTop,8,plotBottom-plotTop);
    ctx.strokeStyle=tc.yellow; ctx.lineWidth=1.5; ctx.setLineDash([5,4]);
    ctx.beginPath(); ctx.moveTo(mid,plotTop); ctx.lineTo(mid,plotBottom); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle=tc.yellow; ctx.textAlign='center'; ctx.font='bold 12px system-ui';
    ctx.fillText(en?'Population μ = 0':localize('母平均 μ = 0', "总体均值 μ = 0", "母體平均數 μ = 0"),mid,74); ctx.textAlign='left';

    ctx.textAlign='center'; ctx.font='11px monospace'; ctx.fillStyle=tc.dim;
    const tick=Number((radius/2).toPrecision(1));
    for(const value of [-tick,0,tick]){
      const x=xToPx(value);
      ctx.fillRect(x-0.5,plotBottom,1,4);
      ctx.fillText(String(value),x,plotBottom+15);
    }
    ctx.textAlign='left';
    function segment(iv,i,selected) {
      const y=rowY(i,h), x=xToPx(iv.mean), ink=iv.hit?tc.cyan:tc.magenta;
      const t=selected?1-(1-reveal)**3:1;
      const a=x+(xToPx(iv.lo)-x)*t, b=x+(xToPx(iv.hi)-x)*t;
      const pitch=(plotBottom-84)/Math.max(count,1);
      ctx.lineWidth=selected?3:Math.min(2.5,Math.max(0.7,pitch*0.72));
      ctx.strokeStyle=selected?ink:withAlpha(ink,iv.hit?0.55:0.95);
      ctx.beginPath(); ctx.moveTo(a,y); ctx.lineTo(b,y); ctx.stroke();
      if(selected || pitch>9){
        const cap=selected?5:3;
        for(const endpoint of [a,b]){
          ctx.beginPath(); ctx.moveTo(endpoint,y-cap); ctx.lineTo(endpoint,y+cap); ctx.stroke();
        }
        if(selected) drawSignal(ctx,x,y,3.6,ink);
      }
      if(selected && !iv.hit){
        const nearest=iv.hi<0?b:a;
        ctx.fillStyle=withAlpha(tc.magenta,0.18);
        ctx.fillRect(Math.min(mid,nearest),y-7,Math.abs(mid-nearest),14);
        ctx.strokeStyle=tc.magenta; ctx.lineWidth=1.3; ctx.setLineDash([2,3]);
        ctx.beginPath(); ctx.moveTo(nearest,y); ctx.lineTo(mid,y); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(mid-3,y-3); ctx.lineTo(mid+3,y+3);
        ctx.moveTo(mid+3,y-3); ctx.lineTo(mid-3,y+3); ctx.stroke();
      }
    }
    intervals.forEach((interval,i)=>{ if(i!==focus) segment(interval,i,false); });
    const iv=intervals[focus];
    if(iv){
      const y=rowY(focus,h), ink=iv.hit?tc.cyan:tc.magenta;
      ctx.fillStyle=withAlpha(ink,0.085); ctx.fillRect(edge,y-6,w-2*edge,12); segment(iv,focus,true);
      if(comparison){
        ctx.strokeStyle=tc.text; ctx.lineWidth=1; ctx.setLineDash([2,2]);
        for(const bound of [iv.mean-comparison.width80,iv.mean+comparison.width80]){
          const x=xToPx(bound); ctx.beginPath(); ctx.moveTo(x,y-9); ctx.lineTo(x,y+9); ctx.stroke();
        }
        ctx.setLineDash([]);
      }
      if (count===1) {
        ctx.fillStyle=tc.text; ctx.font='12px system-ui'; ctx.textAlign='center';
        ctx.fillText((en?'Mean ':localize('標本平均 ', "样本均值 ", "樣本平均數 "))+iv.mean.toFixed(2),xToPx(iv.mean),y-18);
        ctx.textAlign='left'; ctx.fillText(formatBound(iv.lo),Math.max(edge,xToPx(iv.lo)-12),y+23);
        ctx.textAlign='right'; ctx.fillText(formatBound(iv.hi),Math.min(w-edge,xToPx(iv.hi)+12),y+23); ctx.textAlign='left';
      }
      ctx.fillStyle=ink; ctx.font='600 13px system-ui';
      const distance=Math.min(Math.abs(iv.lo),Math.abs(iv.hi));
      const gap=distance<0.001 ? (en?'< 0.001':localize('0.001 未満', "小于 0.001", "小於 0.001")) : distance.toFixed(3);
      const label=iv.hit ? (en?'Contains μ':localize('母平均を含む', "包含总体均值", "包含母體平均數")) : (en?'Misses μ by ':localize('母平均まであと ', "距总体均值还差 ", "距母體平均數還差 "))+gap;
      ctx.fillText('#'+(focus+1)+'   '+label,edge,plotBottom+30);
    }
    if(running && count>1 && count-1!==focus) {
      const last=intervals[count-1]; drawSignal(ctx,xToPx(last.mean),rowY(count-1,h),3,last.hit?tc.cyan:tc.magenta);
    }
    ctx.textAlign='right'; ctx.fillStyle=tc.dim; ctx.font='11px monospace';
    ctx.fillText((en?'MISSES  ':localize('外れ  ', "未覆盖  ", "未涵蓋  "))+misses.length,w-edge,plotBottom+30); ctx.textAlign='left';
  }
  slider.oninput=level.oninput=configure;
  $('ciReset').onclick=reset; $('ciOne').onclick=()=>one(); $('ciRun').onclick=run;
  $('ciCompare').onclick=compareConfidence;
  $('ciMiss').onclick=()=>{if(misses.length) inspect(misses[(misses.indexOf(focus)+1)%misses.length]);};
  canvas.addEventListener('click',e=>{
    const y=e.clientY-canvas.getBoundingClientRect().top-canvas.clientTop;
    const h=canvas.clientHeight;
    if(!intervals.length || y<80 || y>h-48) return;
    let nearest=0;
    for(let i=1;i<intervals.length;i++){
      if(Math.abs(rowY(i,h)-y)<Math.abs(rowY(nearest,h)-y)) nearest=i;
    }
    inspect(nearest);
  });
  canvas.addEventListener('keydown',e=>{
    if(!intervals.length) return;
    let index=focus;
    switch(e.key){
      case 'ArrowRight': case 'ArrowUp': index++; break;
      case 'ArrowLeft': case 'ArrowDown': index--; break;
      case 'Home': index=0; break;
      case 'End': index=intervals.length-1; break;
      default: return;
    }
    e.preventDefault();
    inspect(Math.max(0,Math.min(index,intervals.length-1)));
  });
  showSettings(); one(false);
  onLessonView(canvas,run);
}
