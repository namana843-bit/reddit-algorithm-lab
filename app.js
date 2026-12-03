const CONFIG={"slug": "reddit", "name": "Reddit", "metrics": ["upvotes", "comments", "awards", "crossposts"], "defaults": {"upvotes": 1, "comments": 3, "awards": 2, "crossposts": 2}, "checks": [["hook", 120, 25, "Title is clear and short (120 characters or fewer)"], ["question", 0, 15, "Title or body invites discussion (contains a question)"], ["words", [10, 300], 15, "Total text 10 to 300 words"], ["media", 0, 15, "Includes an image or video"], ["nolink", 0, 10, "No external link (text and native media often get more discussion, heuristic)"], ["nocaps", 0, 10, "No long ALL CAPS runs"], ["hashtags", 0, 10, "No hashtags (Reddit is not hashtag based)"]], "extra": true};
const W_KEY=CONFIG.slug+'-weights',L_KEY=CONFIG.slug+'-log';
const weights=Object.assign({},CONFIG.defaults,JSON.parse(localStorage.getItem(W_KEY)||'{}'));
const $=id=>document.getElementById(id);
function evalChecks(t,media,link){
  const s=t.trim(),words=s.split(/\s+/).filter(Boolean).length,first=s.split('\n')[0]||'';
  return CONFIG.checks.map(([type,arg,pts,label])=>{
    let ok=false;
    if(type==='hook')ok=first.length>0&&first.length<=arg;
    else if(type==='question')ok=/\?/.test(s);
    else if(type==='media')ok=!!media;
    else if(type==='nolink')ok=!link;
    else if(type==='words')ok=words>=arg[0]&&words<=arg[1];
    else if(type==='hashtags')ok=(s.match(/#\w+/g)||[]).length<=arg;
    else if(type==='nocaps')ok=!/[A-Z]{6,}/.test(s);
    else if(type==='keyword')ok=new RegExp(arg,'i').test(s);
    return [ok,label,pts];});
}
function scoreDraft(t,media,link){
  const checks=evalChecks(t,media,link);
  return {checks,total:t.trim()?checks.reduce((a,c)=>a+(c[0]?c[2]:0),0):0};
}
const feat=(t,m,l)=>evalChecks(t,m,l).map(c=>c[0]?1:0);
// tiny neural net: n inputs -> 4 tanh hidden -> 1 linear, plain SGD
function trainNet(X,y,epochs=600,lr=0.05){
  const n=X[0].length,h=4;let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-0.5};
  const W1=Array.from({length:h},()=>Array.from({length:n},rnd)),b1=Array(h).fill(0),W2=Array.from({length:h},rnd);let b2=0;
  const fwd=x=>{const a=W1.map((r,j)=>Math.tanh(r.reduce((s,w,i)=>s+w*x[i],b1[j])));return {a,o:a.reduce((s,v,j)=>s+v*W2[j],b2)}};
  for(let e=0;e<epochs;e++)for(let k=0;k<X.length;k++){
    const x=X[k],{a,o}=fwd(x),d=o-y[k];
    for(let j=0;j<h;j++){const g=d*W2[j]*(1-a[j]*a[j]);W2[j]-=lr*d*a[j];
      for(let i=0;i<n;i++)W1[j][i]-=lr*g*x[i];b1[j]-=lr*g;}
    b2-=lr*d;}
  return x=>fwd(x).o;
}
const rate=p=>p.imp?CONFIG.metrics.reduce((s,k)=>s+(p[k]||0)*weights[k],0)/p.imp*1000:0;
function neural(){
  const log=getLog().filter(p=>p.f);
  if(log.length<8)return null;
  const y=log.map(p=>Math.log1p(rate(p))),mu=y.reduce((a,b)=>a+b,0)/y.length,sd=Math.sqrt(y.reduce((a,b)=>a+(b-mu)**2,0)/y.length)||1;
  const net=trainNet(log.map(p=>p.f),y.map(v=>(v-mu)/sd));
  return {predict:f=>Math.expm1(net(f)*sd+mu),n:log.length};
}
$('score').onclick=()=>{
  const t=$('draft').value,r=scoreDraft(t,$('media').checked,$('link').checked);
  $('total').textContent=r.total;$('checks').innerHTML='';
  r.checks.forEach(c=>{const li=document.createElement('li');li.className=c[0]?'ok':'bad';li.textContent=c[1];$('checks').appendChild(li)});
  const nn=neural();
  $('nnout').textContent=nn&&t.trim()?`Neural estimate (trained on your ${nn.n} posts): about ${Math.max(0,nn.predict(feat(t,$('media').checked,$('link').checked))).toFixed(1)} weighted engagement per 1k. Rough, learns only from your data.`:'Neural estimate: log at least 8 posts below to train it.';
  $('result').hidden=false;
};
function renderWeights(){
  const t=$('weights');t.innerHTML='<tr><th>Signal</th><th>Weight</th></tr>';
  CONFIG.metrics.forEach(k=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`<td>${k}</td><td><input type="number" step="0.5" value="${weights[k]}"></td>`;
    tr.querySelector('input').onchange=e=>{weights[k]=parseFloat(e.target.value)||0;localStorage.setItem(W_KEY,JSON.stringify(weights));renderLog()};
    t.appendChild(tr);});
}
const getLog=()=>JSON.parse(localStorage.getItem(L_KEY)||'[]');
function renderLog(){
  const t=$('log');t.innerHTML='<tr><th>Post</th><th>Impr.</th><th>Weighted eng. / 1k</th></tr>';
  getLog().map(p=>({...p,s:rate(p)})).sort((a,b)=>b.s-a.s).forEach(p=>{const tr=document.createElement('tr');
    tr.innerHTML=`<td></td><td>${p.imp}</td><td>${p.s.toFixed(1)}</td>`;tr.firstChild.textContent=p.title;t.appendChild(tr)});
}
$('add').onclick=()=>{
  const n=id=>parseInt($(id).value)||0,log=getLog();
  if(!$('ptitle').value.trim()||!n('imp'))return;
  const p={title:$('ptitle').value.trim(),imp:n('imp'),f:feat($('ptext').value,$('pmedia').checked,$('plink').checked)};
  CONFIG.metrics.forEach(k=>p[k]=n('m_'+k));log.push(p);
  localStorage.setItem(L_KEY,JSON.stringify(log));
  ['ptitle','imp','ptext',...CONFIG.metrics.map(k=>'m_'+k)].forEach(i=>$(i).value='');renderLog();
};
$('clear').onclick=()=>{localStorage.removeItem(L_KEY);renderLog()};
if(CONFIG.extra){
  const hot=(u,d,ageH)=>{const s=u-d,o=Math.log10(Math.max(Math.abs(s),1)),sg=s>0?1:s<0?-1:0;return sg*o-ageH*3600/45000};
  const conf=(u,d)=>{const n=u+d;if(!n)return 0;const z=1.281551565545,p=u/n;return (p+z*z/(2*n)-z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n)))/(1+z*z/n)};
  const contro=(u,d)=>{if(u<=0||d<=0)return 0;return (u+d)**(u>d?d/u:u/d)};
  $('rcalc').onclick=()=>{const u=parseInt($('ru').value)||0,d=parseInt($('rd').value)||0,h=parseFloat($('rh').value)||0;
    $('rout').innerHTML=`<li>Score (ups minus downs): ${u-d}</li><li>Hot (relative, age term ${(-h*3600/45000).toFixed(2)} included): ${hot(u,d,h).toFixed(3)}</li><li>Confidence / Best (Wilson lower bound, 80%): ${conf(u,d).toFixed(3)}</li><li>Controversy: ${contro(u,d).toFixed(1)}</li>`};
}
renderWeights();renderLog();
