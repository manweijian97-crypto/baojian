(function(){
  const LS="bj_live_v1";
  const DEF={updated:null,src:{},fx:{},ust:{y10:4.28,y2:4.50,spread:-.22},cmd:{oil:78.4,gold:3362.8,copper:4.3,soy:1040,corn:480,spx:5977,ndx:21300},crypto:{BTC:68420,ETH:3520},events:[],risk:{},real:1.8,goil:43,cuau:4.9};
  function load(){try{const x=JSON.parse(localStorage.getItem(LS)||"null");return x?Object.assign({},DEF,x):Object.assign({},DEF);}catch(e){return Object.assign({},DEF);}}
  const L=window.BJ_LIVE=load();
  async function tf(url,ms=7000,proxy=false){
    const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),ms);
    try{
      const u=proxy?("https://api.allorigins.win/raw?url="+encodeURIComponent(url)):url;
      const r=await fetch(u,{signal:ctl.signal});
      clearTimeout(tm);
      if(!r.ok)throw 0;
      return await r.text();
    }catch(e){clearTimeout(tm);throw e;}
  }
  function matchC(t){
    const s=(t||"").toLowerCase();
    const m=[["cn","china|chinese|beijing|中国|北京"],["us","united states|u\\.s\\.|washington|america|美联储|美国"],["ru","russia|putin|kremlin|俄罗斯|普京"],["ua","ukraine|kyiv|乌克兰"],["sa","saudi|gulf|opec|中东|沙特"],["ir","iran|tehran|伊朗"],["il","israel|gaza|hamas|以色列|加沙"],["in","india|modi|印度"],["jp","japan|tokyo|日本"],["kr","korea|seoul|韩国"],["eu","europe|eu|ecb|european|欧洲"],["de","germany|berlin|德国"],["gb","britain|uk|英国"],["tr","turkey|turkish|土耳其"],["br","brazil|巴西"],["mx","mexico|墨西哥"],["af","africa|非洲"],["ar","argentina|阿根廷"],["au","australia|澳洲"],["id","indonesia|印尼"]];
    for(const x of m)if(new RegExp(x[1],"i").test(s))return x[0];
    return "";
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
        const t=await tf(u,8500,true);
        const lines=t.trim().split(/\r?\n/);
        if(lines.length>1){
          const h=lines[0].split(","),r=lines[1].split(",");
          const i2=h.findIndex(x=>/2 Yr/i.test(x)),i10=h.findIndex(x=>/10 Yr/i.test(x));
          if(i2>=0&&i10>=0){const y2=parseFloat(r[i2]),y10=parseFloat(r[i10]);if(y10>0&&y2>0){L.ust={y10:y10,y2:y2,spread:+(y10-y2).toFixed(2)};L.src.ust=true;}}
        }
      }catch(e){}
    })());
    tasks.push((async()=>{
      try{
        const u="https://stooq.com/q/l/?s=cl.f,gc.f,hg.f,zs.f,zc.f,^spx,^ndq&f=sd2t2ohlcv&h&e=csv";
        const t=await tf(u,8500,true);
        const rows=t.trim().split(/\r?\n/).slice(1),map={};
        rows.forEach(r=>{const p=r.split(",");if(p.length>6)map[p[0].toLowerCase()]=parseFloat(p[6]);});
        const set=(k,v)=>{if(v>0){L.cmd[k]=v;L.src.stooq=true;}};
        if(map["cl.f"])set("oil",map["cl.f"]);
        if(map["gc.f"])set("gold",map["gc.f"]);
        if(map["hg.f"])set("copper",map["hg.f"]);
        if(map["zs.f"])set("soy",map["zs.f"]);
        if(map["zc.f"])set("corn",map["zc.f"]);
        if(map["^spx"])set("spx",map["^spx"]);
        if(map["^ndq"])set("ndx",map["^ndq"]);
      }catch(e){}
    })());
    tasks.push((async()=>{
      try{
        const u="https://api.binance.com/api/v3/ticker/24hr?symbols="+encodeURIComponent(JSON.stringify(["BTCUSDT","ETHUSDT"]));
        const a=JSON.parse(await tf(u,6500));
        a.forEach(x=>{const n=x.symbol==="BTCUSDT"?"BTC":"ETH";L.crypto[n]=+(+x.lastPrice).toFixed(2);});
        L.src.binance=true;
      }catch(e){}
    })());
    tasks.push((async()=>{
      try{
        const u="https://api.gdeltproject.org/api/v2/doc/doc?query=(geopolitics%20OR%20conflict%20OR%20sanctions%20OR%20tariff%20OR%20war)&mode=artlist&maxrecords=12&format=json&sort=hybridrel";
        const d=JSON.parse(await tf(u,8500,true));
        const arr=(d.articles||[]).slice(0,12).map(a=>({t:a.title||"",u:a.url||"",d:a.domain||"",ts:a.seendate||"",c:matchC(a.title||"")}));
        if(arr.length){L.events=arr;L.src.gdelt=true;}
      }catch(e){}
    })());
    tasks.push((async()=>{
      try{
        const d=JSON.parse(await tf("data/live.json",4500));
        if(d){["fx","ust","cmd","crypto","events"].forEach(k=>{if(d[k])L[k]=Object.assign({},L[k],d[k]);});L.src.actions=true;}
      }catch(e){}
    })());
    await Promise.all(tasks);
    L.risk={};
    (L.events||[]).forEach(x=>{if(x.c)L.risk[x.c]=(L.risk[x.c]||0)+1;});
    L.real=+(L.ust.y10-2).toFixed(2);
    L.goil=+(L.cmd.gold/Math.max(1,L.cmd.oil)).toFixed(1);
    L.cuau=+(L.cmd.copper/Math.max(1,L.cmd.gold)*100).toFixed(2);
    L.updated=new Date().toLocaleString();
    try{localStorage.setItem(LS,JSON.stringify(L));}catch(e){}
    if(window.__onLive)window.__onLive();
    return L;
  }
  window.BJ_LIVE_READY=refresh();
  setInterval(refresh,300000);
})();
