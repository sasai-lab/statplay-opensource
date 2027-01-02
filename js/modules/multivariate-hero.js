import { msg } from './strings-multivariate.js';
import { resizeCanvas } from '../utils.js';
import { animate, stopMotion, ease, mix, onSceneVisible } from './multivariate-motion.js';
import { standardizePair, principalAngle, projection, cluster, factorValues } from './multivariate-model.js';

// One stage, five views: these are separate analyses of the same teaching example.
export function createHero(data, fit, palette) {
  const root = document.getElementById('fig-hero');
  if (!root) return;
  const canvas = document.getElementById('hero-canvas');
  const buttons = [...root.querySelectorAll('[data-method]')];
  const play = document.getElementById('hero-play');
  const summary = document.getElementById('hero-summary');
  const caption = document.getElementById('hero-caption');
  const detail = document.getElementById('hero-detail');
  const names = [msg('multivariate-hero.taste'), msg('multivariate-hero.service'), msg('multivariate-hero.quiet'), msg('multivariate-hero.seats'), msg('multivariate-hero.d-cor'), msg('multivariate-hero.value')];
  const sample = [0, 3, 1, 4, 2, 5];
  const points = standardizePair(data, 0, 1);
  const projected = projection(points, principalAngle(points)).scores;
  const grouping = cluster(data.map(d => [d.x[0], d.x[3]]), 3);
  const scenes = [
    { duration:3500, name:msg('multivariate-hero.starting-with-a-caf-survey'), text:msg('multivariate-hero.first-let-s-lay-out'), note:msg('multivariate-hero.six-responses-from-a-fictional'), target:'mv-1', link:msg('multivariate-hero.see-the-data') },
    { duration:4500, name:msg('multivariate-hero.predicting-satisfaction-multiple-regression'), text:msg('multivariate-hero.the-taste-score-changes-and'), note:msg('multivariate-hero.only-taste-changes-the-other'), target:'mv-2', link:msg('multivariate-hero.try-multiple-regression') },
    { duration:6000, name:msg('multivariate-hero.two-ratings-one-axis-pca'), text:msg('multivariate-hero.follow-the-points-as-they'), note:msg('multivariate-hero.standardized-taste-and-service-one'), target:'mv-3', link:msg('multivariate-hero.try-pca') },
    { duration:4500, name:msg('multivariate-hero.something-in-common-factor-analysis'), text:msg('multivariate-hero.suppose-there-is-a-common'), note:msg('multivariate-hero.an-assumed-factor-model-not'), target:'mv-4', link:msg('multivariate-hero.try-the-factor-model') },
    { duration:4500, name:msg('multivariate-hero.grouping-similar-responses-cluster-analysis'), text:msg('multivariate-hero.let-s-see-how-similar'), note:msg('multivariate-hero.grouped-by-taste-and-seating'), target:'mv-5', link:msg('multivariate-hero.try-clustering') }
  ];
  const total = scenes.reduce((s, scene) => s + scene.duration, 0);
  let active = 0, progress = 1, running = false;
  const clamp = t => Math.max(0, Math.min(1, t));
  const phase = (t, a, b) => ease(clamp((t-a)/(b-a)));

  function label(ctx, value, x, y, color, size=13, align='center') {
    ctx.fillStyle=color; ctx.font=`${size}px 'Hiragino Sans',sans-serif`;
    ctx.textAlign=align; ctx.textBaseline='middle'; ctx.fillText(value,x,y);
  }
  function line(ctx,x1,y1,x2,y2,color,width=1) {
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  }
  function dot(ctx,x,y,color,shape=0,r=3) {
    ctx.fillStyle=color;ctx.beginPath();
    if(shape===1) ctx.rect(x-r,y-r,r*2,r*2);
    else if(shape===2) {ctx.moveTo(x,y-r-1);ctx.lineTo(x+r+1,y+r);ctx.lineTo(x-r-1,y+r);ctx.closePath();}
    else ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
  }
  function table(ctx,w,h,C,t,opacity=1) {
    const pad=w<500?6:Math.max(24,w*.12), gap=w<500?4:8, cw=(w-2*pad)/6;
    const row=(h-68)/6, start=40;
    ctx.globalAlpha=opacity;
    names.forEach((name,j)=>label(ctx,name,pad+(j+.5)*cw,21,C.dim,w<500?11:13));
    sample.forEach((index,i)=>data[index].x.forEach((value,j)=>{
      const x=pad+j*cw+gap/2, y=start+i*row;
      ctx.globalAlpha=opacity*(.10+value/350);
      ctx.fillStyle=C.primary;ctx.fillRect(x,y,cw-gap,row-5);
      ctx.globalAlpha=opacity;
      label(ctx,String(Math.round(value)),x+(cw-gap)/2,y+(row-5)/2,C.text,w<500?12:16);
    }));
    const current=Math.min(5,Math.floor(t*6));
    ctx.strokeStyle=C.primary;ctx.lineWidth=1.5;
    ctx.strokeRect(pad,start+current*row-1,w-2*pad,row-3);
    ctx.globalAlpha=1;
  }
  function pca(ctx,w,h,C,t) {
    const mobile=w<550, reveal=phase(t,0,.24), move=phase(t,.36,.88);
    const cx=mobile?w*.5:w*.25, cy=mobile?h*.31:h*.52;
    const scale=mobile?Math.min(w*.78,h*.40)/5.6:Math.min(w*.36,h*.74)/5.6;
    const targetX=mobile?w*.5:w*.76, targetY=mobile?h*.80:cy;
    const targetScale=(mobile?w*.78:w*.40)/6.6;
    if(reveal<1) table(ctx,w,h,C,1,1-reveal);
    ctx.save();ctx.globalAlpha=reveal;
    line(ctx,cx-2.5*scale,cy,cx+2.5*scale,cy,C.grid);
    line(ctx,cx,cy-2.5*scale,cx,cy+2.5*scale,C.grid);
    line(ctx,targetX-3.1*targetScale,targetY,targetX+3.1*targetScale,targetY,C.narrative,1.5);
    label(ctx,msg('multivariate-hero.taste-and-service'),cx,mobile?12:18,C.dim,12);
    label(ctx,msg('multivariate-hero.one-axis'),targetX,mobile?targetY+30:18,C.narrative,12);
    points.forEach((p,i)=>{
      const ox=cx+p[0]*scale, oy=cy-p[1]*scale;
      const tx=targetX+projected[i]*targetScale;
      const row=sample.indexOf(i);
      ctx.globalAlpha=reveal*(1-move*.70);dot(ctx,ox,oy,C.dim,0,2.5);
      if(row>=0 && move>0) {ctx.globalAlpha=.25*reveal;line(ctx,ox,oy,tx,targetY,C.narrative);}
      ctx.globalAlpha=row>=0?1:reveal;
      const sx=row>=0?mix(w/2,ox,reveal):ox;
      const sy=row>=0?mix(40+(row+.5)*(h-68)/6,oy,reveal):oy;
      dot(ctx,mix(sx,tx,move),mix(sy,targetY,move),row>=0?C.primary:C.narrative,0,row>=0?3.5:2.5);
    });ctx.restore();
  }
  function clusters(ctx,w,h,C,t) {
    const pad=w<500?35:70, left=pad, right=w-pad, top=26, bottom=h-38;
    const px=v=>left+v/100*(right-left), py=v=>bottom-v/100*(bottom-top);
    const colors=[C.primary,C.narrative,C.third];
    line(ctx,left,bottom,right,bottom,C.dim);line(ctx,left,top,left,bottom,C.dim);
    label(ctx,msg('multivariate-hero.taste'),(left+right)/2,bottom+29,C.dim,12);label(ctx,msg('multivariate-hero.seats'),left-14,top,C.dim,12);
    [0,50,100].forEach(v=>{label(ctx,String(v),px(v),bottom+15,C.dim,10);if(v)line(ctx,left,py(v),right,py(v),C.grid);});
    const reveal=phase(t,.12,.78);
    data.forEach((d,i)=>{
      const group=grouping.groups[i], visible=i/data.length<reveal;
      if(visible) {
        const center=grouping.centers[group];ctx.globalAlpha=.18;
        line(ctx,px(d.x[0]),py(d.x[3]),px(center[0]),py(center[1]),colors[group]);ctx.globalAlpha=1;
      }
      dot(ctx,px(d.x[0]),py(d.x[3]),visible?colors[group]:C.dim,visible?group:0,w<500?2.6:3.6);
    });
    grouping.centers.forEach((center,j)=>{ctx.globalAlpha=reveal;const x=px(center[0]),y=py(center[1]);line(ctx,x-7,y,x+7,y,colors[j],2);line(ctx,x,y-7,x,y+7,colors[j],2);});
    ctx.globalAlpha=1;
  }
  function regression(ctx,w,h,C,t) {
    const values=[...fit.means];values[0]=mix(45,85,phase(t,.12,.90));
    const start=w<500?56:70, span=w<500?w*.26:w*.31, join=w*.64, result=w*.82, middle=h*.48;
    values.forEach((value,j)=>{
      const y=34+j*(h-64)/6;
      label(ctx,names[j],start-10,y,C.dim,w<500?11:13,'right');
      ctx.fillStyle=C.grid;ctx.fillRect(start,y-8,span,16);
      ctx.fillStyle=j===0?C.primary:C.narrative;ctx.fillRect(start,y-8,span*value/100,16);
      label(ctx,String(Math.round(value)),start+span+6,y,C.text,11,'left');
      const sx=start+span+30;
      line(ctx,sx,y,join,middle,C.grid);
      const travel=clamp(t*2-j*.12);
      dot(ctx,mix(sx,join,travel),mix(y,middle,travel),C.primary,0,2.5);
    });
    const prediction=fit.predict(values).toFixed(1), fontSize=w<500?26:44;
    ctx.font=`${fontSize}px 'Hiragino Sans',sans-serif`;
    const numberLeft=result-ctx.measureText(prediction).width/2;
    const connectorEnd=numberLeft-14;
    if(connectorEnd>join) line(ctx,join,middle,connectorEnd,middle,C.primary,1.5);
    label(ctx,msg('multivariate-hero.satisfaction'),result,middle-49,C.dim,w<500?11:13);
    label(ctx,msg('multivariate-hero.prediction'),result,middle-29,C.dim,w<500?11:13);
    label(ctx,prediction,result,middle+4,C.primary,fontSize);
    label(ctx,msg('multivariate-hero.points'),result,middle+39,C.dim,12);
  }
  function factor(ctx,w,h,C,t) {
    const values=factorValues(mix(-1.4,1.4,phase(t,.08,.90)));
    const x=w*.22, y=h*.45, radius=Math.min(48,w*.15), start=w*.58, span=w*.32;
    ctx.strokeStyle=C.narrative;ctx.lineWidth=1.5;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    label(ctx,msg('multivariate-hero.common-factor'),x,y,C.narrative,w<500?12:16);
    label(ctx,msg('multivariate-hero.assume-comfort'),x,y+radius+23,C.dim,w<500?10:12);
    values.forEach((v,j)=>{
      const yy=48+j*(h-92)/3;
      line(ctx,x+radius,y,start-10,yy,C.dim);
      const travel=clamp(t*1.8);dot(ctx,mix(x+radius,start-10,travel),mix(y,yy,travel),C.narrative,0,3);
      label(ctx,[msg('multivariate-hero.quiet'),msg('multivariate-hero.seats'),msg('multivariate-hero.d-cor')][j],start,yy-22,C.dim,12,'left');
      ctx.fillStyle=C.grid;ctx.fillRect(start,yy-7,span,14);
      ctx.fillStyle=C.narrative;ctx.fillRect(start,yy-7,span*v/100,14);
      label(ctx,msg('multivariate-hero.points-2', { v: v.toFixed(0) }),start+span,yy+21,C.text,12,'right');
    });
  }
  const renderers=[table,regression,pca,factor,clusters];
  function draw() {
    const {ctx,w,h}=resizeCanvas(canvas);
    renderers[active](ctx,w,h,palette(),progress);
    root.dataset.scene=String(active);root.dataset.progress=progress.toFixed(3);
  }
  function choose(index) {
    active=index;const scene=scenes[index];
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    document.getElementById('hero-method-name').textContent=scene.name;
    document.getElementById('hero-count').textContent=`0${index+1} / 05`;
    summary.textContent=scene.text;caption.textContent=scene.note;
    detail.textContent=`${scene.link} ↓`;detail.href=`#${scene.target}`;
  }
  function done() {running=false;play.textContent=msg('multivariate-hero.watch-from-the-start');draw();}
  function start(index=null) {
    stopMotion('hero');running=true;play.textContent=msg('multivariate-hero.pause');
    animate('hero',index===null?total:scenes[index].duration,t=>{
      t=clamp(t);
      let next=index, local=t;
      if(index===null) {
        let elapsed=t*total;next=0;
        while(next<scenes.length-1 && elapsed>=scenes[next].duration) {elapsed-=scenes[next].duration;next++;}
        local=clamp(elapsed/scenes[next].duration);
      }
      if(next!==active)choose(next);
      progress=local;draw();
    },done);
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>start(i)));
  play.addEventListener('click',()=>{if(running)stopMotion('hero');else start();});
  choose(0);draw();window.addEventListener('resize',draw);
  onSceneVisible(root.querySelector('.mv-hero-visual'),()=>start(),'hero');
}
