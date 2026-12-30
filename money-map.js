/* Net worth and 50/30/20 calculators. Everything runs in the browser: nothing
   typed is saved or sent. */
var SFMap=(function(){
  var CHECKS={w:52,b:26,s:24,m:12};
  function worth(own,owe){var a=0,b=0;own.forEach(function(x){a+=x});owe.forEach(function(x){b+=x});return{own:a,owe:b,net:a-b}}
  /* shares are whole percents; the last part takes the rounding so they always add up */
  function split(pay,freq,parts){var c=Math.round(pay*100),m=Math.round(c*CHECKS[freq]/12);function cut(t){var a=Math.round(t*parts[0]/100),b=Math.round(t*parts[1]/100);return[a/100,b/100,(t-a-b)/100]}return{month:m/100,by:cut(m),check:cut(c)}}
  return{worth:worth,split:split};
})();
if(typeof module!=='undefined')module.exports=SFMap;else(function(){
  var f=document.getElementById('mm');if(!f)return;
  var kind=f.dataset.calc,$=function(s){return f.querySelector(s)},all=function(s){return[].slice.call(f.querySelectorAll(s))},still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var _=SFX.t;function usd(n){n=Math.round(n);return SFX.money(n===0?0:n)}
  function read(i){var n=SFX.num(i.value),ok;if(n===null)n=0;ok=n>=0&&n<=1e9;i.setAttribute('aria-invalid',!ok);return ok?n:null}
  function roll(e,to){var from=e._v===undefined?0:e._v,t0=performance.now();cancelAnimationFrame(e._r);e._v=to;if(still||document.hidden||!seen){e.textContent=usd(to);return}
    (function step(){var k=Math.min(1,(performance.now()-t0)/620),q=1-Math.pow(1-k,4);e.textContent=usd(from+(to-from)*q);if(k<1)e._r=requestAnimationFrame(step)})()}
  function bad(t){$('.dp-out').hidden=!!t;$('.dp-empty').hidden=!t;$('.dp-empty').textContent=t||''}
  var seen=false,TINT=[1,.78,.6,.45,.33];
  function bar(el,list,top){list.forEach(function(x,i){var s=el.children[i];if(!s){s=document.createElement('i');el.append(s);s.style.width='0%'}s.style.opacity=TINT[i%5];s.dataset.w=x.v/top*100});while(el.children.length>list.length)el.lastChild.remove();paint()}
  function paint(){if(seen)requestAnimationFrame(function(){all('[data-w]').forEach(function(e){e.style.width=e.dataset.w+'%'})})}
  function rows(s){return all(s+' .mm-row').map(function(r){return{n:r.querySelector('[name=n]').value,v:read(r.querySelector('[name=v]'))}})}
  var RUN={worth:function(){var a=rows('.mm-own'),b=rows('.mm-owe');if(a.concat(b).some(function(x){return x.v===null}))return bad(_('Check the box marked in red.'));
      var r=SFMap.worth(a.map(function(x){return x.v}),b.map(function(x){return x.v}));if(!r.own&&!r.owe)return bad(_('Add something you own or owe.'));bad();
      roll($('.mm-net'),r.net);roll($('.mm-a'),r.own);roll($('.mm-b'),r.owe);var top=Math.max(r.own,r.owe);bar($('.mm-ba'),a,top);bar($('.mm-bb'),b,top);
      $('.mm-say').textContent=r.owe===0?_('You don’t owe anything.'):r.net<0?_('You owe more than you own right now. Paying down debt and saving both move this up.'):SFX.en?'For every $1 you own, you owe '+Math.round(r.owe/r.own*100)+'¢.':_('For every {0} you own, you owe {1}.',SFX.money(1),SFX.money(Math.round(r.owe/r.own*100)/100,2))},
    split:function(){var p=read($('[name=pay]')),fr=$('[name=freq]').value,P=$('[data-s][aria-pressed=true]').dataset.s.split(',').map(Number);if(p===null)return bad(_('Check the box marked in red.'));if(!p)return bad(_('Add what one paycheck brings home.'));bad();
      var r=SFMap.split(p,fr,P);var T=Math.round(r.month),A=Math.round(r.by[0]),B=Math.round(r.by[1]),W=[A,B,T-A-B],K=Math.round(p),C=Math.round(r.check[0]),D=Math.round(r.check[1]),V=[C,D,K-C-D];roll($('.mm-net'),T);all('.mm-part').forEach(function(e,i){roll(e.querySelector('b'),W[i]);e.querySelector('em').textContent=P[i]+'%';e.querySelector('small').textContent=fr==='m'?'':_('{0} from each check',usd(V[i]));e.querySelector('i i').dataset.w=P[i]});paint()}};
  f.addEventListener('input',function(){$('.dp-ex').hidden=true;RUN[kind]()});f.addEventListener('submit',function(e){e.preventDefault()});
  f.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    if(b.dataset.s){all('[data-s]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});RUN[kind]()}
    else if(b.matches('.mm-x')){var g=b.closest('.mm-g'),r=b.closest('.mm-row');if(g.querySelectorAll('.mm-row').length===1){r.querySelector('[name=v]').value='';r.querySelector('[name=n]').value=''}else r.remove();$('.dp-ex').hidden=true;g.querySelector('.mm-add').hidden=false;RUN[kind]()}
    else if(b.matches('.mm-add')){var l=b.previousElementSibling,n=l.lastElementChild.cloneNode(true);n.querySelectorAll('input').forEach(function(i){i.value='';i.removeAttribute('aria-invalid')});l.append(n);if(!still)n.animate([{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.9,.25,1)'});b.hidden=l.children.length>=15;n.querySelector('input').focus({preventScroll:true});RUN[kind]()}});
  f.hidden=false;RUN[kind]();
  function start(){if(seen)return;all('.dp-out b').forEach(function(e){e._v=undefined});$('.mm-net')._v=undefined;seen=true;RUN[kind]()}
  if('IntersectionObserver'in window){var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){o.disconnect();start()}},{threshold:.2});o.observe($('.dp-out'))}else start();
})();
