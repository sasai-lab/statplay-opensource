import { msg } from './strings-workbook.js';
import { rng_uniform } from '../utils.js';
import { manualSimulation } from './lesson-animation.js';
import { mount, seq, options, action, range, svg, label, line, bar, dot, readout, teal, rose, ink } from '../../math/js/exercise.js';

const pct = p => (p*100).toFixed(1)+'%';
const average = a => a.reduce((s,x) => s+x,0)/a.length;
function comparison(y,title,left,right,max=1){
  return label(10,y+20,title,ink,'start')+
    bar(93,y,210*left/max,12,teal)+bar(93,y+19,210*right/max,12,rose)+
    label(356,y+11,max===1?pct(left):left.toFixed(1),teal,'end')+
    label(356,y+31,max===1?pct(right):right.toFixed(1),rose,'end');
}

function simpson({mix,weight}){
  // Each rate is fixed. Multiples of ten keep all counts integral.
  const a=weight?50:10+mix*10,b=weight?50:110-a, total=a+b;
  const scoreA=9*a/10+3*b/10,scoreB=8*b/10+2*a/10;
  const shape = label(98,16,msg('e0737'),teal)+label(248,16,msg('e0738'),rose)+
    comparison(37,msg('e0739'),.9,.8)+comparison(89,msg('e0740'),.3,.2)+line(9,140,352,140)+
    comparison(159,msg('e0741'),scoreA/total,scoreB/total);
  const result = scoreA===scoreB ? msg('e0742') : scoreA>scoreB ?
    msg('e0743') : msg('e0744');
  return [svg(msg('e0745'),shape,202),
    readout('A　'+scoreA+' / '+total+msg('e0746'),pct(scoreA/total))+
    readout('B　'+scoreB+' / '+total+msg('e0746'),pct(scoreB/total),true),
    msg('e0747')+9*a/10+'/'+a+msg('e0748')+8*b/10+'/'+b+msg('e0749')+3*b/10+'/'+b+msg('e0748')+2*a/10+'/'+a+msg('e0750')+result];
}

export function sampleRates(n,p,repeat,random=rng_uniform) {
  return seq(repeat,()=>{
    let yes=0;
    for(let i=0;i<n;i++) if(random()<p) yes++;
    return yes/n;
  });
}
// Round the count, then locate the nearest 2-point bin. Subtracting 0.30
// before rounding would occasionally put a tie such as 69% in the 68% bin.
export function sampleBins(values,size) {
  const counts=Array(31).fill(0);
  for (const v of values) {
    const successes=Math.round(v*size);
    const index=Math.round(successes*50/size)-15;
    counts[Math.max(0,Math.min(30,index))]++;
  }
  return counts;
}
function sampling({biased_size:n,sampling_pool:pool}){
  const p=pool?0.5:0.7;
  const random=sampleRates(100,.5,300), group=sampleRates(n,p,300);
  const rows=[sampleBins(random,100),sampleBins(group,n)];
  const tallest=Math.max(...rows.flat());
  const shape=rows.map((row,i)=>{
    const base=99+121*i,color=i?rose:teal;
    return label(14,base-81,(i?(pool?msg('e0751'):msg('e0752'))+n:msg('e0753'))+msg('e0529'),color,'start')+
      row.map((count,j)=>{
        const h=73*count/tallest;
        return bar(20+10*j,base-h,9,h,color);
      }).join('')+line(19,base,330,base)+line(124,base-76,124,base,ink,'4 3')+
      seq(4,j=>label(24+j*100,base+17,(30+j*20)+'%')).join('');
  }).join('');
  return [svg(msg('e0754'),shape,246),
    readout(msg('e0755'),pct(average(random)))+
    readout((pool?msg('e0756'):msg('e0757'))+msg('e0758')+n+msg('e0759'),pct(average(group)),true),
    pool?msg('e0760'):
      msg('e0761')];
}

function umbrella({rain:k, wet_cost:cost}){
  const p=(k+1)/10, tenths=(k+1)*cost;
  const shape=seq(8,i=>bar(10+i*43,4,36,35,i<k?teal:'var(--line)')+
    label(28+i*43,27,i<k?msg('e0762'):msg('e0763'),i<k?'var(--bg)':ink)).join('')+
    label(180,68,msg('e0764')+(k+1)*10+'%')+
    label(5,105,msg('e0765'),teal,'start')+bar(91,90,40,18)+label(350,105,'2.0',teal,'end')+
    label(5,145,msg('e0766'),rose,'start')+bar(91,130,2*tenths,18,rose)+label(350,145,(p*cost).toFixed(1),rose,'end');
  const choice=tenths===20?msg('e0767'):(tenths>20?msg('e0765'):msg('e0766'))+msg('e0768');
  return [svg(msg('e0769'),shape,163),
    readout(msg('e0770')+k+' + 1) ÷ (8 + 2)',(k+1)*10+'%')+
    readout(msg('e0771')+(k+1)*10+'% × '+cost,(tenths/10).toFixed(1),true),
    choice+msg('e0772')];
}

export function longestRun(sequence) {
  let run=0, best=0;
  for (const value of sequence) {
    run=value?run+1:0;
    best=Math.max(run,best);
  }
  return best;
}
// Integrate over Beta(8,4) by updating the predictive probability after
// each simulated observation. Start each new sequence from the same posterior.
export function predictRuns(repeat, random=rng_uniform){
  const counts=Array(11).fill(0);
  for(let i=0;i<repeat;i++){
    let success=8;
    const sequence=seq(10,j=>{
      const hit=random()<success/(12+j);
      if(hit) success++;
      return hit;
    });
    counts[longestRun(sequence)]++;
  }
  return counts;
}
let predictions;
function runs({order},changed){
  if(!predictions || changed==='simulate_runs') predictions=predictRuns(1000);
  const data = order ? [1,1,0,1,1,0,1,1,0,1] : [1,1,1,1,1,1,1,0,0,0];
  const run=longestRun(data), peak=Math.max(...predictions);
  const shape=data.map((v,i)=>dot(22+i*35,20,v?teal:'var(--line)',15)+label(22+i*35,25,v?'○':'×',v?'var(--bg)':ink)).join('')+
    label(8,61,msg('e0773'),ink,'start')+
    predictions.map((n,i)=>{
      const h=90*n/peak;
      return bar(11+31*i,178-h,24,h,i>=run?rose:teal)+label(23+31*i,198,i);
    }).join('')+line(8,178,348,178)+line(7+31*run,75,7+31*run,178,rose,'4 3');
  const count=predictions.slice(run).reduce((a,b)=>a+b,0);
  return [svg(msg('e0774'),shape,207),
    readout(msg('e0775'),run+msg('e0776'))+readout(run+msg('e0777'),count+' / 1000',true),
    msg('e0778')];
}

export const activities = {
  simpson:{controls:[range('mix',msg('e0779'),0,9,1,0,i=>'A '+(10+10*i)+msg('e0780')+(100-10*i)+msg('e0781')),options('weight',msg('e0782'),[msg('e0783'),msg('e0784')])],draw:simpson},
  sampling:{controls:[options('sampling_pool',msg('e0785'),[msg('e0786'),msg('e0787')]),options('biased_size_index',msg('e0788'),[msg('e0112'),msg('e0113'),msg('e0114')],2),action('simulate_sample',msg('e0789'))],draw:s=>sampling({...s,biased_size:[100,400,900][s.biased_size_index]})},
  umbrella:{controls:[range('wet_cost',msg('e0790'),1,12,1,8),range('rain',msg('e0791'),0,8,1,2,x=>x+msg('e0792'))],draw:umbrella},
  runs:{controls:[options('order',msg('e0793'),[msg('e0794'),msg('e0795')]),action('simulate_runs',msg('e0796'))],draw:runs}
};
if (typeof document !== 'undefined') {
  mount(activities, manualSimulation);
  const mix = document.getElementById('mix');
  if (mix) {
    document.getElementById('weight').addEventListener('click', () => {
      const equal = document.querySelector('#weight [data-option="1"]').getAttribute('aria-pressed')==='true';
      mix.disabled = equal;
      document.getElementById('mix-out').textContent = equal ? msg('e0797') : mix.getAttribute('aria-valuetext');
    });
  }
}
