(function(){
const view=document.getElementById("view");
const nav=document.getElementById("nav");
const ticker=document.getElementById("ticker");
const mask=document.getElementById("mask");
const drawer=document.getElementById("drawer");
const dTitle=document.getElementById("drawer-title");
const dBody=document.getElementById("drawer-body");
document.getElementById("drawer-close").onclick=closeDrawer;
mask.onclick=closeDrawer;

let state={tab:"态势",country:"cn",varSel:"加息",picked:[],submitted:false};
let tick=window.TICKER.map(x=>x.slice());

function openDrawer(title,html){dTitle.textContent=title;dBody.innerHTML=html;mask.style.display="block";drawer.style.display="block";}
function closeDrawer(){mask.style.display="none";drawer.style.display="none";}

function renderTicker(){
 ticker.innerHTML=[...tick,...tick].map(x=>`<span style="margin:0 10px"><span class="k">${x[0]}</span> <span class="c">${x[1]}</span> <span class="${x[2]>=0?'r':'g'}">${x[2]>0?'+':''}${x[2]}%</span></span>`).join("");
}

function renderNav(){
 nav.innerHTML=window.TABS.map(t=>`<button class="${state.tab===t?'on':''}" data-tab="${t}">${t}</button>`).join("");
 nav.querySelectorAll("button").forEach(b=>b.onclick=()=>{state.tab=b.dataset.tab;render();});
}

function renderView(){
 const tab=state.tab;
 if(tab==="态势") view.innerHTML=`
  <div class="hud"><div class="sub">GLOBAL PULSE</div>
   <div class="row" style="margin-top:6px">
    <span class="tag" style="border-color:#fb7185">地缘 高</span>
    <span class="tag" style="border-color:#f59e0b">通胀 中高</span>
    <span class="tag" style="border-color:#f59e0b">信用 中</span>
    <span class="tag" style="border-color:#34d399">流动性 正常</span>
   </div></div>
  <div class="hud"><div class="sub">LIVE SIGNAL</div>
   ${["油价突破 → 乱世增强","利差走阔 4bp","AI 匹配 1973","汇率波动率上升"].map((x,i)=>`<div class="line" style="margin-top:4px"><span class="k">14:2${i}</span> <span class="y">${x}</span></div>`).join("")}
  </div>
  <div class="hud"><div class="sub">HOT EVENTS</div>
   ${[["中东冲突升级","高"],["美联储加息预期","中高"]].map(e=>`<div class="card" data-hot="${e[0]}">${e[0]} <span class="r">[${e[1]}]</span></div>`).join("")}
  </div>`;
 if(tab==="地图"){
  const c=window.COUNTRIES.find(x=>x.id===state.country);
  view.innerHTML=`
   <div class="hud"><div class="sub">WORLD MAP</div>
    <div class="map">
     ${[["cn","🇨🇳 中国","70%","38%"],["us","🇺🇸 美国","18%","38%"],["jp","🇯🇵 日本","80%","32%"],["sa","🇸🇦 中东","52%","46%"],["eu","🇪🇺 欧洲","46%","28%"]].map(p=>`<div class="pt" style="left:${p[2]};top:${p[3]}" data-c="${p[0]}">${p[1]}</div>`).join("")}
    </div></div>
   <div class="hud">
    <div class="row"><span style="font-size:16px">${c.flag}</span><div class="title">${c.n}</div><span class="tag on">${c.sc}</span><span class="tag" style="border-color:#f59e0b">风险 ${c.risk}</span></div>
    <div class="line k" style="margin-top:4px">${c.brief}</div>
    ${[["政经概览",c.macro],["关键行业",c.industries.join(" / ")],["核心公司",c.companies.join(" / ")],["核心商品",c.commodities.join(" / ")],["股市",c.stock],["期货",c.futures]].map(x=>`<div class="card" data-open="${x[0]}" data-body="${x[1]}"><div class="row"><span>${x[0]}</span><span style="flex:1"></span><span class="k">展开 ›</span></div></div>`).join("")}
    <div class="card" id="hist-country"><div class="row"><span>历史政治经济环境</span><span style="flex:1"></span><span class="k">展开 ›</span></div></div>
   </div>`;
  view.querySelectorAll("[data-c]").forEach(el=>el.onclick=()=>{state.country=el.dataset.c;render();});
  view.querySelectorAll("[data-open]").forEach(el=>el.onclick=()=>openDrawer(c.n+" · "+el.dataset.open,`<div class="line">${el.dataset.body}</div>`));
  const hc=document.getElementById("hist-country");
  if(hc) hc.onclick=()=>{
    const html=c.history.map((h,i)=>`<div class="card" data-hi="${i}"><div class="title">${h[0]} ${h[1]}</div><div class="k">${h[2]}</div></div>`).join("");
    openDrawer(c.n+" · 历史政经环境",html);
    setTimeout(()=>{
      dBody.querySelectorAll("[data-hi]").forEach(el=>el.onclick=()=>{
        const h=c.history[+el.dataset.hi];
        openDrawer(h[0]+" "+h[1],`<div class="line">${h[2]}<br>表现：${h[3]}</div>`);
      });
    },0);
  };
 }
 if(tab==="推演"){
  view.innerHTML=`
   <div class="hud"><div class="sub">MACRO VARIABLE</div>
    <div class="row" style="margin-top:6px">${window.VARS.map(v=>`<button class="tag ${state.varSel===v?'on':''}" data-v="${v}">${v}</button>`).join("")}</div>
    <div class="line c" style="margin-top:8px">当前：${state.varSel}</div>
    <div class="line k">先自己推：点选传导节点 → 提交后对照系统链</div>
   </div>
   <div class="hud"><div class="sub">STEP 1 自己推</div>
    <div class="row" style="margin-top:6px">${["利率↑","折现率↑","估值↓","美元↑","新兴承压","信用收缩","能源↑","通胀↑","避险↑","成长承压"].map(s=>`<button class="tag ${state.picked.includes(s)?'on':''}" data-s="${s}">${s}</button>`).join("")}</div>
    <button class="tag on" id="submit-sim" style="margin-top:8px">提交推演</button>
   </div>
   ${state.submitted?`<div class="hud"><div class="sub">STEP 2 对照与匹配</div>
    <div class="line">系统链：利率↑ → 折现率↑ → 估值↓ → 美元↑ → 信用收缩</div>
    <div class="line g">受益：现金/短债/价值/能源</div>
    <div class="line r">承压：成长/长久期/高杠杆</div>
    <div class="line y">匹配果园：紧缩果园</div>
    <button class="tag on" id="to-orch">去策略</button>
   </div>`:""}`;
  view.querySelectorAll("[data-v]").forEach(el=>el.onclick=()=>{state.varSel=el.dataset.v;state.picked=[];state.submitted=false;render();});
  view.querySelectorAll("[data-s]").forEach(el=>el.onclick=()=>{if(state.submitted)return;const s=el.dataset.s;state.picked=state.picked.includes(s)?state.picked.filter(x=>x!==s):[...state.picked,s];render();});
  const sb=document.getElementById("submit-sim"); if(sb) sb.onclick=()=>{state.submitted=true;render();};
  const to=document.getElementById("to-orch"); if(to) to.onclick=()=>{state.tab="策略";render();};
 }
 if(tab==="策略") view.innerHTML=`<div class="hud"><div class="sub">ORCHARD MATRIX</div>${window.ORCH.map(o=>`<div class="card" data-orch="${o[0]}"><div class="row"><span class="title">${o[0]}</span><span style="flex:1"></span><span class="y">[${o[1]}]</span><span class="k">›</span></div></div>`).join("")}</div>`;
 if(tab==="历史") view.innerHTML=`<div class="hud"><div class="sub">HISTORY TIMELINE</div>${window.HIST.map(h=>`<div class="card" data-hist="${h[0]}"><div class="title">${h[0]}</div><div class="k">${h[1]}</div></div>`).join("")}</div>`;
 if(tab==="训练") view.innerHTML=`<div class="hud"><div class="sub">TRAINING</div>${["每日一题","情景识别训练","果园匹配训练","错题本","认知陷阱库","概念卡片"].map(x=>`<div class="card">${x}</div>`).join("")}</div>`;
 if(tab==="复盘") view.innerHTML=`<div class="hud"><div class="sub">REVIEW</div><div class="line">校准分数：命中率 61% · 高置信 58%</div><div class="line k">偏差画像：过早抄底 / 线性外推</div>${["判断：我看空成长","决策：减仓/加现金","对策：对冲/设失效条件"].map(x=>`<div class="card">${x}</div>`).join("")}<button class="tag on" id="add-rev">+ 新增判断</button></div>`;
 if(tab==="知识库") view.innerHTML=`<div class="hud"><div class="sub">KNOWLEDGE BASE</div><div class="row">${["新变量","新历史","新国家","新行业","新公司","新商品","新股市","新期货","新果园","新题目","新概念"].map(x=>`<button class="tag">+ ${x}</button>`).join("")}</div><div class="line k" style="margin-top:8px">已录入：变量 20 / 历史 50 / 国家 5 / 果园 7</div></div>`;
 if(tab==="市场") view.innerHTML=`<div class="hud"><div class="sub">MARKETS</div>${[["中国股市","上证/深成/创业板/恒指"],["美国股市","标普/纳指/道指"],["原油期货","NYMEX/ICE/上期所"],["黄金期货","COMEX/上期所"],["铁矿石期货","大商所/新交所"]].map(m=>`<div class="card" data-mkt="${m[0]}" data-mb="${m[1]}"><div class="title">${m[0]}</div><div class="k">${m[1]}</div></div>`).join("")}</div>`;

 view.querySelectorAll("[data-hot]").forEach(el=>el.onclick=()=>openDrawer(el.dataset.hot,`<div class="line">起因/主体/传导链/匹配果园<br><button class="tag on" onclick="document.querySelector('[data-tab=推演]').click()">去推演</button></div>`));
 view.querySelectorAll("[data-orch]").forEach(el=>el.onclick=()=>{const o=window.ORCH.find(x=>x[0]===el.dataset.orch);openDrawer(o[0],`<div class="line">风险：${o[1]}<br>配置：${o[2]}<br>回避：${o[3]}<br>仓位：${o[4]}</div>`);});
 view.querySelectorAll("[data-hist]").forEach(el=>el.onclick=()=>{const h=window.HIST.find(x=>x[0]===el.dataset.hist);openDrawer(h[0],`<div class="line">${h[1]}<br>表现：${h[2]}</div>`);});
 view.querySelectorAll("[data-mkt]").forEach(el=>el.onclick=()=>openDrawer(el.dataset.mkt,`<div class="line">${el.dataset.mb}</div>`));
 const addRev=document.getElementById("add-rev"); if(addRev) addRev.onclick=()=>openDrawer("新增复盘",`<div class="line">判断 / 决策 / 对策 + 置信度 + 验证条件</div>`);
}

function render(){renderNav();renderView();}
renderTicker();render();

setInterval(()=>{tick=tick.map(x=>[x[0],+(x[1]*(1+(Math.random()-.5)*.004)).toFixed(2),+(x[2]+(Math.random()-.5)*.2).toFixed(2)]);renderTicker();},1600);
})();
