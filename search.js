/* Site search: calculators, features, pages and help. The list loads the first time it opens. */
(function(){
  var LG=(document.documentElement.lang||'en').slice(0,2),L={en:1,es:1,de:1,fr:1}[LG]?LG:'en';
  function openHash(){try{var e=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(!e||e.tagName!=='DETAILS')return;e.open=true;
    var on=true,stop=function(){on=false},go=function(){if(on&&Math.abs(e.getBoundingClientRect().top-parseFloat(getComputedStyle(e).scrollMarginTop||0))>90)e.scrollIntoView({block:'start',behavior:'instant'})};
    ['wheel','touchstart','keydown','pointerdown'].forEach(function(k){addEventListener(k,stop,{once:true,passive:true})});
    requestAnimationFrame(go);addEventListener('load',go);[150,500,1100].forEach(function(d){setTimeout(go,d)});setTimeout(stop,1300)}catch(x){}}
  openHash();
  var btns=document.querySelectorAll('.find-btn'); if(!btns.length||!window.HTMLDialogElement) return;
  var dlg,inp,out,data,sel=-1,from;
  var U={en:{c:'Calculators you can use now',f:'In the app',p:'Pages',h:'Help',ph:'Calculators, features, help',s:'Search the site',i:'Search',x:'Close',e:'Nothing by that name. Try a shorter word.',a:'Ask us',b:'We read every message'},
    es:{c:'Calculadoras que puedes usar ya',f:'En la app',p:'Páginas',h:'Preguntas',ph:'Calculadoras, ayuda',s:'Buscar en el sitio',i:'Buscar',x:'Cerrar',e:'No hay nada con ese nombre. Prueba con una palabra más corta.',a:'Pregúntanos',b:'Leemos todos los mensajes'},
    de:{c:'Rechner, die du sofort nutzen kannst',f:'In der App',p:'Seiten',h:'Fragen',ph:'Rechner, Hilfe',s:'Website durchsuchen',i:'Suchen',x:'Schließen',e:'Dazu gibt es nichts. Versuch es mit einem kürzeren Wort.',a:'Frag uns',b:'Wir lesen jede Nachricht'},
    fr:{c:'Calculateurs à utiliser tout de suite',f:'Dans l’app',p:'Pages',h:'Questions',ph:'Calculateurs, aide',s:'Rechercher sur le site',i:'Rechercher',x:'Fermer',e:'Rien à ce nom. Essayez un mot plus court.',a:'Écrivez-nous',b:'Nous lisons tous les messages'}}[L];
  var N=U,ORDER=['c','f','p','h'],MAX={c:9,f:6,p:4,h:6};
  var SKIP={es:/^(el|la|los|las|un|una|de|del|mi|mis|tu|con|para|por|en|y|o|que|como|es|se|puedo|al|a|lo)$/,de:/^(der|die|das|den|dem|ein|eine|einen|mein|meine|mit|fur|zu|zum|zur|und|oder|wie|ist|ich|in|im|kann|man|es|was|von)$/,fr:/^(le|la|les|l|un|une|des|de|du|d|mon|ma|mes|avec|pour|et|ou|a|au|en|dans|comment|est|je|que|qu|puis)$/}[L]||/^(a|an|the|my|with|to|do|i|how|is|it|in|of|for|and|or|can|on|your|me|does|what)$/,SAME={es:{intereses:'interes',esposa:'pareja',esposo:'pareja',marido:'pareja',novia:'pareja',novio:'pareja',compartir:'pareja',casa:'hipoteca',vivienda:'hipoteca',tarjeta:'deuda',deudas:'deuda',prestamo:'hipoteca',jubilacion:'retiro',pension:'retiro',jubilarme:'retiro',sueldo:'pago',nomina:'pago',quincena:'pago',salario:'pago',precio:'gratis',costo:'gratis',coste:'gratis',ahorrar:'ahorro',invertir:'interes',inversion:'interes',clave:'banco',contrasena:'banco',netflix:'suscripciones',ordenador:'mac',contacto:'contacto'},
    de:{partner:'paare',partnerin:'paare',frau:'paare',mann:'paare',freundin:'paare',freund:'paare',teilen:'paare',haus:'hypothek',wohnung:'hypothek',baufinanzierung:'hypothek',kredit:'schulden',kreditkarte:'schulden',darlehen:'hypothek',rente:'ruhestand',lohn:'gehalt',preis:'kostenlos',kosten:'kostenlos',gratis:'kostenlos',sparen:'sparziel',anlegen:'zinseszins',etf:'zinseszins',aktien:'zinseszins',passwort:'bankzugang',bank:'bankzugang',netflix:'abo',abos:'abo',daten:'privat',haushaltsbuch:'haushaltsbuch'},
    fr:{conjoint:'couple',conjointe:'couple',mari:'couple',femme:'couple',copain:'couple',copine:'couple',partager:'couple',maison:'immobilier',hypotheque:'immobilier',appartement:'immobilier',credit:'dettes',dette:'dettes',carte:'dettes',salaire:'paie',prix:'gratuite',cout:'gratuite',gratuit:'gratuite',epargner:'epargne',economiser:'epargne',investir:'interets',bourse:'interets',banque:'bancaire',motdepasse:'bancaire',netflix:'abonnements',ordinateur:'mac'}}[L]||{couple:'partner',couples:'partner',spouse:'partner',husband:'partner',wife:'partner',girlfriend:'partner',boyfriend:'partner',house:'home',loan:'loan',cc:'credit card',stock:'stocks',crypto:'crypto',mint:'mint',cost:'price',free:'free',password:'login',security:'lock',excel:'spreadsheet',paycheque:'paycheck',salary:'paycheck'};
  /* one letter wrong, missing, extra or swapped still counts */
  function near(a,b){if(a===b)return true;var i=0,x=a.length,y=b.length;if(Math.abs(x-y)>1)return false;while(i<x&&i<y&&a[i]===b[i])i++;return x===y?a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)):x>y?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)}
  function hit(q,t,x,loose){if(t.indexOf(' '+q)>=0)return 5;if(x.indexOf(' '+q)>=0)return 2;if(q.length>3&&(t+x).indexOf(q)>=0)return 1;if(loose&&q.length>4&&(t+x).split(' ').some(function(z){return z.length>3&&(near(q,z)||near(q,z.slice(0,q.length)))}))return 1;return 0}
  function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/œ/g,'oe').replace(/[’']/g,'')}
  function build(){
    var st=document.createElement('style');
    st.textContent='.sfs{position:fixed;inset:0;margin:9vh auto auto;width:min(640px,calc(100vw - 32px));max-width:none;max-height:min(76vh,720px);padding:0;border:0;border-radius:24px;overflow:hidden;background:#fff;color:#0C1F36;box-shadow:0 40px 90px -20px rgba(2,10,20,.6);font:400 16px/1.4 var(--sans,-apple-system,system-ui,sans-serif)}.sfs[open]{display:flex;flex-direction:column}.sfs::backdrop{background:rgba(6,18,32,.6)}'+
    '.sfs-t{display:flex;align-items:center;gap:12px;padding:0 8px 0 20px;border-bottom:1px solid #E2EBEA;flex:none}.sfs-t svg{width:20px;height:20px;color:#5C6F7A;flex:none}.sfs input{flex:1;min-width:0;height:62px;border:0!important;outline:0!important;box-shadow:none!important;background:none!important;padding:0!important;margin:0!important;font:inherit;font-size:19px;color:#0C1F36;-webkit-appearance:none;appearance:none}.sfs input::-webkit-search-cancel-button{display:none}.sfs-x{height:44px;padding:0 14px;border:0;background:none;font:600 16px/1 inherit;font-family:inherit;color:#07604B;cursor:pointer;border-radius:12px}'+
    '.sfs-o{overflow:auto;overscroll-behavior:contain;padding:6px 10px 14px;-webkit-overflow-scrolling:touch}.sfs h3{margin:14px 12px 4px!important;padding:0;font:600 14px/1.3 inherit;font-family:inherit;color:#5C6F7A;letter-spacing:0;text-transform:none}.sfs-o a{display:block;padding:10px 12px;min-height:44px;box-sizing:border-box;border-radius:12px;color:#0C1F36;text-decoration:none}.sfs-o a b{display:block;font-weight:600;font-size:16.5px;line-height:1.3}.sfs-o a small{display:block;margin-top:1px;font-size:14.5px;color:#41525F}.sfs-o a.on{background:#E8F7F1}@media(hover:hover){.sfs-o a:hover{background:#F1F7F6}}.sfs-e{padding:26px 14px;color:#41525F;text-align:center}'+
    '@media(max-width:700px){.sfs{margin-top:max(10px,env(safe-area-inset-top));width:calc(100vw - 20px);max-height:calc(100dvh - 20px)}}@media(prefers-reduced-motion:no-preference){.sfs[open]{animation:sfsI .28s cubic-bezier(.2,.9,.25,1)}@keyframes sfsI{from{opacity:0;transform:translateY(-14px) scale(.98)}}}';
    document.head.appendChild(st);
    dlg=document.createElement('dialog'); dlg.className='sfs'; dlg.setAttribute('aria-label',U.s);
    dlg.innerHTML='<div class="sfs-t"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/></svg><input type="search" placeholder="'+U.ph+'" aria-label="'+U.i+'" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button type="button" class="sfs-x">'+U.x+'</button></div><div class="sfs-o"></div>';
    document.body.appendChild(dlg); inp=dlg.querySelector('input'); out=dlg.querySelector('.sfs-o');
    dlg.querySelector('.sfs-x').onclick=function(){dlg.close()};
    dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close();else if(e.target.closest('.sfs-o a')){from=null;document.documentElement.style.overflow='';var u=new URL(e.target.closest('a').href);dlg.close();if(u.hash&&u.pathname.replace(/\.html$/,'')===location.pathname.replace(/\.html$/,'')&&!e.metaKey&&!e.ctrlKey){e.preventDefault();var id=document.getElementById(decodeURIComponent(u.hash.slice(1)));history.pushState(null,'',u.hash);dispatchEvent(new Event('hashchange'));if(id){if(id.tagName==='DETAILS')id.open=true;id.scrollIntoView({behavior:'smooth',block:'start'})}}}});
    dlg.addEventListener('close',function(){document.documentElement.style.overflow='';if(from)from.focus({preventScroll:true})});
    inp.addEventListener('input',draw);
    inp.addEventListener('keydown',function(e){var a=out.querySelectorAll('a');if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!a.length)return;sel=(sel+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;mark(a)}else if(e.key==='Enter'){e.preventDefault();var g=a[Math.max(0,sel)];if(g)g.click()}});
  }
  function mark(a){[].forEach.call(a,function(x,i){x.classList.toggle('on',i===sel);if(i===sel)x.scrollIntoView({block:'nearest'})})}
  function row(r){var a=document.createElement('a');a.href=r[3];var b=document.createElement('b');b.textContent=r[1];a.appendChild(b);if(r[2]){var s=document.createElement('small');s.textContent=r[2];a.appendChild(s)}return a}
  function draw(){
    if(!data)return; var w=norm(inp.value).split(/[^a-z0-9%]+/).filter(Boolean),g={c:[],f:[],p:[],h:[]}; sel=-1; out.textContent='';
    var all=w,loose=0; w=w.filter(function(x){return!SKIP.test(x)}); if(!w.length)w=all;
    function look(){data.forEach(function(r){
      if(!w.length){if(r[0]==='c')g.c.push([0,r]);return}
      var t=r._t||(r._t=' '+norm(r[1]).replace(/[^a-z0-9%]+/g,' ')),x=r._x||(r._x=' '+norm(r[2]+' '+r[4]).replace(/[^a-z0-9%]+/g,' ')),s=0;
      for(var i=0;i<w.length;i++){var k=Math.max(hit(w[i],t,x,loose),SAME[w[i]]?hit(SAME[w[i]],t,x,0):0);if(!k)return;s+=k}
      g[r[0]].push([s,r]);
    })}
    look(); if(w.length&&!g.c.length&&!g.f.length&&!g.p.length&&!g.h.length){loose=1;look()}
    var any=0; ORDER.forEach(function(k){if(!g[k].length)return;any=1;var h=document.createElement('h3');h.textContent=N[k];out.appendChild(h);g[k].sort(function(a,b){return b[0]-a[0]}).slice(0,MAX[k]).forEach(function(z){out.appendChild(row(z[1]))})});
    if(!any){var e=document.createElement('p');e.className='sfs-e';e.textContent=U.e;out.appendChild(e);out.appendChild(row(['',U.a,U.b,'/help/contact']))}
    out.scrollTop=0;
  }
  function open(b){
    if(!dlg)build(); if(dlg.open)return; from=b||null; inp.value=''; dlg.showModal(); document.documentElement.style.overflow='hidden'; inp.focus();
    if(data)draw(); else fetch('/search-index'+(L==='en'?'':'-'+L)+'.json?v=1').then(function(r){return r.json()}).then(function(j){data=j;draw()}).catch(function(){location.href='/support'});
  }
  [].forEach.call(btns,function(b){b.addEventListener('click',function(){open(b)})});
  addEventListener('keydown',function(e){var t=e.target;if((e.key==='k'&&(e.metaKey||e.ctrlKey))||(e.key==='/'&&!/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&!t.isContentEditable)){e.preventDefault();open()}});
})();
