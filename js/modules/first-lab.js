// Small, independent previews. Switching experiments keeps each slider's value.
export function initFirstLab(){
  const root=document.getElementById('firstLab');
  if (!root) return;
  const get=selector=>root.querySelector(selector);
  const locale=['ja','en','zh-Hans','zh-Hant'].indexOf(document.documentElement.lang);
  const t=(...strings)=>strings[Math.max(0,locale)];
  const prefix=t('','/en','/zh','/zh-hant');
  const percent=n=>(n*100).toFixed(1)+'%';
  const actual=t('実験を選ぶ','Choose an experiment','选择实验','選擇實驗');
  const experiments=[
    {
      id:'mix', tab:t('正答率','Scores','正确率','答對率'),
      title:t('易しい問題も難しい問題も、Aが上。合計すると？','A scores higher on both easy and hard questions. Who wins overall?','简单题、难题都是 A 的正确率高。合起来呢？','簡單題、難題都是 A 的答對率高。合起來呢？'),
      hint:t('2人とも110問。易しい問題をAに多く回すと、合計の棒はどう動くでしょう。','110 questions each. Give A more of the easy ones and watch the totals.','两人各做 110 题。多分一些简单题给 A，看看总正确率。','兩人各做 110 題。多分一些簡單題給 A，看看總答對率。'),
      control:t('易しい問題','Easy questions','简单题','簡單題'), min:10,max:100,step:10,value:10,
      draw(n){
        const m=110-n, a=(.9*n+.3*m)/110,b=(.8*m+.2*n)/110;
        const winner=a>b?'A':'B';
        return {
          rows:[[t('易しい','Easy','简单','簡單'),.9,.8],[t('難しい','Hard','难','難'),.3,.2],[t('合計','Overall','合计','合計'),a,b]],
          value:'A '+n+'  /  B '+m,
          result:t('合計は'+winner+'が上です。難易度別の正答率が変わらなくても、問題の内訳で順位が変わります。',winner+' leads overall. The mix changes, even though the rates for each difficulty stay fixed.',winner+' 的总正确率更高。各类题的正确率没变，题量占比却变了。',winner+' 的總答對率較高。各類題的答對率沒變，題數占比卻變了。')
        };
      },
      path:t('/practice/',null,null,null),
      link:t('内訳をそろえて比べる','', '', '')
    },
    {
      id:'birthday',tab:t('誕生日','Birthdays','生日','生日'),
      title:t('何人集まると、同じ誕生日のペアがいそうですか？','How many people does it take for a birthday match?','多少人聚在一起，才容易有人同一天过生日？','多少人聚在一起，才容易有人同一天過生日？'),
      hint:t('一人ずつ独立に、365日のどの日も同じ確率で生まれるとします。少なくとも1組が重なる確率を見てみましょう。','Assume independent birthdays, each equally likely on 365 days. Try changing the group size.','假设每个人的生日相互独立，每天的可能性相同，一年按 365 天算。','假設每個人的生日彼此獨立，每天的機率相同，一年以 365 天計算。'),
      control:t('人数','People','人数','人數'),min:2,max:60,step:1,value:12,
      draw(n){
        let p=1;
        for(let i=1;i<n;i++)p*=1-i/365;
        const pairs=n*(n-1)/2;
        return {rows:[[t('重なる','Match','有同一天','有同一天'),1-p],[t('全員別','All different','都不同','都不同'),p]],value:n,
          result:t('比べるペアは'+pairs+'組。誰と誰が同じでも数えます。','There are '+pairs+' pairs. A match between any two people counts.','一共能组成 '+pairs+' 对，任意一对生日相同都算。','一共能組成 '+pairs+' 對，任一對生日相同都算。')};
      },
      path:prefix+'/columns/birthday.html',link:t('カレンダーで試す','Try the calendar','在日历上试试','在日曆上試試')
    },
    {
      id:'estimate',tab:t('成功率','Success','成功率','成功率'),
      title:t('5回中5回成功。次も100%？','Five wins in five tries. Is the next one certain?','5 次全成功，下次也一定成功吗？','5 次全成功，下次也一定成功嗎？'),
      hint:t('Aは5回中5回、Eは52回中34回成功。成功率55%という事前の見込みを、何回分加えますか？','A had 5 wins in 5 tries, E had 34 in 52. Give a prior mean of 55% more or less weight.','A 组 5 次全成功，E 组 52 次成功 34 次。给 55% 的先验均值多大权重？','A 組 5 次全成功，E 組 52 次成功 34 次。給 55% 的先驗平均數多大權重？'),
      control:t('事前の見込み（回分）','Prior weight (trials)','先验权重（次）','先驗權重（次）'),min:0,max:90,step:1,value:0,
      draw(n){
        return {rows:[[t('観測','Observed','观测','觀測'),1,34/52],[t('推定','Estimate','估计','估計'),(5+.55*n)/(5+n),(34+.55*n)/(52+n)]],labels:['A','E'],value:n,
          result:t('回数を増やすと、試行の少ないAのほうが55%に近づきやすいですね。','As the weight grows, A moves toward 55% faster. It has fewer trials.','增加权重后，试验次数少的 A 组更容易向 55% 靠近。','增加權重後，試驗次數少的 A 組更容易向 55% 靠近。')};
      },
      path:prefix+'/bayesplay/lab-06.html',link:t('6組を比べる','Compare all six groups','比较六组','比較六組')
    }
  ];
  function render(exp){
    const {rows,value,result,labels=['A','B']}=exp.draw(exp.value);
    get('output').textContent=value;
    get('.first-result').textContent=result;
    const chart=get('.first-chart');
    if(!chart.children.length){
      chart.innerHTML=rows.map(([name,...values])=>'<div class="first-row"><b>'+name+'</b><div>'+
        values.map((v,i)=>'<div class="first-track"><span>'+(values.length>1?labels[i]:'')+'</span><i></i><strong></strong></div>').join('')+'</div></div>').join('');
    }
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
