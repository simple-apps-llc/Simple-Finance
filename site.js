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
