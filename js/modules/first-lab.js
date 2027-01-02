import { msg } from './strings-general.js';

// Small, independent previews. Switching experiments keeps each slider's value.
export function initFirstLab(){
  const root=document.getElementById('firstLab');
  if (!root) return;
  const get=selector=>root.querySelector(selector);
  const prefix=({en:'/en','zh-Hans':'/zh','zh-Hant':'/zh-hant'})[document.documentElement.lang] || '';
  const percent=n=>(n*100).toFixed(1)+'%';
  const actual=msg('first.choose');
  const minutes=n=>msg('first.minutes',{n});
  function drawDensity(n){
    const chart=get('.first-chart');
    if(!chart.children.length){
      const marks=Array.from({length:11},(_,i)=>'<span><b>'+i+'</b></span>').join('');
      chart.innerHTML='<div class="density-demo">'+
        '<div class="density-plot" aria-hidden="true"><div class="density-fill"></div><div class="density-marks">'+marks+'</div></div>'+
        '<div class="density-equation"><span>'+msg('first.density.tab')+'<strong>0.1</strong></span>'+
        '<strong>×</strong><span>'+msg('first.density.width')+'<strong class="density-width"></strong></span>'+
        '<strong>=</strong><span>'+msg('first.density.probability')+'<strong class="density-area"></strong></span></div></div>';
    }
    const probability=n*10+'%';
    get('.density-fill').hidden=n===0;
    get('.density-fill').style.setProperty('--probability',probability);
    get('.density-width').textContent=n;
    get('.density-area').textContent=probability;
    get('input').setAttribute('aria-valuetext',minutes(n));
    return {value:minutes(n),result:msg('first.density.result',{n,probability})};
  }
  const experiments=[
    {
      id:'density',tab:msg('first.density.tab'),
      title:msg('first.density.title'),
      hint:msg('first.density.hint'),
      control:msg('first.density.control'),min:0,max:10,step:1,value:2,
      draw:drawDensity,path:prefix+'/topics/stdnorm.html',
      link:msg('first.density.link')
    },
    {
      id:'mix', tab:msg('first.mix.tab'),
      title:msg('first.mix.title'),
      hint:msg('first.mix.hint'),
      control:msg('first.mix.control'), min:10,max:100,step:10,value:10,
      draw(n){
        const m=110-n, a=(.9*n+.3*m)/110,b=(.8*m+.2*n)/110;
        const winner=a>b?'A':'B';
        return {
          rows:[[msg('first.mix.easy'),.9,.8],[msg('first.mix.hard'),.3,.2],[msg('first.mix.total'),a,b]],
          value:'A '+n+'  /  B '+m,
          result:msg('first.mix.result',{winner})
        };
      },
      path:prefix+'/practice/',
      link:msg('first.mix.link')
    },
    {
      id:'birthday',tab:msg('first.birthday.tab'),
      title:msg('first.birthday.title'),
      hint:msg('first.birthday.hint'),
      control:msg('first.birthday.control'),min:2,max:60,step:1,value:12,
      draw(n){
        let p=1;
        for(let i=1;i<n;i++)p*=1-i/365;
        const pairs=n*(n-1)/2;
        return {rows:[[msg('first.birthday.match'),1-p],[msg('first.birthday.different'),p]],value:n,
          result:msg('first.birthday.result',{n,pairs})};
      },
      path:prefix+'/columns/birthday.html',link:msg('first.birthday.link')
    },
    {
      id:'estimate',tab:msg('first.estimate.tab'),
      title:msg('first.estimate.title'),
      hint:msg('first.estimate.hint'),
      control:msg('first.estimate.control'),min:0,max:90,step:1,value:0,
      draw(n){
        return {rows:[[msg('first.estimate.observed'),1,34/52],[msg('first.estimate.estimate'),(5+.55*n)/(5+n),(34+.55*n)/(52+n)]],labels:['A','E'],value:n,
          result:msg('first.estimate.result')};
      },
      path:prefix+'/bayesplay/lab-06.html',link:msg('first.estimate.link')
    }
  ];
  function render(exp){
    const {rows,value,result,labels=['A','B']}=exp.draw(exp.value);
    get('output').textContent=value;
    get('.first-result').textContent=result;
    if(!rows)return;
    const chart=get('.first-chart');
    if(!chart.children.length){
      chart.innerHTML=rows.map(([, ...values])=>'<div class="first-row"><b></b><div>'+
        values.map((v,i)=>'<div class="first-track"><span>'+(values.length>1?labels[i]:'')+'</span><i></i><strong></strong></div>').join('')+'</div></div>').join('');
    }
    chart.querySelectorAll('.first-row b').forEach((label,i)=>{label.textContent=rows[i][0];});
    const nums=rows.flatMap(row=>row.slice(1));
    chart.querySelectorAll('.first-track').forEach((track,i)=>{
      track.querySelector('strong').textContent=percent(nums[i]);
      track.querySelector('i').style.setProperty('--rate',nums[i]);
    });
  }
  function choose(exp){
    get('.first-switch').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(exp===experiments[i])));
    get('h2').textContent=exp.title;
    get('.first-hint').textContent=exp.hint;
    const slider=Object.assign(document.createElement('input'),{
      type:'range',id:'preview-'+exp.id,min:exp.min,max:exp.max,step:exp.step,value:exp.value
    });
    get('label').htmlFor=slider.id;
    get('output').setAttribute('for',slider.id);
    get('label').textContent=exp.control;
    get('.first-input').replaceChildren(slider);
    get('.first-chart').replaceChildren();
    const link=get('.first-more');
    link.hidden=!exp.path;
    if(exp.path){ link.href=exp.path;link.textContent=exp.link+' →'; }
    slider.addEventListener('input',()=>{exp.value=slider.valueAsNumber;render(exp);});
    render(exp);
  }
  get('.first-switch').setAttribute('aria-label',actual);
  for(const exp of experiments){
    const btn=Object.assign(document.createElement('button'),{type:'button',textContent:exp.tab,id:'choose-'+exp.id});
    btn.addEventListener('click',()=>choose(exp));
    get('.first-switch').append(btn);
  }
  choose(experiments[0]);
  root.hidden=false;
}
