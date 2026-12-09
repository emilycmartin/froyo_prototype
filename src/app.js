/* UI, state, routing, NFC links. Needs Engine and art.js. */
var DATA,shop,cup=[],sizeId=null,listen=false,soundOn=true,guess=null;
var $=function(i){return document.getElementById(i)};
function money(x){return"$"+x.toFixed(2)}
function save(){try{localStorage.setItem("froyo-cup-v1",JSON.stringify({shop:shop.id,size:sizeId,ids:cup.map(function(c){return c.id}),listen:listen,done:logged}))}catch(e){}}
function res(){return Engine.price(shop,cup,sizeId)}
function draw(){var r=res();
 $("total").innerHTML=listen?"$•••<span>listening…</span>":money(r.total)+"<span>"+(r.oz!==null?r.oz.toFixed(1)+" oz":(cup.length?"priced by size":"add a base"))+"</span>";
 $("cup").innerHTML=cup.length?cup.map(function(c){return"<li>"+c.name+(listen||c.oz==null?"":" · "+c.oz.toFixed(1)+" oz")+"</li>"}).join(""):"<li>Empty cup. Tap something to add it.</li>";
 $("dot").style.bottom=Math.min(1,Math.log(Engine.freq(r.total)/Engine.BASE)/Engine.RANGE)*194+"px";
 drawCup()}
function ladder(){var s="";[0,8,16,24].forEach(function(d){var b=Math.min(1,Math.log(Engine.freq(d)/Engine.BASE)/Engine.RANGE)*194;s+='<i style="bottom:'+b+'px"></i><small style="bottom:'+(b-6)+'px">'+(d?"$"+d:"low")+"</small>"});$("ladder").insertAdjacentHTML("afterbegin",s)}
function chips(id,list,cur,fn){$(id).innerHTML=list.map(function(x){return'<button class="chip" data-k="'+x[0]+'" aria-pressed="'+(x[0]===cur)+'">'+x[1]+"</button>"}).join("");$(id).onclick=function(e){var b=e.target.closest(".chip");if(b)fn(b.dataset.k)}}
function sizeChips(){chips("sizes",shop.pricing.sizes.map(function(z){return[z.id,z.name+" "+money(z.price)]}),sizeId,setSize)}
function pick(id,quiet){shop=DATA.shops[id];cup=[];guess=null;logged=false;window.CUP_ART=shop.art;
 var m=shop.pricing.model==="bySize";sizeId=m?shop.pricing.sizes[0].id:null;
 $("title").textContent=shop.name+" cup";$("blurb").textContent=shop.blurb;
 chips("shops",Object.keys(DATA.shops).map(function(k){return[k,DATA.shops[k].name]}),id,function(k){pick(k)});
 $("sizes").classList.toggle("hide",!m);if(m)sizeChips();
 $("items").innerHTML=shop.items.map(function(it){return'<button class="add" data-id="'+it.id+'"><b>'+it.name+"</b><small>"+(it.kind==="base"?"base · ":"")+(it.premium?"premium · ":"")+"tap to add</small></button>"}).join("");
 show("build");draw();if(!quiet)save()}
function setSize(k){var b=res().total;sizeId=k;sizeChips();Engine.blip(Engine.freq(b),Engine.freq(res().total),soundOn);draw();save()}
function add(id,quiet){var it=shop.items.filter(function(x){return x.id===id})[0];if(!it)return;var b=res().total;if(logged&&!quiet){cup=[];guess=null;logged=false}cup.push(Object.assign({base:it.kind==="base"},it));if(!quiet)show("build");fresh=!quiet;if(!quiet)Engine.blip(Engine.freq(b),Engine.freq(res().total),soundOn);draw();save()}
function show(id){["build","guess","receipt","history","tags"].forEach(function(s){$(s).classList.toggle("hide",s!==id)})}
function receipt(data){var r=res(),o=r.oz,hd='<div class="l"><b>'+shop.name.toUpperCase()+'</b><span>'+(o!==null?"self-serve":"staff-built")+'</span></div><hr>';
 var lines=r.lines.map(function(l){return'<div class="l"><span>'+l[0]+"</span><span>"+money(l[1])+"</span></div>"}).join("");
 var tot='<hr><div class="l"><b>TOTAL (pre-tax)</b><b>'+money(r.total)+"</b></div>";
 if(!data){$("paper").innerHTML=hd+lines+tot;return}
 var top=cup.filter(function(c){return!c.base&&c.oz}).reduce(function(a,c){return a+c.oz},0),x="";
 if(o!==null)x+='<div class="l"><span>Weight</span><span>'+o.toFixed(1)+' oz</span></div><div class="l"><span>Price per oz</span><span>'+money(shop.pricing.rate)+'</span></div><div class="l"><span>Toppings share</span><span>'+(o?Math.round(top/o*100):0)+"% of weight</span></div>";
 var g=guess!==null&&!isNaN(guess)?'<hr><div class="l"><span>You guessed</span><span>'+money(guess)+'</span></div><div class="l"><span>Off by</span><span>'+money(Math.abs(guess-r.total))+"</span></div>":"";
 var n=Engine.nutrition(cup),nu=n.counted?'<div class="n">Toppings only (brand data × assumed weights): about '+Math.round(n.kcal)+" kcal, "+Math.round(n.sugar)+" g sugar, "+Math.round(n.protein)+" g protein. Yogurt base not published.</div>":'<div class="n">Nutrition: not published online as far as we found. No estimate shown.</div>';
 var other=DATA.shops[shop.id==="mimis"?"16handles":"mimis"],cmpLine=o!==null?'<div class="n">Same weight at '+other.name+" ("+money(other.pricing.rate)+"/oz): "+money(o*other.pricing.rate)+"</div>":"";
 var cm=DATA.cmp.filter(function(c){return c.shop!==shop.id}).map(function(c){return DATA.shops[c.shop].name+" "+money(c.price)+(c.grade==="D"?"*":"")}).join(", ");
 var ph=shop.items.some(function(i){return i.placeholder})?'<div class="n">Menu items for this shop are placeholders.</div>':"";
 $("paper").innerHTML=hd+lines+x+tot+g+"<hr>"+cmpLine+'<div class="n">Entry cups elsewhere in our set: '+cm+"</div>"+nu+ph}
function tab(d){$("tData").setAttribute("aria-pressed",d);$("tPlain").setAttribute("aria-pressed",!d);receipt(d)}
function route(){var m=/^#add-([a-z0-9]+)-([a-z0-9-]+)$/.exec(location.hash),s=/^#shop-([a-z0-9]+)$/.exec(location.hash);
 if(m&&DATA.shops[m[1]]){if(!shop||shop.id!==m[1])pick(m[1],true);add(m[2]);if(!Engine.running())$("unlock").classList.remove("hide")}
 else if(s&&DATA.shops[s[1]])pick(s[1]);
 var t=/^#(finish|history|tags|new)$/.exec(location.hash);
 if(t){if(t[1]==="finish")$("finish").onclick();else if(t[1]==="new")pick(shop.id);else if(t[1]==="history"){renderHistory();show("history")}else{renderTags();show("tags")}}
 if(m||s||t)history.replaceState(null,"",location.pathname+location.search)}
var logged=false,HK="froyo-history-v1",BK="froyo-base-v1",DEFAULT_BASE="https://emilycmartin.github.io/froyo_prototype/";
function pageBase(){var h=location.hostname||"";return(/^https?:$/.test(location.protocol)&&!/claude|anthropic/.test(h))?location.origin+location.pathname:DEFAULT_BASE}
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
function renderTags(){var b=($("base").value||pageBase()).replace(/#.*$/,"").trim(),rows=[["Select "+shop.name,"#shop-"+shop.id]].concat(shop.items.map(function(it){return[(it.kind==="base"?"Base: ":"")+it.name,"#add-"+shop.id+"-"+it.id]}),[["Finish cup","#finish"],["New cup","#new"]]);
 $("tlist").innerHTML=rows.map(function(r){return'<div class="trow"><b>'+r[0]+'</b><input readonly value="'+b+r[1]+'" aria-label="Link for '+r[0]+'"><button class="ghost">Copy</button></div>'}).join("")}
function start(){ladder();
 $("bHist").onclick=function(){renderHistory();show("history")};$("bTags").onclick=function(){renderTags();show("tags")};
 $("hback").onclick=$("tback").onclick=function(){show("build")};
 $("hclear").onclick=function(){if(this.dataset.s){try{localStorage.removeItem(HK)}catch(e){}this.dataset.s="";this.textContent="Clear history";renderHistory()}else{this.dataset.s="1";this.textContent="Tap again to confirm"}};
 var sb=null;try{sb=JSON.parse(localStorage.getItem(BK))}catch(e){}$("base").value=(sb&&sb.v&&sb.d===pageBase())?sb.v:pageBase();
 $("base").oninput=function(){try{localStorage.setItem(BK,JSON.stringify({v:this.value,d:pageBase()}))}catch(e){}renderTags()};
 $("breset").onclick=function(){try{localStorage.removeItem(BK)}catch(e){}$("base").value=pageBase();renderTags()};
 $("tlist").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var i=b.previousElementSibling;try{navigator.clipboard.writeText(i.value)}catch(x){i.select();document.execCommand("copy")}b.textContent="Copied";setTimeout(function(){b.textContent="Copy"},1200)});
 $("items").addEventListener("click",function(e){var b=e.target.closest(".add");if(b)add(b.dataset.id)});
 $("listen").onclick=function(){listen=!listen;this.setAttribute("aria-pressed",listen);draw();save()};
 $("sound").onclick=function(){soundOn=!soundOn;this.setAttribute("aria-pressed",soundOn);this.textContent=soundOn?"Sound on":"Sound off"};
 $("undo").onclick=function(){if(!cup.length)return;var b=res().total;cup.pop();Engine.blip(Engine.freq(b),Engine.freq(res().total),soundOn);draw();save()};
 $("replay").onclick=function(){Engine.blip(Engine.BASE,Engine.freq(res().total),soundOn)};
 $("finish").onclick=function(){if(!cup.length)return;if(listen){show("guess");$("g").focus()}else{guess=null;logCup();show("receipt");tab(true)}};
 $("reveal").onclick=function(){guess=parseFloat($("g").value);logCup();show("receipt");tab(true)};
 $("tPlain").onclick=function(){tab(false)};$("tData").onclick=function(){tab(true)};
 $("again").onclick=function(){$("g").value="";pick(shop.id)};
 ["touchend","click","pointerdown"].forEach(function(ev){document.addEventListener(ev,function(){Engine.ensure();$("unlock").classList.add("hide")},{passive:true})});
 $("tsound").onclick=function(){Engine.blip(Engine.BASE,Engine.BASE*2,true);$("astate").textContent="Audio: starting…";setTimeout(function(){$("astate").textContent="Audio: "+Engine.state()+(navigator.audioSession?" (session "+navigator.audioSession.type+")":"")},500)};
 window.addEventListener("hashchange",route);
 var saved=null;try{saved=JSON.parse(localStorage.getItem("froyo-cup-v1"))}catch(e){}
 if(saved&&DATA.shops[saved.shop]){pick(saved.shop,true);listen=!!saved.listen;$("listen").setAttribute("aria-pressed",listen);if(saved.size&&shop.pricing.sizes){sizeId=saved.size;sizeChips()}(saved.ids||[]).forEach(function(i){add(i,true)});logged=!!saved.done}else pick("mimis",true);
 route()}
function load(){if(window.FROYO_DATA){DATA=window.FROYO_DATA;start();return}
 fetch("data/index.json").then(function(r){return r.json()}).then(function(ids){DATA={shops:{}};return Promise.all(ids.map(function(i){return fetch("data/shops/"+i+".json").then(function(r){return r.json()}).then(function(s){DATA.shops[i]=s})}))})
 .then(function(){return fetch("data/shared/comparison.json").then(function(r){return r.json()})}).then(function(c){DATA.cmp=c;start()})
 .catch(function(){$("err").textContent="Could not load data files. Run a local server from this folder: python3 -m http.server 8000"})}
load();
