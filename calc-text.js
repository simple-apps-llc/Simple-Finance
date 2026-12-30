/* Words, money, dates and typed numbers for the calculators, in the page's language.
   A translated page loads its words (window.SFT) first. Without them this is plain US English. */
var SFX=(function(){
  var W=window.SFT||{},T=W.t||{},pg=(document.documentElement.lang||'en').slice(0,2),en=pg==='en',nav=navigator.language||'',mine=nav.slice(0,2)===pg,reg=mine?(nav.split('-').pop()||'').toUpperCase():'';
  var loc=en?'en-US':mine&&reg.length===2&&nav.length>2?nav:W.loc,cur=en?'USD':(W.cur||{})[reg]||(W.cur||{}).x||'USD';
  try{new Intl.NumberFormat(loc)}catch(e){loc=W.loc||'en-US'}
  function f(o){return new Intl.NumberFormat(loc,o)}
  var part=f({minimumFractionDigits:1}).formatToParts(1.5),dec=(part.filter(function(p){return p.type==='decimal'})[0]||{}).value||'.';
  function money(n,d){d=d||0;if(en)return(n<0?'−$':'$')+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
    return f({style:'currency',currency:cur,currencyDisplay:'narrowSymbol',minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'}).format(n).replace(/^-/,'−')}
  function small(n){return f({style:'currency',currency:cur,currencyDisplay:'narrowSymbol',notation:'compact',minimumFractionDigits:0,maximumFractionDigits:1}).format(n)}
  function n(v){return en?v.toLocaleString('en-US'):f({maximumFractionDigits:3,useGrouping:'always'}).format(v)}
  /* reads "1,250.50", "1.250,50", "1 250,50" and "1’250.50" by the page's own rule */
  function num(s){s=String(s).replace(/[$€£%\s\u00a0\u202f'’]|CHF/g,'');
    if(dec===','){if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'')}
    else{if(/^\d+,\d{1,2}$/.test(s))s=s.replace(',','.');s=s.replace(/,/g,'')}
    return s===''?null:/^(\d+\.?\d*|\.\d+)$/.test(s)?+s:NaN}
  /* {0} takes the value; {0d} is the German dative ("nach 2 Jahren") */
  function t(k){var a=arguments,s=T[k]||k;return s.replace(/\{(\d)(d?)\}/g,function(_,i,d){var v=String(a[+i+1]);return d?v.replace(/Jahre(?!n)/,'Jahren').replace(/Monate(?!n)/,'Monaten'):v})}
  function span(m,none){var y=Math.floor(m/12),k=m%12,o=[];if(y)o.push(t(y===1?'{0} year':'{0} years',y));if(k||(!y&&!none))o.push(t(k===1?'{0} month':'{0} months',k));return o.join(t(' '))||none}
  function month(m,sh){var d=new Date();d=new Date(d.getFullYear(),d.getMonth()+m,1);return d.toLocaleDateString(loc,{month:sh?'short':'long',year:'numeric'})}
  function day(at){return new Date(at).toLocaleDateString(loc,{month:'short',day:'numeric',timeZone:'UTC'})}
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
  /* a starting value written the US way ("6,200", "22.9") as this page writes it */
  function v(s){return en||!/^[\d,.]+$/.test(s)?s:n(+String(s).replace(/,/g,''))}
  var sign=en?'$':f({style:'currency',currency:cur,currencyDisplay:'narrowSymbol'}).formatToParts(1),after=false;
  if(!en){after=sign[sign.length-1].type==='currency';sign=sign.filter(function(p){return p.type==='currency'})[0].value}
  function local(r){if(en)return;[].forEach.call(r.querySelectorAll('.i>i'),function(i){if(i.textContent!=='$')return;i.textContent=sign;if(after)i.parentNode.appendChild(i)});
    [].forEach.call(r.querySelectorAll('input[inputmode=decimal],input[inputmode=numeric]'),function(i){i.value=v(i.value)})}
  document.addEventListener('focusout',function(e){var i=e.target,x;if(!i.matches||!i.matches('form.dp input[inputmode=decimal],form.dp input[inputmode=numeric]'))return;x=num(i.value);if(x!==null&&x>=1000&&x%1===0)i.value=n(x)});
  if(!en){[].forEach.call(document.querySelectorAll('.mo'),function(e){e.textContent=money(+e.dataset.v,/\.\d/.test(e.dataset.v)?2:0)});[].forEach.call(document.querySelectorAll('form.dp'),local);[].forEach.call(document.querySelectorAll('template'),function(e){local(e.content)})}
  return{t:t,money:money,small:small,n:n,num:num,span:span,month:month,day:day,cap:cap,v:v,en:en};
})();
