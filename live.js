(function(){
  const LS="bj_live_v1";
  const DEF={updated:null,src:{},fx:{},ust:{y10:4.28,y2:4.5,spread:-.22},cmd:{oil:78.4,gold:3362.8,copper:4.3,soy:1040,corn:480,spx:5977,ndx:21300},crypto:{BTC:68420,ETH:3520},events:[],risk:{},real:1.8,goil:43,cuau:4.9};
  function load(){try{const x=JSON.parse(localStorage.getItem(LS)||"null");return x?Object.assign({},DEF,x):Object.assign({},DEF);}catch(e){return Object.assign({},DEF);}}
  const L=window.BJ_LIVE=load();
  async function tf(url,ms=7000,proxy=false){
    const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),ms);
    try{
      const u=proxy?("https://api.allorigins.win/raw?url="+encodeURIComponent(url)):url;
      const r=await fetch(u,{signal:ctl.signal,cache:"no-store"});
      clearTimeout(tm);if(!r.ok)throw 0;return await r.text();
    }catch(e){clearTimeout(tm);throw e;}
  }
  async function refresh(){
    const tasks=[];
    tasks.push((async()=>{
      const u="https://api.frankfurter.app/latest?from=USD&to=CNY,EUR,JPY,GBP,INR,KRW,AUD,CAD,BRL,MXN,ZAR";
      try{const d=JSON.parse(await tf(u,6500));if(d.rates){L.fx=d.rates;L.src.fx=true;}}
      catch(e){try{const d=JSON.parse(await tf(u,8000,true));if(d.rates){L.fx=d.rates;L.src.fx=true;}}catch(_){}}
    })());
    tasks.push((async()=>{
      try{
        const u="https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/2025/all?type=daily_treasury_yield_curve&field_tdr_date_value=2025&page&_format=csv";
        const t=await tf(u,8500,true),lines=t.trim().split(/\r?\n/);
        if(lines.length>1){
          const h=lines[0].split(","),r=lines[1].split(",");
          const i2=h.findIndex(x=>/2 Yr/i.test(x)),i10=h.findIndex(x=>/10 Yr/i.test(x));
          if(i2>=0&&i10>=0){const y2=+r[i2],y10=+r[i10];if(y10>0&&y2>0){L.ust={y10:y10,y2:y2,spread:+(y10-y2).toFixed(2)};L.src.ust=true;}}
        }
      }catch(e){}
    })());
    tasks.push((async()=>{
      try{
        const t=await tf("https://stooq.com/q/l/?s=cl.f,gc.f,hg.f,zs.f,zc.f,^spx,^ndq&f=sd2t2ohlcv&h&e=csv",8500,true);
        const map={};t.trim().split(/\r?\n/).slice(1).forEach(r=>{const p=r.split(",");if(p.length>6)map[p[0].toLowerCase()]=+p[6];});
        const set=(k,v)=>{if(v>0){L.cmd[k]=v;L.src.stooq=true;}};
        if(map["cl.f"])set("oil",map["cl.f"]);if(map["gc.f"])set("gold",map["gc.f"]);if(map["hg.f"])set("copper",map["hg.f"]);if(map["zs.f"])set("soy",map["zs.f"]);if(map["zc.f"])set("corn",map["zc.f"]);if(map["^spx"])set("spx",map["^spx"]);if(map["^ndq"])set("ndx",map["^ndq"]);
      }catch(e){}
    })());
    tasks.push((async()=>{
      try{
        const u="https://api.binance.com/api/v3/ticker/24hr?symbols="+encodeURIComponent(JSON.stringify(["BTCUSDT","ETHUSDT"]));
        const a=JSON.parse(await tf(u,6500));
        a.forEach(x=>{const n=x.symbol==="BTCUSDT"?"BTC":"ETH";L.crypto[n]=+(+x.lastPrice).toFixed(2);});L.src.binance=true;
      }catch(e){}
    })());
    tasks.push((async()=>{
      try{
        const d=JSON.parse(await tf("data/live.json?t="+Date.now(),4500));
        if(d){["fx","ust","cmd","crypto"].forEach(k=>{if(d[k])L[k]=Object.assign({},L[k],d[k]);});L.src.actions=true;}
      }catch(e){}
    })());
    await Promise.all(tasks);
    if(!L.events||!L.events.length){
      // 不在 live 里清空 events_ext 的内容
    }
    L.real=+(L.ust.y10-2).toFixed(2);
    L.goil=+(L.cmd.gold/Math.max(1,L.cmd.oil)).toFixed(1);
    L.cuau=+(L.cmd.copper/Math.max(1,L.cmd.gold)*100).toFixed(2);
    L.updated=new Date().toLocaleString();
    try{localStorage.setItem(LS,JSON.stringify(L));}catch(e){}
    if(window.__onLive)try{window.__onLive()}catch(e){}
    return L;
  }
  window.BJ_LIVE_READY=refresh();
  setInterval(refresh,300000);
})();
