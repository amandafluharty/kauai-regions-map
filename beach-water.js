/* Kauaʻi Connect – Beach water map ("Is it safe to swim?")
   1. Hawaiʻi Department of Health advisories: beach-advisories.json, refreshed every
      30 minutes by the "Update beach advisories" GitHub Action.
   2. Surfrider Kauaʻi Blue Water Task Force monthly bacteria tests: surfrider-results.csv,
      edited by hand each month (site,lat,lng,date,enterococcus). Blank rows are skipped.
   Both files sit next to this script. The WordPress block holds the CSS + markup. */
(function(){
var root=document.getElementById('kbw');if(!root)return;
var BASE=(function(){var s=document.currentScript&&document.currentScript.src;return s?s.replace(/[^\/]*$/,''):'';})();
var LEAF={css:['https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H'],
          js:['https://unpkg.com/leaflet@1.9.4/dist/leaflet.js','sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH']};
var TILES='https://tile.openstreetmap.org/{z}/{x}/{y}.png',ATTR='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
var LIMIT=130,LOW=35,RECENT_DAYS=50,STALE_HOURS=12; // Surfrider's scale: low ≤35, medium 36–130, high >130 (EPA swim standard)
var TYPES=[ // [match, label, colour, what it means]
 [/brown/i,'Brown water','#7A4A1E','Storm runoff has made the water murky. It can carry sewage, animal waste and other pollution.'],
 [/sewage|wastewater|spill|discharge/i,'Sewage spill','#B3261E','Sewage or wastewater reached the water. Stay out of the area until the advisory is lifted.'],
 [/enterococ|bacteria|clostrid/i,'High bacteria','#C2571A','Test samples showed bacteria above the state’s safe level.'],
 [/./,'Advisory','#5B5B5B','The Department of Health has a water quality warning here.']
];
var st={adv:[],sr:[],sel:''},MAP=null,MK={};
function el(i){return document.getElementById(i);}
function mk(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;}
function typ(a){for(var i=0;i<TYPES.length;i++){if(TYPES[i][0].test(a.type+' '+a.title))return TYPES[i];}return TYPES[3];}
function utc(s){if(!s)return null;var d=new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s)?s:s.replace(/(\.\d{3})\d+$/,'$1')+'Z');return isNaN(d)?null:d;}
function hst(d,opt){return d.toLocaleString('en-US',Object.assign({timeZone:'Pacific/Honolulu'},opt));}
function day(d){return hst(d,{month:'short',day:'numeric',year:'numeric'});}
function ago(d){var n=Math.floor((Date.now()-d)/86400000);return n<=0?'today':n===1?'yesterday':n+' days ago';}
function clean(s){return (s||'').replace(/,?\s*Kaua[‘ʻ']?i\s*$/i,'').replace(/'/g,'ʻ');}

function csv(text){
  var rows=[],row=[],f='',q=false;
  for(var i=0;i<text.length;i++){var c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++;}else q=false;}else f+=c;}
    else if(c==='"')q=true;else if(c===','){row.push(f);f='';}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f='';}
    else f+=c;}
  if(f||row.length){row.push(f);rows.push(row);}
  var h=rows.shift()||[];return rows.filter(function(r){return r.length>1;}).map(function(r){var o={};h.forEach(function(k,j){o[k.trim()]=(r[j]||'').trim();});return o;});
}
function srStatus(s){
  if(!s.d)return {k:'none',label:'No test yet',c:'#9aa4a9'};
  var old=(Date.now()-s.d)/86400000>RECENT_DAYS;
  if(old)return {k:'old',label:'No recent test',c:'#9aa4a9'};
  return s.v>LIMIT?{k:'high',label:'High bacteria',c:'#B3261E'}:s.v>LOW?{k:'med',label:'Medium bacteria',c:'#B7791F'}:{k:'ok',label:'Low bacteria',c:'#2E7D32'};
}

function get(url){return fetch(url,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text();});}
function start(){
  var t=Math.floor(Date.now()/300000);
  Promise.all([
    get(BASE+'beach-advisories.json?t='+t).then(JSON.parse).catch(function(){return null;}),
    get(BASE+'surfrider-results.csv?t='+t).then(csv).catch(function(){return [];})
  ]).then(function(r){
    var j=r[0];
    st.ok=!!j;st.checked=j&&utc(j.checked);
    st.adv=(j&&j.advisories||[]).map(function(a){a.d=utc(a.posted);a.t=typ(a);a.key='a'+a.id;return a;});
    st.sr=r[1].map(function(o,i){var raw=(o.enterococcus||'').replace(/,/g,'').trim(),lt=raw.charAt(0)==='<',v=parseFloat(raw.replace(/^[<>]\s*/,''));var d=o.date?new Date(o.date+'T12:00:00-10:00'):null;
      return {key:'s'+i,name:o.site,lat:parseFloat(o.lat),lng:parseFloat(o.lng),v:isNaN(v)?null:v,lt:lt,d:(d&&!isNaN(d)&&!isNaN(v))?d:null};})
      .filter(function(s){return s.name&&!isNaN(s.lat)&&!isNaN(s.lng);});
    st.sr.forEach(function(s){s.s=srStatus(s);});
    summary();list();sr();legend();load();
  });
}

function summary(){
  var box=el('kbw-status');box.innerHTML='';
  var n=st.adv.filter(function(a){return !a.statewide;}).length;
  var b=mk('div','kbw-banner '+(st.ok?(n?'warn':'ok'):'err'));
  var ic=mk('span','ic',st.ok?(n?'!':'✓'):'?');b.appendChild(ic);
  var tx=mk('div');
  if(!st.ok){tx.appendChild(mk('b',null,'We couldn’t load the latest advisories'));
    var p=mk('span',null,'Check the ');var a=mk('a',null,'Department of Health advisory page');a.href='https://eha-cloud.doh.hawaii.gov/cwb/#!/landing';a.target='_blank';a.rel='noopener';p.appendChild(a);p.appendChild(document.createTextNode(' directly.'));tx.appendChild(p);}
  else{tx.appendChild(mk('b',null,n?(n+(n===1?' water quality advisory is':' water quality advisories are')+' open on Kauaʻi'):'No water quality advisories are open on Kauaʻi right now'));
    var stale=st.checked&&(Date.now()-st.checked)/3600000>STALE_HOURS;
    tx.appendChild(mk('span',stale?'stale':null,st.checked?('Checked with the state Department of Health '+hst(st.checked,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+'.'+(stale?' This may be out of date.':'')):''));}
  b.appendChild(tx);box.appendChild(b);
  st.adv.filter(function(a){return a.statewide;}).forEach(function(a){var s=mk('p','kbw-statewide');s.appendChild(mk('b',null,'Statewide: '));s.appendChild(document.createTextNode(a.title));box.appendChild(s);});
}

function legend(){
  var lg=el('kbw-legend');lg.innerHTML='<b>Advisories:</b>';
  var seen={};st.adv.forEach(function(a){seen[a.t[1]]=a.t;});
  var ts=Object.keys(seen);if(!ts.length)ts=['Brown water'];
  ts.forEach(function(k){var t=seen[k]||TYPES[0];var s=mk('span');var i=mk('i','adv');i.style.background=t[2];i.textContent='!';s.appendChild(i);s.appendChild(document.createTextNode(t[1]));lg.appendChild(s);});
  if(st.sr.some(function(s){return s.d;})){
    var b=mk('b',null,'Surfrider tests:');b.style.marginLeft='6px';lg.appendChild(b);
    [['#2E7D32','Low'],['#B7791F','Medium'],['#B3261E','High'],['#9aa4a9','No recent test']].forEach(function(x){var s=mk('span');var i=mk('i');i.style.background=x[0];s.appendChild(i);s.appendChild(document.createTextNode(x[1]));lg.appendChild(s);});
  }
}

function load(){
  if(window.L){map();return;}
  var l=document.createElement('link');l.rel='stylesheet';l.href=LEAF.css[0];l.integrity=LEAF.css[1];l.crossOrigin='';document.head.appendChild(l);
  var s=document.createElement('script');s.src=LEAF.js[0];s.integrity=LEAF.js[1];s.crossOrigin='';
  s.onload=map;s.onerror=function(){el('kbw-map').innerHTML='<div class="msg">The map could not load. The advisories are listed below.</div>';};
  document.head.appendChild(s);
}
function advIcon(a,on){var sz=on?34:26;return L.divIcon({className:'kbw-pin'+(on?' on':''),html:'<span style="background:'+a.t[2]+'">!</span>',iconSize:[sz,sz],iconAnchor:[sz/2,sz/2]});}
function srStyle(s,on){return {radius:on?10:7,weight:on?3:2,color:on?'#131313':'#fff',fillColor:s.s.c,fillOpacity:1};}
function map(){
  var box=el('kbw-map');box.innerHTML='';
  MAP=L.map(box,{scrollWheelZoom:false,zoomSnap:0.25}).fitBounds([[21.87,-159.79],[22.24,-159.29]],{padding:[10,10]});
  L.tileLayer(TILES,{attribution:ATTR,maxZoom:18}).addTo(MAP);
  st.sr.forEach(function(s){
    if(!s.d)return; // only show sites once a result has been entered
    var m=L.circleMarker([s.lat,s.lng],srStyle(s,false)).addTo(MAP);
    m.bindTooltip(s.name+': '+(s.lt?'<':'')+s.v.toLocaleString('en-US')+' ('+s.s.label.toLowerCase()+', '+day(s.d)+')',{direction:'top',offset:[0,-8]});m.on('click',function(){pick(s.key,true);});MK[s.key]=m;
  });
  st.adv.forEach(function(a){
    if(a.lat==null)return;
    var m=L.marker([a.lat,a.lng],{icon:advIcon(a,false),zIndexOffset:500,keyboard:true,title:clean(a.location)}).addTo(MAP);
    m.bindTooltip(clean(a.location),{direction:'top',offset:[0,-14]});m.on('click',function(){pick(a.key,true);});MK[a.key]=m;
  });
}
function pick(key,scroll){
  st.sel=key;
  st.adv.forEach(function(a){var m=MK[a.key];if(m)m.setIcon(advIcon(a,a.key===key));});
  st.sr.forEach(function(s){var m=MK[s.key];if(m){m.setStyle(srStyle(s,s.key===key));if(s.key===key)m.bringToFront();}});
  var m=MK[key];if(m&&MAP){m.openTooltip();}
  [].forEach.call(root.querySelectorAll('[data-key]'),function(n){n.classList.toggle('sel',n.getAttribute('data-key')===key);});
  var card=root.querySelector('[data-key="'+key+'"]');if(card&&scroll)card.scrollIntoView({behavior:'smooth',block:'center'});
}

function list(){
  var ul=el('kbw-list');ul.innerHTML='';
  var loc=st.adv.filter(function(a){return !a.statewide;});
  el('kbw-adv').hidden=!loc.length;
  loc.forEach(function(a){
    var li=mk('li','kbw-card');li.setAttribute('data-key',a.key);li.style.setProperty('--c',a.t[2]);
    var top=mk('div','t');top.appendChild(mk('span','tag',a.t[1]));
    if(a.d)top.appendChild(mk('span','when','Posted '+day(a.d)+' · '+ago(a.d)));li.appendChild(top);
    li.appendChild(mk('h4',null,clean(a.location)||clean(a.title)));
    li.appendChild(mk('p',null,a.t[3]+(a.cause?' Cause: '+a.cause+'.':'')));
    var row=mk('div','acts');
    if(a.lat!=null){var b=mk('button',null,'Show on map');b.type='button';b.onclick=function(){if(MAP){MAP.setView([a.lat,a.lng],13);}pick(a.key,false);el('kbw-map').scrollIntoView({behavior:'smooth',block:'center'});};row.appendChild(b);}
    var l=mk('a',null,'State details');l.href=a.url;l.target='_blank';l.rel='noopener';row.appendChild(l);li.appendChild(row);
    li.addEventListener('click',function(e){if(e.target.tagName!=='A'&&e.target.tagName!=='BUTTON')pick(a.key,false);});
    ul.appendChild(li);
  });
}

function sr(){
  var tested=st.sr.filter(function(s){return s.d;});
  el('kbw-sr').hidden=!tested.length;if(!tested.length)return;
  var latest=new Date(Math.max.apply(null,tested.map(function(s){return +s.d;})));
  el('kbw-sr-date').textContent='Latest test day: '+day(latest)+'.';
  var tb=el('kbw-sr-tb');tb.innerHTML='';
  var rank={high:3,med:2,ok:1,old:0};
  tested.sort(function(a,b){return rank[b.s.k]-rank[a.s.k]||b.d-a.d||b.v-a.v;}).forEach(function(s){
    var tr=mk('tr');tr.setAttribute('data-key',s.key);
    var td=mk('td');var b=mk('button',null,s.name);b.type='button';b.onclick=function(){if(MAP)MAP.setView([s.lat,s.lng],13);pick(s.key,false);el('kbw-map').scrollIntoView({behavior:'smooth',block:'center'});};td.appendChild(b);tr.appendChild(td);
    tr.appendChild(mk('td',null,day(s.d)));
    tr.appendChild(mk('td','num',(s.lt?'<':'')+s.v.toLocaleString('en-US')));
    var r=mk('td');var p=mk('span','pill',s.s.label);p.style.setProperty('--c',s.s.c);r.appendChild(p);tr.appendChild(r);
    tb.appendChild(tr);
  });
}

start();
})();
