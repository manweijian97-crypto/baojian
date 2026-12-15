(function(){
const $=id=>document.getElementById(id);
const view=$("view"),mapStage=$("mapStage"),nav=$("nav"),ticker=$("ticker");
const mask=$("mask"),drawer=$("drawer"),dTitle=$("drawer-title"),dBody=$("drawer-body");
$("drawer-close").onclick=closeD;mask.onclick=closeD;

const I={
 sword:'<svg viewBox="0 0 24 24"><path d="M12 2l2.5 5.5L14 16h-4l-.5-8.5L12 2z" fill="#e6c88f" stroke="#c9a96e"/><path d="M7 16h10M12 16v5M10 21h4" stroke="#c9a96e" stroke-width="1.6" fill="none"/></svg>',
 map:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
 pulse:'<svg viewBox="0 0 24 24"><path d="M2 12h4l2-6 4 12 2-6h6"/></svg>',
 ripple:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="10"/></svg>',
 sim:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="12" cy="18" r="2"/></svg>',
 more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/></svg>'
};
$("brand").innerHTML=I.sword+'<span>宝剑</span><span style="font-size:9px;color:#a48b5d;margin-left:4px">宏观推演</span>';

const KEY2ID={map:"地图",pulse:"态势",ripple:"蝴蝶效应",sim:"推演",more:"更多",strat:"策略",hist:"历史",train:"训练",rev:"复盘",mkt:"市场",kb:"知识库"};
const ID2KEY={};Object.keys(KEY2ID).forEach(k=>ID2KEY[KEY2ID[k]]=k);
const MAIN=[["地图","map"],["态势","pulse"],["蝴蝶效应","ripple"],["推演","sim"],["更多","more"]];
const MORE=["策略","历史","训练","复盘","市场","知识库"];
const qs=new URLSearchParams(location.search);
function readTab(){const t=qs.get("tab")||"map";if(KEY2ID[t])return KEY2ID[t];if(Object.values(KEY2ID).includes(t))return t;return "地图";}

const TM={"国家":"主权地缘","公司":"企业主体","行业":"产业链条","商品":"大宗要素","人":"关键人物","事件":"宏观冲击","主权地缘":"主权地缘","企业主体":"企业主体","产业链条":"产业链条","大宗要素":"大宗要素","关键人物":"关键人物","宏观冲击":"宏观冲击","历史范式":"历史范式","实时脉冲":"实时脉冲","实时事件":"实时脉冲"};
const TL=["主权地缘","企业主体","产业链条","大宗要素","关键人物","宏观冲击","历史范式","实时脉冲"];

let state={
 tab:readTab(),cont:"全部",country:qs.get("country")||"cn",
 layer:"地缘",arcs:true,histIdx:(window.HIST?window.HIST.length-1:0),
 ripType:"主权地缘",ripIdx:0,ripCustom:"",activeRipple:null,
 simMode:"sandbox",simVar:"加息",simStep:1,simPicked:[],
 sim:Object.assign({rate:70,inflation:65,growth:50,liquidity:45,risk:55,geoRisk:65,step:0,log:[]},window.SIM_BASE||{}),
 reviews:JSON.parse(localStorage.getItem("bj_reviews")||"[]"),
 customs:JSON.parse(localStorage.getItem("bj_customs")||"[]")
};
let tick=(window.TICKER||[["上证",3387,.48],["标普",5977,.72],["黄金",3363,1.26],["原油",78.4,-.35],["美元",104.2,.15],["VIX",18.65,-2.1]]).map(x=>x.slice());
let glMap=null,markers=[];

function openD(t,h){dTitle.textContent=t;dBody.innerHTML=h;mask.classList.add("open");drawer.classList.add("open");}
function closeD(){mask.classList.remove("open");drawer.classList.remove("open");}
function saveRev(txt,type,tags){
 state.reviews.unshift({id:Date.now(),txt:txt,time:new Date().toLocaleString(),type:type||"判断",tags:tags||[]});
 state.reviews=state.reviews.slice(0,100);
 try{localStorage.setItem("bj_reviews",JSON.stringify(state.reviews));}catch(e){}
}
function syncURL(){try{const p=new URLSearchParams();p.set("tab",ID2KEY[state.tab]||"map");if(state.tab==="地图")p.set("country",state.country);history.replaceState(null,"","?"+p.toString());}catch(e){}}
function exportData(){const d={reviews:state.reviews,customs:state.customs};openD("导出备份",'<div class="line">复制 JSON 保存：</div><textarea class="inp" style="height:170px;font-size:10.5px" readonly>'+JSON.stringify(d)+'</textarea>');}
function importData(){openD("导入备份",'<div class="line">粘贴 JSON 后点导入</div><textarea id="impBox" class="inp" style="height:150px;font-size:10.5px"></textarea><button class="tag on" id="impBtn" style="margin-top:8px">导入</button>');setTimeout(()=>{const b=$("impBtn");if(!b)return;b.onclick=()=>{try{const d=JSON.parse($("impBox").value);if(d.reviews){state.reviews=d.reviews;localStorage.setItem("bj_reviews",JSON.stringify(d.reviews));}if(d.customs){state.customs=d.customs;localStorage.setItem("bj_customs",JSON.stringify(d.customs));}closeD();render();}catch(e){alert("JSON格式错误");}};},0);}

function renderTicker(){
 const L=window.BJ_LIVE||{};
 let arr=tick.slice();
 if(L.src&&L.src.stooq&&L.cmd){
  const o=arr.findIndex(x=>x[0]==="原油");if(o>=0&&L.cmd.oil)arr[o]=["原油",+L.cmd.oil.toFixed(2),arr[o][2]];
  const g=arr.findIndex(x=>x[0]==="黄金");if(g>=0&&L.cmd.gold)arr[g]=["黄金",+L.cmd.gold.toFixed(2),arr[g][2]];
 }
 if(ticker)ticker.innerHTML=[...arr,...arr].map(x=>'<span><span class="k">'+x[0]+'</span> <span class="c">'+x[1]+'</span> <span class="'+(x[2]>=0?"r":"g")+'">'+(x[2]>0?"+":"")+x[2]+'%</span></span>').join("");
 const bd=$("liveBadge");if(bd)bd.textContent=(L.src&&(L.src.binance||L.src.stooq||L.src.fx||L.src.gdelt))?("实时缓存 "+(L.updated||"")):"模拟快照";
}
function renderNav(){
 nav.innerHTML=MAIN.map(t=>'<button class="'+(state.tab===t[0]||(t[0]==="更多"&&MORE.includes(state.tab))?"on":"")+'" data-tab="'+t[0]+'">'+(I[t[1]]||"")+'<span>'+t[0]+'</span></button>').join("");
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
  const mi=$("mIn"),mo=$("mOut"),mr=$("mReset");
  if(mi)mi.onclick=()=>glMap&&glMap.zoomIn();
  if(mo)mo.onclick=()=>glMap&&glMap.zoomOut();
  if(mr)mr.onclick=()=>{state.cont="全部";if(glMap)glMap.flyTo({center:[20,20],zoom:1.35,speed:1.1});renderMapStage();renderMarkers();};
 }catch(e){}
}
function renderMarkers(){
 if(!glMap)return;
 markers.forEach(m=>m.remove());markers=[];
 const C=window.COUNTRIES||[],L=window.BJ_LIVE||{},risk=L.risk||{};
 const list=C.filter(c=>state.cont==="全部"||c.ct===state.cont);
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
function flyCont(){if(!glMap)return;const cc=(window.CONT_CENTER&&window.CONT_CENTER[state.cont])||[20,20,1.35];glMap.flyTo({center:[cc[0],cc[1]],zoom:cc[2],speed:1.1});}
function renderMapStage(){
 const cr=$("contRow"),lr=$("layerRow"),hint=$("mapHint"),ab=$("arcBtn");
 if(cr)cr.innerHTML=(window.CONTS||["全部","亚洲","欧洲","北美","南美","中东","大洋洲","非洲"]).map(c=>'<button class="tag '+(state.cont===c?"on":"")+'" data-cont="'+c+'">'+c+'</button>').join("");
 if(lr)lr.innerHTML=["地缘","实时","宏观","商品","股市","期货","咽喉"].map(l=>'<button class="tag '+(state.layer===l?"on":"")+'" data-layer="'+l+'">'+l+'</button>').join("");
 if(hint)hint.textContent=state.cont==="全部"?"先选洲，再点国":(state.cont+" · 点国家看档案");
 if(ab){ab.textContent=state.arcs?"传导线:开":"传导线:关";ab.className="tag"+(state.arcs?" on":"");ab.onclick=()=>{state.arcs=!state.arcs;renderMapStage();};}
 if(cr)cr.querySelectorAll("[data-cont]").forEach(b=>b.onclick=()=>{state.cont=b.dataset.cont;renderMapStage();if(glMap){flyCont();renderMarkers();}});
 if(lr)lr.querySelectorAll("[data-layer]").forEach(b=>b.onclick=()=>{state.layer=b.dataset.layer;renderMapStage();});
 renderMapPanel();
}
function renderMapPanel(){
 const panel=$("mapPanel");if(!panel)return;
 const C=window.COUNTRIES||[];if(!C.length){panel.innerHTML='<div class="hud"><div class="line k">国家数据未加载</div></div>';return;}
 const c=C.find(x=>x.id===state.country)||C[0];
 const list=C.filter(x=>state.cont==="全部"||x.ct===state.cont);
 const L=window.BJ_LIVE||{},fx=L.fx||{},ev=(L.events||[]).filter(e=>e.country===c.id);
 panel.innerHTML=
  '<div class="hud"><div class="sub">'+(state.cont==="全部"?"全部国家":state.cont)+' · 共 '+list.length+' 国</div><div class="row" style="margin-top:8px">'+list.slice(0,26).map(x=>'<button class="tag '+(x.id===state.country?"on":"")+'" data-cc="'+x.id+'">'+x.n+'</button>').join("")+'</div></div>'+
  '<div class="hud"><div class="row"><span class="tag on">'+c.n+'</span><span class="tag">'+c.ct+'</span><span class="tag">'+c.sc+'</span><span class="tag" style="border-color:#d6a44c">风险 '+c.rk+'</span></div><div class="line k" style="margin-top:6px">'+(c.br||"")+'</div><div class="line" style="margin-top:5px">地缘/咽喉：<span class="y">'+(c.geo||"待补充")+'</span></div>'+
  (fx.CNY?'<div class="line k" style="margin-top:4px">实时 FX：USD/CNY '+fx.CNY.toFixed(2)+'</div>':'')+
  (ev.length?'<div class="line" style="margin-top:4px">实时事件：<span class="r">'+ev.length+'</span> 条</div>':'')+
  '<button class="tag on" id="open-country" style="margin-top:9px">点开全部档案</button></div>';
 panel.querySelectorAll("[data-cc]").forEach(b=>b.onclick=()=>{state.country=b.dataset.cc;syncURL();renderMarkers();renderMapPanel();countryDrawer(C.find(x=>x.id===state.country));});
 const oc=$("open-country");if(oc)oc.onclick=()=>countryDrawer(c);
}
function countryDrawer(c){
 const L=window.BJ_LIVE||{},ev=(L.events||[]).filter(e=>e.country===c.id);
 const items=[["政经概览",c.mc],["关键行业",c.ind],["核心公司",c.co],["核心商品",c.cm],["地缘与咽喉",c.geo]];
 if(c.st)items.push(["股市",c.st]);if(c.fu)items.push(["期货",c.fu]);
 if(ev.length)items.push(["实时事件",ev.slice(0,4).map(e=>'<div>• '+(e.title||"").slice(0,70)+'</div>').join("")]);
 let h='<div class="row"><span class="tag on">'+c.n+'</span><span class="tag">'+c.sc+'</span><span class="tag" style="border-color:#d55d50">风险 '+c.rk+'</span></div><div class="line k" style="margin-top:8px">'+(c.br||"")+'</div>';
 h+=items.map((x,i)=>'<div class="acc '+(i===0?"open":"")+'"><div class="acc-h" data-acc>'+x[0]+'<span class="arrow">›</span></div><div class="acc-b"><div class="line">'+(Array.isArray(x[1])?x[1].join(" / "):(x[1]||"待补充"))+'</div></div></div>').join("");
 if(c.hi&&c.hi.length)h+='<div class="acc"><div class="acc-h" data-acc>历史政治经济环境<span class="arrow">›</span></div><div class="acc-b">'+c.hi.map(x=>'<div class="card"><div class="title">'+(x[0]||"")+' · '+(x[1]||"")+'</div><div class="k">'+(x[2]||"")+' → '+(x[3]||"")+'</div></div>').join("")+'</div></div>';
 h+='<button class="tag on" id="c-save" style="margin-top:8px">保存国家观察</button>';
 openD(c.n+" · 全部档案",h);
 dBody.querySelectorAll("[data-acc]").forEach(el=>el.onclick=()=>el.parentElement.classList.toggle("open"));
 const b=$("c-save");if(b)b.onclick=()=>{saveRev("国家观察："+c.n+" · "+c.sc,"主权地缘",[c.ct]);openD("已保存",'<div class="line">已写入复盘</div>');};
}

/* 数据工具 */
function allRipples(type){
 const R=window.RIPPLES||[];
 if(type==="历史范式")return (window.HIST||[]).slice().reverse().map(h=>({type:"历史范式",name:h.y+" "+h.t,ch:{货:h.c,钱:h.p,权:h.o,心:h.m},win:h.m,lose:"—",hist:h.y+" "+h.t,st:"历史对照"}));
 if(type==="实时脉冲"){
  const E=(window.BJ_EVENTS||(window.BJ_LIVE&&window.BJ_LIVE.events)||[]);
  return E.map(e=>({type:"实时脉冲",name:(e.country?("["+e.country.toUpperCase()+"] "):"")+(e.title||"实时事件").slice(0,40),ch:{货:"事件→供给/需求预期→商品/运价",钱:"风险偏好→资金流→资产波动",权:"政策/地缘→制裁/关税",心:"叙事→情绪→自我实现"},win:"避险/受益方向",lose:"直接暴露/高杠杆",hist:"历史对照",st:"过渡均衡策略",liveEvent:e}));
 }
 return R.filter(r=>TM[r.type]===type||r.type===type);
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
function ripplePreset(r){
 const s=Object.assign({growth:55,inflation:68,rate:72,liquidity:45,risk:62,geoRisk:70,log:[]},window.SIM_BASE||{});
 const t=(r.name||"")+(r.type||"");
 if(/地缘|冲突|制裁|关税|战争|主权/.test(t)){s.geoRisk=85;s.inflation=76;s.risk=42;s.growth=50;}
 else if(/加息|紧缩/.test(t)){s.rate=85;s.inflation=60;s.growth=46;s.risk=45;}
 else if(/降息|宽松|QE/.test(t)){s.rate=40;s.liquidity=70;s.risk=68;s.growth=60;}
 else if(/违约|信用|破产|丑闻|断供/.test(t)){s.growth=40;s.risk=38;s.liquidity=35;s.inflation=52;}
 return s;
}

function renderView(){
 const tab=state.tab,L=window.BJ_LIVE||{};

 if(tab==="更多"){
  view.innerHTML='<div class="hud"><div class="sub">'+I.more+' 二级模块</div>'+MORE.map(m=>'<div class="card" data-more="'+m+'"><div class="row"><span class="title">'+m+'</span><span style="flex:1"></span><span class="k">进入 ›</span></div></div>').join("")+'</div>';
  view.querySelectorAll("[data-more]").forEach(el=>el.onclick=()=>{state.tab=el.dataset.more;render();});
  return;
 }
 if(tab==="态势"){
  const IND=window.INDICS||[];
  const EV=(window.BJ_EVENTS||L.events||[]).slice(0,8);
  view.innerHTML='<div class="hud"><div class="sub">'+I.pulse+' GLOBAL PULSE · 六维</div><div class="row" style="margin-top:8px"><button class="tag" data-flow="主权地缘" style="border-color:#d55d50">主权地缘 高</button><button class="tag" data-flow="大宗要素" style="border-color:#d6a44c">通胀/商品 中高</button><button class="tag" data-flow="宏观冲击" style="border-color:#d6a44c">信用 中</button><button class="tag" data-flow="企业主体" style="border-color:#69a98f">流动性 正常</button></div></div>'+
   '<div class="hud"><div class="sub">'+I.pulse+' CORE INDICATORS</div><div class="grid2" style="margin-top:8px">'+IND.map(x=>'<div class="card" data-ind="'+x.id+'" style="margin:0"><div class="row"><span class="title">'+x.n+'</span><span style="flex:1"></span><span class="c">'+x.v+'</span></div><div class="k" style="font-size:10px">'+x.t+'</div></div>').join("")+'</div></div>'+
   '<div class="hud" id="extEvBox"><div class="sub">'+I.ripple+' 外部实时事件</div>'+(EV.length?EV.map((e,i)=>'<div class="card" data-gd="'+i+'"><div class="title">'+(e.title||"").slice(0,64)+'</div><div class="k">'+(e.tag||"实时脉冲")+(e.country?(" · "+e.country.toUpperCase()):"")+'</div></div>').join(""):'<div class="line k">暂无外部事件（可稍后刷新）</div>')+'</div>'+
   '<div class="hud"><div class="sub">'+I.hist+' MACRO CALENDAR</div>'+(window.CALENDAR||[]).map((x,i)=>'<div class="card" data-cal="'+i+'"><div class="row"><span class="c">'+x.d+'</span><span class="title">'+x.t+'</span></div><div class="k">'+x.e+'</div></div>').join("")+'</div>';
  view.querySelectorAll("[data-flow]").forEach(el=>el.onclick=()=>{state.tab="蝴蝶效应";state.ripType=el.dataset.flow;state.ripIdx=0;state.activeRipple=null;render();});
  view.querySelectorAll("[data-ind]").forEach(el=>el.onclick=()=>{const x=IND.find(i=>i.id===el.dataset.ind);openD(x.n,'<div class="line">当前：'+x.v+'（'+x.t+'）<br><br>含义：'+x.c+'<br><br>影响：<span class="y">'+x.l+'</span></div>');});
  view.querySelectorAll("[data-gd]").forEach(el=>el.onclick=()=>{const e=EV[+el.dataset.gd];openD("外部事件",'<div class="line">'+(e.title||"")+'<br><br><button class="tag on" onclick="window.__goSim(\'地缘升级\')">去推演</button></div>');});
  return;
 }
 if(tab==="蝴蝶效应"){
  let list=allRipples(state.ripType);
  if(!list.length){state.ripType="主权地缘";list=allRipples(state.ripType);}
  if(!list[state.ripIdx])state.ripIdx=0;
  const r=state.activeRipple||list[state.ripIdx]||list[0];
  view.innerHTML='<div class="hud"><div class="sub">'+I.ripple+' 蝴蝶效应 · 实体因果传导</div><div class="row" style="margin-top:7px">'+TL.map(t=>'<button class="tag '+(state.ripType===t?"on":"")+'" data-rt="'+t+'">'+t+'</button>').join("")+'</div><div class="row" style="margin-top:6px">'+list.slice(0,20).map((x,i)=>'<button class="tag '+(state.ripIdx===i&&!state.activeRipple?"on":"")+'" data-ri="'+i+'">'+(x.name||"").slice(0,16)+'</button>').join("")+'</div><div class="row" style="margin-top:7px"><input id="ripIn" class="inp" style="flex:1" value="'+state.ripCustom+'" placeholder="输入主权/企业/行业/商品/人物/事件"/><button class="tag on" id="ripGo">生成</button></div></div>'+
   '<div class="hud"><div class="row"><span class="title">'+r.name+'</span><span class="tag on">'+(TM[r.type]||r.type)+'</span></div><div class="line" style="margin-top:8px">产业链(货)：<span class="c">'+r.ch.货+'</span></div><div class="line">资金链(钱)：<span class="c">'+r.ch.钱+'</span></div><div class="line">政治链(权)：<span class="c">'+r.ch.权+'</span></div><div class="line">情绪链(心)：<span class="c">'+r.ch.心+'</span></div>'+
   '<div class="grid2" style="margin-top:8px"><div class="card" style="margin:0"><div class="title">短期 1~3月</div><div class="line g">受益：'+r.win+'</div><div class="line r">承压：'+r.lose+'</div></div><div class="card" style="margin:0"><div class="title">中期 6~12月</div><div class="line">逻辑可能反转：政策反应/估值消化/盈利修复</div></div></div>'+
   '<div class="line" style="margin-top:6px">历史对照：'+r.hist+' · 匹配策略：<span class="y">'+r.st+'</span></div><div class="row" style="margin-top:9px"><button class="tag on" id="rip-save">保存复盘</button><button class="tag" id="rip-sim">带入推演</button></div></div>';
  view.querySelectorAll("[data-rt]").forEach(b=>b.onclick=()=>{state.ripType=b.dataset.rt;state.ripIdx=0;state.activeRipple=null;render();});
  view.querySelectorAll("[data-ri]").forEach(b=>b.onclick=()=>{state.ripIdx=+b.dataset.ri;state.activeRipple=null;render();});
  const inp=$("ripIn");if(inp)inp.oninput=e=>state.ripCustom=e.target.value;
  const go=$("ripGo");if(go)go.onclick=()=>{const name=(state.ripCustom||"").trim();if(!name)return;const c={type:state.ripType,name:name,ch:{货:"上游供给→中游制造→下游消费→价格",钱:"信用/利差→融资→现金流→估值",权:"政策/地缘→行业格局",心:"舆论→风险偏好→自我实现"},win:"替代/受益/现金",lose:"直接暴露/高杠杆",hist:"待匹配",st:"过渡均衡策略"};window.RIPPLES=window.RIPPLES||[];window.RIPPLES.unshift(c);state.activeRipple=c;state.ripIdx=0;state.ripCustom="";saveRev("蝴蝶效应："+name,"蝴蝶效应",[state.ripType]);render();};
  const rs=$("rip-save");if(rs)rs.onclick=()=>{saveRev("蝴蝶效应："+r.name+" → "+r.st,"蝴蝶效应",[state.ripType]);openD("已保存",'<div class="line">已写入复盘</div>');};
  const rsim=$("rip-sim");if(rsim)rsim.onclick=()=>{state.sim=ripplePreset(r);state.sim.step=1;state.tab="推演";state.simMode="sandbox";render();};
  return;
 }
 if(tab==="推演"){
  const s=state.sim,clamp=v=>Math.max(0,Math.min(100,v)),matched=matchStrat(s);
  const bar=(k,lb,v,c)=>'<div class="bar-wrap"><div class="bar-head"><span class="k">'+lb+'</span><span class="c">'+v+'</span></div><input type="range" min="0" max="100" value="'+v+'" data-slider="'+k+'"/><div class="bar-bg"><div class="bar-fg" style="width:'+v+'%;background:'+c+'"></div></div></div>';
  view.innerHTML='<div class="hud"><div class="sub">'+I.sim+' POLICY SANDBOX</div><div style="margin-top:9px">'+bar("growth","增长",s.growth,"#69a98f")+bar("inflation","通胀",s.inflation,"#d6a44c")+bar("rate","利率/紧缩",s.rate,"#d55d50")+bar("liquidity","流动性",s.liquidity,"#e6c88f")+bar("risk","风险偏好",s.risk,"#a596d6")+bar("geoRisk","地缘风险",s.geoRisk,"#e05a4f")+'</div><div class="row" style="margin-top:6px"><span class="tag on">回合 '+(s.step||0)+'</span><span class="tag" style="border-color:#d6a44c">匹配：'+matched+'</span><button class="tag" id="sim-reset">重置</button></div></div>'+
   '<div class="hud"><div class="sub">ACTIONS · 政策与外交</div>'+["货币","财政","地缘外交"].map(g=>'<div class="line k" style="margin-top:7px">'+g+'</div><div class="row" style="margin-top:5px">'+(window.SIM_ACTS||[]).filter(a=>a.g===g).map((a,i)=>'<button class="tag" data-act="'+g+'_'+i+'">'+a.n+'</button>').join("")+'</div>').join("")+'</div>';
  view.querySelectorAll("[data-slider]").forEach(inp=>inp.oninput=()=>{state.sim[inp.dataset.slider]=+inp.value;render();});
  const sr=$("sim-reset");if(sr)sr.onclick=()=>{state.sim=Object.assign({rate:70,inflation:65,growth:50,liquidity:45,risk:55,geoRisk:65,step:0,log:[]},window.SIM_BASE||{});render();};
  view.querySelectorAll("[data-act]").forEach(el=>el.onclick=()=>{const p=el.dataset.act.split("_"),g=p[0],idx=+p[1],a=(window.SIM_ACTS||[]).filter(x=>x.g===g)[idx];if(!a)return;Object.keys(a.e).forEach(k=>state.sim[k]=clamp((state.sim[k]||50)+a.e[k]));state.sim.step=(state.sim.step||0)+1;saveRev("沙盘："+a.n+" → "+matchStrat(state.sim),"推演",[g]);render();});
  return;
 }
 if(tab==="策略"){
  view.innerHTML='<div class="hud"><div class="sub">宏观策略</div>'+(window.STRATS||[]).map(o=>'<div class="card" data-strat="'+o.n+'"><div class="row"><span class="title">'+o.n+'</span><span style="flex:1"></span><span class="y">['+o.r+']</span></div><div class="line k" style="margin-top:3px">'+o.su+'</div></div>').join("")+'</div>';
  view.querySelectorAll("[data-strat]").forEach(el=>el.onclick=()=>{const o=(window.STRATS||[]).find(x=>x.n===el.dataset.strat);openD(o.n,'<div class="line">风险：'+o.r+'<br>配置：<span class="g">'+o.su+'</span><br>回避：<span class="r">'+o.av+'</span><br>仓位：'+o.po+'<br>逻辑：'+o.lg+'</div>');});
  return;
 }
 if(tab==="历史"){
  const H=window.HIST||[];if(!H.length){view.innerHTML='<div class="hud"><div class="line k">历史数据未加载</div></div>';return;}
  const h=H[state.histIdx]||H[0];
  view.innerHTML='<div class="hud"><div class="sub">20TH CENTURY → NOW</div><input type="range" min="0" max="'+(H.length-1)+'" value="'+state.histIdx+'" id="tl"/><div class="row"><span class="c">'+h.y+' · '+h.e+'</span><span class="tag">'+h.o+'</span></div><div class="title" style="margin-top:6px">'+h.t+'</div><div class="line">'+h.c+'</div><div class="line k">表现：'+h.m+' · 政策：'+h.p+'</div></div><div class="hud">'+H.map((x,i)=>'<div class="card" data-hi="'+i+'"><div class="row"><span class="c">'+x.y+'</span><span class="title">'+x.t+'</span></div></div>').join("")+'</div>';
  const tl=$("tl");if(tl)tl.oninput=e=>{state.histIdx=+e.target.value;render();};
  view.querySelectorAll("[data-hi]").forEach(el=>el.onclick=()=>{state.histIdx=+el.dataset.hi;render();});
  return;
 }
 if(tab==="训练"){
  view.innerHTML='<div class="hud"><div class="sub">训练与概念</div>'+["红队反方","概率校准","费米估算","每日一题","错题本"].map(x=>'<div class="card">'+x+'</div>').join("")+'</div>';
  return;
 }
 if(tab==="复盘"){
  view.innerHTML='<div class="hud"><div class="sub">复盘日志</div><div class="row" style="margin-top:8px"><button class="tag on" id="add-rev">+ 新增</button><button class="tag" id="exp-rev">导出</button><button class="tag" id="imp-rev">导入</button></div></div>'+(state.reviews.length?state.reviews.map(r=>'<div class="hud"><div class="k">'+r.time+' · '+(r.type||"")+'</div><div class="line">'+r.txt+'</div></div>').join(""):'<div class="hud"><div class="line k">暂无记录</div></div>');
  const ar=$("add-rev");if(ar)ar.onclick=()=>{const t=prompt("输入判断：");if(t){saveRev(t);render();}};
  const ex=$("exp-rev");if(ex)ex.onclick=exportData;const im=$("imp-rev");if(im)im.onclick=importData;
  return;
 }
 if(tab==="市场"){
  const M=window.MARKET||{stock:[],fut:[]};
  const heat=arr=>'<div class="heat">'+arr.map(x=>'<div class="hbox" style="flex:'+x.sz+' 1 80px;min-width:86px;background:'+(x.chg>=0?"rgba(105,169,143,.58)":"rgba(213,93,80,.58)")+'"><div class="hn">'+x.n+'</div><div class="hv">'+(x.chg>0?"+":"")+x.chg+'%</div></div>').join("")+'</div>';
  view.innerHTML='<div class="hud"><div class="sub">STOCK HEATMAP</div>'+heat(M.stock)+'</div><div class="hud"><div class="sub">FUTURES HEATMAP</div>'+heat(M.fut)+'</div>';
  return;
 }
 if(tab==="知识库"){
  view.innerHTML='<div class="hud"><div class="sub">知识库</div><div class="row">'+["新变量","新历史","新国家","新公司","新商品","新策略"].map(x=>'<button class="tag" data-add="'+x+'">+ '+x+'</button>').join("")+'</div><div class="row" style="margin-top:8px"><button class="tag" id="exp-kb">导出</button><button class="tag" id="imp-kb">导入</button></div></div>';
  view.querySelectorAll("[data-add]").forEach(el=>el.onclick=()=>{const t=prompt("输入名称：");if(!t)return;state.customs.unshift({t:el.dataset.add+": "+t,v:new Date().toLocaleString()});state.customs=state.customs.slice(0,60);localStorage.setItem("bj_customs",JSON.stringify(state.customs));render();});
  const ex=$("exp-kb");if(ex)ex.onclick=exportData;const im=$("imp-kb");if(im)im.onclick=importData;
  return;
 }
}
window.__goSim=(k)=>{state.tab="推演";if((window.SIM_IMPACTS||[]).some(x=>x.n===k))state.simVar=k;closeD();render();};

function render(){
 renderNav();
 if(state.tab==="地图"){view.style.display="none";mapStage.style.display="block";renderMapStage();setTimeout(()=>{initMap();if(glMap){glMap.resize();renderMarkers();}},60);}
 else{mapStage.style.display="none";view.style.display="block";renderView();}
 syncURL();
}
renderTicker();render();
setInterval(()=>{tick=tick.map(x=>[x[0],+(x[1]*(1+(Math.random()-.5)*.003)).toFixed(2),+(x[2]+(Math.random()-.5)*.15).toFixed(2)]);renderTicker();},2500);
if(window.BJ_LIVE_READY)window.BJ_LIVE_READY.then(()=>{renderTicker();if(state.tab==="地图"||state.tab==="态势")render();}).catch(()=>{});
window.__onLive=()=>{renderTicker();};
})();
