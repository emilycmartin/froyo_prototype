def rep(path,old,new,cnt=1):
    s=open(path).read(); assert s.count(old)>=1,(path,old[:50]); open(path,"w").write(s.replace(old,new,cnt))
rep("index.html","</style>",'''.hrow{display:grid;grid-template-columns:1fr 90px auto;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);font-size:14px}
.bar{display:block;height:10px;background:var(--line);border-radius:5px}.bar i{display:block;height:100%;background:var(--accent);border-radius:5px}
.trow{display:grid;grid-template-columns:1fr;gap:6px;padding:10px 0;border-bottom:1px solid var(--line)}
input[type=url],.trow input{font:13px ui-monospace,Menlo,Consolas,monospace;width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--text)}
</style>''')
rep("index.html",'<section id="build">','<div class="row"><button class="chip" id="bHist">History</button><button class="chip" id="bTags">NFC tags</button></div>\n<section id="build">')
rep("index.html",'<p class="note" id="err"></p>','''<section id="history" class="hide"><h1 style="font-size:24px">Cup history</h1>
<div id="hstats" class="stage" style="display:block;line-height:1.7"></div><div id="hlist"></div>
<div class="row" style="margin-top:14px"><button class="ghost" id="hback">Back to cup</button><button class="ghost" id="hclear">Clear history</button></div></section>
<section id="tags" class="hide"><h1 style="font-size:24px">NFC tag links</h1>
<p class="sub">Write one link per sticker. The page link below must open on your phone. Links are for the shop currently selected.</p>
<label for="base" class="note">Page link</label><input id="base" type="url" autocapitalize="off" spellcheck="false"><div id="tlist"></div>
<div class="row" style="margin-top:14px"><button class="ghost" id="tback">Back to cup</button></div></section>
<p class="note" id="err"></p>''')
A="src/app.js"
rep(A,'function show(id){["build","guess","receipt"].forEach(','function show(id){["build","guess","receipt","history","tags"].forEach(')
rep(A,'shop=DATA.shops[id];cup=[];guess=null;','shop=DATA.shops[id];cup=[];guess=null;logged=false;')
rep(A,'cup.push(Object.assign({base:it.kind==="base"},it));','if(logged&&!quiet){cup=[];guess=null;logged=false}cup.push(Object.assign({base:it.kind==="base"},it));if(!quiet)show("build");')
rep(A,'listen:listen}))','listen:listen,done:logged}))')
rep(A,'(saved.ids||[]).forEach(function(i){add(i,true)})}else pick("mimis",true);','(saved.ids||[]).forEach(function(i){add(i,true)});logged=!!saved.done}else pick("mimis",true);')
rep(A,'else{guess=null;show("receipt");tab(true)}};','else{guess=null;logCup();show("receipt");tab(true)}};')
rep(A,'$("reveal").onclick=function(){guess=parseFloat($("g").value);show("receipt");tab(true)};','$("reveal").onclick=function(){guess=parseFloat($("g").value);logCup();show("receipt");tab(true)};')
rep(A,'if(m||s)history.replaceState(null,"",location.pathname+location.search)}','''var t=/^#(finish|history|tags|new)$/.exec(location.hash);
 if(t){if(t[1]==="finish")$("finish").onclick();else if(t[1]==="new")pick(shop.id);else if(t[1]==="history"){renderHistory();show("history")}else{renderTags();show("tags")}}
 if(m||s||t)history.replaceState(null,"",location.pathname+location.search)}''')
new='''var logged=false,HK="froyo-history-v1",BK="froyo-base-v1",DEFAULT_BASE="https://claude.ai/artifact/VDCjEcoYcQ9iR5Ea4FvjKS";
function hist(){try{return JSON.parse(localStorage.getItem(HK))||[]}catch(e){return[]}}
function logCup(){if(logged||!cup.length)return;logged=true;var r=res(),top=cup.filter(function(c){return!c.base&&c.oz}).reduce(function(a,c){return a+c.oz},0),h=hist();
 h.unshift({t:Date.now(),shop:shop.id,size:sizeId,n:cup.length,total:Math.round(r.total*100)/100,oz:r.oz,top:r.oz?top/r.oz:null,guess:(guess!==null&&!isNaN(guess))?guess:null});
 try{localStorage.setItem(HK,JSON.stringify(h.slice(0,200)))}catch(e){}save()}
function renderHistory(){var h=hist(),st=$("hstats"),L=$("hlist");
 if(!h.length){st.innerHTML="<b>No cups yet.</b><br>Finish a cup and it shows up here.";L.innerHTML="";return}
 var sum=h.reduce(function(a,c){return a+c.total},0),ts=h.filter(function(c){return c.top!==null}),g=h.filter(function(c){return c.guess!==null}),by={};h.forEach(function(c){by[c.shop]=(by[c.shop]||0)+1});
 var fav=Object.keys(by).sort(function(a,b){return by[b]-by[a]})[0];
 st.innerHTML="<b>"+h.length+" cup"+(h.length>1?"s":"")+"</b> · "+money(sum)+" total · "+money(sum/h.length)+" average<br>Most visited: "+DATA.shops[fav].name+(ts.length?"<br>Average toppings share: "+Math.round(ts.reduce(function(a,c){return a+c.top},0)/ts.length*100)+"% of weight":"")+(g.length?"<br>Average guess miss: "+money(g.reduce(function(a,c){return a+Math.abs(c.guess-c.total)},0)/g.length):"");
 var mx=Math.max.apply(null,h.map(function(c){return c.total}))||1;
 L.innerHTML=h.slice(0,12).map(function(c){return'<div class="hrow"><span>'+new Date(c.t).toLocaleDateString(undefined,{month:"short",day:"numeric"})+" · "+DATA.shops[c.shop].name+'</span><span class="bar"><i style="width:'+Math.round(c.total/mx*100)+'%"></i></span><b>'+money(c.total)+"</b></div>"}).join("")}
function renderTags(){var b=($("base").value||DEFAULT_BASE).replace(/#.*$/,"").trim(),rows=[["Select "+shop.name,"#shop-"+shop.id]].concat(shop.items.map(function(it){return[(it.kind==="base"?"Base: ":"")+it.name,"#add-"+shop.id+"-"+it.id]}),[["Finish cup","#finish"],["New cup","#new"]]);
 try{localStorage.setItem(BK,b)}catch(e){}
 $("tlist").innerHTML=rows.map(function(r){return'<div class="trow"><b>'+r[0]+'</b><input readonly value="'+b+r[1]+'" aria-label="Link for '+r[0]+'"><button class="ghost">Copy</button></div>'}).join("")}
function start(){ladder();
 $("bHist").onclick=function(){renderHistory();show("history")};$("bTags").onclick=function(){renderTags();show("tags")};
 $("hback").onclick=$("tback").onclick=function(){show("build")};
 $("hclear").onclick=function(){if(this.dataset.s){try{localStorage.removeItem(HK)}catch(e){}this.dataset.s="";this.textContent="Clear history";renderHistory()}else{this.dataset.s="1";this.textContent="Tap again to confirm"}};
 var sb=null;try{sb=localStorage.getItem(BK)}catch(e){}$("base").value=sb||DEFAULT_BASE;$("base").oninput=renderTags;
 $("tlist").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var i=b.previousElementSibling;try{navigator.clipboard.writeText(i.value)}catch(x){i.select();document.execCommand("copy")}b.textContent="Copied";setTimeout(function(){b.textContent="Copy"},1200)});'''
rep(A,'function start(){ladder();',new)
