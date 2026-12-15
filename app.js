(function(){
const $=id=>document.getElementById(id);
const view=$("view"),mapStage=$("mapStage"),nav=$("nav"),ticker=$("ticker");
const mask=$("mask"),drawer=$("drawer"),dTitle=$("drawer-title"),dBody=$("drawer-body");
$("drawer-close").onclick=closeD;mask.onclick=closeD;

const I={
 sword:'<svg viewBox="0 0 24 24"><path d="M12 2l2.5 5.5L14 16h-4l-.5-8.5L12 2z" fill="#e6c88f" stroke="#c9a96e"/><path d="M7 16h10M12 16v5M10 21h4" stroke="#c9a96e" stroke-width="1.6" fill="none"/></svg>',
 map:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
 pulse:'<svg viewBox="0 0 24 24"><path d="M2 12h4l2-6 4 12 2-6h6"/></svg>',
 rip:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="10"/></svg>',
 sim:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="12" cy="18" r="2"/></svg>',
 more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/></svg>',
 strat:'<svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z"/></svg>',
 hist:'<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
 train:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/></svg>',
 rev:'<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0114-5l2-2v6h-6"/><path d="M20 12a8 8 0 01-14 5l-2 2v-6h6"/></svg>',
 mkt:'<svg viewBox="0 0 24 24"><path d="M4 18V8M8 18V5M12 18v-7M16 18V9M20 18v-4"/></svg>',
 book:'<svg viewBox="0 0 24 24"><path d="M4 5h7v14H4zM13 5h7v14h-7z"/></svg>'
};
$("brand").innerHTML=I.sword+'<span>宝剑</span><span style="font-size:9px;color:#a48b5d;margin-left:4px">宏观推演</span>';

/* 稳定 URL 映射 */
const KEY2ID={map:"地图",pulse:"态势",ripple:"蝴蝶效应",sim:"推演",more:"更多",strat:"策略",hist:"历史",train:"训练",rev:"复盘",mkt:"市场",kb:"知识库"};
const ID2KEY={};Object.keys(KEY2ID).forEach(k=>ID2KEY[KEY2ID[k]]=k);
const MAIN_TABS=[["地图","map"],["态势","pulse"],["蝴蝶效应","ripple"],["推演","sim"],["更多","more"]];
const MORE_ITEMS=["策略","历史","训练","复盘","市场","知识库"];
const MORE_ICON={"策略":"strat","历史":"hist","训练":"train","复盘":"rev","市场":"mkt","知识库":"book"};

const qs=new URLSearchParams(location.search);
function readTab(){
 const t=qs.get("tab")||"map";
 if(KEY2ID[t])return KEY2ID[t];
 if(Object.values(KEY2ID).includes(t))return t;
 return "地图";
}
let state={
 tab:readTab(),
 cont:"全部",
 country:qs.get("country")||"cn",
 layer:"地缘",arcs:true,
 histIdx:(window.HIST?window.HIST.length-1:0),
 ripType:"国家",ripIdx:0,ripCustom:"",
 simMode:"sandbox",simVar:"加息",simStep:1,simPicked:[],
 sim:Object.assign({},window.SIM_BASE,{log:[]}),
 reviews:JSON.parse(localStorage.getItem("bj_reviews")||"[]"),
 customs:JSON.parse(localStorage.getItem("bj_customs")||"[]")
};
let tick=(window.TICKER||[]).map(x=>x.slice()),glMap=null,markers=[],liveMarked=false;

function openD(t,h){dTitle.textContent=t;dBody.innerHTML=h;mask.classList.add("open");drawer.classList.add("open");}
function closeD(){mask.classList.remove("open");drawer.classList.remove("open");}
function saveRev(txt){
 state.reviews.unshift({id:Date.now(),txt:txt,time:new Date().toLocaleString()});
 state.reviews=state.reviews.slice(0,100);
 localStorage.setItem("bj_reviews",JSON.stringify(state.reviews));
}
function syncURL(){
 try{
  const p=new URLSearchParams();
  p.set("tab",ID2KEY[state.tab]||"map");
  if(state.tab==="地图")p.set("country",state.country);
  history.replaceState(null,"","?"+p.toString());
 }catch(e){}
}
function exportData(){
 const d={reviews:state.reviews,customs:state.customs};
 openD("导出备份",'<div class="line">复制下方 JSON 保存：</div><textarea style="width:100%;height:170px;background:#0c100e;color:#e6dfc8;border:1px solid rgba(201,169,110,.4);border-radius:6px;margin-top:8px;font-size:10.5px" readonly>'+JSON.stringify(d)+'</textarea>');
}
function importData(){
 openD("导入备份",'<div class="line">粘贴 JSON 后点导入</div><textarea id="impBox" style="width:100%;height:150px;background:#0c100e;color:#e6dfc8;border:1px solid rgba(201,169,110,.4);border-radius:6px;margin-top:8px;font-size:10.5px"></textarea><button class="tag on" id="impBtn" style="margin-top:8px">导入</button>');
 setTimeout(()=>{
  const b=$("impBtn");if(!b)return;
  b.onclick=()=>{
   try{
    const d=JSON.parse($("impBox").value);
    if(d.reviews){state.reviews=d.reviews;localStorage.setItem("bj_reviews",JSON.stringify(d.reviews));}
    if(d.customs){state.customs=d.customs;localStorage.setItem("bj_customs",JSON.stringify(d.customs));}
    closeD();render();
   }catch(e){alert("JSON格式错误");}
  };
 },0);
}

function renderTicker(){
 if(!ticker)return;
 ticker.innerHTML=[...tick,...tick].map(x=>'<span><span class="k">'+x[0]+'</span> <span class="c">'+x[1]+'</span> <span class="'+(x[2]>=0?"r":"g")+'">'+(x[2]>0?"+":"")+x[2]+'%</span></span>').join("");
}
function renderNav(){
 nav.innerHTML=MAIN_TABS.map(t=>'<button class="'+(state.tab===t[0]||(t[0]==="更多"&&MORE_ITEMS.includes(state.tab))?"on":"")+'" data-tab="'+t[0]+'">'+I[t[1]]+'<span>'+t[0]+'</span></button>').join("");
 nav.querySelectorAll("button").forEach(b=>b.onclick=()=>{
  state.tab=b.dataset.tab;state.simStep=1;state.simPicked=[];render();
 });
}

/* ========== 地图 ========== */
function initMap(){
 if(typeof maplibregl==="undefined")return;
 if(glMap){setTimeout(()=>{glMap.resize();renderMarkers();},50);return;}
 try{
  glMap=new maplibregl.Map({
   container:"glMap",
   style:"https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json",
   center:[20,20],zoom:1.35,minZoom:.9,maxZoom:5,
   attributionControl:false,dragRotate:false,pitchWithRotate:false
  });
  if(glMap.touchZoomRotate)glMap.touchZoomRotate.disableRotation();
  glMap.on("load",()=>{glMap.resize();renderMarkers();});
  $("mIn").onclick=()=>glMap&&glMap.zoomIn();
  $("mOut").onclick=()=>glMap&&glMap.zoomOut();
  $("mReset").onclick=()=>{
   state.cont="全部";
   if(glMap)glMap.flyTo({center:[20,20],zoom:1.35,speed:1.1});
   renderMapStage();renderMarkers();
  };
 }catch(e){}
}
function renderMarkers(){
 if(!glMap)return;
 markers.forEach(m=>m.remove());markers=[];
 const list=window.COUNTRIES.filter(c=>state.cont==="全部"||c.ct===state.cont);
 const main=["cn","us","ru","sa","eu","de","gb","in","jp","au","br","af","kr","fr","tr"];
 list.forEach(c=>{
  const el=document.createElement("div");
  const cls=c.rk==="高"?"high":(c.rk==="中低"||c.rk==="中"?"mid":"low");
  el.className="pt "+cls+(c.id===state.country?" sel":"");
  const showLb=(state.cont!=="全部")||main.includes(c.id);
  el.innerHTML='<div class="dot"></div>'+(showLb?'<div class="lb">'+c.n+'</div>':"");
  el.onclick=(e)=>{
   e.stopPropagation();state.country=c.id;syncURL();renderMarkers();renderMapPanel();countryDrawer(c);
  };
  markers.push(new maplibregl.Marker({element:el,anchor:"center"}).setLngLat(c.ll).addTo(glMap));
 });
}
function flyCont(){
 if(!glMap)return;
 const cc=(window.CONT_CENTER&&window.CONT_CENTER[state.cont])||[20,20,1.35];
 glMap.flyTo({center:[cc[0],cc[1]],zoom:cc[2],speed:1.1});
}
function renderMapStage(){
 const cr=$("contRow"),lr=$("layerRow"),hint=$("mapHint"),ab=$("arcBtn");
 cr.innerHTML=(window.CONTS||["全部","亚洲","欧洲","北美","南美","中东","大洋洲","非洲"]).map(c=>'<button class="tag '+(state.cont===c?"on":"")+'" data-cont="'+c+'">'+c+'</button>').join("");
 lr.innerHTML=["地缘","宏观","商品","股市","期货","咽喉"].map(l=>'<button class="tag '+(state.layer===l?"on":"")+'" data-layer="'+l+'">'+l+'</button>').join("");
 hint.textContent=state.cont==="全部"?"先选洲，再点国":(state.cont+" · 点国家看档案");
 ab.textContent=state.arcs?"传导线:开":"传导线:关";
 ab.className="tag"+(state.arcs?" on":"");
 cr.querySelectorAll("[data-cont]").forEach(b=>b.onclick=()=>{
  state.cont=b.dataset.cont;renderMapStage();if(glMap){flyCont();renderMarkers();}
 });
 lr.querySelectorAll("[data-layer]").forEach(b=>b.onclick=()=>{
  state.layer=b.dataset.layer;renderMapStage();
  openD("图层口径 · "+state.layer,'<div class="line">当前图层：<span class="c">'+state.layer+'</span><br><br>说明：地图上的点按国家档案展示；传导线目前为框架示意线，后续可接真实贸易/航运/资金流数据。</div>');
 });
 ab.onclick=()=>{state.arcs=!state.arcs;renderMapStage();};
 renderMapPanel();
}
function renderMapPanel(){
 const c=window.COUNTRIES.find(x=>x.id===state.country)||window.COUNTRIES[0];
 const list=window.COUNTRIES.filter(x=>state.cont==="全部"||x.ct===state.cont);
 $("mapPanel").innerHTML=
  '<div class="hud"><div class="sub">'+(state.cont==="全部"?"全部国家":state.cont)+' · 共 '+list.length+' 国</div>'+
  '<div class="row" style="margin-top:8px">'+list.slice(0,26).map(x=>'<button class="tag '+(x.id===state.country?"on":"")+'" data-cc="'+x.id+'">'+x.n+'</button>').join("")+'</div></div>'+
  '<div class="hud"><div class="row"><span class="tag on">'+c.n+'</span><span class="tag">'+c.ct+'</span><span class="tag">'+c.sc+'</span><span class="tag" style="border-color:#d6a44c">风险 '+c.rk+'</span></div>'+
  '<div class="line k" style="margin-top:6px">'+c.br+'</div>'+
  '<div class="line" style="margin-top:5px">地缘/咽喉：<span class="y">'+(c.geo||"待补充")+'</span></div>'+
  '<button class="tag on" id="open-country" style="margin-top:9px">点开全部档案</button></div>';
 $("mapPanel").querySelectorAll("[data-cc]").forEach(b=>b.onclick=()=>{
  state.country=b.dataset.cc;syncURL();renderMarkers();renderMapPanel();
  countryDrawer(window.COUNTRIES.find(x=>x.id===state.country));
 });
 const oc=$("open-country");if(oc)oc.onclick=()=>countryDrawer(c);
}
function countryDrawer(c){
 const items=[["政经概览",c.mc],["关键行业",c.ind],["核心公司",c.co],["核心商品",c.cm],["地缘与咽喉",c.geo]];
 if(c.st)items.push(["股市",c.st]);
 if(c.fu)items.push(["期货",c.fu]);
 let h='<div class="row"><span class="tag on">'+c.n+'</span><span class="tag">'+c.sc+'</span><span class="tag" style="border-color:#d55d50">风险 '+c.rk+'</span></div>'+
  '<div class="line k" style="margin-top:8px">'+c.br+'</div>';
 h+=items.map((x,i)=>'<div class="acc '+(i===0?"open":"")+'"><div class="acc-h" data-acc>'+x[0]+'<span class="arrow">›</span></div><div class="acc-b"><div class="line">'+(x[1]||"待补充")+'</div></div></div>').join("");
 if(c.hi&&c.hi.length){
  h+='<div class="acc"><div class="acc-h" data-acc>历史政治经济环境（20世纪至今）<span class="arrow">›</span></div><div class="acc-b">'+
   c.hi.map(x=>'<div class="card"><div class="title">'+(x[0]||"")+' · '+(x[1]||"")+'</div><div class="k">'+(x[2]||"")+' → '+(x[3]||"")+'</div></div>').join("")+
   '</div></div>';
 }else{
  h+='<div class="acc"><div class="acc-h" data-acc>历史政治经济环境（20世纪至今）<span class="arrow">›</span></div><div class="acc-b"><div class="line k">当前精简数据未包含该国历史分期，可到知识库补充。</div></div></div>';
 }
 h+='<button class="tag on" id="c-save" style="margin-top:8px">保存国家观察</button>';
 openD(c.n+" · 全部档案",h);
 dBody.querySelectorAll("[data-acc]").forEach(el=>el.onclick=()=>el.parentElement.classList.toggle("open"));
 const b=$("c-save");if(b)b.onclick=()=>{saveRev("国家观察："+c.n+" · "+c.sc);openD("已保存",'<div class="line">已写入复盘</div>');};
}

/* ========== 共用 ========== */
function renderKG(){
 const ns=window.KG.nodes,es=window.KG.edges,map={};
 ns.forEach(n=>map[n.id]=n);
 return '<svg viewBox="0 0 620 440" style="width:100%;height:320px;background:rgba(10,14,12,.55);border-radius:6px;border:1px solid rgba(201,169,110,.2)">'+
  es.map(e=>{
   const A=map[e[0]],B=map[e[1]];
   return '<line x1="'+A.x+'" y1="'+A.y+'" x2="'+B.x+'" y2="'+B.y+'" stroke="rgba(201,169,110,.42)" stroke-width="1.2" stroke-dasharray="4 3"/><text x="'+((A.x+B.x)/2)+'" y="'+((A.y+B.y)/2-4)+'" fill="#a48b5d" font-size="9">'+e[2]+'</text>';
  }).join("")+
  ns.map(n=>'<g class="kg-node" data-kg="'+n.id+'"><circle cx="'+n.x+'" cy="'+n.y+'" r="20" fill="rgba(201,169,110,.18)" stroke="#c9a96e" stroke-width="1.5"/><text x="'+n.x+'" y="'+(n.y+4)+'" text-anchor="middle" fill="#f0d9a8" font-size="9.5">'+n.n+'</text></g>').join("")+
  '</svg>';
}
function matchStrat(s){
 if(s.geoRisk>=75&&s.inflation>=60)return "危机避险策略";
 if(s.inflation>=66&&s.growth<=52)return "滞胀配置策略";
 if(s.rate>=68&&s.liquidity<=48)return "紧缩现金策略";
 if(s.growth<=36&&s.inflation<=44)return "通缩防御策略";
 if(s.growth>=62&&s.inflation>=60)return "过热调仓策略";
 if(s.growth>=60&&s.risk>=55)return "增长进攻策略";
 if(s.liquidity>=65&&s.risk>=50)return "政策托底策略";
 if(s.growth>=50&&s.risk>=55)return "复苏周期策略";
 return "过渡均衡策略";
}
function histState(h){
 const y=h.y;
 if(y<=1929)return{growth:30,inflation:20,rate:50,liquidity:20,risk:20,geoRisk:50};
 if(y<=1971)return{growth:55,inflation:40,rate:40,liquidity:45,risk:55,geoRisk:45};
 if(y<=1979)return{growth:45,inflation:85,rate:70,liquidity:35,risk:35,geoRisk:65};
 if(y<=1997)return{growth:55,inflation:45,rate:50,liquidity:55,risk:50,geoRisk:40};
 if(y<=2008)return{growth:60,inflation:55,rate:55,liquidity:60,risk:65,geoRisk:50};
 if(y<=2020)return{growth:35,inflation:30,rate:25,liquidity:80,risk:45,geoRisk:50};
 return{growth:55,inflation:68,rate:72,liquidity:45,risk:62,geoRisk:70};
}
function ripplePreset(r){
 const s=Object.assign({},window.SIM_BASE,{log:[]});
 const txt=(r.name||"")+(r.type||"");
 if(/地缘|冲突|制裁|关税|战争/.test(txt)){s.geoRisk=85;s.inflation=76;s.risk=42;s.growth=50;}
 else if(/加息|紧缩/.test(txt)){s.rate=85;s.inflation=60;s.growth=46;s.risk=45;}
 else if(/降息|宽松|QE/.test(txt)){s.rate=40;s.liquidity=70;s.risk=68;s.growth=60;}
 else if(/违约|信用|破产|丑闻|断供/.test(txt)){s.growth=40;s.risk=38;s.liquidity=35;s.inflation=52;}
 else if(/AI|资本开支|芯片/.test(txt)){s.growth=68;s.inflation=58;s.risk=70;s.liquidity=60;}
 return s;
}

/* ========== 页面渲染 ========== */
function renderView(){
 const tab=state.tab;

 if(tab==="更多"){
  view.innerHTML=
   '<div class="hud"><div class="sub">'+I.more+' MODULES · 二级模块</div>'+
   '<div class="line k" style="margin-bottom:8px">低频入口收进这里，底部保持清爽</div>'+
   MORE_ITEMS.map(m=>'<div class="card" data-more="'+m+'"><div class="row"><span class="title">'+m+'</span><span style="flex:1"></span><span class="k">进入 ›</span></div></div>').join("")+
   '</div>'+
   '<div class="hud"><div class="sub">STATUS · 当前口径</div><div class="line">定位：情景推演 / 框架对照终端，非实时行情报价器。<br>实时行情：仅 BTC/ETH 尝试 Binance 实时；其余为模拟快照/演示基准。</div></div>';
  view.querySelectorAll("[data-more]").forEach(el=>el.onclick=()=>{state.tab=el.dataset.more;render();});
  return;
 }

 if(tab==="态势"){
  view.innerHTML=
   '<div class="hud"><div class="sub">'+I.pulse+' GLOBAL PULSE · 六维仪表盘</div>'+
   '<div class="row" style="margin-top:8px">'+
    '<button class="tag" data-flow="地缘 高" style="border-color:#d55d50">地缘 高</button>'+
    '<button class="tag" data-flow="通胀 中高" style="border-color:#d6a44c">通胀 中高</button>'+
    '<button class="tag" data-flow="信用 中" style="border-color:#d6a44c">信用 中</button>'+
    '<button class="tag" data-flow="流动性 正常" style="border-color:#69a98f">流动性 正常</button>'+
    '<button class="tag" data-flow="风险偏好 中" style="border-color:#d6a44c">风险偏好 中</button>'+
   '</div>'+
   '<div class="line k" style="margin-top:8px">点击维度可联动蝴蝶效应/历史对照（口径：演示基准值）</div></div>'+
   '<div class="hud"><div class="sub">'+I.pulse+' CORE INDICATORS</div><div class="grid2" style="margin-top:8px">'+
   window.INDICS.map(x=>'<div class="card" data-ind="'+x.id+'" style="margin:0"><div class="row"><span class="title">'+x.n+'</span><span style="flex:1"></span><span class="c">'+x.v+'</span></div><div class="k" style="font-size:10px">'+x.t+'</div></div>').join("")+
   '</div></div>'+
   '<div class="hud"><div class="sub">'+I.hist+' MACRO CALENDAR</div>'+
   window.CALENDAR.map((x,i)=>'<div class="card" data-cal="'+i+'"><div class="row"><span class="c">'+x.d+'</span><span class="title">'+x.t+'</span></div><div class="k">'+x.e+'</div></div>').join("")+
   '</div>'+
   '<div class="hud"><div class="sub">'+I.sim+' HOT EVENTS</div>'+
   [["中东冲突升级","高","地缘升级"],["美联储利率路径","中高","加息"],["关税与供应链重构","中","加征关税"]].map(e=>'<div class="card" data-hot="'+e[0]+'" data-sim="'+e[2]+'"><div class="row"><span class="title">'+e[0]+'</span><span style="flex:1"></span><span class="r">['+e[1]+']</span></div></div>').join("")+
   '</div>';
  view.querySelectorAll("[data-flow]").forEach(el=>el.onclick=()=>{
   const v=el.dataset.flow;
   if(v.includes("地缘")){state.tab="蝴蝶效应";state.ripType="国家";state.ripIdx=0;render();}
   else if(v.includes("通胀")){state.tab="蝴蝶效应";state.ripType="商品";state.ripIdx=1;render();}
   else {state.tab="历史";state.histIdx=window.HIST.length-1;render();}
  });
  view.querySelectorAll("[data-ind]").forEach(el=>el.onclick=()=>{
   const x=window.INDICS.find(i=>i.id===el.dataset.ind);
   openD(x.n,'<div class="line">当前：'+x.v+'（'+x.t+'）<br><br>口径：演示基准值<br><br>含义：'+x.c+'<br><br>影响：<span class="y">'+x.l+'</span></div>');
  });
  view.querySelectorAll("[data-cal]").forEach(el=>el.onclick=()=>{
   const x=window.CALENDAR[+el.dataset.cal];
   openD(x.t,'<div class="line">时间：'+x.d+'<br>'+x.e+'<br><br>推演路径：'+x.r+'<br><br><button class="tag on" onclick="window.__goSim(\'地缘升级\')">去推演</button></div>');
  });
  view.querySelectorAll("[data-hot]").forEach(el=>el.onclick=()=>{
   openD(el.dataset.hot,'<div class="line">起因 → 传导链 → 受益/承压 → 匹配策略<br><br><button class="tag on" onclick="window.__goSim(\''+el.dataset.sim+'\')">去推演</button></div>');
  });
  return;
 }

 if(tab==="蝴蝶效应"){
  const types=["国家","公司","行业","商品","人","事件"];
  const list=window.RIPPLES.filter(r=>r.type===state.ripType);
  if(!list[state.ripIdx])state.ripIdx=0;
  const r=list[state.ripIdx]||window.RIPPLES[0];
  view.innerHTML=
   '<div class="hud"><div class="sub">'+I.rip+' 蝴蝶效应 · 实体因果传导</div>'+
   '<div class="row" style="margin-top:7px">'+types.map(t=>'<button class="tag '+(state.ripType===t?"on":"")+'" data-rt="'+t+'">'+t+'</button>').join("")+'</div>'+
   '<div class="row" style="margin-top:6px">'+list.map((x,i)=>'<button class="tag '+(state.ripIdx===i?"on":"")+'" data-ri="'+i+'">'+x.name+'</button>').join("")+'</div>'+
   '<div class="row" style="margin-top:7px"><input id="ripIn" value="'+state.ripCustom+'" placeholder="输入人/公司/行业/事件" style="flex:1;background:#0c100e;border:1px solid rgba(201,169,110,.35);border-radius:5px;padding:7px 8px;color:#e6dfc8;font-size:11.5px"/><button class="tag on" id="ripGo">生成</button></div></div>'+
   '<div class="hud"><div class="row"><span class="title">'+r.name+'</span><span class="tag on">'+r.type+'</span></div>'+
   '<div class="line" style="margin-top:8px">产业链(货)：<span class="c">'+r.ch.货+'</span></div>'+
   '<div class="line">资金链(钱)：<span class="c">'+r.ch.钱+'</span></div>'+
   '<div class="line">政治链(权)：<span class="c">'+r.ch.权+'</span></div>'+
   '<div class="line">情绪链(心)：<span class="c">'+r.ch.心+'</span></div>'+
   '<div class="grid2" style="margin-top:8px">'+
    '<div class="card" style="margin:0"><div class="title">短期 1~3月</div><div class="line g">受益：'+r.win+'</div><div class="line r">承压：'+r.lose+'</div></div>'+
    '<div class="card" style="margin:0"><div class="title">中期 6~12月</div><div class="line">逻辑可能反转：关注政策反应、估值消化与盈利修复</div></div>'+
   '</div>'+
   '<div class="card" id="ripHist" style="margin-top:8px"><div class="row"><span class="title">历史对照：'+r.hist+'</span><span style="flex:1"></span><span class="k">点击对比差异 ›</span></div></div>'+
   '<div class="line" style="margin-top:4px">匹配策略：<span class="y">'+r.st+'</span></div>'+
   '<div class="row" style="margin-top:9px"><button class="tag on" id="rip-save">保存复盘</button><button class="tag" id="rip-sim">带入推演沙盘</button></div></div>';
  view.querySelectorAll("[data-rt]").forEach(b=>b.onclick=()=>{state.ripType=b.dataset.rt;state.ripIdx=0;render();});
  view.querySelectorAll("[data-ri]").forEach(b=>b.onclick=()=>{state.ripIdx=+b.dataset.ri;render();});
  const inp=$("ripIn");if(inp)inp.oninput=e=>state.ripCustom=e.target.value;
  const go=$("ripGo");if(go)go.onclick=()=>{
   const name=(state.ripCustom||"").trim();if(!name)return;
   window.RIPPLES.unshift({type:state.ripType,name:name,ch:{货:"上游供给/库存→中游制造→下游消费→价格",钱:"信用/利差→融资→现金流→估值",权:"政策/监管/地缘→行业格局",心:"舆论/预期→风险偏好→自我实现"},win:"替代/受益方/现金",lose:"直接暴露/高杠杆",hist:"待匹配（可对照2008/2022）",st:"过渡均衡策略"});
   state.ripIdx=0;state.ripCustom="";saveRev("蝴蝶效应生成："+name);render();
  };
  const rh=$("ripHist");if(rh)rh.onclick=()=>{
   openD("历史对照 · "+r.hist,'<div class="line">对比要点：<br>1. 初始冲击类型（供给/需求/信用/政策）<br>2. 政策空间与反应速度<br>3. 杠杆与估值起点<br>4. 传导时滞与市场定价程度<br><br>当前事件：'+r.name+'</div>');
  };
  const rs=$("rip-save");if(rs)rs.onclick=()=>{saveRev("蝴蝶效应："+r.name+" → "+r.st);openD("已保存",'<div class="line">已写入复盘</div>');};
  const rsim=$("rip-sim");if(rsim)rsim.onclick=()=>{
   state.sim=ripplePreset(r);state.sim.step=1;
   state.sim.log=[{t:new Date().toLocaleTimeString("zh-CN",{hour12:false}),n:"带入事件："+r.name,ch:"按事件特征预设六维初始值",w:r.win,l:r.lose,st:r.st}];
   state.tab="推演";state.simMode="sandbox";render();
  };
  return;
 }

 if(tab==="推演"){
  if(state.simMode==="step"){
   const v=window.SIM_IMPACTS.find(x=>x.n===state.simVar)||window.SIM_IMPACTS[0],st=state.simStep;
   let html=
    '<div class="hud"><div class="sub">'+I.sim+' GUIDED SIM · 分步推演</div><div class="row" style="margin-top:7px">'+
    window.SIM_IMPACTS.map(k=>'<button class="tag '+(state.simVar===k.n?"on":"")+'" data-sv="'+k.n+'">'+k.n+'</button>').join("")+
    '</div><div class="line c" style="margin-top:8px">当前冲击：'+state.simVar+' · '+v.d+'</div><button class="tag" id="mode-toggle" style="margin-top:8px">切回政策沙盘</button></div>'+
    '<div class="hud"><div class="sub">STEP '+st+' / 4</div>';
   if(st===1){
    html+='<div class="line">① 先自己选传导节点（至少选2个）</div><div class="row" style="margin-top:7px">'+
     ["利率↑","折现率↑","估值↓","美元↑","信用收缩","能源↑","通胀↑","运价↑","避险↑","成长承压","库存↑","价格↑","利差↑","融资缩","需求↓","政策转向","流动性↑","偏好↑","盈利↑","订单↑","地缘风险↑","关税↑","供给受限","风险偏好↓"].map(n=>'<button class="tag '+(state.simPicked.includes(n)?"on":"")+'" data-pick="'+n+'">'+n+'</button>').join("")+
     '</div><button class="tag on" id="sim-next" style="margin-top:9px">下一步：对照系统链</button>';
   }
   if(st===2){
    html+='<div class="line c">② 系统链对照</div><div class="line" style="margin-top:5px">'+v.ch.join(" → ")+'</div><div class="line k" style="margin-top:6px">你选的：'+(state.simPicked.length?state.simPicked.join(" → "):"（未选，直接看参考）")+'</div><div class="row" style="margin-top:9px"><button class="tag" id="sim-prev">上一步</button><button class="tag on" id="sim-next">下一步：受益/承压</button></div>';
   }
   if(st===3){
    html+='<div class="line g">③ 受益：'+v.w.join(" / ")+'</div><div class="line r" style="margin-top:4px">承压：'+v.l.join(" / ")+'</div><div class="line k" style="margin-top:5px">时间窗口：短期 1~3 月冲击最大，中期看政策/盈利反转</div><div class="row" style="margin-top:9px"><button class="tag" id="sim-prev">上一步</button><button class="tag on" id="sim-next">下一步：匹配策略</button></div>';
   }
   if(st===4){
    html+='<div class="line y">④ 匹配策略：'+v.st+'</div><div class="card" style="margin-top:8px" onclick="window.__showCF()"><div class="row"><span class="title">反事实/二阶传导</span><span style="flex:1"></span><span class="k">点击拆解 ›</span></div></div><div class="row" style="margin-top:8px"><button class="tag" id="sim-prev">上一步</button><button class="tag on" id="sim-save">保存到复盘</button><button class="tag" id="sim-reset">重来</button></div>';
   }
   html+='</div>';
   view.innerHTML=html;
   const mt=$("mode-toggle");if(mt)mt.onclick=()=>{state.simMode="sandbox";render();};
   view.querySelectorAll("[data-sv]").forEach(el=>el.onclick=()=>{state.simVar=el.dataset.sv;state.simStep=1;state.simPicked=[];render();});
   view.querySelectorAll("[data-pick]").forEach(el=>el.onclick=()=>{const n=el.dataset.pick;state.simPicked=state.simPicked.includes(n)?state.simPicked.filter(x=>x!==n):[...state.simPicked,n];render();});
   const nx=$("sim-next");if(nx)nx.onclick=()=>{if(state.simStep===1&&state.simPicked.length<2){openD("提示",'<div class="line">请先选至少2个节点。<br><br><button class="tag on" onclick="window.__forceNext()">直接看参考</button></div>');return;}state.simStep++;render();};
   const pv=$("sim-prev");if(pv)pv.onclick=()=>{state.simStep=Math.max(1,state.simStep-1);render();};
   const ss=$("sim-save");if(ss)ss.onclick=()=>{saveRev("推演："+state.simVar+" → "+v.st);openD("已保存复盘",'<div class="line">已保存</div>');};
   const sr=$("sim-reset");if(sr)sr.onclick=()=>{state.simStep=1;state.simPicked=[];render();};
   return;
  }

  const s=state.sim,clamp=v=>Math.max(0,Math.min(100,v));
  const bar=(key,lb,val,c)=>'<div class="bar-wrap"><div class="bar-head"><span class="k">'+lb+'（可点按微调）</span><span class="c">'+val+'</span></div><input type="range" min="0" max="100" value="'+val+'" data-slider="'+key+'"/><div class="bar-bg"><div class="bar-fg" style="width:'+val+'%;background:'+c+'"></div></div></div>';
  const matched=matchStrat(s);
  const taylor=(1+2+0.5*((s.inflation-50)/10)+0.5*((50-s.growth)/10)).toFixed(1);
  view.innerHTML=
   '<div class="hud"><div class="sub">'+I.sim+' POLICY SANDBOX · 专业策略沙盘</div>'+
   '<div class="line k" style="margin-top:4px">模型口径：教学简化版（IS/菲利普斯/适应性预期）；拖动或点按下方滑条实时联动</div>'+
   '<div style="margin-top:9px">'+
    bar("growth","增长",s.growth,"#69a98f")+
    bar("inflation","通胀",s.inflation,"#d6a44c")+
    bar("rate","利率/紧缩",s.rate,"#d55d50")+
    bar("liquidity","流动性",s.liquidity,"#e6c88f")+
    bar("risk","风险偏好",s.risk,"#a596d6")+
    bar("geoRisk","地缘风险",s.geoRisk,"#e05a4f")+
   '</div>'+
   '<div class="row" style="margin-top:6px"><span class="tag on">回合 '+s.step+'</span><span class="tag" style="border-color:#d6a44c">匹配：'+matched+'</span><button class="tag" id="mode-toggle">分步训练</button><button class="tag" id="sim-reset">重置</button></div>'+
   '<div class="line k" style="margin-top:6px">泰勒名义政策利率参考 ≈ '+taylor+'%（假设 r*=1%、π*=2%、缺口系数 0.5/0.5）</div></div>'+
   '<div class="hud"><div class="sub">SCENARIOS · 情景树/多主体/反事实</div>'+
   '<div class="card" onclick="window.__showSC()"><div class="row"><span class="title">三情景概率树</span><span style="flex:1"></span><span class="k">展开 ›</span></div></div>'+
   '<div class="card" onclick="window.__showCF()"><div class="row"><span class="title">反事实与二阶传导</span><span style="flex:1"></span><span class="k">展开 ›</span></div></div>'+
   '<div class="line k">主体博弈：央行(通胀/信誉) · 政府(增长/就业) · 企业(成本/现金流) · 外资(风险/汇率) · 民众(物价)</div></div>'+
   '<div class="hud"><div class="sub">ACTIONS · 政策与外交工具</div>'+
   ["货币","财政","地缘外交"].map(g=>'<div class="line k" style="margin-top:7px">'+g+'</div><div class="row" style="margin-top:5px">'+window.SIM_ACTS.filter(a=>a.g===g).map((a,i)=>'<button class="tag" data-act="'+g+'_'+i+'">'+a.n+'</button>').join("")+'</div>').join("")+'</div>'+
   (s.log.length?'<div class="hud"><div class="sub">LOG</div>'+s.log.slice(0,6).map(l=>'<div class="line" style="margin-top:6px"><span class="k">'+l.t+'</span> <span class="c">'+l.n+'</span> → '+l.ch+'<br>受益：<span class="g">'+l.w+'</span> · 承压：<span class="r">'+l.l+'</span> · 策略：<span class="y">'+l.st+'</span></div>').join("")+'</div>':"");
  view.querySelectorAll("[data-slider]").forEach(inp=>{
   inp.oninput=()=>{state.sim[inp.dataset.slider]=+inp.value;render();};
  });
  const mt=$("mode-toggle");if(mt)mt.onclick=()=>{state.simMode="step";state.simStep=1;state.simPicked=[];render();};
  const sr=$("sim-reset");if(sr)sr.onclick=()=>{state.sim=Object.assign({},window.SIM_BASE,{log:[]});render();};
  view.querySelectorAll("[data-act]").forEach(el=>el.onclick=()=>{
   const p=el.dataset.act.split("_"),g=p[0],idx=+p[1];
   const a=window.SIM_ACTS.filter(x=>x.g===g)[idx];
   Object.keys(a.e).forEach(k=>state.sim[k]=clamp(state.sim[k]+a.e[k]));
   state.sim.step++;
   const st=matchStrat(state.sim);
   state.sim.log.unshift({t:new Date().toLocaleTimeString("zh-CN",{hour12:false}),n:a.n,ch:a.ch,w:a.w,l:a.l,st:st});
   state.sim.log=state.sim.log.slice(0,10);
   saveRev("沙盘回合"+state.sim.step+"："+a.n+" → "+st);
   render();
  });
  return;
 }

 if(tab==="策略"){
  view.innerHTML='<div class="hud"><div class="sub">'+I.strat+' MACRO STRATEGY · 宏观策略</div>'+
   window.STRATS.map(o=>'<div class="card" data-strat="'+o.n+'"><div class="row"><span class="title">'+o.n+'</span><span style="flex:1"></span><span class="y">['+o.r+']</span><span class="k">展开 ›</span></div><div class="line k" style="margin-top:3px">'+o.su+'</div></div>').join("")+
   '</div><div class="hud"><div class="sub">RISK DISCIPLINE · 仓位与风控</div><div class="line">单品种上限 / 相关性控制 / 现金底线 / 最大回撤 / 止损止盈 / 切换纪律</div></div>';
  view.querySelectorAll("[data-strat]").forEach(el=>el.onclick=()=>{
   const o=window.STRATS.find(x=>x.n===el.dataset.strat);
   openD(o.n,'<div class="line">风险：'+o.r+'<br>配置：<span class="g">'+o.su+'</span><br>回避：<span class="r">'+o.av+'</span><br>仓位：'+o.po+'<br>对冲：'+o.hd+'<br>逻辑：'+o.lg+'<br>触发：'+o.tr+'<br>失效：'+o.iv+'<br>切换：'+o.sw+'<br>误区：'+o.ms+'<br>历史：'+o.hi+'</div>');
  });
  return;
 }

 if(tab==="历史"){
  const h=window.HIST[state.histIdx]||window.HIST[0];
  const hs=histState(h);
  const cur=window.SIM_BASE;
  const cmp=(lb,a,b)=>'<div class="line">'+lb+'：历史 <span class="c">'+a+'</span> vs 当前 <span class="y">'+b+'</span></div>';
  view.innerHTML='<div class="hud"><div class="sub">'+I.hist+' 20TH CENTURY → NOW</div>'+
   '<input type="range" min="0" max="'+(window.HIST.length-1)+'" value="'+state.histIdx+'" id="tl"/>'+
   '<div class="row" style="justify-content:space-between"><span class="c">'+h.y+' · '+h.e+'</span><span class="tag">'+h.o+'</span></div>'+
   '<div class="title" style="margin-top:7px">'+h.t+'</div><div class="line" style="margin-top:5px">'+h.c+'</div>'+
   '<div class="line k" style="margin-top:5px">表现：'+h.m+' · 政策：'+h.p+' · 差异：'+h.d+' · 启示：'+h.l+'</div>'+
   '<div style="margin-top:8px;border-top:1px solid rgba(201,169,110,.15);padding-top:6px">'+
    cmp("增长",hs.growth,cur.growth)+cmp("通胀",hs.inflation,cur.inflation)+cmp("地缘风险",hs.geoRisk,cur.geoRisk)+
   '</div>'+
   '<div class="row" style="margin-top:9px"><button class="tag on" id="hist-sim">带入沙盘对比</button></div></div>'+
   '<div class="hud"><div class="sub">ALL EVENTS · 1900—至今</div>'+
   window.HIST.map((x,i)=>'<div class="card" data-hi="'+i+'" style="'+(i===state.histIdx?"border-color:#c9a96e":"")+'"><div class="row"><span class="c">'+x.y+'</span><span class="title">'+x.t+'</span><span style="flex:1"></span><span class="k">'+x.e+'</span></div></div>').join("")+'</div>';
  const tl=$("tl");if(tl)tl.oninput=e=>{state.histIdx=+e.target.value;render();};
  view.querySelectorAll("[data-hi]").forEach(el=>el.onclick=()=>{state.histIdx=+el.dataset.hi;render();});
  const hsim=$("hist-sim");if(hsim)hsim.onclick=()=>{
   state.sim=Object.assign({},histState(h),{step:1,log:[{t:new Date().toLocaleTimeString("zh-CN",{hour12:false}),n:"带入历史："+h.y+" "+h.t,ch:h.c,w:h.m,l:"—",st:matchStrat(histState(h))}]});
   state.tab="推演";state.simMode="sandbox";render();
  };
  return;
 }

 if(tab==="训练"){
  view.innerHTML='<div class="hud"><div class="sub">'+I.train+' KNOWLEDGE GRAPH · 巴菲特式图谱</div>'+renderKG()+'<div class="line k" style="margin-top:6px">点节点：定义/原则/案例/关联/去推演</div></div>'+
   '<div class="hud"><div class="sub">'+I.train+' PRO TRAINING</div>'+
   ["红队反方：写反方观点与证伪条件","概率校准：给置信度并统计命中率","费米估算：给量级判断","每日一题：加息→成长股怎么走？","情景识别：通胀高+增长弱=？","策略匹配：地缘升级=？","错题本：过早抄底"].map(x=>'<div class="card">'+x+'</div>').join("")+'</div>'+
   '<div class="hud"><div class="sub">CONCEPTS · 概念卡</div>'+window.CONCEPTS.map(c=>'<div class="card" data-con="'+c.n+'"><div class="title">'+c.n+'</div><div class="k">'+c.d+'</div></div>').join("")+'</div>'+
   '<div class="hud"><div class="sub">TRAPS · 认知陷阱</div>'+window.TRAPS.map(t=>'<div class="line">• '+t+'</div>').join("")+'</div>';
  view.querySelectorAll("[data-kg]").forEach(el=>el.onclick=()=>{
   const k=window.KG.nodes.find(x=>x.id===el.dataset.kg);
   openD("图谱 · "+k.n,'<div class="line">定义：'+k.def+'<br><br>原则/关联：<span class="c">'+k.rel+'</span><br><br>历史案例：'+k.hi+'<br><br><button class="tag on" onclick="window.__goSim(\'政策宽松\')">去推演</button></div>');
  });
  view.querySelectorAll("[data-con]").forEach(el=>el.onclick=()=>{
   const c=window.CONCEPTS.find(x=>x.n===el.dataset.con);
   openD(c.n,'<div class="line">'+c.d+'<br><br>历史/案例：'+c.h+'</div>');
  });
  return;
 }

 if(tab==="复盘"){
  view.innerHTML='<div class="hud"><div class="sub">'+I.rev+' REVIEW · 预测日志</div>'+
   '<div class="line">定位：判断/决策/对策记录与校准；本地保存</div>'+
   '<div class="row" style="margin-top:8px"><button class="tag on" id="add-rev">+ 新增判断</button><button class="tag" id="exp-rev">导出</button><button class="tag" id="imp-rev">导入</button></div></div>'+
   (state.reviews.length?state.reviews.map(r=>'<div class="hud"><div class="k">'+r.time+'</div><div class="line">'+r.txt+'</div></div>').join(""):'<div class="hud"><div class="line k">暂无记录，推演或看国家时可保存</div></div>');
  const ar=$("add-rev");if(ar)ar.onclick=()=>{const t=prompt("输入判断/决策/对策 + 置信度/验证条件：");if(t){saveRev(t);render();}};
  const ex=$("exp-rev");if(ex)ex.onclick=exportData;
  const im=$("imp-rev");if(im)im.onclick=importData;
  return;
 }

 if(tab==="市场"){
  const heat=arr=>'<div class="heat">'+arr.map(x=>'<div class="hbox" data-mk="'+x.n+'" style="flex:'+x.sz+' 1 '+Math.max(74,x.sz*7)+'px;min-width:86px;background:'+(x.chg>=0?"rgba(105,169,143,.58)":"rgba(213,93,80,.58)")+'"><div class="hn">'+x.n+'</div><div class="hv">'+(x.chg>0?"+":"")+x.chg+'%</div></div>').join("")+'</div>';
  view.innerHTML='<div class="hud"><div class="sub">'+I.mkt+' STOCK HEATMAP</div><div class="line k">颜色=模拟涨跌，仅演示框架</div>'+heat(window.MARKET.stock)+'</div><div class="hud"><div class="sub">'+I.mkt+' FUTURES HEATMAP</div>'+heat(window.MARKET.fut)+'</div>';
  view.querySelectorAll("[data-mk]").forEach(el=>el.onclick=()=>{
   const all=[...window.MARKET.stock,...window.MARKET.fut],x=all.find(a=>a.n===el.dataset.mk);
   if(x)openD(x.n+" · 市场档案",'<div class="line">'+(x.idx?("指数："+x.idx+"<br>"):("交易所："+x.ex+"<br>"))+'关键国家：'+x.cty+'<br>驱动：'+x.drv+'<br>传导：'+x.ch+'<br>受益：<span class="g">'+x.w+'</span><br>承压：<span class="r">'+x.l+'</span><br><br>专业盘面：'+x.pro+'</div>');
  });
  return;
 }

 if(tab==="知识库"){
  view.innerHTML='<div class="hud"><div class="sub">'+I.book+' ARCHIVE · 知识库</div>'+
   '<div class="row">'+["新变量","新历史","新国家","新公司","新商品","新策略","新题目"].map(x=>'<button class="tag" data-add="'+x+'">+ '+x+'</button>').join("")+'</div>'+
   '<div class="row" style="margin-top:8px"><button class="tag" id="exp-kb">导出备份</button><button class="tag" id="imp-kb">导入备份</button></div>'+
   '<div class="line k" style="margin-top:9px">已录入：国家 '+(window.COUNTRIES?window.COUNTRIES.length:0)+' / 历史 '+(window.HIST?window.HIST.length:0)+' / 策略 '+(window.STRATS?window.STRATS.length:0)+' / 自定义 '+state.customs.length+'</div></div>'+
   (state.customs.length?'<div class="hud"><div class="sub">CUSTOM · 自定义条目</div>'+state.customs.map(c=>'<div class="card"><div class="title">'+c.t+'</div><div class="k">'+c.v+'</div></div>').join("")+'</div>':"");
  view.querySelectorAll("[data-add]").forEach(el=>el.onclick=()=>{
   const t=prompt("输入"+el.dataset.add+"名称：");if(!t)return;
   state.customs.unshift({t:el.dataset.add+": "+t,v:new Date().toLocaleString()});
   state.customs=state.customs.slice(0,60);
   localStorage.setItem("bj_customs",JSON.stringify(state.customs));
   render();
  });
  const ex=$("exp-kb");if(ex)ex.onclick=exportData;
  const im=$("imp-kb");if(im)im.onclick=importData;
  return;
 }
}

window.__goSim=(k)=>{
 state.tab="推演";state.simMode="step";
 if(window.SIM_IMPACTS.some(x=>x.n===k))state.simVar=k;
 state.simStep=1;state.simPicked=[];closeD();render();
};
window.__forceNext=()=>{closeD();state.simStep=2;render();};
window.__showCF=()=>openD("反事实与二阶传导",'<div class="line">1. 若政策不出手：通胀预期脱锚，后期牺牲率上升<br>2. 若过度紧缩：信用收缩→衰退/银行久期风险<br>3. 二阶：政策转向→估值修复→信用扩张→盈利验证<br>4. 三阶：社会/政治反馈→监管/财政再反应</div>');
window.__showSC=()=>openD("三情景概率树",'<div class="line">基准(50%)：按当前六维匹配策略<br>乐观(25%)：增长回升+流动性改善<br>悲观(25%)：地缘/信用/通胀失控<br><br>验证指标：利差、油价、VIX、PMI、CPI</div>');

function render(){
 renderNav();
 if(state.tab==="地图"){
  view.style.display="none";mapStage.style.display="block";
  renderMapStage();
  setTimeout(()=>{initMap();if(glMap){glMap.resize();renderMarkers();}},60);
 }else{
  mapStage.style.display="none";view.style.display="block";
  renderView();
 }
 syncURL();
}
renderTicker();render();

setInterval(()=>{
 tick=tick.map(x=>[x[0],+(x[1]*(1+(Math.random()-.5)*.003)).toFixed(2),+(x[2]+(Math.random()-.5)*.15).toFixed(2)]);
 renderTicker();
},2000);

async function pullLive(){
 try{
  const r=await fetch("https://api.binance.com/api/v3/ticker/24hr?symbols="+encodeURIComponent(JSON.stringify(["BTCUSDT","ETHUSDT"])));
  if(!r.ok)return;
  const arr=await r.json();
  arr.forEach(a=>{
   const n=a.symbol==="BTCUSDT"?"BTC":"ETH",p=+a.lastPrice,c=+a.priceChangePercent;
   const i=tick.findIndex(x=>x[0]===n);
   if(i>=0)tick[i]=[n,+p.toFixed(2),+c.toFixed(2)];
  });
  if(!liveMarked){
   liveMarked=true;
   const b=$("liveBadge");
   if(b){b.textContent="实时·Binance(BTC/ETH) + 模拟快照";}
  }
  renderTicker();
 }catch(e){}
}
pullLive();setInterval(pullLive,15000);
})();
