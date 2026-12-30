import { binomial, density, normalCDF } from './lessons.js';
import { mount, seq, options, range, svg, label, line, bar, dot, poly, readout, teal, rose, ink, dim } from './exercise.js';

const fixed = x => Number(x.toFixed(3));
const percent = p => (100*p).toFixed(2)+'%';
const fair = binomial(100, 0.5);
const sum = values => values.reduce((a,b) => a+b,0);
const curve = (start,end,x,y) => seq(101, i => {
  const t = start + (end-start)*i/100;
  return (i?'L':'M')+fixed(x(t))+' '+fixed(y(t));
}).join('');

function tails({votes:k, test_side:both}){
  const selected = i => i>=k || (both && i<=100-k);
  const p = sum(fair.filter((_,i) => selected(i)));
  const x = i => 180+8*(i-50);
  const bars = seq(41, j => {
    const i = 30+j, h = fair[i]/fair[50]*122;
    return bar(x(i)-3.4,155-h,6.8,h,selected(i)?rose:'var(--line)');
  }).join('');
  const edge = i => label(x(i),19,i+'人',rose) + line(x(i),28,x(i),155,rose,'4 3');
  const chart = svg('賛成人数の二項分布。両端の表示範囲外も計算に含めます。',
    bars+line(12,155,348,155)+seq(5,i=>label(x(30+10*i),176,30+10*i)).join('')+
    edge(k)+(both?edge(100-k):''),184);
  const region = (both ? (100-k)+'人以下と' : '') + k+'人以上';
  return [chart, readout('p 値　'+region,percent(p)),
    (p<=.05?'5%以下なので、母比率50%という仮説を棄却します。':'5%を超えるので棄却できません。50%と確定したわけでもありません。')+
    ' 図の外の人数も合計に含めます。'];
}

function table({z_row:row,z_col:col}){
  const rows=[0.5,1,1.5,2], cols=[0,0.02,0.05];
  const z=rows[row]+cols[col], mid=normalCDF(z)-0.5;
  const x=t=>180+51*t, y=t=>115-225*density(t);
  const fill=(a,b,color)=>poly(curve(a,b,x,y)+'L'+x(b)+' 115H'+x(a)+'Z',color,true);
  const shape = fill(0,z,teal)+fill(z,3.35,rose)+poly(curve(-3.35,3.35,x,y),ink)+
    line(8,115,352,115)+line(180,20,180,115,dim,'3 3')+label(180,135,'0')+label(x(z),135,z.toFixed(2),rose);
  const grid = '<table class="wb-table"><caption>平均から z までの面積</caption><thead><tr><th scope="col">z</th>'+
    cols.map(c=>'<th scope="col">+'+c.toFixed(2)+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map((r,i)=>'<tr><th scope="row">'+r.toFixed(1)+'</th>'+cols.map((c,j)=>
      '<td'+(i===row && j===col?' class="wb-pick"':'')+'>'+(normalCDF(r+c)-0.5).toFixed(4)+'</td>').join('')+'</tr>').join('')+
    '</tbody></table>';
  return [svg('標準正規分布。中央の0から選んだ z までと、その右側の面積。',shape,142)+grid,
    readout(fixed(60+10*z)+'点以上の確率',(0.5-mid).toFixed(4),true),
    'z = '+z.toFixed(2)+'。平均より右の半分から表の値を引きます。0.5000 − '+mid.toFixed(4)+' = '+(0.5-mid).toFixed(4)+'。'];
}

function variance({coin_mode:copy}){
  const mass=copy?[0.5,0,0.5]:[0.25,0.5,0.25];
  const bars=mass.map((p,i)=>{
    const x=70+110*i, h=220*p;
    return bar(x-28,151-h,56,h,i===1?rose:teal)+label(x,140-h,100*p+'%')+label(x,175,'合計 '+i);
  }).join('');
  return [svg('表の合計が0、1、2になる確率',bars+line(16,151,344,151),184),
    readout('合計の平均','1')+readout('合計の分散',String(mass[0]+mass[2]),true),
    copy?'同じ結果を2回書くと、合計は0か2だけ。分散は 2² × 1/4 = 1 です。':
    '表裏と裏表を合わせると半分が1。独立なので分散は 1/4 + 1/4 = 1/2 です。'];
}

function area({bound:b}){
  const x=120+72*b, y=160-72*b, right=b*b/2;
  const shape=poly('M48 160V232L120 160Z',rose,true)+poly('M120 160H'+x+'V'+y+'Z',teal,true)+
    line(17,160,336,160)+line(120,3,120,242)+poly('M39 241L269 11',ink)+
    dot(x,y)+label(47,150,'−1')+label(106,150,'0')+label(Math.max(156,x),182,'b = '+b.toFixed(1))+
    label(221,24,'y = x')+label(333,150,'x')+label(135,17,'y')+label(62,188,'−',rose)+
    (b>=.7?label(x-15,147,'+',teal):'');
  return [svg('直線 y = x と横軸に挟まれた、左側と右側の三角形',shape,248),
    readout('定積分　−0.5 + '+fixed(right),fixed(right-.5))+
    readout('面積　　0.5 + '+fixed(right),fixed(right+.5),true),
    b===1?'左右の面積は同じ。定積分では互いに打ち消し合います。':'右の面積は b² ÷ 2。左の0.5を引くか足すかで、答えに1の差が出ます。'];
}

function slope({power:index,point:a}){
  const n=index+2, slope=n*a**(n-1);
  const x=t=>180+125*t, y=t=>index?111-63*t:179-90*t;
  const height=a**n;
  const tangent=t=>y(height+slope*(t-a));
  const shape=line(18,y(0),342,y(0))+line(180,10,180,205)+label(168,y(0)+17,'0')+
    label(339,y(0)-8,'x')+label(20,19,index?'y = x³':'y = x²',teal,'start')+
    poly(curve(-1.16,1.16,x,t=>y(t**n)),teal)+
    poly(curve(-1.24,1.24,x,tangent),rose)+dot(x(a),y(height),ink,5.5);
  return [svg('関数のグラフと動かせる接線',shape,217),
    readout(index?'傾き　3x²':'傾き　2x',fixed(slope),true),
    index?'原点の左でも右でも傾きは正です。原点だけ0になり、増加は続きます。':
      '原点の左で負、右で正。減少から増加に変わるので、原点で極小です。'];
}

function decay({loss_rate:r}){
  const base=1-r/100, half=Math.log(.5)/Math.log(base);
  const x=t=>51+24*t, y=t=>174-145*base**t;
  const shape=line(51,22,51,174)+line(51,174,344,174)+line(51,101.5,342,101.5,rose,'4 3')+
    label(1,33,'100%',ink,'start')+label(1,106,'50%',rose,'start')+
    poly(curve(0,12,x,y),teal)+seq(13,i=>dot(x(i),y(i),teal,3.5)+(i%3?'':label(x(i),194,i))).join('')+
    label(343,214,'時間',dim,'end')+line(x(half),101.5,x(half),174,rose,'4 3')+dot(x(half),101.5,rose)+
    label(x(half)+8,91,half.toFixed(2)+'時間',rose,'start');
  return [svg('残量を示す指数関数と50%の交点',shape,220),
    readout('半分になるまで',half.toFixed(2)+' 時間')+readout('毎時の観測で半分未満',Math.floor(half)+1+' 時間後',true),
    '1時間ごとに '+base.toFixed(2)+' 倍。'+base.toFixed(2)+' の t 乗が0.5になるのは、t = log(0.5) ÷ log('+base.toFixed(2)+') です。'];
}

function outlier({score:s}){
  const values=[10,20,30,40,s], mean=sum(values)/5, x=t=>20+3.2*t;
  const shape=line(20,88,340,88)+seq(6,i=>label(x(20*i),112,20*i,dim)).join('')+
    values.map((v,i)=>dot(x(v),88,i===4?rose:ink,7)).join('')+
    line(x(mean),32,x(mean),79,teal)+label(x(mean),21,'平均 '+mean,teal)+
    line(x(30),118,x(30),141,rose)+label(x(30),161,'中央値 30',rose);
  return [svg('5人の得点と平均、中央値の位置',shape,177),
    readout('平均　'+sum(values)+' ÷ 5',mean+'点')+readout('中央値　小さい順で3番目','30点',true),
    '得点は '+values.join('、')+' 点。最高点が5点上がるごとに平均は1点上がります。'];
}

function draw({replace:removed}){
  const balls=removed?['赤','白']:['赤','赤','白'];
  const shape=label(65,23,'最初の袋')+label(264,23,'2球目の前')+
    poly('M8 48V145H123V48',dim)+poly('M206 48V145H321V48',dim)+
    line(135,91,194,91)+line(185,84,194,91)+line(185,98,194,91)+label(165,72,removed?'戻さない':'戻す')+
    [['赤','赤','白'],balls].map((bag,i)=>bag.map((v,j)=>{
      const x=65+199*i+34*(j-(bag.length-1)/2);
      return dot(x,115,v==='赤'?rose:teal,15)+label(x,120,v,'var(--bg)');
    }).join('')).join('');
  return [svg('赤を1球取ったあと、袋の中に残る球',shape,160),readout('2球目が赤の確率',removed?'1/2':'2/3'),
    removed?'赤1球と白1球が残るので、赤は2球中1球です。':'赤2球と白1球に戻ります。1球目の色にかかわらず赤は3球中2球です。'];
}

export const activities = {
  tails:{controls:[options('test_side','調査前に決めた問い',['A　半数を超える','B　半数と違う']),range('votes','賛成した人数',55,65,1,59,x=>x+'人')],draw:tails},
  'z-table':{controls:[options('z_row','表の行',['0.5','1.0','1.5','2.0'],1),options('z_col','表の列',['+0.00','+0.02','+0.05'])],draw:table},
  variance:{controls:[options('coin_mode','結果の記録方法',['独立に2回投げる','1回の結果を2度書く'])],draw:variance},
  area:{controls:[range('bound','右端の位置',0,2,.1,1,b=>'b = '+b.toFixed(1))],draw:area},
  slope:{controls:[options('power','関数',['y = x²','y = x³']),range('point','点の位置',-1,1,.1,0,t=>'x = '+t.toFixed(1))],draw:slope},
  decay:{controls:[range('loss_rate','毎時間の減少率',10,50,5,20,x=>x+'%')],draw:decay},
  outlier:{controls:[range('score','最高点',50,100,5,50,x=>x+'点')],draw:outlier},
  draw:{controls:[options('replace','1球目をどうする？',['袋に戻す','袋に戻さない'])],draw}
};
if (typeof document !== 'undefined') mount(activities);
