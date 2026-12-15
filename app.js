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
 tab:readTab(),cont:"全部",country:qs.get("country")||"cn",
 layer:"地缘",arcs:true,histIdx:(window.HIST?window.HIST.length-1:0),
 ripType:"国家",ripIdx:0,ripCustom:"",
 simMode:"sandbox",simVar:"加息",simStep:1,simPicked:[],
 sim:Object.assign({},window.SIM_BASE,{log:[]}),
 reviews:JSON.parse(localStorage.getItem("bj_reviews")||"[]"),
 customs:JSON.parse(localStorage.getItem("bj_customs")||"[]"),
 revFilter:""
};
let tick=(window.TICKER||[]).map(x=>x.slice()),glMap=null,markers=[],liveMarked=false;

function openD(t,h){dTitle.textContent=t;dBody.innerHTML=h;mask.classList.add("open");drawer.classList.add("open");}
function closeD(){mask.classList.remove("open");drawer.classList.remove("open");}
function snap(){
 const L=window.BJ_LIVE||{};
 return {
  sim:Object.assign({},state.sim),
  live:{updated:L.updated||null,y10:L.ust?L.ust.y10:null,spread:L.ust?L.ust.spread:null,oil:L.cmd?L.cmd.oil:null,gold:L.cmd?L.cmd.gold:null,real:L.real,goil:L.goil,cuau:L.cuau}
 };
}
function saveRev(txt,type,tags){
 const meta=snap();
 state.reviews.unshift({id:Date.now(),txt:txt,time:new Date().toLocaleString(),type:type||"判断",tags:tags||[],meta:meta});
 state.reviews=state.reviews.slice(0,120);
 try{localStorage.setItem("bj_reviews",JSON.stringify(state.reviews));}catch(e){}
}
function syncURL(){
 try{
  const p=new URLSearchParams();p.set("tab",ID2KEY[state.tab]||"map");
  if(state.tab==="地图")p.set("country",state.country);
  history.replaceState(null,"","?"+p.toString());
 }catch(e){}
}
function exportData(){
 const d={reviews:state.reviews,customs:state.customs};
 openD("导出备份",'<div class="line">复制下方 JSON 保存：</div><textarea class="inp" style="height:170px;font-size:10.5px" readonly>'+JSON.stringify(d)+'</textarea>');
}
function importData(){
 openD("导入备份",'<div class="line">粘贴 JSON 后点导入</div><textarea id="impBox" class="inp" style="height:150px;font-size:10.5px"></textarea><button class="tag on" id="impBtn" style="margin-top:8px">导入</button>');
 setTimeout(()=>{const b=$("impBtn");if(!b)return;b.onclick=()=>{
  try{
   const d=JSON.parse($("impBox").value);
   if(d.reviews){state.reviews=d.reviews;localStorage.setItem("bj_reviews",JSON.stringify(d.reviews));}
   if(d.customs){state.customs=d.customs;localStorage.setItem("bj_customs",JSON.stringify(d.customs));}
   closeD();render();
  }catch(e){alert("JSON格式错误");}
 };},0);
}

function liveVals(){
 const L=window.BJ_LIVE||{};
 const c=L.cmd||{},u=L.ust||{};
 const fx=L.fx||{};
 const arr=[
  {id:"real",n:"实际利率",v:(L.real!=null?L.real:1.8)+"%",t:(L.real>=1.5?"偏高":"中性"),src:L.src&&L.src.ust?"实时":"模拟",c:"10Y收益率-2%通胀预期（框架代理）",l:"压制黄金/成长"},
  {id:"spread",n:"10Y-2Y利差",v:(u.spread!=null?u.spread:-0.2)+"%",t:(u.spread<0?"倒挂":"正常"),src:L.src&&L.src.ust?"实时":"模拟",c:"衰退预警/政策转松预期",l:"利好长债/防御"},
  {id:"credit",n:"信用利差",v:"420bp",t:"走阔",src:"模拟",c:"信用风险温度计",l:"利好国债/现金"},
  {id:"dxy",n:"美元指数",v:"104.5",t:"偏强",src:"模拟",c:"美元强→新兴/商品压力",l:"利好美元/出口"},
  {id:"vix",n:"VIX",v:"18.6",t:"中位",src:"模拟",c:"波动率",l:"中性"},
  {id:"oil",n:"原油",v:(c.oil!=null?c.oil:78.4).toFixed(1),t:"中高",src:L.src&&L.src.stooq?"实时":"模拟",c:"能源/通胀压力",l:"利好能源"},
  {id:"goil",n:"金油比",v:(L.goil!=null?L.goil:43),t:"偏高",src:L.src&&L.src.stooq?"实时":"模拟",c:"避险/衰退交易占优",l:"利好黄金"},
  {id:"cuau",n:"铜金比",v:(L.cuau!=null?L.cuau:4.9),t:"偏低",src:L.src&&L.src.stooq?"实时":"模拟",c:"增长弱/避险强",l:"利好黄金/防御"}
 ];
 return {arr,fx,L};
}
function renderTicker(){
 const L=window.BJ_LIVE||{};
 let items=tick.slice();
 if(L.src&&L.src.binance){
  const b=items.findIndex(x=>x[0]==="BTC");if(b>=0&&L.crypto.BTC)items[b]=["BTC",L.crypto.BTC,items[b][2]];
  const e=items.findIndex(x=>x[0]==="ETH");
 }
 if(L.src&&L.src.stooq){
  const o=items.findIndex(x=>x[0]==="原油");if(o>=0&&L.cmd.oil)items[o]=["原油",+L.cmd.oil.toFixed(2),items[o][2]];
  const g=items.findIndex(x=>x[0]==="黄金");if(g>=0&&L.cmd.gold)items[g]=["黄金",+L.cmd.gold.toFixed(2),items[g][2]];
 }
 ticker.innerHTML=[...items,...items].map(x=>'<span><span class="k">'+x[0]+'</span> <span class="c">'+x[1]+'</span> <span class="'+(x[2]>=0?"r":"g")+'">'+(x[2]>0?"+":"")+x[2]+'%</span></span>').join("");
 const bd=$("liveBadge");
 if(bd){
  const live=L.src&&(L.src.binance||L.src.stooq||L.src.fx||L.src.gdelt);
  bd.textContent=live?("实时缓存 "+(L.updated||"")):"模拟快照";
 }
 const ll=$("liveLine");
 if(ll){
  const s=L.src||{};
  ll.textContent="实时源："+(s.gdelt?"GDELT ":"" )+(s.fx?"Frankfurter ":"" )+(s.ust?"美债 ":"" )+(s.stooq?"Stooq ":"" )+(s.binance?"Binance ":"" )+(s.actions?"Actions":"")+(L.updated?" · 更新 "+L.updated:"");
 }
}
function renderNav(){
 nav.innerHTML=MAIN_TABS.map(t=>'<button class="'+(state.tab===t[0]||(t[0]==="更多"&&MORE_ITEMS.includes(state.tab))?"on":"")+'" data-tab="'+t[0]+'">'+I[t[1]]+'<span>'+t[0]+'</span></button>').join("");
 nav.querySelectorAll("button").forEach(b=>b.onclick=()=>{state.tab=b.dataset.tab;state.simStep=1;state.simPicked=[];render();});
}

/* 地图 */
function initMap(){
 if(typeof maplibregl==="undefined")return;
 if(glMap){setTimeout(()=>{glMap.resize();renderMarkers();},50);return;}
 try{
  glMap=new maplibregl.Map({container:"glMap",style:"https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json",center:[20,20],zoom:1.35,minZoom:.9,maxZoom:5,attributionControl:false,dragRotate:false,pitchWithRotate:false});
  if(glMap.touchZoomRotate)glMap.touchZoomRotate.disableRotation();
  glMap.on("load",()=>{glMap.resize();renderMarkers();});
  $("mIn").onclick=()=>glMap&&glMap.zoomIn();
  $("mOut").onclick=()=>glMap&&glMap.zoomOut();
  $("mReset").onclick=()=>{state.cont="全部";if(glMap)glMap.flyTo({center:[20,20],zoom:1.35,speed:1.1});renderMapStage();renderMarkers();};
 }catch(e){}
}
function renderMarkers(){
 if(!glMap)return;
 markers.forEach(m=>m.remove());markers=[];
 const L=window.BJ_LIVE||{},risk=L.risk||{};
 const list=window.COUNTRIES.filter(c=>state.cont==="全部"||c.ct===state.cont);
 const main=["cn","us","ru","sa","eu","de","gb","in","jp","au","br","af","kr","fr","tr"];
 list.forEach(c=>{
  const el=document.createElement("div");
  const cls=c.rk==="高"?"high":(c.rk==="中低"||c.rk==="中"?"mid":"low");
  el.className="pt "+cls+(c.id===state.country?" sel":"");
  const showLb=(state.cont!=="全部")||main.includes(c.id);
  const lv=risk[c.id]||0;
  el.innerHTML='<div class="dot"></div>'+(showLb?'<div class="lb">'+c.n+(lv?' <span class="lv">'+lv+'</span>':'')+'</div>':"");
  el.onclick=(e)=>{e.stopPropagation();state.country=c.id;syncURL();renderMarkers();renderMapPanel();countryDrawer(c);};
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
 lr.innerHTML=["地缘","实时","宏观","商品","股市","期货","咽喉"].map(l=>'<button class="tag '+(state.layer===l?"on":"")+'" data-layer="'+l+'">'+l+'</button>').join("");
 hint.textContent=state.cont==="全部"?"先选洲，再点国":(state.cont+" · 点国家看档案");
 ab.textContent=state.arcs?"传导线:开":"传导线:关";
 ab.className="tag"+(state.arcs?" on":"");
 cr.querySelectorAll("[data-cont]").forEach(b=>b.onclick=()=>{state.cont=b.dataset.cont;renderMapStage();if(glMap){flyCont();renderMarkers();}});
 lr.querySelectorAll("[data-layer]").forEach(b=>b.onclick=()=>{
  state.layer=b.dataset.layer;renderMapStage();
  const L=window.BJ_LIVE||{};
  if(state.layer==="实时")openD("实时图层说明",'<div class="line">GDELT 事件命中数显示在国家标签旁（红色数字）。<br>数据更新：'+(L.updated||"模拟/缓存")+'<br>来源：GDELT + Stooq + Frankfurter + Binance + 美债（缓存）</div>');
 });
 ab.onclick=()=>{state.arcs=!state.arcs;renderMapStage();};
 renderMapPanel();
}
function renderMapPanel(){
 const c=window.COUNTRIES.find(x=>x.id===state.country)||window.COUNTRIES[0];
 const list=window.COUNTRIES.filter(x=>state.cont==="全部"||x.ct===state.cont);
 const L=window.BJ_LIVE||{},fx=L.fx||{},ev=(L.events||[]).filter(e=>e.c===c.id);
 $("mapPanel").innerHTML=
  '<div class="hud"><div class="sub">'+(state.cont==="全部"?"全部国家":state.cont)+' · 共 '+list.length+' 国</div>'+
  '<div class="row" style="margin-top:8px">'+list.slice(0,26).map(x=>'<button class="tag '+(x.id===state.country?"on":"")+'" data-cc="'+x.id+'">'+x.n+((L.risk&&L.risk[x.id])?'·'+L.risk[x.id]:"")+'</button>').join("")+'</div></div>'+
  '<div class="hud"><div class="row"><span class="tag on">'+c.n+'</span><span class="tag">'+c.ct+'</span><span class="tag">'+c.sc+'</span><span class="tag" style="border-color:#d6a44c">风险 '+c.rk+'</span></div>'+
  '<div class="line k" style="margin-top:6px">'+c.br+'</div>'+
  '<div class="line" style="margin-top:5px">地缘/咽喉：<span class="y">'+(c.geo||"待补充")+'</span></div>'+
  (fx.CNY?'<div class="line k" style="margin-top:4px">实时 FX：USD/CNY '+fx.CNY.toFixed(2)+' · USD/JPY '+(fx.JPY||0).toFixed(1)+' · EUR '+(fx.EUR||0).toFixed(2)+'</div>':'')+
  (ev.length?'<div class="line" style="margin-top:4px">实时事件命中：<span class="r">'+ev.length+'</span> 条（GDELT 缓存）</div>':'')+
  '<button class="tag on" id="open-country" style="margin-top:9px">点开全部档案</button></div>';
 $("mapPanel").querySelectorAll("[data-cc]").forEach(b=>b.onclick=()=>{state.country=b.dataset.cc;syncURL();renderMarkers();renderMapPanel();countryDrawer(window.COUNTRIES.find(x=>x.id===state.country));});
 const oc=$("open-country");if(oc)oc.onclick=()=>countryDrawer(c);
}
function countryDrawer(c){
 const L=window.BJ_LIVE||{};
 const ev=(L.events||[]).filter(e=>e.c===c.id);
 const items=[["政经概览",c.mc],["关键行业",c.ind],["核心公司",c.co],["核心商品",c.cm],["地缘与咽喉",c.geo]];
 if(c.st)items.push(["股市",c.st]);
 if(c.fu)items.push(["期货",c.fu]);
 if(ev.length)items.push(["实时事件（GDELT 缓存）",ev.slice(0,4).map(e=>'<div>• '+(e.t||"").slice(0,70)+(e.u?' <a href="'+e.u+'" target="_blank" style="color:#e6c88f">原文</a>':"")+'</div>').join("")]);
 let h='<div class="row"><span class="tag on">'+c.n+'</span><span class="tag">'+c.sc+'</span><span class="tag" style="border-color:#d55d50">风险 '+c.rk+'</span></div>'+
  '<div class="line k" style="margin-top:8px">'+c.br+'</div>';
 h+=items.map((x,i)=>'<div class="acc '+(i===0?"open":"")+'"><div class="acc-h" data-acc>'+x[0]+'<span class="arrow">›</span></div><div class="acc-b"><div class="line">'+(x[1]||"待补充")+'</div></div></div>').join("");
 if(c.hi&&c.hi.length){
  h+='<div class="acc"><div class="acc-h" data-acc>历史政治经济环境（20世纪至今）<span class="arrow">›</span></div><div class="acc-b">'+
   c.hi.map(x=>'<div class="card"><div class="title">'+(x[0]||"")+' · '+(x[1]||"")+'</div><div class="k">'+(x[2]||"")+' → '+(x[3]||"")+'</div></div>').join("")+'</div></div>';
 }else{
  h+='<div class="acc"><div class="acc-h" data-acc>历史政治经济环境（20世纪至今）<span class="arrow">›</span></div><div class="acc-b"><div class="line k">当前精简数据未包含该国历史分期，可到知识库补充。</div></div></div>';
 }
 h+='<button class="tag on" id="c-save" style="margin-top:8px">保存国家观察（带快照）</button>';
 openD(c.n+" · 全部档案",h);
 dBody.querySelectorAll("[data-acc]").forEach(el=>el.onclick=()=>el.parentElement.classList.toggle("open"));
 const b=$("c-save");if(b)b.onclick=()=>{saveRev("国家观察："+c.n+" · "+c.sc,"国家观察",[c.ct]);openD("已保存",'<div class="line">已写入复盘并附带六维/实时快照</div>');};
}

function renderKG(){
 const ns=window.KG.nodes,es=window.KG.edges,map={};
 ns.forEach(n=>map[n.id]=n);
 return '<svg viewBox="0 0 620 440" style="width:100%;height:320px;background:rgba(10,14,12,.55);border-radius:6px;border:1px solid rgba(201,169,110,.2)">'+
  es.map(e=>{const A=map[e[0]],B=map[e[1]];return '<line x1="'+A.x+'" y1="'+A.y+'" x2="'+B.x+'" y2="'+B.y+'" stroke="rgba(201,169,110,.42)" stroke-width="1.2" stroke-dasharray="4 3"/><text x="'+((A.x+B.x)/2)+'" y="'+((A.y+B.y)/2-4)+'" fill="#a48b5d" font-size="9">'+e[2]+'</text>';}).join("")+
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
 if(/地缘|冲突|制裁|关税|战争|geo/i.test(txt)){s.geoRisk=85;s.inflation=76;s.risk=42;s.growth=50;}
 else if(/加息|紧缩/.test(txt)){s.rate=85;s.inflation=60;s.growth=46;s.risk=45;}
 else if(/降息|宽松|QE/.test(txt)){s.rate=40;s.liquidity=70;s.risk=68;s.growth=60;}
 else if(/违约|信用|破产|丑闻|断供/.test(txt)){s.growth=40;s.risk=38;s.liquidity=35;s.inflation=52;}
 else if(/AI|资本开支|芯片/.test(txt)){s.growth=68;s.inflation=58;s.risk=70;s.liquidity=60;}
 return s;
}
function gdeltRipples(){
 const L=window.BJ_LIVE||{};
 return (L.events||[]).slice(0,8).map((e,i)=>({
  type:"实时事件",
  name:(e.c?"["+e.c.toUpperCase()+"] ":"")+(e.t||"全球事件").slice(0,42),
  ch:{货:"新闻事件→供给/需求预期→相关商品与运价",钱:"风险偏好→资金流→相关资产波动",权:"政府/监管/地缘反应→政策与制裁",心:"媒体与叙事→情绪放大→自我实现"},
  win:"避险/受益板块（待细化）",lose:"直接暴露/高杠杆",hist:"历史对照（可点开）",st:"过渡均衡策略",liveEvent:e
 }));
}

function renderView(){
 const tab=state.tab,L=window.BJ_LIVE||{};

 if(tab==="更多"){
  view.innerHTML=
   '<div class="hud"><div class="sub">'+I.more+' MODULES · 二级模块</div>'+
   '<div class="line k" style="margin-bottom:8px">低频入口收进这里，底部保持清爽</div>'+
   MORE_ITEMS.map(m=>'<div class="card" data-more="'+m+'"><div class="row"><span class="title">'+m+'</span><span style="flex:1"></span><span class="k">进入 ›</span></div></div>').join("")+'</div>'+
   '<div class="hud"><div class="sub">AI · 接口设置（只存本机）</div>'+
   '<div class="line k">可接 DeepSeek 官方或兼容 OpenAI 的中转；Key 不上传 GitHub</div>'+
   '<input id="aiUrl" class="inp" placeholder="接口地址" value="'+(window.BJ_AI?window.BJ_AI.url:"")+'"/>'+
   '<input id="aiKey" class="inp" placeholder="API Key / 兑换码" value="'+(window.BJ_AI?window.BJ_AI.key:"")+'"/>'+
   '<input id="aiModel" class="inp" placeholder="模型名" value="'+(window.BJ_AI?window.BJ_AI.model:"deepseek-chat")+'"/>'+
   '<button class="tag on" id="aiSave" style="margin-top:8px">保存 AI 配置</button></div>'+
   '<div class="hud"><div class="sub">STATUS · 口径</div><div class="line">定位：情景推演/框架对照终端，非行情报价器。<br>实时：GDELT/Frankfurter/美债/Stooq/Binance 缓存；其余为模拟快照。<br>更新：'+(L.updated||"尚未拉取")+'</div></div>';
  view.querySelectorAll("[data-more]").forEach(el=>el.onclick=()=>{state.tab=el.dataset.more;render();});
  const as=$("aiSave");if(as)as.onclick=()=>{
   if(window.BJ_AI)window.BJ_AI.set($("aiKey").value.trim(),$("aiUrl").value.trim(),$("aiModel").value.trim());
   openD("AI已保存","<div class='line'>配置仅保存在本机浏览器</div>");
  };
  return;
 }

 if(tab==="态势"){
  const {arr}=liveVals();
  const evs=(L.events||[]).slice(0,6);
  view.innerHTML=
   '<div class="hud"><div class="sub">'+I.pulse+' GLOBAL PULSE · 六维仪表盘</div>'+
   '<div class="row" style="margin-top:8px">'+
    '<button class="tag" data-flow="geo" style="border-color:#d55d50">地缘 高</button>'+
    '<button class="tag" data-flow="infl" style="border-color:#d6a44c">通胀 中高</button>'+
    '<button class="tag" data-flow="credit" style="border-color:#d6a44c">信用 中</button>'+
    '<button class="tag" data-flow="liq" style="border-color:#69a98f">流动性 正常</button>'+
    '<button class="tag" data-flow="risk" style="border-color:#d6a44c">风险偏好 中</button>'+
   '</div><div class="line k" style="margin-top:8px">点击维度联动蝴蝶效应/历史；数据口径见指标卡 src</div></div>'+
   '<div class="hud"><div class="sub">'+I.pulse+' CORE INDICATORS · 实时/模拟</div><div class="grid2" style="margin-top:8px">'+
   arr.map(x=>'<div class="card" data-ind="'+x.id+'" style="margin:0"><div class="row"><span class="title">'+x.n+'</span><span style="flex:1"></span><span class="c">'+x.v+'</span></div><div class="k" style="font-size:10px">'+x.t+' · '+x.src+'</div></div>').join("")+
   '</div></div>'+
   '<div class="hud"><div class="sub">'+I.rip+' GDELT 实时事件（缓存）</div>'+
   (evs.length?evs.map((e,i)=>'<div class="card" data-gd="'+i+'"><div class="title">'+(e.t||"").slice(0,64)+'</div><div class="k">'+(e.c?("["+e.c.toUpperCase()+"] "):"")+(e.d||"")+' · 点击带入蝴蝶效应</div></div>').join(""):'<div class="line k">暂未拉到 GDELT，使用模拟/等待刷新</div>')+
   '</div>'+
   '<div class="hud"><div class="sub">'+I.hist+' MACRO CALENDAR</div>'+
   window.CALENDAR.map((x,i)=>'<div class="card" data-cal="'+i+'"><div class="row"><span class="c">'+x.d+'</span><span class="title">'+x.t+'</span></div><div class="k">'+x.e+'</div></div>').join("")+'</div>'+
   '<div class="hud"><div class="sub">'+I.sim+' HOT EVENTS</div>'+
   [["中东冲突升级","高","地缘升级"],["美联储利率路径","中高","加息"],["关税与供应链重构","中","加征关税"]].map(e=>'<div class="card" data-hot="'+e[0]+'" data-sim="'+e[2]+'"><div class="row"><span class="title">'+e[0]+'</span><span style="flex:1"></span><span class="r">['+e[1]+']</span></div></div>').join("")+'</div>';
  view.querySelectorAll("[data-flow]").forEach(el=>el.onclick=()=>{
   const f=el.dataset.flow;
   if(f==="geo"){state.tab="蝴蝶效应";state.ripType="国家";state.ripIdx=0;}
   else if(f==="infl"){state.tab="蝴蝶效应";state.ripType="商品";state.ripIdx=1;}
   else if(f==="credit"){state.tab="推演";state.sim=Object.assign({},window.SIM_BASE,{growth:40,inflation:52,risk:38,liquidity:35,rate:60,geoRisk:50,step:1,log:[]});}
   else if(f==="liq"){state.tab="推演";state.sim=Object.assign({},window.SIM_BASE,{liquidity:75,risk:65,step:1,log:[]});}
   else {state.tab="历史";state.histIdx=window.HIST.length-1;}
   render();
  });
  view.querySelectorAll("[data-ind]").forEach(el=>el.onclick=()=>{
   const x=arr.find(i=>i.id===el.dataset.ind);
   openD(x.n,'<div class="line">当前：'+x.v+'（'+x.t+'）<br>来源：'+x.src+'<br><br>含义：'+x.c+'<br><br>影响：<span class="y">'+x.l+'</span></div>');
  });
  view.querySelectorAll("[data-gd]").forEach(el=>el.onclick=()=>{
   const g=gdeltRipples()[+el.dataset.gd];if(!g)return;
   window.__openRipple(g);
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
  const types=["国家","公司","行业","商品","人","事件","实时事件"];
  let list=state.ripType==="实时事件"?gdeltRipples():window.RIPPLES.filter(r=>r.type===state.ripType);
  if(!list.length)list=window.RIPPLES;
  if(!list[state.ripIdx])state.ripIdx=0;
  const r=window.__activeRipple||list[state.ripIdx]||window.RIPPLES[0];
  view.innerHTML=
   '<div class="hud"><div class="sub">'+I.rip+' 蝴蝶效应 · 实体因果传导</div>'+
   '<div class="row" style="margin-top:7px">'+types.map(t=>'<button class="tag '+(state.ripType===t?"on":"")+'" data-rt="'+t+'">'+t+'</button>').join("")+'</div>'+
   '<div class="row" style="margin-top:6px">'+list.map((x,i)=>'<button class="tag '+(state.ripIdx===i?"on":"")+'" data-ri="'+i+'">'+(x.name||"").slice(0,18)+'</button>').join("")+'</div>'+
   '<div class="row" style="margin-top:7px"><input id="ripIn" class="inp" style="flex:1" value="'+state.ripCustom+'" placeholder="输入人/公司/行业/事件"/><button class="tag on" id="ripGo">模板</button><button class="tag on" id="ripAI">AI</button></div></div>'+
   '<div class="hud"><div class="row"><span class="title">'+r.name+'</span><span class="tag on">'+r.type+'</span></div>'+
   '<div class="line" style="margin-top:8px">产业链(货)：<span class="c">'+r.ch.货+'</span></div>'+
   '<div class="line">资金链(钱)：<span class="c">'+r.ch.钱+'</span></div>'+
   '<div class="line">政治链(权)：<span class="c">'+r.ch.权+'</span></div>'+
   '<div class="line">情绪链(心)：<span class="c">'+r.ch.心+'</span></div>'+
   '<div class="grid2" style="margin-top:8px">'+
    '<div class="card" style="margin:0"><div class="title">短期 1~3月</div><div class="line g">受益：'+r.win+'</div><div class="line r">承压：'+r.lose+'</div></div>'+
    '<div class="card" style="margin:0"><div class="title">中期 6~12月</div><div class="line">逻辑可能反转：政策反应/估值消化/盈利修复</div></div>'+
   '</div>'+
   '<div class="card" id="ripHist" style="margin-top:8px"><div class="row"><span class="title">历史对照：'+r.hist+'</span><span style="flex:1"></span><span class="k">点击对比 ›</span></div></div>'+
   '<div class="line" style="margin-top:4px">匹配策略：<span class="y">'+r.st+'</span></div>'+
   (r.liveEvent&&r.liveEvent.u?'<div class="line k" style="margin-top:4px">原文：<a href="'+r.liveEvent.u+'" target="_blank" style="color:#e6c88f">打开</a></div>':"")+
   '<div class="row" style="margin-top:9px"><button class="tag on" id="rip-save">保存复盘</button><button class="tag" id="rip-sim">带入推演沙盘</button></div></div>';
  view.querySelectorAll("[data-rt]").forEach(b=>b.onclick=()=>{state.ripType=b.dataset.rt;state.ripIdx=0;window.__activeRipple=null;render();});
  view.querySelectorAll("[data-ri]").forEach(b=>b.onclick=()=>{state.ripIdx=+b.dataset.ri;window.__activeRipple=null;render();});
  const inp=$("ripIn");if(inp)inp.oninput=e=>state.ripCustom=e.target.value;
  const go=$("ripGo");if(go)go.onclick=()=>{
   const name=(state.ripCustom||"").trim();if(!name)return;
   const custom={type:state.ripType==="实时事件"?"事件":state.ripType,name:name,ch:{货:"上游供给/库存→中游制造→下游消费→价格",钱:"信用/利差→融资→现金流→估值",权:"政策/监管/地缘→行业格局",心:"舆论/预期→风险偏好→自我实现"},win:"替代/受益方/现金",lose:"直接暴露/高杠杆",hist:"待匹配（可对照2008/2022）",st:"过渡均衡策略"};
   window.RIPPLES.unshift(custom);state.ripType=custom.type;state.ripIdx=0;state.ripCustom="";saveRev("蝴蝶效应生成："+name,"蝴蝶效应",["自定义"]);render();
  };
  const rai=$("ripAI");if(rai)rai.onclick=async()=>{
   const name=(state.ripCustom||"").trim();if(!name)return;
   if(!window.BJ_AI||!window.BJ_AI.key){openD("提示","<div class='line'>请先到「更多 → AI设置」填 Key</div>");return;}
   openD("AI生成中","<div class='line'>推演：'+name+'...</div>");
   try{
    const txt=await window.BJ_AI.ask("分析事件："+name+"。输出：产业链(货)/资金链(钱)/政治链(权)/情绪链(心)/短期受益/短期承压/历史类似/匹配策略。简短分点。");
    const custom={type:"事件",name:name,ch:{货:"AI生成见下",钱:txt.replace(/\n/g,"；").slice(0,240),权:"AI推演",心:"AI推演"},win:"见AI文本",lose:"见AI文本",hist:"AI匹配",st:"过渡均衡策略"};
    window.RIPPLES.unshift(custom);window.__activeRipple=custom;state.ripType="事件";state.ripIdx=0;render();
    openD("AI · "+name,"<div class='line'>"+txt.replace(/\n/g,"<br>")+"</div>");
   }catch(e){openD("AI失败","<div class='line'>"+e.message+"</div>");}
  };
  const rh=$("ripHist");if(rh)rh.onclick=()=>{
   openD("历史对照 · "+r.hist,'<div class="line">对比要点：<br>1. 初始冲击（供给/需求/信用/政策）<br>2. 政策空间与反应速度<br>3. 杠杆与估值起点<br>4. 传导时滞与定价程度<br><br>当前事件：'+r.name+'</div>');
  };
  const rs=$("rip-save");if(rs)rs.onclick=()=>{saveRev("蝴蝶效应："+r.name+" → "+r.st,"蝴蝶效应",[r.type]);openD("已保存",'<div class="line">已写入复盘（带快照）</div>');};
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
   let html='<div class="hud"><div class="sub">'+I.sim+' GUIDED SIM · 分步推演</div><div class="row" style="margin-top:7px">'+
    window.SIM_IMPACTS.map(k=>'<button class="tag '+(state.simVar===k.n?"on":"")+'" data-sv="'+k.n+'">'+k.n+'</button>').join("")+
    '</div><div class="line c" style="margin-top:8px">当前冲击：'+state.simVar+' · '+v.d+'</div><button class="tag" id="mode-toggle" style="margin-top:8px">切回政策沙盘</button></div>'+
    '<div class="hud"><div class="sub">STEP '+st+' / 4</div>';
   if(st===1)html+='<div class="line">① 先自己选传导节点（至少2个）</div><div class="row" style="margin-top:7px">'+
    ["利率↑","折现率↑","估值↓","美元↑","信用收缩","能源↑","通胀↑","运价↑","避险↑","成长承压","库存↑","价格↑","利差↑","融资缩","需求↓","政策转向","流动性↑","偏好↑","盈利↑","订单↑","地缘风险↑","关税↑","供给受限","风险偏好↓"].map(n=>'<button class="tag '+(state.simPicked.includes(n)?"on":"")+'" data-pick="'+n+'">'+n+'</button>').join("")+
    '</div><button class="tag on" id="sim-next" style="margin-top:9px">下一步</button>';
   if(st===2)html+='<div class="line c">② 系统链对照</div><div class="line" style="margin-top:5px">'+v.ch.join(" → ")+'</div><div class="line k" style="margin-top:6px">你选的：'+(state.simPicked.length?state.simPicked.join(" → "):"（未选）")+'</div><div class="row" style="margin-top:9px"><button class="tag" id="sim-prev">上一步</button><button class="tag on" id="sim-next">下一步</button></div>';
   if(st===3)html+='<div class="line g">③ 受益：'+v.w.join(" / ")+'</div><div class="line r" style="margin-top:4px">承压：'+v.l.join(" / ")+'</div><div class="line k" style="margin-top:5px">短期 1~3 月冲击最大，中期看政策/盈利反转</div><div class="row" style="margin-top:9px"><button class="tag" id="sim-prev">上一步</button><button class="tag on" id="sim-next">下一步</button></div>';
   if(st===4)html+='<div class="line y">④ 匹配策略：'+v.st+'</div><div class="card" style="margin-top:8px" onclick="window.__showCF()"><div class="row"><span class="title">反事实/二阶传导</span><span style="flex:1"></span><span class="k">点击拆解 ›</span></div></div><div class="row" style="margin-top:8px"><button class="tag" id="sim-prev">上一步</button><button class="tag on" id="sim-save">保存复盘</button><button class="tag" id="sim-reset">重来</button></div>';
   html+='</div>';
   view.innerHTML=html;
   const mt=$("mode-toggle");if(mt)mt.onclick=()=>{state.simMode="sandbox";render();};
   view.querySelectorAll("[data-sv]").forEach(el=>el.onclick=()=>{state.simVar=el.dataset.sv;state.simStep=1;state.simPicked=[];render();});
   view.querySelectorAll("[data-pick]").forEach(el=>el.onclick=()=>{const n=el.dataset.pick;state.simPicked=state.simPicked.includes(n)?state.simPicked.filter(x=>x!==n):[...state.simPicked,n];render();});
   const nx=$("sim-next");if(nx)nx.onclick=()=>{if(state.simStep===1&&state.simPicked.length<2){openD("提示",'<div class="line">请先选至少2个节点。<br><br><button class="tag on" onclick="window.__forceNext()">直接看参考</button></div>');return;}state.simStep++;render();};
   const pv=$("sim-prev");if(pv)pv.onclick=()=>{state.simStep=Math.max(1,state.simStep-1);render();};
   const ss=$("sim-save");if(ss)ss.onclick=()=>{saveRev("推演："+state.simVar+" → "+v.st,"推演",[state.simVar]);openD("已保存复盘",'<div class="line">已保存（带六维快照）</div>');};
   const sr=$("sim-reset");if(sr)sr.onclick=()=>{state.simStep=1;state.simPicked=[];render();};
   return;
  }
  const s=state.sim,clamp=v=>Math.max(0,Math.min(100,v));
  const bar=(key,lb,val,c)=>'<div class="bar-wrap"><div class="bar-head"><span class="k">'+lb+'（可调）</span><span class="c">'+val+'</span></div><input type="range" min="0" max="100" value="'+val+'" data-slider="'+key+'"/><div class="bar-bg"><div class="bar-fg" style="width:'+val+'%;background:'+c+'"></div></div></div>';
  const matched=matchStrat(s);
  const taylor=(1+2+0.5*((s.inflation-50)/10)+0.5*((50-s.growth)/10)).toFixed(1);
  view.innerHTML=
   '<div class="hud"><div class="sub">'+I.sim+' POLICY SANDBOX · 专业策略沙盘</div>'+
   '<div class="line k" style="margin-top:4px">教学简化模型；拖动滑条实时联动</div>'+
   '<div style="margin-top:9px">'+bar("growth","增长",s.growth,"#69a98f")+bar("inflation","通胀",s.inflation,"#d6a44c")+bar("rate","利率/紧缩",s.rate,"#d55d50")+bar("liquidity","流动性",s.liquidity,"#e6c88f")+bar("risk","风险偏好",s.risk,"#a596d6")+bar("geoRisk","地缘风险",s.geoRisk,"#e05a4f")+'</div>'+
   '<div class="row" style="margin-top:6px"><span class="tag on">回合 '+s.step+'</span><span class="tag" style="border-color:#d6a44c">匹配：'+matched+'</span><button class="tag" id="mode-toggle">分步</button><button class="tag" id="simAI">AI点评</button><button class="tag" id="sim-reset">重置</button></div>'+
   '<div class="line k" style="margin-top:6px">泰勒名义政策利率参考 ≈ '+taylor+'%（假设 r*=1%、π*=2%、缺口系数0.5/0.5）</div></div>'+
   '<div class="hud"><div class="sub">SCENARIOS · 情景树/多主体/反事实</div>'+
   '<div class="card" onclick="window.__showSC()"><div class="row"><span class="title">三情景概率树</span><span style="flex:1"></span><span class="k">展开 ›</span></div></div>'+
   '<div class="card" onclick="window.__showCF()"><div class="row"><span class="title">反事实与二阶传导</span><span style="flex:1"></span><span class="k">展开 ›</span></div></div>'+
   '<div class="line k">主体：央行/政府/企业/外资/民众</div></div>'+
   '<div class="hud"><div class="sub">ACTIONS · 政策与外交</div>'+
   ["货币","财政","地缘外交"].map(g=>'<div class="line k" style="margin-top:7px">'+g+'</div><div class="row" style="margin-top:5px">'+window.SIM_ACTS.filter(a=>a.g===g).map((a,i)=>'<button class="tag" data-act="'+g+'_'+i+'">'+a.n+'</button>').join("")+'</div>').join("")+'</div>'+
   (s.log.length?'<div class="hud"><div class="sub">LOG</div>'+s.log.slice(0,6).map(l=>'<div class="line" style="margin-top:6px"><span class="k">'+l.t+'</span> <span class="c">'+l.n+'</span> → '+l.ch+'<br>受益：<span class="g">'+l.w+'</span> · 承压：<span class="r">'+l.l+'</span> · 策略：<span class="y">'+l.st+'</span></div>').join("")+'</div>':"");
  view.querySelectorAll("[data-slider]").forEach(inp=>{inp.oninput=()=>{state.sim[inp.dataset.slider]=+inp.value;render();};});
  const mt=$("mode-toggle");if(mt)mt.onclick=()=>{state.simMode="step";state.simStep=1;state.simPicked=[];render();};
  const sr=$("sim-reset");if(sr)sr.onclick=()=>{state.sim=Object.assign({},window.SIM_BASE,{log:[]});render();};
  const sa=$("simAI");if(sa)sa.onclick=async()=>{
   if(!window.BJ_AI||!window.BJ_AI.key){openD("提示","<div class='line'>请先到「更多→AI设置」填 Key</div>");return;}
   const q="当前宏观沙盘：增长"+s.growth+"，通胀"+s.inflation+"，利率紧缩"+s.rate+"，流动性"+s.liquidity+"，风险偏好"+s.risk+"，地缘风险"+s.geoRisk+"。请输出：1匹配策略 2二阶传导 3反事实风险 4观察指标。简短分点。";
   openD("AI点评中","<div class='line'>分析六维...</div>");
   try{const txt=await window.BJ_AI.ask(q);openD("AI · 沙盘点评","<div class='line'>"+txt.replace(/\n/g,"<br>")+"</div>");}catch(e){openD("AI失败","<div class='line'>"+e.message+"</div>");}
  };
  view.querySelectorAll("[data-act]").forEach(el=>el.onclick=()=>{
   const p=el.dataset.act.split("_"),g=p[0],idx=+p[1],a=window.SIM_ACTS.filter(x=>x.g===g)[idx];
   Object.keys(a.e).forEach(k=>state.sim[k]=clamp(state.sim[k]+a.e[k]));
   state.sim.step++;
   const st=matchStrat(state.sim);
   state.sim.log.unshift({t:new Date().toLocaleTimeString("zh-CN",{hour12:false}),n:a.n,ch:a.ch,w:a.w,l:a.l,st:st});
   state.sim.log=state.sim.log.slice(0,10);
   saveRev("沙盘回合"+state.sim.step+"："+a.n+" → "+st,"推演",[g]);
   render();
  });
  return;
 }

 if(tab==="策略"){
  view.innerHTML='<div class="hud"><div class="sub">'+I.strat+' MACRO STRATEGY · 宏观策略</div>'+
   window.STRATS.map(o=>'<div class="card" data-strat="'+o.n+'"><div class="row"><span class="title">'+o.n+'</span><span style="flex:1"></span><span class="y">['+o.r+']</span><span class="k">展开 ›</span></div><div class="line k" style="margin-top:3px">'+o.su+'</div></div>').join("")+
   '</div><div class="hud"><div class="sub">RISK DISCIPLINE · 风控</div><div class="line">单品种上限 / 相关性 / 现金底线 / 最大回撤 / 止损止盈 / 切换纪律</div></div>';
  view.querySelectorAll("[data-strat]").forEach(el=>el.onclick=()=>{
   const o=window.STRATS.find(x=>x.n===el.dataset.strat);
   openD(o.n,'<div class="line">风险：'+o.r+'<br>配置：<span class="g">'+o.su+'</span><br>回避：<span class="r">'+o.av+'</span><br>仓位：'+o.po+'<br>对冲：'+o.hd+'<br>逻辑：'+o.lg+'<br>触发：'+o.tr+'<br>失效：'+o.iv+'<br>切换：'+o.sw+'<br>误区：'+o.ms+'<br>历史：'+o.hi+'</div>');
  });
  return;
 }

 if(tab==="历史"){
  const h=window.HIST[state.histIdx]||window.HIST[0],hs=histState(h),cur=state.sim;
  const cmp=(lb,a,b)=>'<div class="line">'+lb+'：历史 <span class="c">'+a+'</span> vs 当前 <span class="y">'+b+'</span></div>';
  view.innerHTML='<div class="hud"><div class="sub">'+I.hist+' 20TH CENTURY → NOW</div>'+
   '<input type="range" min="0" max="'+(window.HIST.length-1)+'" value="'+state.histIdx+'" id="tl"/>'+
   '<div class="row" style="justify-content:space-between"><span class="c">'+h.y+' · '+h.e+'</span><span class="tag">'+h.o+'</span></div>'+
   '<div class="title" style="margin-top:7px">'+h.t+'</div><div class="line" style="margin-top:5px">'+h.c+'</div>'+
   '<div class="line k" style="margin-top:5px">表现：'+h.m+' · 政策：'+h.p+' · 差异：'+h.d+' · 启示：'+h.l+'</div>'+
   '<div style="margin-top:8px;border-top:1px solid rgba(201,169,110,.15);padding-top:6px">'+cmp("增长",hs.growth,cur.growth)+cmp("通胀",hs.inflation,cur.inflation)+cmp("地缘风险",hs.geoRisk,cur.geoRisk)+'</div>'+
   '<div class="row" style="margin-top:9px"><button class="tag on" id="hist-sim">带入沙盘</button></div></div>'+
   '<div class="hud"><div class="sub">ALL EVENTS · 1900—至今</div>'+
   window.HIST.map((x,i)=>'<div class="card" data-hi="'+i+'" style="'+(i===state.histIdx?"border-color:#c9a96e":"")+'"><div class="row"><span class="c">'+x.y+'</span><span class="title">'+x.t+'</span><span style="flex:1"></span><span class="k">'+x.e+'</span></div></div>').join("")+'</div>';
  const tl=$("tl");if(tl)tl.oninput=e=>{state.histIdx=+e.target.value;render();};
  view.querySelectorAll("[data-hi]").forEach(el=>el.onclick=()=>{state.histIdx=+el.dataset.hi;render();});
  const hsBtn=$("hist-sim");if(hsBtn)hsBtn.onclick=()=>{
   state.sim=Object.assign({},histState(h),{step:1,log:[{t:new Date().toLocaleTimeString("zh-CN",{hour12:false}),n:"带入历史："+h.y+" "+h.t,ch:h.c,w:h.m,l:"—",st:matchStrat(histState(h))}]});
   state.tab="推演";state.simMode="sandbox";render();
  };
  return;
 }

 if(tab==="训练"){
  view.innerHTML='<div class="hud"><div class="sub">'+I.train+' KNOWLEDGE GRAPH</div>'+renderKG()+'<div class="line k" style="margin-top:6px">点节点：定义/原则/案例/关联/去推演</div></div>'+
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
  const list=state.reviews.filter(r=>!state.revFilter||(r.txt||"").includes(state.revFilter)||(r.type||"").includes(state.revFilter));
  view.innerHTML='<div class="hud"><div class="sub">'+I.rev+' REVIEW · 预测日志（带快照）</div>'+
   '<div class="line">每条记录自动保存六维+实时指标快照，可导出/导入</div>'+
   '<input id="revF" class="inp" placeholder="筛选：关键词/类型（推演/蝴蝶/国家观察）" value="'+state.revFilter+'"/>'+
   '<div class="row" style="margin-top:8px"><button class="tag on" id="add-rev">+ 新增判断</button><button class="tag" id="exp-rev
