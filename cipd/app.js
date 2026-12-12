/* CIPD 5CO01 بالعربي: the course page. Lessons live in lo0.js … lo3.js (the list C). */
(function(){
'use strict';
var KEY='cipd5co01-v1', app=document.getElementById('app');
var S; try{S=JSON.parse(localStorage.getItem(KEY)||'')}catch(e){} if(!S||!S.done)S={done:{},last:null};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

var LOS=[
 null,
 {n:'LO1',ar:'البنية، الاستراتيجية، وبيئة العمل',en:'Understand the connections between organisational structure, strategy and the business operating environment.'},
 {n:'LO2',ar:'الثقافة المؤسسية وسلوك الناس في العمل',en:'Understand organisational culture and theoretical perspectives on how people behave at work.'},
 {n:'LO3',ar:'كيف تدعم ممارسات الموارد البشرية أهداف المنظمة',en:'Understand how people practice supports the achievement of business goals and objectives.'}
];

function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
/* inline: {{English}} and **bold** */
function inl(s){return esc(s).replace(/\{\{(.+?)\}\}/g,function(_,t){return '<bdi class="en'+(t.length>30?' long':'')+'">'+t+'</bdi>'}).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')}
/* the small writing format used in the lesson files */
function md(src){
  var out=[],lines=String(src).split('\n'),i,l,list=null,tab=null,para=[];
  function flush(){
    if(para.length){out.push('<p>'+para.join(' ')+'</p>');para=[]}
    if(list){out.push('<ul>'+list.join('')+'</ul>');list=null}
    if(tab){out.push('<div class="tw"><table>'+tab.map(function(r,j){return '<tr>'+r.map(function(c){return j?'<td>'+inl(c)+'</td>':'<th>'+inl(c)+'</th>'}).join('')+'</tr>'}).join('')+'</table></div>');tab=null}
  }
  for(i=0;i<lines.length;i++){
    l=lines[i].trim();
    if(!l){flush();continue}
    var c=l.slice(0,2);
    if(c==='- '){if(!list){flush();list=[]}list.push('<li>'+inl(l.slice(2))+'</li>');continue}
    if(c==='| '){if(!tab){flush();tab=[]}tab.push(l.slice(2).replace(/\s*\|$/,'').split(' | '));continue}
    flush();
    if(c==='# ')out.push('<h3>'+inl(l.slice(2))+'</h3>');
    else if(c==='+ ')out.push('<div class="note"><b>توضيح منّا (مو من الشرائح)</b>'+inl(l.slice(2))+'</div>');
    else if(c==='! ')out.push('<div class="note"><b>انتبه</b>'+inl(l.slice(2))+'</div>');
    else if(c==='= ')out.push('<div class="eg"><b>مثال</b>'+inl(l.slice(2))+'</div>');
    else if(c==='~ '){var p=l.slice(2).split(' // ');out.push('<div class="say">'+esc(p[0])+(p[1]?'<small>'+inl(p[1])+'</small>':'')+'</div>')}
    else para.push(inl(l));
  }
  flush();return out.join('');
}
function kws(k){return !k?[]:k.split(';').map(function(x){var p=x.split('=');return [p[0].trim(),(p[1]||'').trim()]}).filter(function(p){return p[0]})}

function sid(L,i){return L.id+':'+i}
function lesDone(L){var n=0;L.steps.forEach(function(_,i){if(S.done[sid(L,i)])n++});return n}
function total(){var a=0,b=0;C.forEach(function(L){a+=lesDone(L);b+=L.steps.length});return [a,b]}
function pct(){var t=total();return Math.floor(100*t[0]/t[1])}
function byId(id){for(var i=0;i<C.length;i++)if(C[i].id===id)return C[i]}
function firstOpen(){
  for(var i=0;i<C.length;i++)for(var j=0;j<C[i].steps.length;j++)if(!S.done[sid(C[i],j)])return [C[i],j];
  return null;
}

function bar(){
  var p=pct();
  return '<header class="bar"><div class="wrap"><a class="home" href="#/">أكاديمية لينا <span>· 5CO01</span></a>'+
    '<div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'" aria-label="تقدّمك في الدورة"><i style="width:'+p+'%"></i></div>'+
    '<b class="pct">'+p+'%</b><a class="words" href="#/words">الكلمات</a></div></header>';
}
function ring(p,size){
  var r=size/2-5,c=2*Math.PI*r;
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" aria-hidden="true"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="rgba(246,244,238,.22)" stroke-width="5"/>'+
    '<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="#4FB58E" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+c+'" stroke-dashoffset="'+(c*(1-p/100))+'" transform="rotate(-90 '+size/2+' '+size/2+')"/>'+
    '<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" fill="#F6F4EE" font-size="15" font-weight="700" font-family="Alexandria">'+p+'%</text></svg>';
}

var V={};
V.home=function(){
  var t=total(),p=pct(),fo=firstOpen(),h=bar()+'<main class="wrap"><section class="hero"><div class="unit"><small>CIPD Level 5 · 5CO01</small>Organisational Performance and Culture in Practice</div>'+
    '<h1>الوحدة كاملة: الشرح بالعربي، والكلمات المهمة بالإنجليزي مثل ما تكتبها في التقييم.</h1>';
  var go=fo?'#/l/'+fo[0].id+'/'+fo[1]:'#/words';
  h+='<a class="go" href="'+go+'">'+ring(p,64)+'<div><b>'+(t[0]===0?'ابدأ الدورة':fo?'كمّل من حيث وقفت':'أنهيت الدورة كلها')+'</b>'+
    '<span>'+(fo?esc(fo[0].t)+' · خطوة '+(fo[1]+1)+' من '+fo[0].steps.length:'راجع الكلمات متى ما احتجت')+'</span></div><em>'+(t[0]+' / '+t[1])+'</em></a></section>';
  var cur=-1;
  C.forEach(function(L){
    if(L.lo!==cur){ if(cur>=0)h+='</div></section>'; cur=L.lo;
      h+='<section class="lo">'+(LOS[cur]?'<h2>'+LOS[cur].n+' · '+LOS[cur].ar+'<bdi class="en">'+LOS[cur].en+'</bdi></h2>':'<h2>قبل ما نبدأ</h2>')+'<div class="lessons">'; }
    var d=lesDone(L),n=L.steps.length,full=d===n;
    h+='<a class="les'+(full?' done':'')+'" href="#/l/'+L.id+'/'+Math.min(d,n-1)+'"><span class="code">'+esc(L.code)+'</span><b>'+esc(L.t)+'</b><span class="n">'+(full?'✓ تم':d+' / '+n)+'</span>'+
      '<span class="sub">'+esc(L.en)+'</span><span class="track"><i style="width:'+(100*d/n)+'%"></i></span></a>';
  });
  h+='</div></section><p class="foot">هذه الصفحة شرح مساند لمادة الوحدة 5CO01، وليست صفحة رسمية من CIPD ولا من مركز التدريب. تقدّمك محفوظ على هذا الجهاز فقط. <button data-a="reset">ابدأ من الصفر</button></p></main>';
  return h;
};

var shown={}; /* which option order a question got, so it does not jump while you read */
V.step=function(L,i){
  var st=L.steps[i],n=L.steps.length,id=sid(L,i),done=!!S.done[id];
  var h=bar()+'<main class="wrap"><div class="lhead"><div class="crumb">'+esc(L.code||'')+' <span>· '+(i+1)+' / '+n+'</span></div><div class="segs">';
  L.steps.forEach(function(_,j){h+='<button class="'+(j===i?'on':S.done[sid(L,j)]?'ok':'')+'" data-a="jump" data-i="'+j+'" aria-label="الخطوة '+(j+1)+'"><i></i></button>'});
  h+='</div></div><article class="step'+(st.how?' how':'')+'"><h1>'+inl(st.t)+'</h1>'+(st.en?'<div class="h-en">'+esc(st.en)+'</div>':'');
  if(i===0&&L.ac)h+='<div class="ac">'+esc(L.ac)+(L.acAr?'<small>'+inl(L.acAr)+'</small>':'')+'</div>';
  h+='<div class="body">'+md(st.h)+'</div>';
  var k=kws(st.k);
  if(k.length){h+='<div class="kw"><h3>كلمات هذه الخطوة (اضغط لتسمع النطق)</h3><div>'+k.map(function(p){return '<button data-a="say" data-w="'+esc(p[0])+'"><b>'+esc(p[0])+'</b><span>'+esc(p[1])+'</span></button>'}).join('')+'</div></div>'}
  if(st.q){
    var q=st.q,ord=shown[id]; if(!ord){ord=q[1].map(function(_,j){return j});for(var a=ord.length-1;a>0;a--){var b=Math.floor(Math.random()*(a+1)),tmp=ord[a];ord[a]=ord[b];ord[b]=tmp}shown[id]=ord}
    h+='<div class="q"><h3>سؤال سريع</h3><p>'+inl(q[0])+'</p>'+ord.map(function(j){return '<button class="o'+(done&&j===q[2]?' right':'')+'" data-a="ans" data-j="'+j+'"'+(done?' disabled':'')+'>'+inl(q[1][j])+'</button>'}).join('')+
      '<div class="why y" id="why"'+(done?'':' hidden')+'>'+(q[3]?inl(q[3]):'صح.')+'</div></div>';
  }
  h+='</article></main><nav class="nav"><div class="wrap">'+(i>0?'<button class="prev" data-a="prev">السابق</button>':'<a class="prev" href="#/" style="text-decoration:none;border:1.5px solid var(--line);background:var(--card);border-radius:30px;padding:9px 20px;font-weight:700">الدروس</a>');
  var locked=st.q&&!done;
  h+=(locked?'<span class="hint" id="hint">جاوب السؤال لتكمل</span>':'')+'<button class="next" data-a="next"'+(locked?' disabled':'')+'>'+(i===n-1?'أنهِ الدرس':'التالي')+'</button></div></nav>';
  return h;
};
V.end=function(L){
  var ix=C.indexOf(L),nx=C[ix+1],all=!firstOpen();
  return bar()+'<main class="wrap"><section class="end"><svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="35" fill="#E7F0EA" stroke="#1F7A5A" stroke-width="3"/><path d="M24 39l10 10 19-21" fill="none" stroke="#1F7A5A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'+
    '<h1>'+(all?'أنهيت الدورة كلها':'أنهيت الدرس')+'</h1><p>'+esc(L.t)+' · تقدّمك الآن '+pct()+'%</p>'+
    (nx?'<a href="#/l/'+nx.id+'/0">الدرس التالي: '+esc(nx.t)+'</a>':'<a href="#/words">راجع الكلمات</a>')+'<a class="alt" href="#/">كل الدروس</a></section></main>';
};
V.words=function(){
  var seen={},rows=[];
  C.forEach(function(L){L.steps.forEach(function(st,i){kws(st.k).forEach(function(p){var key=p[0].toLowerCase();if(seen[key])return;seen[key]=1;rows.push([p[0],p[1],L,i])})})});
  rows.sort(function(a,b){return a[0].toLowerCase()<b[0].toLowerCase()?-1:1});
  return bar()+'<main class="wrap"><section class="words-h"><h1>كلمات الوحدة</h1><p>'+rows.length+' كلمة ومصطلح. اضغط على أي واحدة لتفتح الخطوة التي شُرحت فيها.</p>'+
    '<input type="search" id="wq" placeholder="ابحث بالعربي أو English" aria-label="ابحث في الكلمات"></section><div class="wl" id="wl">'+
    rows.map(function(r){return '<a href="#/l/'+r[2].id+'/'+r[3]+'" data-s="'+esc((r[0]+' '+r[1]).toLowerCase())+'"><span>'+esc(r[1])+'</span><b>'+esc(r[0])+'</b><em>'+esc(r[2].code||'')+'</em></a>'}).join('')+'</div></main>';
};

function route(){
  var m=location.hash.match(/^#\/l\/([\w-]+)\/(\w+)/),h;
  if(m&&byId(m[1])){
    var L=byId(m[1]);
    if(m[2]==='end')h=V.end(L);
    else{var i=Math.max(0,Math.min(L.steps.length-1,parseInt(m[2],10)||0));
      h=V.step(L,i); if(!L.steps[i].q&&!S.done[sid(L,i)]){S.done[sid(L,i)]=1;save();h=V.step(L,i)} }
  }else if(location.hash==='#/words')h=V.words();
  else h=V.home();
  app.innerHTML=h; window.scrollTo(0,0);
}
function cur(){var m=location.hash.match(/^#\/l\/([\w-]+)\/(\d+)/);return m?[byId(m[1]),+m[2]]:null}

app.addEventListener('click',function(e){
  var b=e.target.closest('[data-a]'); if(!b)return;
  var a=b.getAttribute('data-a'),c=cur();
  if(a==='reset'){if(total()[0]===0||b.getAttribute('data-sure')){S={done:{},last:null};save();route()}else{b.setAttribute('data-sure','1');b.textContent='متأكد؟ اضغط مرة ثانية ليُمسح تقدّمك'}}
  else if(a==='say'){try{var u=new SpeechSynthesisUtterance(b.getAttribute('data-w'));u.lang='en-GB';u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(x){}}
  else if(!c)return;
  else if(a==='jump')location.hash='#/l/'+c[0].id+'/'+b.getAttribute('data-i');
  else if(a==='prev')location.hash='#/l/'+c[0].id+'/'+(c[1]-1);
  else if(a==='next'){if(b.disabled)return;location.hash='#/l/'+c[0].id+'/'+(c[1]===c[0].steps.length-1?'end':c[1]+1)}
  else if(a==='ans'){
    var q=c[0].steps[c[1]].q,j=+b.getAttribute('data-j'),why=document.getElementById('why');
    if(j===q[2]){
      b.classList.add('right');[].forEach.call(app.querySelectorAll('.q .o'),function(o){o.disabled=true});
      why.className='why y';why.innerHTML=(q[3]?inl(q[3]):'صح.');why.hidden=false;
      S.done[sid(c[0],c[1])]=1;save();
      var nx=app.querySelector('.next');nx.disabled=false;var hint=document.getElementById('hint');if(hint)hint.hidden=true;
      var p=pct();app.querySelector('.meter i').style.width=p+'%';app.querySelector('.pct').textContent=p+'%';
      var seg=app.querySelector('.segs .on');
    }else{
      b.classList.add('wrong');b.disabled=true;why.className='why n';why.textContent='مو هذا. ارجع للشرح فوق وجرّب مرة ثانية.';why.hidden=false;
    }
  }
});
app.addEventListener('input',function(e){
  if(e.target.id!=='wq')return;var v=e.target.value.trim().toLowerCase();
  [].forEach.call(document.querySelectorAll('#wl a'),function(a){a.hidden=v&&a.getAttribute('data-s').indexOf(v)<0});
});
document.addEventListener('keydown',function(e){
  if(!cur()||/INPUT/.test(e.target.tagName))return;
  if(e.key==='ArrowLeft'){var n=app.querySelector('.next');if(n&&!n.disabled)n.click()}
  if(e.key==='ArrowRight'){var p=app.querySelector('button.prev');if(p)p.click()}
});
window.addEventListener('hashchange',route);
route();
})();
