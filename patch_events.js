(function(){
  function sync(){
    const items=window.BJ_EVENTS||(window.BJ_LIVE&&window.BJ_LIVE.events)||[];
    if(!window.BJ_LIVE)window.BJ_LIVE={};
    if(items.length){
      window.BJ_LIVE.events=items;
      window.BJ_LIVE.src=window.BJ_LIVE.src||{};
      window.BJ_LIVE.src.gdelt=true;
      const risk={};
      items.forEach(x=>{if(x.country)risk[x.country]=(risk[x.country]||0)+1;});
      window.BJ_LIVE.risk=Object.assign({},window.BJ_LIVE.risk||{},risk);
    }
    injectSituation();
  }
  function openDrawer(t,h){
    const m=document.getElementById("mask"),d=document.getElementById("drawer");
    const dt=document.getElementById("drawer-title"),db=document.getElementById("drawer-body");
    if(!m||!d||!dt||!db)return;
    dt.textContent=t;db.innerHTML=h;
    m.classList.add("open");d.classList.add("open");
  }
  function eventHtml(e){
    const title=(e.country?("["+e.country.toUpperCase()+"] "):"")+(e.title||"实时事件");
    return '<div class="line">事件：'+title+'<br><br>产业链(货)：事件→供给/需求预期→商品/运价/价格<br>资金链(钱)：风险偏好→资金流→资产波动→估值<br>政治链(权)：政府/监管/地缘→政策/制裁/关税<br>情绪链(心)：媒体叙事→情绪放大→自我实现<br><br>匹配策略：<span class="y">过渡均衡策略</span><br><br>'+
      (e.url?'<a href="'+e.url+'" target="_blank" style="color:#e6c88f">打开原文</a><br><br>':"")+
      '<button class="tag on" onclick="window.__goSim(\'地缘升级\')">带入推演沙盘</button></div>';
  }
  function injectSituation(){
    if(!location.search.includes("tab=pulse")&&!location.search.includes("tab=%E6%80%81%E5%8A%BF"))return;
    const view=document.getElementById("view");
    if(!view)return;
    let old=document.getElementById("extEvBox");if(old)old.remove();
    const items=(window.BJ_EVENTS||[]).slice(0,8);
    if(!items.length)return;
    const box=document.createElement("div");
    box.id="extEvBox";
    box.className="hud";
    box.innerHTML='<div class="sub">外部实时事件 · GDELT/缓存</div>'+
      items.map((e,i)=>'<div class="card" data-ext="'+i+'"><div class="title">'+((e.title||"").slice(0,70))+'</div><div class="k">'+(e.tag||"实时脉冲")+(e.country?(" · "+e.country.toUpperCase()):"")+'</div></div>').join("");
    view.appendChild(box);
    box.querySelectorAll("[data-ext]").forEach(el=>el.onclick=()=>{
      const e=items[+el.dataset.ext];
      openDrawer("外部事件 · "+(e.tag||"实时脉冲"),eventHtml(e));
    });
  }
  function hook(){
    const prev=window.__onLive;
    window.__onLive=function(){
      if(prev)try{prev()}catch(e){}
      sync();
    };
    window.__onEvents=sync;
    sync();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(hook,300));
  else setTimeout(hook,300);
  setTimeout(sync,1500);
  setInterval(sync,15000);
})();
