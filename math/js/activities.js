import { msg } from '../../js/modules/strings-workbook.js';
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
  const edge = i => label(x(i),19,String(i),rose) + line(x(i),28,x(i),155,rose,'4 3');
  const chart = svg(msg('e0530'),
    bars+line(12,155,348,155)+seq(5,i=>label(x(30+10*i),176,30+10*i)).join('')+
    edge(k)+(both?edge(100-k):''),184);
  const region = (both ? (100-k)+msg('e0531') : '') + k+msg('e0532');
  return [chart, readout(msg('e0533')+region,percent(p)),
    (p<=.05?msg('e0534'):msg('e0535'))+
    msg('e0536')];
}

function table({z_row:row,z_col:col}){
  const rows=[0.5,1,1.5,2], cols=[0,0.02,0.05];
  const z=rows[row]+cols[col], mid=normalCDF(z)-0.5;
  const x=t=>180+51*t, y=t=>115-225*density(t);
  const fill=(a,b,color)=>poly(curve(a,b,x,y)+'L'+x(b)+' 115H'+x(a)+'Z',color,true);
  const shape = fill(0,z,teal)+fill(z,3.35,rose)+poly(curve(-3.35,3.35,x,y),ink)+
    line(8,115,352,115)+line(180,20,180,115,dim,'3 3')+label(180,135,'0')+label(x(z),135,z.toFixed(2),rose);
  const grid = '<table class="wb-table"><caption>'+msg('e0537')+'</caption><thead><tr><th scope="col">z</th>'+
    cols.map(c=>'<th scope="col">+'+c.toFixed(2)+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map((r,i)=>'<tr><th scope="row">'+r.toFixed(1)+'</th>'+cols.map((c,j)=>
      '<td'+(i===row && j===col?' class="wb-pick"':'')+'>'+(normalCDF(r+c)-0.5).toFixed(4)+'</td>').join('')+'</tr>').join('')+
    '</tbody></table>';
  return [svg(msg('e0538'),shape,142)+grid,
    readout(fixed(60+10*z)+msg('e0539'),(0.5-mid).toFixed(4),true),
    'z = '+z.toFixed(2)+msg('e0540')+mid.toFixed(4)+' = '+(0.5-mid).toFixed(4)+msg('e0152')];
}

function variance({coin_mode:copy}){
  const mass=copy?[0.5,0,0.5]:[0.25,0.5,0.25];
  const bars=mass.map((p,i)=>{
    const x=70+110*i, h=220*p;
    return bar(x-28,151-h,56,h,i===1?rose:teal)+label(x,140-h,100*p+'%')+label(x,175,msg('e0541')+i);
  }).join('');
  return [svg(msg('e0542'),bars+line(16,151,344,151),184),
    readout(msg('e0543'),'1')+readout(msg('e0544'),String(mass[0]+mass[2]),true),
    copy?msg('e0545'):
    msg('e0546')];
}

function area({bound:b}){
  const x=120+72*b, y=160-72*b, right=b*b/2;
  const shape=poly('M48 160V232L120 160Z',rose,true)+poly('M120 160H'+x+'V'+y+'Z',teal,true)+
    line(17,160,336,160)+line(120,3,120,242)+poly('M39 241L269 11',ink)+
    dot(x,y)+label(47,150,'−1')+label(106,150,'0')+label(Math.max(156,x),182,'b = '+b.toFixed(1))+
    label(221,24,'y = x')+label(333,150,'x')+label(135,17,'y')+label(62,188,'−',rose)+
    (b>=.7?label(x-15,147,'+',teal):'');
  return [svg(msg('e0547'),shape,248),
    readout(msg('e0548')+fixed(right),fixed(right-.5))+
    readout(msg('e0549')+fixed(right),fixed(right+.5),true),
    b===1?msg('e0550'):msg('e0551')];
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
  return [svg(msg('e0552'),shape,217),
    readout(index?msg('e0553'):msg('e0554'),fixed(slope),true),
    index?msg('e0555'):
      msg('e0556')];
}

function decay({loss_rate:r}){
  const base=1-r/100, half=Math.log(.5)/Math.log(base);
  const x=t=>51+24*t, y=t=>174-145*base**t;
  const shape=line(51,22,51,174)+line(51,174,344,174)+line(51,101.5,342,101.5,rose,'4 3')+
    label(1,33,'100%',ink,'start')+label(1,106,'50%',rose,'start')+
    poly(curve(0,12,x,y),teal)+seq(13,i=>dot(x(i),y(i),teal,3.5)+(i%3?'':label(x(i),194,i))).join('')+
    label(343,214,msg('e0557'),dim,'end')+line(x(half),101.5,x(half),174,rose,'4 3')+dot(x(half),101.5,rose)+
    label(x(half)+8,91,half.toFixed(2)+msg('e0557'),rose,'start');
  return [svg(msg('e0558'),shape,220),
    readout(msg('e0559'),half.toFixed(2)+msg('e0560'))+readout(msg('e0561'),Math.floor(half)+1+msg('e0562'),true),
    msg('e0563')+base.toFixed(2)+msg('e0564')+base.toFixed(2)+msg('e0565')+base.toFixed(2)+msg('e0566')];
}

function outlier({score:s}){
  const values=[10,20,30,40,s], mean=sum(values)/5, x=t=>20+3.2*t;
  const shape=line(20,88,340,88)+seq(6,i=>label(x(20*i),112,20*i,dim)).join('')+
    values.map((v,i)=>dot(x(v),88,i===4?rose:ink,7)).join('')+
    line(x(mean),32,x(mean),79,teal)+label(x(mean),21,msg('e0567')+mean,teal)+
    line(x(30),118,x(30),141,rose)+label(x(30),161,msg('e0568'),rose);
  return [svg(msg('e0569'),shape,177),
    readout(msg('e0570')+sum(values)+' ÷ 5',mean+msg('e0571'))+readout(msg('e0572'),msg('e0573'),true),
    msg('e0574')+values.join(msg('e0575'))+msg('e0576')];
}

function draw({replace:removed}){
  const balls=removed?[msg('e0577'),msg('e0578')]:[msg('e0577'),msg('e0577'),msg('e0578')];
  const shape=label(65,23,msg('e0579'))+label(264,23,msg('e0580'))+
    poly('M8 48V145H123V48',dim)+poly('M206 48V145H321V48',dim)+
    line(135,91,194,91)+line(185,84,194,91)+line(185,98,194,91)+label(165,72,removed?msg('e0581'):msg('e0582'))+
    [[msg('e0577'),msg('e0577'),msg('e0578')],balls].map((bag,i)=>bag.map((v,j)=>{
      const x=65+199*i+34*(j-(bag.length-1)/2);
      return dot(x,115,v===msg('e0577')?rose:teal,15)+label(x,120,v,'var(--bg)');
    }).join('')).join('');
  return [svg(msg('e0583'),shape,160),readout(msg('e0584'),removed?'1/2':'2/3'),
    removed?msg('e0585'):msg('e0586')];
}

export const activities = {
  tails:{controls:[options('test_side',msg('e0587'),[msg('e0588'),msg('e0589')]),range('votes',msg('e0590'),55,65,1,59,x=>x+msg('e0529'))],draw:tails},
  'z-table':{controls:[options('z_row',msg('e0591'),['0.5','1.0','1.5','2.0'],1),options('z_col',msg('e0592'),['+0.00','+0.02','+0.05'])],draw:table},
  variance:{controls:[options('coin_mode',msg('e0593'),[msg('e0594'),msg('e0595')])],draw:variance},
  area:{controls:[range('bound',msg('e0596'),0,2,.1,1,b=>'b = '+b.toFixed(1))],draw:area},
  slope:{controls:[options('power',msg('e0230'),['y = x²','y = x³']),range('point',msg('e0597'),-1,1,.1,0,t=>'x = '+t.toFixed(1))],draw:slope},
  decay:{controls:[range('loss_rate',msg('e0598'),10,50,5,20,x=>x+'%')],draw:decay},
  outlier:{controls:[range('score',msg('e0599'),50,100,5,50,x=>x+msg('e0571'))],draw:outlier},
  draw:{controls:[options('replace',msg('e0600'),[msg('e0601'),msg('e0602')])],draw}
};
if (typeof document !== 'undefined') mount(activities);
