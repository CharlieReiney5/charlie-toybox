/* Shared helpers for every Bandits for Dummies module.
   Plain script, no build step: load it with <script src="shared.js"></script>.
   Everything lives on window.BFD so modules can pick what they need. */
(function(){
  /* ---------- random helpers ---------- */
  function randn(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
  function gammaSample(a){
    if(a<1) return gammaSample(a+1)*Math.random()**(1/a);
    const d=a-1/3,c=1/Math.sqrt(9*d);
    for(;;){let x,v;do{x=randn();v=1+c*x;}while(v<=0);v=v*v*v;const u=Math.random();
      if(u<1-0.0331*x**4||Math.log(u)<0.5*x*x+d*(1-v+Math.log(v)))return d*v;}}
  function betaSample(a,b){const x=gammaSample(a),y=gammaSample(b);return x/(x+y);}
  // Beta draw with mean m and concentration k (bigger k = tighter around m)
  const betaMean=(m,k)=>betaSample(m*k,(1-m)*k);
  // Faster Beta draw for Thompson sampling over many visitors: exact while counts are small,
  // a normal approximation once both counts are large (where the two are indistinguishable).
  function betaFast(a,b){
    if(a<30||b<30) return betaSample(a,b);
    const n=a+b, m=a/n; return m+Math.sqrt(a*b/(n*n*(n+1)))*randn();
  }
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

  /* ---------- statistics ---------- */
  // Standard normal CDF, Abramowitz & Stegun 26.2.17 (absolute error below 1e-7).
  function normCdf(z){
    const t=1/(1+0.2316419*Math.abs(z)), d=0.3989423*Math.exp(-z*z/2);
    const p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));
    return z>0?1-p:p;
  }
  // Two-sided p-value of a pooled two-proportion z-test: cA successes out of nA against cB out of nB.
  // Returns 1 when either group is empty or there is no variance to test (all 0s or all 1s).
  function pValue(nA,cA,nB,cB){
    if(!nA||!nB) return 1;
    const p=(cA+cB)/(nA+nB), se=Math.sqrt(p*(1-p)*(1/nA+1/nB));
    if(!se) return 1;
    return Math.min(1, 2*(1-normCdf(Math.abs(cB/nB-cA/nA)/se)));   // the approximation can overshoot 1 by ~3e-7
  }

  /* ---------- long simulations ---------- */
  // Calls body(i) for i = 0..total-1, `size` at a time, handing control back to the browser between
  // chunks so the page stays responsive. progress(i) runs after each unfinished chunk, done() at the end.
  function runInChunks(total,size,body,progress,done){
    let i=0;
    (function chunk(){
      const end=Math.min(total,i+size);
      for(;i<end;i++) body(i);
      if(i<total){ if(progress) progress(i); setTimeout(chunk,0); return; }
      if(done) done();
    })();
  }

  /* ---------- line chart ---------- */
  // series: [[values, color, dashed?], ...] drawn in order (last on top). values[t] for t = 0..xmax.
  // opts: {xmax, xlabel, ylabel, ymax?, ymin?, percent?, xfmt?, yfmt?}  xfmt/yfmt format axis ticks
  function drawLineChart(svg, series, opts){
    const W=720,H=300,L=50,R=14,T=14,B=34, N=opts.xmax;
    const ymin=opts.ymin ?? 0;
    const ymax=opts.ymax ?? ymin+Math.max(0.1,...series.flatMap(s=>Array.from(s[0],v=>v-ymin)))*1.08;
    const X=t=>L+(W-L-R)*t/N, Y=v=>H-B-(H-T-B)*(v-ymin)/(ymax-ymin);
    const xf=opts.xfmt||(t=>Math.round(t).toLocaleString());
    const step=Math.max(1,Math.floor(N/360));   // at most ~360 points per line
    const pts=arr=>{let o=[];for(let t=0;t<=N;t+=step)o.push(`${X(t).toFixed(1)},${Y(arr[t]).toFixed(1)}`);
      if(N%step)o.push(`${X(N).toFixed(1)},${Y(arr[N]).toFixed(1)}`);return o.join(' ');};
    const line=(arr,col,dash)=>`<polyline fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round" ${dash?'stroke-dasharray="6 5"':''} points="${pts(arr)}"/>`;
    const fmt=opts.yfmt||(v=>opts.percent?Math.round(100*v)+'%':ymax<10?v.toFixed(1):Math.round(v).toLocaleString());
    let g='';
    for(let i=0;i<=4;i++){const v=ymin+(ymax-ymin)*i/4;g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#d6dde9"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="#5d6980">${fmt(v)}</text>`;}
    for(let i=0;i<=4;i++){const t=N*i/4;g+=`<text x="${X(t)}" y="${H-14}" text-anchor="middle" font-size="11" fill="#5d6980">${xf(t)}</text>`;}
    g+=`<text x="${(L+W-R)/2}" y="${H-1}" text-anchor="middle" font-size="11" fill="#5d6980">${opts.xlabel}</text>`;
    g+=`<text transform="translate(12 ${(H-B+T)/2}) rotate(-90)" text-anchor="middle" font-size="11" fill="#5d6980">${opts.ylabel}</text>`;
    svg.innerHTML=g+series.map(([v,c,d])=>line(v,c,d)).join('');
  }

  // Stacked area of traffic share over time. shares[k][b] = fraction of bucket b given to arm k.
  function drawShareChart(svg, shares, colors, opts){
    const W=720,H=220,L=50,R=14,T=10,B=34, nb=shares[0].length;
    const X=b=>L+(W-L-R)*b/(nb-1), Y=v=>H-B-(H-T-B)*v;
    let g='', base=Array(nb).fill(0);
    shares.forEach((row,k)=>{
      const top=base.map((v,b)=>v+row[b]);
      const up=top.map((v,b)=>`${X(b).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
      const down=base.map((v,b)=>`${X(b).toFixed(1)},${Y(v).toFixed(1)}`).reverse().join(' ');
      g+=`<polygon points="${up} ${down}" fill="${colors[k]}" opacity=".85"/>`;
      base=top;
    });
    for(let i=0;i<=4;i++){const v=i/4;g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#fff" stroke-opacity=".6"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="#5d6980">${i*25}%</text>`;}
    for(let i=0;i<=4;i++){g+=`<text x="${L+(W-L-R)*i/4}" y="${H-14}" text-anchor="middle" font-size="11" fill="#5d6980">${(opts.xfmt||(t=>Math.round(t).toLocaleString()))(opts.xmax*i/4)}</text>`;}
    g+=`<text x="${(L+W-R)/2}" y="${H-1}" text-anchor="middle" font-size="11" fill="#5d6980">${opts.xlabel}</text>`;
    g+=`<text transform="translate(12 ${(H-B+T)/2}) rotate(-90)" text-anchor="middle" font-size="11" fill="#5d6980">share of traffic</text>`;
    svg.innerHTML=g;
  }

  const BFD={randn,gammaSample,betaSample,betaMean,betaFast,shuffle,normCdf,pValue,runInChunks,drawLineChart,drawShareChart};
  if(typeof window!=='undefined') window.BFD=BFD;
  if(typeof module!=='undefined'&&module.exports) module.exports=BFD;   // lets the Node tests load this file
})();
