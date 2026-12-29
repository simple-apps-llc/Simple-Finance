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
