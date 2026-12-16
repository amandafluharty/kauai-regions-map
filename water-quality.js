/* Kauaʻi Connect – Drinking water quality map
   Data: Kauaʻi Department of Water 2026 Water Quality Reports (covering Jan 1 – Dec 31, 2025)
   https://www.kauaiwater.org/water-quality/  · Last checked December 2026
   Used by the WordPress page block (water_quality_block.html), which holds the CSS + markup. */
(function(){
var PDF='https://www.kauaiwater.org/wp-content/uploads/';
var NOTE={
  chromium:'Found naturally in Kauaʻi’s volcanic rock and soil.',
  nitrate:'Comes from fertilizer, septic systems and natural sources.',
  barium:'Found naturally in rock and soil.',
  fluoride:'Found naturally in rock and soil.',
  tthm:'Forms when the chlorine that disinfects the water reacts with natural material in it.',
  haa:'Forms when the chlorine that disinfects the water reacts with natural material in it.',
  tcp:'Left over from soil fumigants once used on farm fields.',
  alpha:'Natural radioactivity from rock.',
  beta:'Natural radioactivity from rock.'
};
var D={
 leaflet:{css:['https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H'],
          js:['https://unpkg.com/leaflet@1.9.4/dist/leaflet.js','sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH']},
 tiles:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
 attr:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
 regions:[['North','North Shore'],['East','East Side'],['Lihue','Līhuʻe area'],['South','South Shore'],['West','West Side']],
 areas:[
  {id:'haena-wainiha',name:'Hāʻena–Wainiha',region:'North',a:22.2245,g:-159.5587,sys:'haena'},
  {id:'hanalei',name:'Hanalei',region:'North',a:22.20021,g:-159.50837,sys:'hanalei'},
  {id:'anini',name:'ʻAnini',region:'North',a:22.2241,g:-159.4465,sys:'anini'},
  {id:'kilauea',name:'Kīlauea',region:'North',a:22.20912,g:-159.39101,sys:'kilauea'},
  {id:'anahola',name:'Anahola',region:'East',a:22.14399,g:-159.31289,sys:'anahola'},
  {id:'wailua-kapaa',name:'Wailua–Kapaʻa',region:'East',a:22.0750,g:-159.3420,sys:'lihue'},
  {id:'lihue-hanamaulu',name:'Līhuʻe–Hanamāʻulu',region:'Lihue',a:21.9800,g:-159.3584,sys:'lihue'},
  {id:'puhi',name:'Puhi',region:'Lihue',a:21.96237,g:-159.39878,sys:'lihue'},
  {id:'koloa-poipu',name:'Kōloa–Poʻipū',region:'South',a:21.8869,g:-159.4600,sys:'kalaheo'},
  {id:'lawai-omao',name:'Lāwaʻi–ʻŌmaʻo',region:'South',a:21.9198,g:-159.4958,sys:'kalaheo'},
  {id:'kalaheo',name:'Kalāheo',region:'South',a:21.9168,g:-159.5265,sys:'kalaheo'},
  {id:'hanapepe-eleele',name:'Hanapēpē–ʻEleʻele',region:'West',a:21.9120,g:-159.5896,sys:'hanapepe'},
  {id:'waimea-kekaha',name:'Waimea–Kekaha',region:'West',a:21.9648,g:-159.6890,sys:'waimea'}
 ],
 other:[
  {id:'princeville',name:'Princeville',a:22.22142,g:-159.48615,text:'Princeville is not on a county water system. Its water comes from Princeville Utilities Company, which publishes its own yearly report. (Princeville’s wells also supply the county’s ʻAnini system.)'},
  {id:'pmrf',name:'Pacific Missile Range Facility',a:22.0350,g:-159.7650,text:'The Navy’s Pacific Missile Range Facility runs its own water system and publishes its own report.',link:['Navy water quality report (PDF)','https://cnrh.cnic.navy.mil/Portals/79/CNRH/Documents/Environmental/Water_Quality/2026_WQR%20PMRF%20FINAL.pdf']}
 ],
 systems:{
  anahola:{name:'Anahola',color:'#1B7F79',pdf:'wqr_Anahola_2026.pdf',
   src:'3 wells (groundwater)',srcList:['Anahola Wells A, B and C'],tanks:2,gal:650000,
   ph:[7.8,8.3],hard:[40,50],cl:[0.2,0.5],
   found:[{k:'chromium',n:'Chromium',v:5.6,u:'ppb',mcl:100,yr:2023},{k:'nitrate',n:'Nitrate',v:0.3,u:'ppm',mcl:10,yr:2025}],
   other:[{n:'Sodium',v:19,u:'ppm',yr:2023}],
   lead:{v:'<2.5',over:0,of:12,yr:2024},copper:{v:'<0.025',over:0,of:12,yr:2024},
   none:['bacteria','organic','radio']},
  anini:{name:'ʻAnini',color:'#6A4C93',pdf:'wqr_Anini_2026.pdf',
   src:'Bought from Princeville Utilities Company (3 wells)',srcList:['Princeville Wells 1, 2 and 4 (Princeville Utilities Company)'],tanks:2,gal:550000,
   ph:[7.8,8.3],hard:[40,50],cl:[0.2,0.5],
   found:[{k:'chromium',n:'Chromium',v:4.5,u:'ppb',mcl:100,yr:2023}],
   other:[],
   lead:{v:'<2.5',over:0,of:5,yr:2023},copper:{v:'0.26',over:0,of:5,yr:2023},
   none:['bacteria','radio'],
   notes:['The county buys ʻAnini’s water from Princeville Utilities Company and tests it before it reaches your tap.']},
  haena:{name:'Hāʻena–Wainiha',color:'#2E7D32',pdf:'wqr_Haena-Wainiha_2026.pdf',
   src:'2 wells (groundwater)',srcList:['Hāʻena Well A','Wainiha Well No. 2'],tanks:2,gal:106500,
   ph:[7.2,8.2],hard:[60,80],cl:[0.2,0.5],
   found:[{k:'chromium',n:'Chromium',v:4,u:'ppb',mcl:100,yr:2022}],
   other:[{n:'Sodium',v:31,u:'ppm',yr:2023}],
   lead:{v:'<2.5',over:0,of:10,yr:2023},copper:{v:'0.29',over:0,of:10,yr:2023},
   none:['bacteria','organic','radio']},
  hanalei:{name:'Hanalei',color:'#0B6E99',pdf:'wqr_Hanalei_2026.pdf',
   src:'1 well (groundwater), with Princeville as an emergency backup',srcList:['Maka Ridge Well (No. 73)','Princeville water, in emergencies only'],tanks:1,gal:250000,
   ph:[7.5,7.9],hard:[120,135],cl:[0.2,0.5],
   found:[],
   other:[{n:'Sodium',v:24,u:'ppm',yr:2023},{n:'Sulfate',v:12,u:'ppm',yr:2025,lim:250}],
   lead:{v:'<2.5',over:0,of:5,yr:2023},copper:{v:'<0.025',over:0,of:5,yr:2023},
   none:['bacteria','inorganic','organic','radio']},
  hanapepe:{name:'Hanapēpē–ʻEleʻele',color:'#C2571A',pdf:'wqr_Hanapepe-Eleele_2026.pdf',
   src:'3 wells (groundwater)',srcList:['Hanapēpē Valley Wells A and B','Hanapēpē Well No. 4'],tanks:5,gal:2000000,
   ph:[7.4,8.0],hard:[60,100],cl:[0.2,0.5],
   found:[{k:'chromium',n:'Chromium',v:8.7,u:'ppb',mcl:100,yr:2025},{k:'nitrate',n:'Nitrate',v:0.9,u:'ppm',mcl:10,yr:2025},{k:'fluoride',n:'Fluoride',v:0.26,u:'ppm',mcl:4,yr:2025},{k:'tthm',n:'Total trihalomethanes (TTHMs)',v:3.1,u:'ppb',mcl:80,yr:2025}],
   other:[{n:'Sodium',v:101,u:'ppm',yr:2025},{n:'Sulfate',v:38,u:'ppm',yr:2025,lim:250}],
   lead:{v:'<2.5',over:0,of:20,yr:2024},copper:{v:'<0.025',over:0,of:20,yr:2024},
   none:['bacteria','radio']},
  kalaheo:{name:'Kalāheo–Kōloa',color:'#B3261E',pdf:'wqr_Kalaheo-Koloa_2026.pdf',
   src:'12 wells (groundwater)',srcList:['Kalāheo area: Kalāheo Deepwells A and B, Lāwaʻi Well No. 2','Lāwaʻi–ʻŌmaʻo area: Lāwaʻi Well No. 1 and 2 more wells','Kōloa–Poʻipū area: Kōloa Wells C, D, E, F, 16-A and 16-B'],tanks:17,gal:9230000,
   ph:[7.4,8.1],hard:[65,150],cl:[0.2,0.5],
   found:[{k:'chromium',n:'Chromium',v:2.7,u:'ppb',mcl:100,yr:2025},{k:'nitrate',n:'Nitrate',v:0.8,u:'ppm',mcl:10,yr:2025},{k:'tthm',n:'Total trihalomethanes (TTHMs)',v:11,u:'ppb',mcl:80,yr:2025},{k:'tcp',n:'1,2,3-Trichloropropane',v:0.05,u:'ppb',mcl:0.6,yr:2025}],
   other:[{n:'Bromide',v:390,u:'ppb',yr:2019},{n:'Sodium',v:37,u:'ppm',yr:2025},{n:'Sulfate',v:17,u:'ppm',yr:2025,lim:250}],
   lead:{v:'<2.5',over:0,of:37,yr:2024},copper:{v:'0.088',over:1,of:37,yr:2024},
   none:['bacteria','radio'],
   notes:['In 2024, copper at 1 of the 37 homes tested was above the action level. Copper comes from a home’s own pipes, not the water supply. The system as a whole met the rule.']},
  kilauea:{name:'Kīlauea',color:'#8A6A00',pdf:'wqr_Kilauea_2026.pdf',
   src:'2 wells (groundwater)',srcList:['Kīlauea Wells No. 1 and 2'],tanks:6,gal:900000,
   ph:[7.9,8.3],hard:[65,75],cl:[0.2,0.5],
   found:[{k:'chromium',n:'Chromium',v:3,u:'ppb',mcl:100,yr:2024}],
   other:[{n:'Sodium',v:11,u:'ppm',yr:2024}],
   lead:{v:'<2.5',over:0,of:20,yr:2023},copper:{v:'<0.025',over:0,of:20,yr:2023},
   none:['bacteria','organic','radio']},
  lihue:{name:'Līhuʻe–Kapaʻa',color:'#1F4E9E',pdf:'wqr_Lihue_Kapaa_2026.pdf',
   src:'Wells and mountain tunnels, plus treated stream water from the Waiahi treatment plant',srcList:['Puhi area: Puhi Wells No. 3, 4, 5A and 5B','Līhuʻe–Hanamāʻulu area: Kilohana Wells A, B and I, Kalepa Ridge Well, Hanamāʻulu Well No. 4, Garlinghouse Tunnel, Grove Farm Waiahi Surface Water Treatment Plant','Wailua–Kapaʻa area: Moalepe and Makaleha Tunnels, Nonou Wells B and C, Kapaʻa Homesteads Wells No. 1–3, Wailua Homesteads Wells A and B'],tanks:16,gal:12425000,
   ph:[7.0,8.6],hard:[35,130],cl:[0.2,0.6],
   found:[{k:'barium',n:'Barium',v:0.02,u:'ppm',mcl:2,yr:2024},{k:'chromium',n:'Chromium',v:7,u:'ppb',mcl:100,yr:2024},{k:'nitrate',n:'Nitrate',v:1.9,u:'ppm',mcl:10,yr:2025},{k:'tcp',n:'1,2,3-Trichloropropane',v:0.1,u:'ppb',mcl:0.6,yr:2025},{k:'tthm',n:'Total trihalomethanes (TTHMs)',v:34,u:'ppb',mcl:80,yr:2025,avg:true},{k:'haa',n:'Haloacetic acids (HAA5)',v:6,u:'ppb',mcl:60,yr:2025,avg:true}],
   other:[{n:'Bromide',v:48,u:'ppb',yr:2020},{n:'Manganese',v:4.2,u:'ppb',yr:2020,lim:50},{n:'Silica',v:28,u:'ppm',yr:2020},{n:'Sodium',v:56,u:'ppm',yr:2024},{n:'Sulfate',v:36,u:'ppm',yr:2025,lim:250}],
   lead:{v:'<2.5',over:0,of:35,yr:2024},copper:{v:'0.17',over:0,of:35,yr:2024},
   none:['bacteria','radio'],
   notes:['Hardness and pH vary across this large system because it blends water from many wells, tunnels and a treatment plant.']},
  waimea:{name:'Waimea–Kekaha',color:'#9C2F74',pdf:'wqr_Waimea_2026.pdf',
   src:'6 wells (groundwater)',srcList:['Kekaha: Waipaʻo Valley Well, Pauʻa Valley Well, Kekaha Shaft 12','Waimea: Waimea Wells A and B, Kapilimao Well'],tanks:5,gal:1800000,
   ph:[7.4,7.8],hard:[65,265],cl:[0.2,0.5],
   found:[{k:'chromium',n:'Chromium',v:12,u:'ppb',mcl:100,yr:2025},{k:'nitrate',n:'Nitrate',v:2.3,u:'ppm',mcl:10,yr:2025},{k:'tthm',n:'Total trihalomethanes (TTHMs)',v:1.4,u:'ppb',mcl:80,yr:2025},{k:'alpha',n:'Alpha emitters',v:3,u:'pCi/L',mcl:15,yr:2025},{k:'beta',n:'Beta emitters',v:4,u:'pCi/L',mcl:50,yr:2025,concern:true}],
   other:[{n:'Sodium',v:108,u:'ppm',yr:2025},{n:'Sulfate',v:36,u:'ppm',yr:2025,lim:250}],
   lead:{v:'<2.5',over:0,of:20,yr:2024},copper:{v:'0.23',over:0,of:20,yr:2024},
   none:['bacteria']}
 }
};
var NONE={bacteria:'No coliform bacteria found',inorganic:'No metals or minerals found at a regulated level',organic:'No pesticides, solvents or other organic chemicals found',radio:'No radioactivity found'};

var root=document.getElementById('kwq');if(!root)return;
var st={area:''},MAP=null,MK={};
function el(i){return document.getElementById(i);}
function mk(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;}
function byId(id){for(var i=0;i<D.areas.length;i++){if(D.areas[i].id===id)return D.areas[i];}return null;}
function areasOf(k){return D.areas.filter(function(a){return a.sys===k;});}
function fmtGal(g){return g>=1000000?(Math.round(g/100000)/10)+' million':g.toLocaleString('en-US');}
function hardWord(v){return v<=60?'soft':v<=120?'moderately hard':v<=180?'hard':'very hard';}
function hardLabel(h){var a=hardWord(h[0]),b=hardWord(h[1]);return a===b?cap(a):cap(a)+' to '+b;}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
function pct(f){return f.v/f.mcl*100;}
function topFind(s){var t=null;s.found.forEach(function(f){if(!t||pct(f)>pct(t))t=f;});return t;}

function picker(){
  var sel=el('kwq-sel');
  D.regions.forEach(function(r){
    var g=document.createElement('optgroup');g.label=r[1];
    D.areas.forEach(function(a){if(a.region===r[0]){var o=mk('option',null,a.name);o.value=a.id;g.appendChild(o);}});
    sel.appendChild(g);
  });
  sel.onchange=function(){if(sel.value)pick(sel.value,true);};
  var lg=el('kwq-legend');
  Object.keys(D.systems).forEach(function(k){var s=mk('span');var i=mk('i');i.style.setProperty('--c',D.systems[k].color);s.appendChild(i);s.appendChild(document.createTextNode(D.systems[k].name));lg.appendChild(s);});
  var s2=mk('span');var i2=mk('i','o');s2.appendChild(i2);s2.appendChild(document.createTextNode('Not county water'));lg.appendChild(s2);
}
function load(){
  var c=D.leaflet.css,j=D.leaflet.js;
  if(window.L){map();return;}
  var l=document.createElement('link');l.rel='stylesheet';l.href=c[0];l.integrity=c[1];l.crossOrigin='';document.head.appendChild(l);
  var s=document.createElement('script');s.src=j[0];s.integrity=j[1];s.crossOrigin='';
  s.onload=map;s.onerror=function(){el('kwq-map').innerHTML='<div class="msg">The map could not load. Use the list below the map to pick your area.</div>';};
  document.head.appendChild(s);
}
function style(a){
  var on=st.area===a.id,cur=byId(st.area),same=cur&&cur.sys===a.sys&&!on,sm=el('kwq-map').offsetWidth<600;
  var r=on?(sm?11:14):same?(sm?8:11):(sm?7:9);
  return {radius:r,weight:on?4:same?3:2,color:on||same?'#131313':'#fff',fillColor:D.systems[a.sys].color,fillOpacity:1};
}
function map(){
  var box=el('kwq-map');box.innerHTML='';
  MAP=L.map(box,{scrollWheelZoom:false,zoomSnap:0.25}).fitBounds([[21.87,-159.79],[22.24,-159.29]],{padding:[10,10]});
  L.tileLayer(D.tiles,{attribution:D.attr,maxZoom:18}).addTo(MAP);
  D.other.forEach(function(o){
    var m=L.circleMarker([o.a,o.g],{radius:7,weight:2,color:'#666',fillColor:'#fff',fillOpacity:1,dashArray:'3 2'}).addTo(MAP);
    m.bindTooltip(o.name,{direction:'top',offset:[0,-8]});
    m.on('click',function(){other(o);});
  });
  D.areas.forEach(function(a){
    var m=L.circleMarker([a.a,a.g],style(a)).addTo(MAP);
    m.bindTooltip(a.name,{direction:'top',offset:[0,-10]});
    m.on('click',function(){pick(a.id,true);});
    MK[a.id]=m;
  });
  if(st.area)mark();
}
function mark(){
  if(!MAP)return;
  D.areas.forEach(function(a){
    var m=MK[a.id],on=st.area===a.id;m.setStyle(style(a));
    m.unbindTooltip();m.bindTooltip(a.name,{direction:'top',offset:[0,on?-15:-10],permanent:on,className:on?'sel':''});
    if(on){m.bringToFront();m.openTooltip();}
  });
}
function other(o){
  st.area='';mark();el('kwq-sel').value='';
  var out=el('kwq-out');out.innerHTML='';out.hidden=false;el('kwq-empty').hidden=true;
  var head=mk('div','kwq-head');head.appendChild(mk('h2',null,o.name));out.appendChild(head);
  out.appendChild(mk('p','kwq-sum',o.text));
  if(o.link){var p=mk('p');var a=mk('a','kwq-btn',o.link[0]);a.href=o.link[1];a.target='_blank';a.rel='noopener';p.appendChild(a);out.appendChild(p);}
  out.scrollIntoView({behavior:'smooth',block:'start'});
}
function pick(id,scroll){
  var a=byId(id);if(!a)return;st.area=id;el('kwq-sel').value=id;
  mark();render(a);table();
  try{history.replaceState(null,'','#area='+id);}catch(e){}
  if(scroll){el('kwq-out').scrollIntoView({behavior:'smooth',block:'start'});}
}
function tile(label,val,sub){var d=mk('div','kwq-tile');d.appendChild(mk('span','l',label));d.appendChild(mk('span','v',val));if(sub)d.appendChild(mk('span','s',sub));return d;}

function render(a){
  var s=D.systems[a.sys],out=el('kwq-out');out.innerHTML='';out.hidden=false;el('kwq-empty').hidden=true;
  var head=mk('div','kwq-head');head.appendChild(mk('h2',null,a.name));
  var others=areasOf(a.sys);
  head.appendChild(mk('span','r',others.length>1||s.name!==a.name?'Part of the '+s.name+' water system':'County water system'));
  var sh=mk('button','kwq-share','Copy link to this area');sh.type='button';
  sh.onclick=function(){var u=location.href;if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){sh.textContent='Link copied';});}else{prompt('Copy this link',u);}};
  head.appendChild(sh);out.appendChild(head);

  var ok=mk('div','kwq-ok');ok.appendChild(mk('span','ck','✓'));
  var okt=mk('div');okt.appendChild(mk('b',null,'Met every federal and state drinking water standard in 2025'));
  okt.appendChild(mk('span',null,'No violations were reported for this system.'));ok.appendChild(okt);out.appendChild(ok);

  var tiles=mk('div','kwq-tiles');
  tiles.appendChild(tile('Hardness',s.hard[0]+'–'+s.hard[1]+' ppm',hardLabel(s.hard)));
  tiles.appendChild(tile('pH',s.ph[0].toFixed(1)+'–'+s.ph[1].toFixed(1),'7 is neutral'));
  tiles.appendChild(tile('Chlorine',s.cl[0]+'–'+s.cl[1]+' ppm','Added to keep water safe'));
  var lc=s.lead.over+s.copper.over;
  tiles.appendChild(tile('Lead & copper',lc?s.copper.over+' of '+s.copper.of+' homes':'0 of '+s.lead.of+' homes',lc?'above the copper action level ('+s.copper.yr+')':'above the action level ('+s.lead.yr+')'));
  out.appendChild(tiles);

  var sf=mk('div','kwq-sec');sf.appendChild(mk('h3',null,'What was found in the water'));
  if(s.found.length){
    sf.appendChild(mk('p','kwq-small','Highest level found, compared with the legal limit. A full bar would mean the water was at the limit.'));
    var ul=mk('ul','kwq-found');
    s.found.slice().sort(function(x,y){return pct(y)-pct(x);}).forEach(function(f){
      var li=mk('li');var top=mk('div','t');top.appendChild(mk('b',null,f.n));
      var p=pct(f),ps=p<1?'under 1%':Math.round(p)+'%';
      top.appendChild(mk('span','pv',f.v+' '+f.u+' · '+ps+' of the '+(f.concern?'level of concern':'limit')));li.appendChild(top);
      var bar=mk('div','bar');var fill=mk('i');fill.style.width=Math.max(p,1.5)+'%';fill.style.background=s.color;bar.appendChild(fill);li.appendChild(bar);
      li.appendChild(mk('p','n',NOTE[f.k]+' Limit: '+f.mcl+' '+f.u+'. Tested '+f.yr+'.'+(f.avg?' Shown as the highest yearly average at any test site.':'')));
      ul.appendChild(li);
    });
    sf.appendChild(ul);
  }else{sf.appendChild(mk('p',null,'Nothing with a health limit was found in this system’s water.'));}
  var nl=mk('ul','kwq-none');s.none.forEach(function(k){nl.appendChild(mk('li',null,NONE[k]));});sf.appendChild(nl);
  if(s.other.length){
    var dt=mk('details');dt.appendChild(mk('summary',null,'Also measured: natural minerals with no health limit'));
    var ol=mk('ul','kwq-other');s.other.forEach(function(o){ol.appendChild(mk('li',null,o.n+': '+o.v+' '+o.u+(o.lim?' (taste guideline '+o.lim+' '+o.u+')':'')+', tested '+o.yr));});
    dt.appendChild(ol);dt.appendChild(mk('p','kwq-small','These come from natural deposits. Sodium matters mainly if you are on a low-salt diet.'));sf.appendChild(dt);
  }
  out.appendChild(sf);

  var sw=mk('div','kwq-sec');sw.appendChild(mk('h3',null,'Where your water comes from'));
  sw.appendChild(mk('p','kwq-sum2',s.src+'. It is chlorinated and stored in '+s.tanks+(s.tanks===1?' tank':' tanks')+' holding about '+fmtGal(s.gal)+' gallons.'));
  var sl=mk('ul','kwq-obs');s.srcList.forEach(function(x){sl.appendChild(mk('li',null,x));});sw.appendChild(sl);
  out.appendChild(sw);

  if(others.length>1){
    var sa=mk('div','kwq-sec');sa.appendChild(mk('h3',null,'Areas on the same system'));
    var ch=mk('div','kwq-chips');others.forEach(function(o){var b=mk('button','kwq-chip',o.name);b.type='button';if(o.id===a.id){b.setAttribute('aria-current','true');}b.onclick=function(){pick(o.id,false);};ch.appendChild(b);});
    sa.appendChild(ch);out.appendChild(sa);
  }
  if(s.notes){var sn=mk('div','kwq-note2');s.notes.forEach(function(n){sn.appendChild(mk('p',null,n));});out.appendChild(sn);}

  var pl=mk('p');var lk=mk('a','kwq-btn','Read the full '+s.name+' report (PDF)');lk.href=PDF+s.pdf;lk.target='_blank';lk.rel='noopener';pl.appendChild(lk);out.appendChild(pl);
}

function table(){
  var tb=el('kwq-tb');tb.innerHTML='';var cur=byId(st.area);
  Object.keys(D.systems).forEach(function(k){
    var s=D.systems[k],tr=mk('tr');if(cur&&cur.sys===k)tr.className='sel';
    var td=mk('td');var b=mk('button',null,s.name);b.type='button';b.onclick=function(){pick(areasOf(k)[0].id,true);};
    var dot=mk('i','dot');dot.style.background=s.color;td.appendChild(dot);td.appendChild(b);
    td.appendChild(mk('div','sub',areasOf(k).map(function(a){return a.name;}).join(', ')));tr.appendChild(td);
    tr.appendChild(mk('td',null,s.hard[0]+'–'+s.hard[1]+' ppm ('+hardLabel(s.hard).toLowerCase()+')'));
    tr.appendChild(mk('td',null,s.ph[0].toFixed(1)+'–'+s.ph[1].toFixed(1)));
    var t=topFind(s);tr.appendChild(mk('td',null,t?t.n.replace(/ \(.*\)/,'')+' at '+(pct(t)<1?'under 1':Math.round(pct(t)))+'%':'Nothing found'));
    tr.appendChild(mk('td',null,(s.lead.over+s.copper.over)?s.copper.over+' of '+s.copper.of+' (copper)':'0 of '+s.lead.of));
    tb.appendChild(tr);
  });
}

picker();table();load();
function fromHash(){var h=(location.hash.match(/area=([\w-]+)/)||[])[1];if(h&&byId(h)&&h!==st.area){pick(h,false);}}
fromHash();window.addEventListener('hashchange',fromHash);
})();
