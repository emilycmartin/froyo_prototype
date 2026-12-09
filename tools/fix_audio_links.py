import base64,struct,re
def rep(path,old,new,cnt=1):
    s=open(path).read(); assert s.count(old)>=1,(path,old[:60]); open(path,"w").write(s.replace(old,new,cnt if cnt else -1))
# silent 0.1 s wav (keeps iOS audio session in "playback" so the silent switch doesn't mute Web Audio)
n=1600; wav=b"RIFF"+struct.pack("<I",36+n)+b"WAVEfmt "+struct.pack("<IHHIIHH",16,1,1,8000,16000,2,16)+b"data"+struct.pack("<I",n)+bytes(n)
silent="data:audio/wav;base64,"+base64.b64encode(wav).decode()
E="src/engine.js"; s=open(E).read()
a=s.index("function freq(p)"); b=s.index("function nutrition")
new='''var BASE=330,SILENT="'''+silent+'''",keep=null;
function freq(p){return Math.min(1760,BASE*Math.pow(2,p/8))}
function ensure(){try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
 try{if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();
  if(ctx.state!=="running"&&ctx.resume){var p=ctx.resume();if(p&&p.catch)p.catch(function(){})}
  var bf=ctx.createBuffer(1,1,22050),sr=ctx.createBufferSource();sr.buffer=bf;sr.connect(ctx.destination);sr.start(0);
  if(!keep){keep=new Audio(SILENT);keep.loop=true;keep.setAttribute("playsinline","");var q=keep.play();if(q&&q.catch)q.catch(function(){})}}catch(e){}}
function blip(a,b,on){if(!on)return;ensure();if(!ctx)return;
 var go=function(){var t=ctx.currentTime+0.02,o=ctx.createOscillator(),g=ctx.createGain();o.type="triangle";o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+0.3);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.3,t+0.03);g.gain.exponentialRampToValueAtTime(0.0001,t+0.6);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+0.65)};
 if(ctx.state==="running")go();else if(ctx.resume)ctx.resume().then(go).catch(function(){})}
'''
s=s[:a]+new+s[b:]
s=s.replace("return{price:price,freq:freq,","return{BASE:BASE,RANGE:Math.log(1760/BASE),state:function(){return ctx?ctx.state:\"not started\"},price:price,freq:freq,")
open(E,"w").write(s)
A="src/app.js"
t=open(A).read()
t=t.replace("Engine.freq(r.total)/220)/Math.log(8)","Engine.freq(r.total)/Engine.BASE)/Engine.RANGE").replace("Engine.freq(d)/220)/Math.log(8)","Engine.freq(d)/Engine.BASE)/Engine.RANGE").replace("Engine.blip(220,","Engine.blip(Engine.BASE,")
assert "220" not in t.replace("22050","")
open(A,"w").write(t)
rep(A,'document.addEventListener("pointerdown",function(){Engine.ensure();$("unlock").classList.add("hide")},{once:true});',
 '["touchend","click","pointerdown"].forEach(function(ev){document.addEventListener(ev,function(){Engine.ensure();$("unlock").classList.add("hide")},{passive:true})});\n $("tsound").onclick=function(){Engine.blip(Engine.BASE,Engine.BASE*2,true);$("astate").textContent="Audio: starting…";setTimeout(function(){$("astate").textContent="Audio: "+Engine.state()+(navigator.audioSession?" (session "+navigator.audioSession.type+")":"")},500)};')
# links: stop freezing the default, detect the host automatically
rep(A,'function hist(){','function pageBase(){var h=location.hostname||"";return(/^https?:$/.test(location.protocol)&&!/claude|anthropic/.test(h))?location.origin+location.pathname:DEFAULT_BASE}\nfunction hist(){')
rep(A,'var b=($("base").value||DEFAULT_BASE)','var b=($("base").value||pageBase())')
rep(A,'\n try{localStorage.setItem(BK,b)}catch(e){}\n','\n')
rep(A,'var sb=null;try{sb=localStorage.getItem(BK)}catch(e){}$("base").value=sb||DEFAULT_BASE;$("base").oninput=renderTags;',
 'var sb=null;try{sb=JSON.parse(localStorage.getItem(BK))}catch(e){}$("base").value=(sb&&sb.v&&sb.d===pageBase())?sb.v:pageBase();\n $("base").oninput=function(){try{localStorage.setItem(BK,JSON.stringify({v:this.value,d:pageBase()}))}catch(e){}renderTags()};\n $("breset").onclick=function(){try{localStorage.removeItem(BK)}catch(e){}$("base").value=pageBase();renderTags()};')
I="index.html"
rep(I,'<button class="chip" id="sound" aria-pressed="true">Sound on</button>','<button class="chip" id="sound" aria-pressed="true">Sound on</button><button class="chip" id="tsound">Test sound</button>')
rep(I,'<p class="note hide" id="unlock">','<p class="note" id="astate"></p>\n<p class="note hide" id="unlock">')
rep(I,'<button class="ghost" id="tback">Back to cup</button>','<button class="ghost" id="tback">Back to cup</button><button class="ghost" id="breset">Reset link to this page</button>')
rep(I,"Write one link per sticker. The page link below must open on your phone. Links are for the shop currently selected.","Write one link per sticker. The page link fills in from the address this page is served from. Edit it only if your phone needs a different address. Links are for the shop currently selected.")
