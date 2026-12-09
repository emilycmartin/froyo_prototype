/* Pricing, audio, nutrition. No DOM access. */
var Engine=(function(){
var ctx=null;
function price(shop,cup,sizeId){var p=shop.pricing,tops=cup.filter(function(c){return!c.base}),r={total:0,oz:null,lines:[]};
 if(p.model==="byWeight"){var oz=cup.reduce(function(a,c){return a+(c.oz||0)},0);r.oz=oz;r.total=oz*p.rate;r.lines.push([oz.toFixed(1)+" oz at $"+p.rate.toFixed(2)+"/oz",r.total])}
 else if(cup.length){var s=p.sizes.filter(function(z){return z.id===sizeId})[0]||p.sizes[0],ex=Math.max(0,tops.length-s.toppingsIncluded),pr=tops.reduce(function(a,c){return a+(c.premium||0)},0);
  r.total=s.price+ex*p.extraTopping+pr;r.lines.push([s.name+" ("+s.toppingsIncluded+" topping"+(s.toppingsIncluded===1?"":"s")+" included)",s.price]);
  if(ex)r.lines.push([ex+" extra topping"+(ex>1?"s":"")+" at $"+p.extraTopping.toFixed(2),ex*p.extraTopping]);if(pr)r.lines.push(["Premium topping",pr])}
 return r}
function freq(p){return Math.min(1760,220*Math.pow(2,p/8))}
function ensure(){try{if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state==="suspended")ctx.resume()}catch(e){}}
function blip(a,b,on){if(!on)return;ensure();if(!ctx)return;var t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+0.25);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.12,t+0.03);g.gain.exponentialRampToValueAtTime(0.0001,t+0.5);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+0.55)}
function nutrition(cup){var r={kcal:0,sugar:0,protein:0,counted:0,missing:0};cup.forEach(function(c){if(c.base)return;if(c.nutrition&&c.oz){r.kcal+=c.nutrition.kcalPerOz*c.oz;r.sugar+=c.nutrition.sugarGPerOz*c.oz;r.protein+=c.nutrition.proteinGPerOz*c.oz;r.counted++}else r.missing++});return r}
return{price:price,freq:freq,ensure:ensure,blip:blip,nutrition:nutrition,running:function(){return!!ctx&&ctx.state==="running"}}})();
