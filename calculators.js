/* The web calculators. The sums are the ones the app uses. Everything runs in
   the browser: nothing typed is saved or sent. */
var SFCalc=(function(){
  /* Retire early: money you need = yearly spending / withdrawal rate. */
  function fire(v){var need=v.spend/(v.wdr/100),r=v.ret/100,b=v.have,y=0,p=[b];
    while(b<need&&y<80){b=b*(1+r)+v.save;y++;p.push(b)}
    return{need:need,years:y,ok:b>=need,age:v.age+y,coast:need/Math.pow(1+r,Math.max(v.at-v.age,0)),pts:p}}
  /* Savings goal: the yearly rate already includes compounding. */
  function goal(v){var r=Math.pow(1+v.apy/100,1/12)-1,b=v.have,put=v.have,m=0,p=[b];
    if(b<v.goal&&!(v.add>0)&&!(r>0&&b>0))return{ok:false,months:0,interest:0,pts:p};
    while(b<v.goal&&m<1200){b=b*(1+r)+v.add;put+=v.add;m++;p.push(b)}
    return{ok:b>=v.goal,months:m,interest:Math.max(b-put,0),pts:p}}
  var PER={w:52/12,m:1,q:1/3,y:1/12};
  /* Subscriptions: each one as a month, then what the kept money would grow to. */
  function subs(list,apy){var all=0,cut=0;list.forEach(function(s){var m=s.amt*PER[s.per];all+=m;if(!s.on)cut+=m});
    var keep=all-cut,r=Math.pow(1+apy/100,1/12)-1,b=0,p=[0],i;
    for(i=1;i<=120;i++){p.push(keep*i)}for(i=0;i<120;i++)b=b*(1+r)+cut;
    return{month:keep,year:keep*12,ten:keep*120,cut:cut*12,grown:b,pts:p}}
  /* Mortgage: the standard level payment, then month by month with anything extra. */
  function mort(v){var loan=Math.max(v.price-v.down,0),r=v.rate/1200,n=Math.round(v.term*12),q=Math.pow(1+r,n),pay=r>0?loan*r*q/(q-1):loan/n;
    function run(x){var b=loan,m=0,t=0,p=[b],i;while(b>.005&&m<n+1){i=b*r;t+=i;b=Math.max(b+i-pay-x,0);m++;p.push(b)}return{m:Math.min(m,n),t:t,p:p}}
    var a=run(0),e=v.extra>0?run(v.extra):a;return{loan:loan,pay:pay,months:e.m,interest:e.t,sooner:a.m-e.m,saved:a.t-e.t,pts:e.p}}
  /* Growth: the yearly return already includes compounding; money goes in at the end of each month. */
  function grow(v){var r=Math.pow(1+v.ret/100,1/12)-1,b=v.have,n=Math.round(v.yrs*12),p=[b],i;for(i=0;i<n;i++){b=b*(1+r)+v.add;p.push(b)}
    var put=v.have+v.add*n;return{end:b,put:put,earned:b-put,months:n,pts:p}}
  return{fire:fire,goal:goal,subs:subs,mort:mort,grow:grow};
})();
if(typeof module!=='undefined')module.exports=SFCalc;else(function(){
  var f=document.getElementById('sc');if(!f)return;
  var kind=f.dataset.calc,$=function(s){return f.querySelector(s)},all=function(s){return[].slice.call(f.querySelectorAll(s))};
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches,NS='http://www.w3.org/2000/svg';
  function usd(n,c){return(n<0?'−$':'$')+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:c?2:0,maximumFractionDigits:c?2:0})}
  function short(n){var a=Math.abs(n);return'$'+(a>=1e6?(n/1e6).toFixed(a>=1e7?0:1).replace(/\.0$/,'')+'M':a>=1e3?Math.round(n/1e3)+'K':Math.round(n))}
  function span(m){var y=Math.floor(m/12),k=m%12,o=[];if(y)o.push(y+(y===1?' year':' years'));if(k||!y)o.push(k+(k===1?' month':' months'));return o.join(' ')}
  function date(m){var d=new Date();d.setDate(1);d.setMonth(d.getMonth()+m);return d.toLocaleDateString('en-US',{month:'long',year:'numeric'})}
  function read(i){var s=i.value.replace(/[$,%\s]/g,''),n=s===''?0:/^\d*\.?\d*$/.test(s)&&s!=='.'?+s:NaN,lo=+(i.dataset.lo||0),hi=+(i.dataset.hi||1e9),ok=n>=lo&&n<=hi;i.setAttribute('aria-invalid',!ok);return ok?n:null}

  /* one clock for the figure and the line, so they move as one thing */
  var svg=$('.sc-svg'),cur=null,want=null,t0=0,raf=0,DUR=620,num=$('.sc-n'),tip=$('.dp-tip'),W=560,H=230,L=8,R=8,T=26,B=26,at=null;
  function sample(p){var o=[],n=72,i,x,k;for(i=0;i<=n;i++){x=(p.length-1)*i/n;k=Math.floor(x);o.push(k+1<p.length?p[k]+(p[k+1]-p[k])*(x-k):p[k])}return o}
  function el(n,a,t){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(t!==undefined)e.textContent=t;return e}
  function X(k){return L+(W-L-R)*k}
  function draw(s){
    W=svg.clientWidth||560;svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.textContent='';
    var top=s.top||1,Y=function(v){return H-B-(H-T-B)*Math.max(0,Math.min(1.02,v/top))};
    [0,.5,1].forEach(function(k){svg.append(el('line',{x1:L,x2:W-R,y1:Y(top*k),y2:Y(top*k),class:'g'}))});
    var d=s.p.map(function(v,i){return(i?'L':'M')+X(i/72).toFixed(1)+' '+Y(v).toFixed(1)}).join('');
    var df=el('defs',{}),g=el('linearGradient',{id:'scg',x1:0,y1:0,x2:0,y2:1});g.append(el('stop',{offset:0,class:'s0'}),el('stop',{offset:1,class:'s1'}));df.append(g);svg.append(df);
    svg.append(el('path',{d:d+'L'+X(1)+' '+Y(0)+'L'+L+' '+Y(0)+'Z',fill:'url(#scg)'}));
    if(s.line){var y=Y(s.line);svg.append(el('line',{x1:L,x2:W-R,y1:y,y2:y,class:'m'}),el('text',{x:L,y:y-8},want.lineText))}
    svg.append(el('path',{d:d,class:'p'}),el('circle',{cx:X(1),cy:Y(s.p[72]),r:5.5,class:'e'}));
    svg.append(el('text',{x:L,y:H-7},want.x0),el('text',{x:W-R,y:H-7,'text-anchor':'end'},want.x1));
    if(at!==null){var i=Math.round(at*72);svg.append(el('line',{x1:X(i/72),x2:X(i/72),y1:T,y2:H-B,class:'v'}),el('circle',{cx:X(i/72),cy:Y(s.p[i]),r:5,class:'e'}))}
    num.textContent=want.fmt(s.n);
  }
  function step(now){if(!t0)t0=now-16;var k=Math.max(0,Math.min(1,(now-t0)/DUR)),e=1-Math.pow(1-k,4),a=cur,b=want,s={p:b.p.map(function(v,i){return a.p[i]+(v-a.p[i])*e}),top:a.top+(b.top-a.top)*e,line:b.line?(a.line||b.line)+(b.line-(a.line||b.line))*e:0,n:a.n+(b.n-a.n)*e};
    draw(s);live=s;raf=k<1?requestAnimationFrame(step):0;if(!raf)cur=b}
  var live=null,seen=false;
  function show(o){o.p=sample(o.pts);o.top=Math.max(o.line||0,Math.max.apply(null,o.pts))*1.06||1;want=o;if(!seen){num.textContent=o.fmt(o.n);return}
    if(still||document.hidden){cur=o;draw(o);return}
    cur=live||{p:o.p.map(function(){return 0}),top:o.top,line:o.line,n:o.n};t0=0;if(!raf)raf=requestAnimationFrame(step)}
  function hover(e){var r=svg.getBoundingClientRect();at=Math.max(0,Math.min(1,(e.clientX-r.left-L)/(r.width-L-R)));var i=Math.round(at*72);if(!raf&&want)draw(want);
    tip.hidden=false;tip.textContent='';var a=document.createElement('span'),b=document.createElement('span');a.textContent=want.when(at);b.textContent=usd(want.p[i]);tip.append(a,b);tip.style.left=Math.max(0,Math.min(r.width-tip.offsetWidth,at*r.width-tip.offsetWidth/2))+'px'}
  svg.addEventListener('pointermove',hover);svg.addEventListener('pointerdown',hover);svg.addEventListener('pointerleave',function(){at=null;tip.hidden=true;if(!raf&&want)draw(want)});
  function put(s,t){$(s).textContent=t}
  function bad(t){$('.dp-out').hidden=!!t;$('.dp-empty').hidden=!t;$('.dp-empty').textContent=t||''}

  var RUN={
    fire:function(v){if(v.spend<=0||v.wdr<=0)return bad('Add what you’d spend in a year.');bad();var r=SFCalc.fire(v);
      put('.sc-l',r.years===0?'You could stop':r.ok?'You could stop working at':'Not within 80 years');
      put('.dp-span',r.years===0?'What you have already covers it.':r.ok?'That’s '+r.years+(r.years===1?' year':' years')+' from now.':'Try saving more, or spending a little less later.');
      put('.sc-a',usd(r.need));put('.sc-b',usd(r.coast));put('.sc-bt',v.have>=r.coast?'You’re there: it can grow on its own by '+v.at:'Then it can grow on its own by '+v.at);
      show({pts:r.pts,line:r.need,lineText:'What you need, '+short(r.need),x0:'Age '+v.age,x1:'Age '+r.age,n:r.age,fmt:function(n){return r.years===0?'Now':r.ok?String(Math.round(n)):'80+ years'},when:function(k){return'Age '+Math.round(v.age+k*r.years)}})},
    goal:function(v){var ef=f.dataset.mode==='fund',g=ef?v.exp*v.mon:v.goal;if(g<=0)return bad(ef?'Add what you spend in a month.':'Add how much you want to save.');var r=SFCalc.goal({goal:g,have:v.have,add:v.add,apy:v.apy});
      if(!r.ok)return bad('Add an amount to save each month to see the date.');bad();
      put('.sc-l',r.months?'Time to go':'You’re there');put('.dp-span',r.months?'That’s '+date(r.months)+'.':'You have what you need.');
      put('.sc-a',usd(g));put('.sc-at',ef?v.mon+(v.mon===1?' month':' months')+' of spending':'Your goal');put('.sc-b',usd(r.interest));
      show({pts:r.pts,line:g,lineText:(ef?'Your cushion, ':'Your goal, ')+short(g),x0:'Today',x1:r.months?date(r.months):'Today',n:r.months,fmt:function(n){return r.months?span(Math.round(n)):'Done'},when:function(k){return date(Math.round(k*r.months))}})},
    mort:function(v){if(v.price<=0)return bad('Add the price of the home.');if(v.down>=v.price)return bad('Your down payment covers the whole price, so there’s no loan.');bad();var r=SFCalc.mort(v),ti=v.ti||0;
      put('.sc-l','Each month');put('.dp-span',(v.extra>0?'Plus the '+usd(v.extra)+' extra you’re adding. ':'')+(ti?usd(r.pay)+' for the loan, '+usd(ti)+' for taxes and insurance.':'For a '+usd(r.loan)+' loan. Taxes and insurance are separate.'));
      put('.sc-a',usd(r.interest));put('.sc-at',r.saved>.5?usd(r.saved)+' less than without the extra':'over the whole loan');put('.sc-b',date(r.months));put('.sc-bt',r.sooner>0?span(r.sooner)+' sooner':'after '+span(r.months));
      show({pts:r.pts,x0:'Today',x1:date(r.months),n:r.pay+ti,fmt:function(n){return usd(n)},when:function(k){return date(Math.round(k*(r.pts.length-1)))+', still owed'}})},
    grow:function(v){if(!(v.have>0||v.add>0))return bad('Add something to start with, or an amount each month.');bad();var r=SFCalc.grow(v);
      put('.sc-l','You’d have about');put('.dp-span','After '+span(r.months)+'.');put('.sc-a',usd(r.put));put('.sc-b',usd(r.earned));put('.sc-bt',r.end>0?Math.round(r.earned/r.end*100)+'% of the total':'');
      show({pts:r.pts,x0:'Today',x1:date(r.months),n:r.end,fmt:function(n){return usd(n)},when:function(k){return k<.01?'Today':'After '+span(Math.max(1,Math.round(k*r.months)))}})},
    subs:function(){var L=all('.sc-sub').map(function(e){return{amt:read(e.querySelector('[name=amt]'))||0,per:e.querySelector('select').value,on:e.querySelector('[role=switch]').getAttribute('aria-checked')==='true'}}),r=SFCalc.subs(L,4);
      if(!L.some(function(s){return s.amt>0}))return bad('Add what one of them costs.');bad();
      put('.sc-l','You pay every year');put('.dp-span','That’s '+usd(r.month,true)+' a month.');put('.sc-a',usd(r.ten));put('.sc-b',usd(r.cut));put('.sc-bt',r.cut?'Put away monthly at 4%, about '+usd(r.grown)+' in 10 years':'Switch one off to see');
      show({pts:r.pts,x0:'Today',x1:'10 years',n:r.year,fmt:function(n){return usd(n)},when:function(k){return k<.05?'Today':'After '+span(Math.round(k*120))}})}
  };
  function go(){var v={};all('input[name]').forEach(function(i){if(!i.closest('.sc-sub')&&!i.closest('[hidden]'))v[i.name]=read(i)});
    for(var k in v)if(v[k]===null)return bad('Check the box marked in red.');RUN[kind](v)}
  function fill(r){var a=+r.min,b=+r.max;r.style.setProperty('--f',Math.max(0,Math.min(100,(r.value-a)/(b-a)*100))+'%')}
  all('.sc-f').forEach(function(x){var i=x.querySelector('input[name]'),r=x.querySelector('input[type=range]');if(!r)return;fill(r);
    r.addEventListener('input',function(){i.value=(+r.value).toLocaleString('en-US');fill(r)});i.addEventListener('input',function(){var n=read(i);if(n!==null){r.value=n;fill(r)}})});
  f.addEventListener('input',function(){$('.dp-ex').hidden=true;go()});f.addEventListener('submit',function(e){e.preventDefault()});
  f.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    if(b.dataset.m){f.dataset.mode=b.dataset.m;all('[data-m]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});all('[data-only]').forEach(function(x){x.hidden=x.dataset.only!==b.dataset.m});go()}
    else if(b.getAttribute('role')==='switch'){var on=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',on);b.closest('.sc-sub').classList.toggle('off',!on);$('.dp-ex').hidden=true;go()}
    else if(b.matches('.sc-add')){var l=$('.sc-subs'),n=l.lastElementChild.cloneNode(true);n.classList.remove('off');n.querySelector('[role=switch]').setAttribute('aria-checked','true');n.querySelectorAll('input').forEach(function(i){i.value='';i.removeAttribute('aria-invalid')});n.querySelector('select').value='m';l.append(n);if(!still)n.animate([{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.9,.25,1)'});b.hidden=l.children.length>=20;n.querySelector('input').focus({preventScroll:true})}
  });
  var mini=document.createElement('div');mini.className='sc-mini';mini.setAttribute('aria-hidden','true');mini.innerHTML='<span></span><b></b>';f.insertBefore(mini,f.firstChild);
  new MutationObserver(function(){mini.firstChild.textContent=$('.sc-l').textContent;mini.lastChild.textContent=num.textContent;mini.hidden=$('.dp-out').hidden}).observe(f.querySelector('.dp-res'),{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden']});
  f.hidden=false;go();
  function start(){if(seen)return;seen=true;if(want)show(want)}
  if('IntersectionObserver'in window){var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){o.disconnect();start()}},{threshold:.25});o.observe(svg)}else start();
  addEventListener('resize',function(){if(seen&&want&&!raf)draw(want)});
})();
