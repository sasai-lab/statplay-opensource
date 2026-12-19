import { localize } from './localize.js';
import { $, resizeCanvas, makeAxisMap, themeColors, withAlpha, isEn, TAU } from '../utils.js';
import { lessonAnimation, onLessonView } from './lesson-animation.js';
import { drawLessonField, drawSignal } from './lesson-drawing.js';

function fitSimpleRegression(points) {
  if (points.length < 2) return null;
  const n = points.length;
  const mx = points.reduce((s,p) => s+p.x, 0) / n, my = points.reduce((s,p) => s+p.y, 0) / n;
  let xx = 0, xy = 0, yy = 0;
  for (const p of points) {
    xx += (p.x-mx) ** 2; xy += (p.x-mx) * (p.y-my); yy += (p.y-my) ** 2;
  }
  if (!xx) return null;
  const slope = xy / xx, intercept = my - slope * mx;
  return {slope, intercept, r: yy ? xy / Math.sqrt(xx*yy) : null};
}

export function initReg(){
  if(!document.getElementById('regCanvas')) return;
  const canvas = $('regCanvas'), result = $('regResult');
  const points = [];
  const bounds = {lo:0, hi:10, peak:10, marginLeft:33, marginRight:15, marginTop:18, marginBottom:29};
  let fit = null, before = null, latest = null, timer = 0;
  let turn = 1, entrance = 1, example = null;
  const animation = lessonAnimation(draw);
  const fmt = (value, digits = 2) => Number.isFinite(value) ? value.toFixed(digits) : '—';
  function clearTrace() {
    animation.stop(); turn = entrance = 1;
    clearTimeout(timer); before = latest = null;
  }
  function update() {
    fit = fitSimpleRegression(points);
    $('regN').textContent = points.length;
    $('regB1').textContent = fmt(fit?.slope, 4); $('regB0').textContent = fmt(fit?.intercept, 1);
    $('regR').textContent = fmt(fit?.r, 4);
    $('regR2').textContent = fmt(fit?.r != null ? fit.r ** 2 : null, 4);
    draw();
  }
  function animateChange() {
    animation.play(1200,t=>{turn=t; draw();});
    timer = setTimeout(() => { before = latest = null; draw(); }, 5500);
  }
  function add(x,y) {
    clearTrace(); before = fit; latest = {x,y}; points.push(latest); turn=0; update();
    if (before && fit) {
      const residual = y - (fit.intercept + fit.slope * x);
      result.textContent = (isEn() ? 'Slope ' : localize('傾き ', "斜率 ", "斜率 ")) + fmt(before.slope) + ' → ' + fmt(fit.slope) +
        (isEn() ? '　New point’s residual ' : localize('　追加した点の残差 ', "　新增点的残差 ", "　新增點的殘差 ")) + fmt(residual);
    } else {
      result.textContent = (isEn() ? 'Points: ' : localize('点の数　', "点数　", "點數　")) + points.length;
    }
    animateChange();
  }
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect();
    const px = (e.clientX-r.left) * canvas.clientWidth / r.width, py = (e.clientY-r.top) * canvas.clientHeight / r.height;
    const {pxToX, yToPx} = makeAxisMap({w:canvas.clientWidth,h:canvas.clientHeight,...bounds});
    const x = pxToX(px), y = (py-yToPx(0)) * 10 / (yToPx(10)-yToPx(0));
    if (x >= 0 && x <= 10 && y >= 0 && y <= 10) add(x,y);
  });
  function exampleLabel(){
    $('regExample').textContent=example ? (isEn()?'Remove that point':localize('加えた点を外す', "移除新增的点", "移除新增的點")) : (isEn()?'Add an outlying point':localize('外れた点を1個加える', "添加一个离群点", "新增一個離群點"));
  }
  $('regExample').onclick = () => {
    if (example) {
      clearTrace(); before=fit; points.splice(points.indexOf(example),1); example=null; turn=0; update();
      result.textContent=(isEn()?'Slope after removal: ':localize('点を外した後の傾き　', "移除该点后的斜率　", "移除該點後的斜率　"))+fmt(fit?.slope);
      animateChange();
    } else { add(8.8,1.2); example=latest; }
    exampleLabel();
  };
  function enterScene(then) {
    animation.play(1350,t=>{
      entrance=t; draw();
      if(t===1 && then) then();
    });
  }
  $('regRandom').onclick = () => {
    clearTrace(); points.length = 0; example=null; exampleLabel();
    for (let i = 0; i < 20; i++) {
      const x = 1 + Math.random()*8;
      points.push({x, y:1 + Math.random()*8});
    }
    result.textContent = ''; update(); enterScene();
  };
  $('regClear').onclick = () => { clearTrace(); points.length = 0; example=null; exampleLabel(); result.textContent = ''; update(); };
  function draw() {
    const {ctx,w,h} = resizeCanvas(canvas);
    if (!ctx || !w) return;
    const tc = themeColors();
    drawLessonField(ctx,w,h);
    const {xToPx,yToPx} = makeAxisMap({w,h,...bounds});
    function line(x1,y1,x2,y2,color,width=1,dash=[]) {
      ctx.strokeStyle=color; ctx.lineWidth=width; ctx.setLineDash(dash);
      ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.font='11px monospace'; ctx.fillStyle=tc.dim;
    for (let i=0;i<=10;i+=2) {
      line(xToPx(i),yToPx(0),xToPx(i),yToPx(10),tc.grid);
      line(xToPx(0),yToPx(i),xToPx(10),yToPx(i),tc.grid);
      ctx.fillText(i,xToPx(i)-4,yToPx(0)+15); ctx.fillText(i,10,yToPx(i)+3);
    }
    ctx.fillText('x',w-10,h-14); ctx.fillText('y',12,12);
    ctx.save(); ctx.beginPath(); ctx.rect(xToPx(0),yToPx(10),xToPx(10)-xToPx(0),yToPx(0)-yToPx(10)); ctx.clip();
    if (before) line(xToPx(0),yToPx(before.intercept),xToPx(10),yToPx(before.intercept+10*before.slope),tc.dim,2,[6,5]);
    const blend=1-(1-Math.max(0,(turn-0.15)/0.85))**3;
    const slope=before && fit ? before.slope+(fit.slope-before.slope)*blend : fit?.slope;
    const intercept=before && fit ? before.intercept+(fit.intercept-before.intercept)*blend : fit?.intercept;
    if (before && fit && turn<1) {
      ctx.fillStyle=withAlpha(tc.cyan,0.13*(1-turn));
      ctx.beginPath(); ctx.moveTo(xToPx(0),yToPx(before.intercept)); ctx.lineTo(xToPx(10),yToPx(before.intercept+10*before.slope));
      ctx.lineTo(xToPx(10),yToPx(intercept+10*slope)); ctx.lineTo(xToPx(0),yToPx(intercept)); ctx.closePath(); ctx.fill();
    }
    if(fit){
      const end=10*Math.min(1,entrance*1.6);
      ctx.shadowColor=tc.cyan; ctx.shadowBlur=tc.light?3:10;
      line(xToPx(0),yToPx(intercept),xToPx(end),yToPx(intercept+end*slope),tc.cyan,2.8);
      ctx.shadowBlur=0;
    }
    for (const [index,p] of points.entries()) {
      const x=xToPx(p.x), y=yToPx(p.y), active=p===latest;
      const appear=Math.min(1,Math.max(0,entrance*2-index/Math.max(1,points.length)));
      if(!appear) continue;
      if (fit) line(x,y,x,y+(yToPx(intercept+p.x*slope)-y)*appear,active ? tc.yellow : withAlpha(tc.green,0.48),active ? 3 : 1,active ? [] : [2,3]);
      drawSignal(ctx,x,y,(active?5:3.6)*appear,active?tc.yellow:tc.magenta);
      if(active && turn<0.75){
        ctx.strokeStyle=withAlpha(tc.yellow,0.72*(1-turn/0.75));ctx.lineWidth=2;
        ctx.beginPath();ctx.arc(x,y,8+31*turn,0,TAU);ctx.stroke();
      }
      if (active) { ctx.strokeStyle=tc.yellow; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(x,y,9,0,TAU); ctx.stroke(); }
    }
    ctx.restore();
    ctx.fillStyle=tc.text; ctx.font='12px system-ui';
    if (!points.length) ctx.fillText(isEn() ? 'Click the plot to add a point' : localize('図をクリックして点を追加', "点击图表添加点", "點選圖表新增點"),xToPx(0)+8,yToPx(10)+17);
    if (fit) {
      const equation = 'ŷ = '+fmt(fit.intercept)+' '+(fit.slope<0?'−':'+')+' '+fmt(Math.abs(fit.slope))+'x';
      if(turn>=0.99) ctx.fillText(equation + '    R² = ' + fmt(fit.r != null ? fit.r ** 2 : null),xToPx(0)+8,yToPx(10)+17);
      if (before) ctx.fillText(isEn() ? 'Dashed: previous fit' : localize('破線は追加前の直線', "虚线是添加前的直线", "虛線是新增前的直線"),xToPx(0)+8,yToPx(10)+35);
    }
  }
  [2.1,2.4,4,3.3,5.1,5.4,5.2,6.8].forEach((y,i) => points.push({x:i+1,y}));
  update();
  onLessonView(canvas,()=>enterScene(()=>$('regExample').onclick()));
}
