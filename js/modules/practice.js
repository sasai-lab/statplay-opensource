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
  const shape = label(98,16,'上段　A',teal)+label(248,16,'下段　B',rose)+
    comparison(37,'易しい',.9,.8)+comparison(89,'難しい',.3,.2)+line(9,140,352,140)+
    comparison(159,'合計',scoreA/total,scoreB/total);
  const result = scoreA===scoreB ? '合計の正答率は同じです。' : scoreA>scoreB ?
    '合計でもAが上です。' : '合計ではBが上です。Bは正答しやすい問題を多く解いています。';
  return [svg('難易度ごとの正答率と全体の正答率の比較',shape,202),
    readout('A　'+scoreA+' / '+total+' 問',pct(scoreA/total))+
    readout('B　'+scoreB+' / '+total+' 問',pct(scoreB/total),true),
    '易しい問題はAが'+9*a/10+'/'+a+'問、Bが'+8*b/10+'/'+b+'問正解。難しい問題はAが'+3*b/10+'/'+b+'問、Bが'+2*a/10+'/'+a+'問正解。'+result];
}

export function sampleRates(n,p,repeat,random=rng_uniform) {
  return seq(repeat,()=>{
    let yes=0;
    for(let i=0;i<n;i++) if(random()<p) yes++;
    return yes/n;
  });
}
function sampling({biased_size:n,sampling_pool:pool}){
  const p=pool?0.5:0.7;
  const random=sampleRates(100,.5,300), group=sampleRates(n,p,300);
  const bins = values => {
    const counts=Array(31).fill(0);
    for(const v of values) counts[Math.max(0,Math.min(30,Math.round((v-.3)*50)))]++;
    return counts;
  };
  const rows=[bins(random),bins(group)];
  const tallest=Math.max(...rows.flat());
  const shape=rows.map((row,i)=>{
    const base=99+121*i,color=i?rose:teal;
    return label(14,base-81,(i?(pool?'全体 ':'集まり ')+n:'全体 100')+'人',color,'start')+
      row.map((count,j)=>{
        const h=73*count/tallest;
        return bar(20+10*j,base-h,9,h,color);
      }).join('')+line(19,base,330,base)+line(124,base-76,124,base,ink,'4 3')+
      seq(4,j=>label(24+j*100,base+17,(30+j*20)+'%')).join('');
  }).join('');
  return [svg('300回ずつの標本比率。上と下の縦軸は共通で、破線が市全体の賛成率。',shape,246),
    readout('全体から100人　平均',pct(average(random)))+
    readout((pool?'全体':'集まり')+'から'+n+'人　平均',pct(average(group)),true),
    pool?'両方とも50%の周りに集まります。標本が大きいほど、標本比率はばらつきにくくなります。':
      '下の調査は70%の周りに集まります。人数を増やしても、調べる相手が偏っていると、市全体の50%とのずれは残ります。'];
}

function umbrella({rain:k, wet_cost:cost}){
  const p=(k+1)/10, tenths=(k+1)*cost;
  const shape=seq(8,i=>bar(10+i*43,4,36,35,i<k?teal:'var(--line)')+
    label(28+i*43,27,i<k?'雨':'晴',i<k?'var(--bg)':ink)).join('')+
    label(180,68,'次の雨の確率　'+(k+1)*10+'%')+
    label(5,105,'持つ',teal,'start')+bar(91,90,40,18)+label(350,105,'2.0',teal,'end')+
    label(5,145,'持たない',rose,'start')+bar(91,130,2*tenths,18,rose)+label(350,145,(p*cost).toFixed(1),rose,'end');
  const choice=tenths===20?'平均の負担は同じです。':(tenths>20?'持つ':'持たない')+'方が平均の負担は小さくなります。';
  return [svg('似た天候の8日間と、傘を持つ場合と持たない場合の平均の負担',shape,163),
    readout('雨の予測　('+k+' + 1) ÷ (8 + 2)',(k+1)*10+'%')+
    readout('持たない　'+(k+1)*10+'% × '+cost,(tenths/10).toFixed(1),true),
    choice+' 持つときの負担は、晴れでも雨でも2です。'];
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
    label(8,61,'予測した10回のうち、最長で何連勝？',ink,'start')+
    predictions.map((n,i)=>{
      const h=90*n/peak;
      return bar(11+31*i,178-h,24,h,i>=run?rose:teal)+label(23+31*i,198,i);
    }).join('')+line(8,178,348,178)+line(7+31*run,75,7+31*run,178,rose,'4 3');
  const count=predictions.slice(run).reduce((a,b)=>a+b,0);
  return [svg('観測の順序と、予測した1000組の最長連勝数の分布。破線より右は観測以上の長さ。',shape,207),
    readout('観測した最長連勝数',run+'回')+readout(run+'連勝以上の予測',count+' / 1000',true),
    'どちらの順番でも事後分布は Beta(8, 4) で、次の成功確率は 8/12。順番を切り替えても比較用の1000組は同じです。'];
}

export const activities = {
  simpson:{controls:[range('mix','易しい問題の数',0,9,1,0,i=>'A '+(10+10*i)+'問　B '+(100-10*i)+'問'),options('weight','合計するときの配分',['上の問題数を使う','各50問にそろえる'])],draw:simpson},
  sampling:{controls:[options('sampling_pool','下の調査で聞く相手',['集まりの人だけ','市民全体']),options('biased_size_index','下の調査の人数',['100人','400人','900人'],2),action('simulate_sample','もう300回ずつ調べる')],draw:s=>sampling({...s,biased_size:[100,400,900][s.biased_size_index]})},
  umbrella:{controls:[range('wet_cost','濡れる負担',1,12,1,8),range('rain','8日中、雨だった日数',0,8,1,2,x=>x+'日')],draw:umbrella},
  runs:{controls:[options('order','成功の並び方',['7回連続','間に失敗を挟む']),action('simulate_runs','もう1000組を予測する')],draw:runs}
};
if (typeof document !== 'undefined') {
  mount(activities, manualSimulation);
  const mix = document.getElementById('mix');
  if (mix) {
    document.getElementById('weight').addEventListener('click', () => {
      const equal = document.querySelector('#weight [data-option="1"]').getAttribute('aria-pressed')==='true';
      mix.disabled = equal;
      document.getElementById('mix-out').textContent = equal ? 'A 50問　B 50問' : mix.getAttribute('aria-valuetext');
    });
  }
}
