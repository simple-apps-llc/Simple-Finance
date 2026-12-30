/* The top menu's two panels: click, hover, keyboard. */
(function(){
  var N=[].slice.call(document.querySelectorAll('.nv')),hov=window.matchMedia&&matchMedia('(hover:hover)').matches,t;
  document.documentElement.classList.remove('no-js');
  function set(n,on){N.forEach(function(x){var o=x===n&&on;x.classList.toggle('on',o);x.firstElementChild.setAttribute('aria-expanded',o)})}
  N.forEach(function(n){
    var b=n.firstElementChild;
    b.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey)return;e.preventDefault();clearTimeout(t);var h=hov&&e.detail>0;set(n,h?true:!n.classList.contains('on'))});
    b.addEventListener('keydown',function(e){if(e.key===' '){e.preventDefault();b.click()}});
    if(hov){n.addEventListener('mouseenter',function(){clearTimeout(t);t=setTimeout(function(){set(n,true)},70)});n.addEventListener('mouseleave',function(){clearTimeout(t);t=setTimeout(function(){set(n,false)},180)})}
    n.addEventListener('focusout',function(e){if(e.relatedTarget&&!n.contains(e.relatedTarget))set(n,false)});
  });
  document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var o=document.querySelector('.nv.on');if(o){set(null);o.firstElementChild.focus()}});
  document.addEventListener('click',function(e){if(!e.target.closest('.nv'))set(null)});
  var p=location.pathname.replace(/\.html$/,'').replace(/\/$/,'');
  N.forEach(function(n){[].forEach.call(n.querySelectorAll('.nv-p a'),function(a){if(a.getAttribute('href').replace(/\/$/,'')===p){a.setAttribute('aria-current','page');n.firstElementChild.classList.add('active')}})});
})();
/* The front phone at the top of a page: its picture plays a short clip, twice, once the page has loaded. */
(function(){
  var c=[].slice.call(document.querySelectorAll('[data-clip]')),n=navigator.connection;
  if(!c.length||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches||(n&&n.saveData))return;
  function make(b){
    var v=document.createElement('video'),k=0;v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.disablePictureInPicture=true;v.tabIndex=-1;v.preload='auto';
    v.addEventListener('playing',function(){v.classList.add('on')});
    v.addEventListener('ended',function(){k++;if(k<2)setTimeout(function(){if(b.see)go(v)},1600);else v.classList.remove('on')});
    v.src=b.getAttribute('data-clip');b.appendChild(v);b.vid=v;b.done=function(){return k>1};return v}
  function go(v){var p=v.play();if(p&&p.catch)p.catch(function(){})}
  function start(){
    var o=new IntersectionObserver(function(l){l.forEach(function(e){var b=e.target;b.see=e.isIntersecting;
      if(b.see){var v=b.vid||make(b);if(!b.done())go(v)}else if(b.vid)b.vid.pause()})},{threshold:.3});
    c.forEach(function(b){o.observe(b)})}
  if(document.readyState==='complete')setTimeout(start,900);else addEventListener('load',function(){setTimeout(start,900)});
})();

/* Real App Store reviews under the download button: they turn by themselves and can be swiped. */
(function(){var r=document.querySelector('.lp-rvs');if(!r)return;
var t=r.querySelector('.lp-rvs-in'),f=[].slice.call(t.children),d=[].slice.call(r.querySelectorAll('button')),n=d.length,k=0,x0=null,s0=0,busy=0,raf=0;
var still=matchMedia('(prefers-reduced-motion: reduce)').matches,T=5000,acc=0,last=0,over=false,touch=false,idle=0;
function paint(){var w=t.clientWidth||1,x=t.scrollLeft/w;f.forEach(function(e,i){e.style.setProperty('--p',still?0:Math.min(1,Math.abs(i-x)).toFixed(3))});
 var i=Math.max(0,Math.min(n-1,Math.round(x)));if(i!==k)mark(i)}
function mark(i){d[k].removeAttribute('aria-current');f[k].classList.remove('now');k=i;d[k].setAttribute('aria-current','true');f[k].classList.add('now');acc=0}
/* our own glide, so the turn is slow and soft in every browser */
function go(i){i=(i+n)%n;var a=t.scrollLeft,b=i*t.clientWidth;cancelAnimationFrame(raf);if(still){t.scrollLeft=b;return}
 var u=0,D=Math.abs(i-k)>1?900:750;busy=1;t.classList.add('free');
 raf=requestAnimationFrame(function s(now){u=u||now;var q=Math.min(1,(now-u)/D),e=q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;t.scrollLeft=a+(b-a)*e;
  if(q<1)raf=requestAnimationFrame(s);else{busy=0;t.classList.remove('free')}})}
function stop(){if(busy){cancelAnimationFrame(raf);busy=0;t.classList.remove('free')}idle=performance.now()+6000;acc=0;r.classList.remove('run')}
t.addEventListener('scroll',paint,{passive:true});addEventListener('resize',function(){t.scrollLeft=k*t.clientWidth;paint()});
d.forEach(function(b,i){b.addEventListener('click',function(){stop();go(i)})});
t.addEventListener('touchstart',function(){touch=true;stop()},{passive:true});['touchend','touchcancel'].forEach(function(e){addEventListener(e,function(){if(touch){touch=false;stop()}},{passive:true})});
t.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY))stop()},{passive:true});
t.addEventListener('keydown',function(e){var m={ArrowRight:1,ArrowLeft:-1}[e.key];if(!m)return;e.preventDefault();stop();go(k+m)});
t.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button)return;stop();x0=e.clientX;s0=t.scrollLeft;t.classList.add('free','drag');e.preventDefault()});
addEventListener('pointermove',function(e){if(x0!==null)t.scrollLeft=s0-(e.clientX-x0)});
function up(e){if(x0===null)return;var m=e.clientX-x0,a=Math.round(s0/t.clientWidth);x0=null;t.classList.remove('drag');stop();go(Math.max(0,Math.min(n-1,Math.abs(m)>40?a-Math.sign(m):a)))}
addEventListener('pointerup',up);addEventListener('pointercancel',up);
r.addEventListener('mouseenter',function(){over=true});r.addEventListener('mouseleave',function(){over=false});
r.style.setProperty('--t',T/1000+'s');f[0].classList.add('now');paint();
if(!still)setInterval(function(){var now=performance.now(),dt=now-last;last=now;if(dt>1000)dt=0;
 var hold=over||touch||document.hidden||scrollY>innerHeight*.5||r.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
 r.classList.toggle('hold',hold);if(hold||now<idle||busy)return;r.classList.add('run');acc+=dt;if(acc>=T)go(k+1)},100)})();
/* At a computer: a scan code beside the first App Store button. */
(function(){
  if(!matchMedia('(min-width:901px) and (hover:hover)').matches)return;
  var a=document.querySelector('.lp-hero .lp-badge,.sp-hero .sp-badge');if(!a)return;
  var T={en:['Get it on iPhone','Scan with your iPhone','Your camera opens the App Store.'],es:['Ponla en tu iPhone','Escanéalo con tu iPhone','La cámara abre la App Store.'],de:['Aufs iPhone laden','Mit dem iPhone scannen','Die Kamera öffnet den App Store.'],fr:['Sur votre iPhone','Scannez avec votre iPhone','L’appareil photo ouvre l’App Store.']};
  var x=T[(document.documentElement.lang||'en').slice(0,2)]||T.en,w=document.createElement('span'),t;w.className='qr-w';
  w.innerHTML='<button class="qr-b" type="button" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V5.500A1.500 1.500 0 0 1 5.500 4H8M16 4h2.500A1.500 1.500 0 0 1 20 5.500V8M20 16v2.500a1.500 1.500 0 0 1-1.500 1.500H16M8 20H5.500A1.500 1.500 0 0 1 4 18.500V16"/><path d="M8.500 8.500h2.500V11H8.500zM13 8.500h2.500V11H13zM8.500 13h2.500v2.500H8.500zM13.200 13.200h.1M15.500 15.500h.1M15.500 13.200h.1M13.200 15.500h.1"/></svg>'+x[0]+'</button><span class="qr-p" role="group"><img src="/help/img/qr-app.svg" alt="" width="180" height="180"><b>'+x[1]+'</b><span>'+x[2]+'</span></span>';
  var g=a.parentNode.querySelector('.lp-ghost');a.parentNode.insertBefore(w,g||a.nextSibling);
  var b=w.firstChild;function set(o){w.classList.toggle('on',o);b.setAttribute('aria-expanded',o)}
  w.addEventListener('mouseenter',function(){clearTimeout(t);set(true)});w.addEventListener('mouseleave',function(){t=setTimeout(function(){set(false)},160)});
  b.addEventListener('click',function(e){if(e.detail===0)set(!w.classList.contains('on'));else set(true)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});w.addEventListener('focusout',function(){set(false)});document.addEventListener('pointerdown',function(e){if(!w.contains(e.target))set(false)});
})();

/* Comparison tables: rows arrive in order the first time the table is seen. */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver'in window))return;
  var o=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;o.unobserve(e.target);var t=e.target;t.classList.add('in');setTimeout(function(){t.classList.remove('rv-t','in')},700+t.tBodies[0].rows.length*60)})},{threshold:0,rootMargin:'0px 0px -18% 0px'});
  document.querySelectorAll('table.cmp').forEach(function(t){if(!t.tBodies[0]||t.getBoundingClientRect().top<innerHeight*.8)return;[].forEach.call(t.tBodies[0].rows,function(r,i){r.style.setProperty('--r',i)});t.classList.add('rv-t');o.observe(t)});
  addEventListener('beforeprint',function(){document.querySelectorAll('.rv-t').forEach(function(t){t.classList.remove('rv-t')})});
})();
