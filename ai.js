(function(){
  const K="bj_ai_key",U="bj_ai_url",M="bj_ai_model",C="bj_ai_cache";
  function cache(){try{return JSON.parse(localStorage.getItem(C)||"{}")}catch(e){return{}}}
  function saveC(o){try{localStorage.setItem(C,JSON.stringify(o))}catch(e){}}
  window.BJ_AI={
    key:localStorage.getItem(K)||"",
    url:localStorage.getItem(U)||"https://api.deepseek.com/chat/completions",
    model:localStorage.getItem(M)||"deepseek-chat",
    set(k,u,m){
      this.key=k||"";this.url=u||"https://api.deepseek.com/chat/completions";this.model=m||"deepseek-chat";
      localStorage.setItem(K,this.key);localStorage.setItem(U,this.url);localStorage.setItem(M,this.model);
    },
    async ask(prompt,max=700){
      if(!this.key)throw new Error("未设置 AI Key");
      const c=cache(),h=(this.model+"|"+prompt).slice(0,180);
      if(c[h]&&Date.now()-c[h].t<86400000)return c[h].v;
      const r=await fetch(this.url,{
        method:"POST",
        headers:{"Content-Type":"application/json","Authorization":"Bearer "+this.key},
        body:JSON.stringify({
          model:this.model,
          messages:[
            {role:"system",content:"你是宏观策略与因果推演助手。用简洁中文、分点、结构化输出；不做投资建议；标明是推演框架。"},
            {role:"user",content:prompt}
          ],
          temperature:0.4,max_tokens:max
        })
      });
      if(!r.ok)throw new Error("AI请求失败 "+r.status);
      const d=await r.json();
      const v=(d.choices&&d.choices[0]&&d.choices[0].message&&d.choices[0].message.content)||"";
      c[h]={t:Date.now(),v:v};saveC(c);return v;
    }
  };
})();
