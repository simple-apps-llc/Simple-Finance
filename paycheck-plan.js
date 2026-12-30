/* Which check pays which bill. Everything runs here; nothing is stored or sent. */
var PC=(function(){
  function D(y,m,d){return Date.UTC(y,m,Math.min(d,new Date(Date.UTC(y,m+1,0)).getUTCDate()))}
  var DAY=864e5;
  /* every payday from the first one, n of them and one more to close the last */
  function paydays(first,freq,n){
    var f=new Date(first),y=f.getUTCFullYear(),m=f.getUTCMonth(),d=f.getUTCDate(),o=[],i;
    if(freq==='w'||freq==='b'){for(i=0;i<=n;i++)o.push(first+i*DAY*(freq==='w'?7:14));return o}
    if(freq==='m'){for(i=0;i<=n;i++)o.push(D(y,m+i,d));return o}
    var last=d===new Date(Date.UTC(y,m+1,0)).getUTCDate(),a=last?15:d>15?d-15:d,b=last?31:a===15?31:a+15;
    for(i=0;o.length<=n;i++)[D(y,m+i,a),D(y,m+i,b)].forEach(function(t){if(t>=first&&o.length<=n)o.push(t)});
    return o;
  }
  var N={w:9,b:5,s:4,m:3},Y={w:52,b:26,s:24,m:12};
  /* cents in, cents out. A bill belongs to the last payday on or before the day it's due. */
  function plan(today,first,freq,pay,bills){
    var n=Y[freq],p=paydays(first,freq,n),early=[],out=[],i;
    for(i=0;i<n;i++)out.push({at:p[i],to:p[i+1],bills:[],sum:0});
    bills.forEach(function(b){
      var t=new Date(today),y=t.getUTCFullYear(),m=t.getUTCMonth(),k,at;
      for(k=0;k<15;k++){at=D(y,m+k,b.day);if(at<today||at>=p[n])continue;
        if(at<p[0]){early.push({b:b,at:at});continue}
        for(i=n-1;i>=0;i--)if(at>=p[i]){out[i].bills.push({b:b,at:at});out[i].sum+=b.amt;break}}
    });
    /* the amount you can keep up all year, in whole dollars, and what must already be saved for no check to run short */
    var bill=bills.reduce(function(a,b){return a+b.amt},0),even=Math.floor((pay-bill*12/n)/100)*100,run=0,start=0;
    out.forEach(function(c){c.bills.sort(function(a,b){return a.at-b.at});c.left=pay-c.sum;run+=c.left-even;start=Math.max(start,-run)});
    run=start;out.forEach(function(c){run+=c.left-even;c.hold=run});
    early.sort(function(a,b){return a.at-b.at});
    return{checks:out.slice(0,N[freq]),year:out,early:early,even:even,start:start};
  }
  return{plan:plan,paydays:paydays,D:D,DAY:DAY};
})();
(function(){
  var f=document.getElementById('pc'),$=function(s){return f.querySelector(s)},list=$('.dp-list'),tpl=document.getElementById('pc-row'),out=$('.pc-checks'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var now=new Date(),today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()),mode='due';
  function money(c){var n=Math.abs(c)/100;return(c<0?'−$':'$')+n.toLocaleString('en-US',{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2})}
  function day(t){return new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})}
  function num(i,max){var v=i.value.replace(/[$,\s]/g,''),ok=v===''||/^\d*\.?\d*$/.test(v)&&v!=='.'&&+v<=max;i.setAttribute('aria-invalid',!ok);return ok&&v!==''?+v:null}
  function row(n,a,d){var r=tpl.content.firstElementChild.cloneNode(true),i=r.querySelectorAll('input');i[0].value=n;i[1].value=a;i[2].value=d;r.setAttribute('aria-label',n||'Bill');list.appendChild(r);tidy();return r}
  function tidy(){var r=list.children;$('.dp-add').hidden=r.length>=20;[].forEach.call(r,function(e){var b=e.querySelector('.dp-x');b.hidden=r.length<2;b.setAttribute('aria-label','Remove '+(e.querySelector('[name=name]').value||'this bill'))})}
  function iso(t){return new Date(t).toISOString().slice(0,10)}
  var fri=today+((5-new Date(today).getUTCDay()+7)%7||7)*PC.DAY;f.first.value=iso(fri);f.first.min=iso(today);f.first.max=iso(today+31*PC.DAY);
  [['Rent','1,250',1],['Car loan','310',12],['Phone','65',18],['Electric','120',22],['Card','90',26],['Internet','70',5]].forEach(function(b){row(b[0],b[1],b[2])});
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
  function draw(){
    var pay=num(f.pay,1e6),first=Date.parse(f.first.value+'T00:00:00Z'),ask='',bills=[];
    [].forEach.call(list.children,function(r){var i=r.querySelectorAll('input'),a=num(i[1],1e6),d=num(i[2],31);if(d!==null&&(d<1||d%1)){i[2].setAttribute('aria-invalid',true);d=null}
      if(a&&d)bills.push({name:i[0].value.trim()||'Bill',amt:Math.round(a*100),day:d});else if(a&&!d)ask='Add the day '+(i[0].value.trim()||'that bill')+' is due (1 to 31) to include it.'});
    var bad=!(first>=today&&first<=today+31*PC.DAY);f.first.setAttribute('aria-invalid',bad);
    if(bad)ask='Pick your next payday, within the next month.';if(!pay)ask='Add what one paycheck brings in.';
    $('.dp-ask').textContent=ask;$('.dp-ask').hidden=!ask;
    var ok=pay&&!bad;$('.dp-out').hidden=!ok;$('.dp-empty').hidden=!!ok;if(!ok)return;
    pay=Math.round(pay*100);var R=PC.plan(today,first,f.freq.value,pay,bills),short=R.checks.filter(function(c){return c.left<0}),low=R.checks.reduce(function(a,c){return c.left<a.left?c:a});
    $('.pc-l').textContent=mode==='due'?'Tightest check':'Spend from every check';
    $('.dp-when').textContent=mode==='due'?(low.left<0?money(-low.left)+' short':money(low.left)+' left'):R.even<0?'Bills are more than your pay':money(R.even);
    $('.dp-span').textContent=mode==='due'?(short.length?'The '+day(low.at)+' check doesn’t cover its bills on its own.'+(R.even<0?' Over a year, neither do the others.':' Try “Same amount every check”.'):'on '+day(low.at)+', after the bills due before the next one.'):R.even<0?'Over a year, these checks don’t cover these bills.':R.start?'To begin, have '+money(R.start)+' already saved. After that, each check tops it back up in time.':'Set the rest aside, and the bigger bills are covered when they’re due.';
    var was={};if(!still)[].forEach.call(out.querySelectorAll('[data-k]'),function(e){was[e.dataset.k]=e.getBoundingClientRect()});
    out.textContent='';
    R.checks.forEach(function(c,i){
      var li=el('li',c===low&&mode==='due'?'pc-c low':'pc-c'),h=el('div','pc-h'),w=el('div','pc-bar'),u=el('ul');
      h.append(el('b','',day(c.at)),el('span',c.left<0&&mode==='due'?'neg':'',mode==='due'?(c.left<0?money(-c.left)+' short':money(c.left)+' left'):c.hold?money(c.hold)+' saved':'Savings used'));
      var part=Math.min(100,c.sum/pay*100);w.style.setProperty('--w',part+'%');w.style.setProperty('--i',i);w.setAttribute('aria-hidden','true');w.append(el('i'));
      c.bills.forEach(function(b){var x=el('li');x.dataset.k=b.b.name+'|'+iso(b.at);x.append(el('span','n',b.b.name),el('span','d','due '+day(b.at)),el('span','a',money(b.b.amt)));u.append(x)});
      if(!c.bills.length)u.append(el('li','none','No bills before the next check'));
      li.append(h,w,u);out.append(li)});
    var e=$('.pc-early');e.hidden=!R.early.length;e.textContent=R.early.length?'Due before your next payday, so it comes from money you already have: '+R.early.map(function(x){return x.b.name+' '+money(x.b.amt)+' ('+day(x.at)+')'}).join(', ')+'.':'';
    if(!still)[].forEach.call(out.querySelectorAll('[data-k]'),function(x,i){var a=was[x.dataset.k],b=x.getBoundingClientRect(),dx=a?a.left-b.left:0,dy=a?a.top-b.top:14;if(!a||Math.abs(dx)+Math.abs(dy)>2)x.animate([{transform:'translate('+dx+'px,'+dy+'px)',opacity:a?1:0},{transform:'none',opacity:1}],{duration:a?560:420,delay:a?0:i*22,easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards'})});
  }
  f.addEventListener('input',function(e){if(e.target.name==='name')tidy();$('.dp-ex').hidden=true;draw()});
  f.addEventListener('submit',function(e){e.preventDefault()});
  f.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    if(b.matches('.dp-add')){row('','','').querySelector('input').focus({preventScroll:true});draw()}
    else if(b.matches('.dp-x')){var r=b.closest('.dp-debt'),n=r.nextElementSibling||r.previousElementSibling;r.remove();tidy();n.querySelector('input').focus({preventScroll:true});draw()}
    else if(b.matches('.dp-clear')){list.textContent='';f.pay.value='';row('','','');$('.dp-ex').hidden=true;draw();f.pay.focus()}
    else if(b.dataset.o){mode=b.dataset.o;[].forEach.call(f.querySelectorAll('[data-o]'),function(x){x.setAttribute('aria-pressed',x===b)});draw()}});
  f.hidden=false;draw();
})();
