// Numerical routines are kept separate from rendering. The unit exercises all
// use these bounded ranges, so the binomial recurrence starts safely at k = 0.
const fixed = x => x.toFixed(2);
const pct = x => (100 * x).toFixed(1) + '%';
export function proportionCI(n, p = 0.56) {
  const margin = 1.96 * Math.sqrt(p * (1 - p) / n);
  return { low: p - margin, high: p + margin, margin };
}
export function binomial(n, p) {
  const mass = [(1 - p) ** n];
  for (let k = 1; k <= n; k++) mass.push(mass[k-1] * (n-k+1) / k * p / (1-p));
  return mass;
}
export const density = z => Math.exp(-z*z/2) / Math.sqrt(2*Math.PI);
export function normalCDF(z) {
  // Composite Simpson rule keeps Φ(2) on the correct side of the 4-place rounding boundary.
  const h = z / 256;
  let total = density(0) + density(z);
  for (let i=1; i<256; i++) total += (i%2 ? 4 : 2) * density(i*h);
  return 0.5 + total * h / 3;
}
const curve = (sd, step) => Array.from({length: 81}, (_, i) => density((i - 40) * step / sd) / sd);
const fair = binomial(100, 0.5);
export const lessons = [
  {
    id:'sample', name:'標本調査と無作為抽出', topic:'proptest', prompt:'図書館でだけ聞くと、何が変わる？',
    intro:'大勢に聞けば市全体に近づく気がします。聞く相手が片寄っていたら、人数を増やすだけで足りるでしょうか。',
    watch:'利用者の割合を50%から80%にしてみてください。市全体の棒は50%のままで、標本のほうだけが動きます。',
    bridge:'割合の推定にどれくらい幅があるかは、StatPlay「母比率の検定と推定」で試せます →',
    context:'市民の半数が図書館の利用者です。建設に賛成する人は、利用者の80%、それ以外の人の20%とします。標本の構成を変えてみましょう。',
    variable:'標本に占める利用者の割合', unit:'%', range:[0,100,5,80],
    compute(x) {
      const w = x/100;
      const rate = 0.8*w + 0.2*(1-w);
      return {values:[0.5,rate], labels:['市全体 50%', '標本の期待値 ' + pct(rate)], max:1,
        result:'0.8 × ' + fixed(w) + ' + 0.2 × ' + fixed(1-w) + ' = ' + pct(rate),
        explain:'市民全員から無作為に選べば、利用者だけを選ぶ偏りを避けられます。偏った選び方のまま人数を増やしても、偏りは残ります。'};
    }
  },
  {
    id:'bernoulli', name:'確率変数と平均・分散', topic:'morep', prompt:'賛成なら1、反対なら0。平均はいくつ？',
    intro:'賛成と反対に数字を振って平均すると、何を数えたことになるのでしょうか。',
    watch:'賛成の確率を50%から100%へ上げてみてください。右の棒だけが残ると、答えは毎回1になります。',
    bridge:'0と1の試行を重ねた分布は、StatPlay「二項・ポアソン・指数分布」で比べられます →',
    context:'1人を無作為に選び、答えを確率変数 X で表します。賛成する確率を p とします。',
    variable:'賛成する確率 p', unit:'%', range:[0,100,1,56],
    compute(x) {
      const p = x/100, v = p*(1-p);
      return {values:[1-p,p], labels:['X = 0　' + pct(1-p),'X = 1　' + pct(p)], max:1,
        result:'E(X) = ' + fixed(p) + '　V(X) = p(1−p) = ' + v.toFixed(4) + '　標準偏差 = ' + fixed(Math.sqrt(v)),
        explain:'平均は 0 × (1−p) + 1 × p。0と1のどちらが出るか一番読みにくい p = 0.5 で、分散が最大になります。'};
    }
  },
  {
    id:'binomial', name:'二項分布と正規近似', topic:'morep', prompt:'賛成者がちょうど半数になる確率は？',
    intro:'半分が賛成する設定でも、毎回ちょうど半分が賛成するわけではありません。',
    watch:'人数を増やして、中央に色がついた棒を見てみてください。「半数に近い」と「ちょうど半数」で数える幅が違います。',
    bridge:'分布の形が変わる条件は、StatPlay「二項・ポアソン・指数分布」で試せます →',
    context:'各人が独立に確率0.5で賛成する場合、賛成者数 X は二項分布 B(n, 0.5) に従います。まず中央の棒を見てみてください。',
    variable:'調査人数 n', unit:'人', range:[20,100,10,40],
    compute(n) {
      const sd = Math.sqrt(n/4), values = binomial(n,0.5);
      const approx = normalCDF(0.5/sd) - normalCDF(-0.5/sd);
      return {values, highlight:i => i === n/2, labels:['0人', n/2 + '人', n + '人'],
        result:'P(X = ' + n/2 + ') = ' + pct(values[n/2]) + '　正規近似で ' + pct(approx),
        explain:'平均 np = ' + n/2 + '、標準偏差 √(np(1−p)) ≈ ' + fixed(sd) + '。正規分布では「ちょうど」を中心の前後0.5人ずつの面積で近似しました。'};
    }
  },
  {
    id:'normal', name:'正規分布と標準化', topic:'stdnorm', prompt:'70点以上を取る人は何割？',
    intro:'同じ70点でも、平均や点数の散らばりが変われば、集団の中での位置も変わります。',
    watch:'境目の点数を上げてみてください。z が大きくなると、図の右側に残る面積は小さくなります。',
    bridge:'平均や標準偏差も動かしてみるなら、StatPlay「標準正規分布」へ →',
    context:'点数 X が平均60点、標準偏差10点の正規分布に従うとします。境目の点数を変えて、右側の面積を読みましょう。',
    variable:'境目の点数 x', unit:'点', range:[30,90,1,70],
    compute(x) {
      const z = (x-60)/10;
      return {prompt:x+'点以上を取る人はどのくらい？', values:curve(10,1), highlight:i => i+20 >= x, labels:['20点','60点','100点'],
        result:'z = (' + x + ' − 60) / 10 = ' + fixed(z) + '　上側確率 ≈ ' + pct(1-normalCDF(z)),
        explain:'平均から標準偏差の何個分離れたかを z で表します。正規分布表が平均から |z| までの面積を示す場合、z が正なら0.5からその値を引きます。'};
    }
  },
  {
    id:'mean', name:'標本平均と標本比率', topic:'clt', prompt:'調査をやり直すと、どれくらいずれる？',
    intro:'同じ人数に同じ質問をしても、聞き直せば割合は少しずれます。人数を増やすと、そのずれはどうなるでしょうか。',
    watch:'人数を100人から400人に増やしてみてください。山の中心は50%のままで、左右の広がりが狭くなります。',
    bridge:'標本を取り直すところから見るなら、StatPlay「中心極限定理」へ →',
    context:'各人が独立に確率0.5で賛成するとします。賛成を1、反対を0とすると、標本平均は標本比率です。分布を正規分布で近似します。',
    variable:'調査人数 n', unit:'人', range:[100,900,100,100],
    compute(n) {
      const se = 0.5/Math.sqrt(n);
      return {values:curve(se,0.005), max:density(0)*60, labels:['30%','50%','70%'],
        result:'標本平均の標準偏差 = σ / √n = 0.5 / √' + n + ' ≈ ' + pct(se),
        explain:'標本比率の平均は50%のままです。人数が増えると、何度も調査したときの標本比率は50%の近くに集まります。'};
    }
  },
  {
    id:'estimate', name:'母平均の区間推定', topic:'ci', prompt:'平均60点から、母平均をどこまで絞れる？',
    intro:'標本平均が60点と出ても、全体の平均まで60点には決められません。どこまで幅を取ればよいでしょう。',
    watch:'標本を25人と100人にしてみてください。60点は動かず、区間の左右の端が中心に寄ります。',
    bridge:'区間を何本も作って95%の意味を確かめるなら、StatPlay「信頼区間」へ →',
    context:'母標準偏差が10点とわかっている正規母集団から独立に無作為抽出し、標本平均が60点だった場合を比べます。',
    variable:'標本の大きさ n', unit:'人', range:[25,400,25,100],
    compute(n) {
      const half = 1.96*10/Math.sqrt(n);
      return {values:curve(10/Math.sqrt(n),0.15), highlight:i => Math.abs(i-40)*0.15 <= half, labels:['54点','60点','66点'],
        result:'60 ± 1.96 × 10 / √' + n + '　→　' + fixed(60-half) + ' 〜 ' + fixed(60+half) + '点',
        explain:'図は、母平均を60点と仮定したときの標本平均の分布です。中央95%の幅を使い、観測した平均の両側に同じ幅を取ると母平均の95%信頼区間ができます。'};
    }
  },
  {
    id:'test', name:'仮説検定', topic:'proptest', prompt:'100人のうち、何人が賛成なら過半数と言える？',
    intro:'56人も賛成しているなら、過半数と言いたくなります。母比率が50%でも、56人以上はどのくらい起こるでしょう。',
    watch:'賛成者を58人から59人に変えてみてください。右側に数える棒が1本減るところで、p値が5%を下回ります。',
    bridge:'人数や有意水準も動かしてみるなら、StatPlay「母比率の検定と推定」へ →',
    context:'帰無仮説を「母比率は50%」、対立仮説を「50%より大きい」とします。独立な無作為標本で、有意水準5%の片側検定をします。',
    variable:'100人中の賛成者数', unit:'人', range:[45,65,1,56],
    compute(k) {
      const prob = fair.slice(k).reduce((a,b) => a+b,0);
      return {values:fair.slice(25,76), highlight:i => i+25 >= k, labels:['25人','50人','75人'],
        result:'母比率50%のとき、P(X ≥ ' + k + ') ≈ ' + (prob*100).toFixed(2) + '%',
        explain:(prob <= 0.05 ? '5%以下なので帰無仮説を棄却します。過半数を支持する結果です。' : '5%を超えるので、過半数と判断するには証拠が足りません。50%と確定したわけでもありません。') + ' 図は中央部分だけを示し、計算は100人まで含めた二項分布を使います。冒頭の両側区間とは判定方法が異なります。'};
    }
  }
];
