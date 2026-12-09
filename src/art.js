/* Cup art: swirl layers + parametric toppings. Globals: cup, $, window.CUP_WORD, window.CUP_SIZE */
var fresh=false;
function lay(k){return{cy:142-k*26,rx:Math.max(30,74-k*14),ry:Math.max(12,19-k*2)}}
function surf(x,k){var L=lay(k);return L.cy-L.ry*Math.sqrt(1-Math.pow(x/L.rx,2))+3}
var SLOTS=[[-50,0],[48,0],[-28,1],[26,1],[-62,0],[58,0],[-6,2],[12,2],[-38,0],[36,0],[0,3],[-18,1]];
var SPECKS=[[-34,-4],[-8,4],[20,-6],[42,3],[-52,6],[8,-12]];
function drawCup(){
 var svg=$("cupsvg"),layers=Math.min(cup.filter(function(c){return c.base}).length,4),tops=cup.filter(function(c){return!c.base}),last=cup.length?cup[cup.length-1]:null,s="",t="";
 var d='M42 154 L198 154 L180 284 Q179 290 172 290 L68 290 Q61 290 60 284 Z';
 s+='<ellipse cx="120" cy="293" rx="78" ry="6" fill="#000" opacity=".12"/>';
 for(var k=0;k<layers;k++){var L=lay(k),cls=(fresh&&last&&last.base&&k===layers-1)?' class="drop"':'';
  s+='<g'+cls+'><ellipse cx="120" cy="'+L.cy+'" rx="'+L.rx+'" ry="'+L.ry+'" fill="#f6f3ec" stroke="#cdc7b8" stroke-width="1.5"/><path d="M'+(120-L.rx*0.6)+' '+(L.cy-L.ry*0.2)+' q'+(L.rx*0.6)+' '+(L.ry*0.7)+' '+(L.rx*1.2)+' 0" fill="none" stroke="#e1dccd" stroke-width="2"/>';
  SPECKS.forEach(function(p){if(Math.abs(p[0])<L.rx*0.8)s+='<circle cx="'+(120+p[0])+'" cy="'+(L.cy+p[1]*L.ry/19)+'" r="1.1" fill="#8a7f6a"/>'});
  s+='</g>';}
 if(layers){var T=lay(layers-1),ty=T.cy-T.ry+3;s+='<path d="M108 '+ty+' Q112 '+(ty-18)+' 124 '+(ty-26)+' Q122 '+(ty-12)+' 133 '+ty+'Z" fill="#f6f3ec" stroke="#cdc7b8" stroke-width="1.5"/>';}
 tops.forEach(function(it,j){var sl=SLOTS[j%SLOTS.length],k=layers?Math.min(sl[1],layers-1):0,x,y;
  if(layers){var R=lay(k).rx*0.8;x=Math.max(-R,Math.min(R,sl[0]+(j>=SLOTS.length?6:0)));y=surf(x,k);}else{x=sl[0]*0.7;y=148}
  var cls=(fresh&&last===it&&j===tops.length-1)?' class="drop"':'';
  t+='<g'+cls+'>'+shape(it.look||{},120+x,y)+'</g>';});
 var body=cupBody(d);
 svg.innerHTML='<defs><clipPath id="cb"><path d="'+d+'"/></clipPath></defs>'+s+(layers?t:'')+body+(layers?'':t);
 svg.setAttribute("aria-label",cup.length?"Cup with "+layers+" yogurt scoop"+(layers===1?"":"s")+" and "+tops.length+" topping"+(tops.length===1?"":"s"):"Empty cup");
 fresh=false;
}
function shape(l,x,y){var c=l.color||"#999",s=l.shape;
 if(s==="drizzle")return '<path d="M'+(x-12)+' '+(y-2)+' q6 -9 12 0 t12 0" fill="none" stroke="'+c+'" stroke-width="4.5" stroke-linecap="round"/>';
 if(s==="crumble")return '<path d="M'+(x-6)+' '+y+' l4 -7 l8 1 l3 6 l-6 4z" fill="'+c+'" stroke="rgba(0,0,0,.45)"/><path d="M'+(x+7)+' '+(y-1)+' l3 -4 l5 2 l-1 4z" fill="'+c+'" stroke="rgba(0,0,0,.45)"/>';
 if(s==="round")return '<circle cx="'+x+'" cy="'+(y-5)+'" r="5.5" fill="'+c+'" stroke="rgba(0,0,0,.45)"/><circle cx="'+(x-2)+'" cy="'+(y-7)+'" r="1.5" fill="#fff" opacity=".6"/>';
 if(s==="drip")return '<path d="M'+x+' '+(y-2)+' c0 8 -3 12 -1 20" fill="none" stroke="'+c+'" stroke-width="3.5" stroke-linecap="round"/><circle cx="'+(x-1)+'" cy="'+(y+19)+'" r="3" fill="'+c+'"/>';
 if(s==="flake")return '<rect x="'+(x-7)+'" y="'+(y-5)+'" width="5" height="4" rx="1" fill="'+c+'" transform="rotate(-20 '+x+' '+y+')"/><rect x="'+(x-1)+'" y="'+(y-7)+'" width="5" height="4" rx="1" fill="'+c+'"/><rect x="'+(x+4)+'" y="'+(y-3)+'" width="5" height="4" rx="1" fill="'+c+'" transform="rotate(25 '+x+' '+y+')"/>';
 return '<rect x="'+(x-6)+'" y="'+(y-8)+'" width="12" height="9" rx="3" fill="'+c+'" stroke="rgba(0,0,0,.45)"/><circle cx="'+(x-2)+'" cy="'+(y-5)+'" r="1.4" fill="rgba(0,0,0,.6)"/><circle cx="'+(x+3)+'" cy="'+(y-3)+'" r="1.4" fill="rgba(0,0,0,.6)"/>';}
/* Per-shop cup branding. Style comes from data/shops/<id>.json -> art. */
function cupBody(d){var a=window.CUP_ART||{},st=a.style||"plain",k=a.stroke||"#8d8878",i="",n,j,x,y,t;
 if(st==="mimis")i='<text x="120" y="252" text-anchor="middle" font-family="Bricolage Grotesque,system-ui,sans-serif" font-weight="800" font-size="76" fill="#111">Mimi’s</text>';
 if(st==="16handles"){var C=["#ffd23f","#2ec4b6","#fff","#3a86ff","#ff9f1c","#b8f2e6"];for(n=0;n<26;n++){x=48+(n*37%130);y=162+(n*53%112);i+='<rect x="'+x+'" y="'+y+'" width="'+(3+n%3)+'" height="'+(6+n%4)+'" fill="'+C[n%6]+'" transform="rotate('+(n*47%180)+' '+x+' '+y+')"/>'}
  i+='<circle cx="120" cy="226" r="31" fill="#fff"/><text x="120" y="239" text-anchor="middle" font-family="Bricolage Grotesque,system-ui,sans-serif" font-weight="800" font-size="38" fill="#d81b78" transform="rotate(-12 120 226)">16</text>'}
 if(st==="gogreek")i='<path d="M42 172 L198 172" stroke="#c9a24a" stroke-width="1.5"/><circle cx="120" cy="226" r="37" fill="#1f2f63"/><circle cx="120" cy="226" r="32" fill="none" stroke="#c9a24a" stroke-width="1"/><path id="ga" d="M95 226 a25 25 0 0 1 50 0" fill="none"/><path id="gb" d="M88 226 a32 32 0 0 0 64 0" fill="none"/><text font-size="6" fill="#c9a24a" letter-spacing="1.4" text-anchor="middle"><textPath href="#ga" startOffset="50%">AUTHENTIC</textPath></text><text font-size="6" fill="#c9a24a" letter-spacing="1.4" text-anchor="middle"><textPath href="#gb" startOffset="50%">YOGURTERIA</textPath></text><text x="120" y="224" text-anchor="middle" font-family="Georgia,serif" font-size="19" fill="#fff">GO</text><text x="120" y="243" text-anchor="middle" font-family="Georgia,serif" font-size="19" fill="#fff">GREEK</text><text x="120" y="276" text-anchor="middle" font-size="6.5" fill="#c9a24a" letter-spacing="1">FRESH CREAMY TASTE • NUTRITIOUS</text>';
 if(st==="myka"){for(j=0;j<3;j++)for(n=0;n<6;n++){x=44+n*28+(j%2)*14;y=170+j*38;i+='<path d="M'+x+' '+(y+13)+' a8 8 0 0 1 16 0z" fill="#1f3f7a"/><rect x="'+x+'" y="'+(y+13)+'" width="16" height="12" fill="#1f3f7a"/><rect x="'+(x+6)+'" y="'+(y+17)+'" width="4" height="5" fill="#fff"/>'}
  i+='<rect x="64" y="204" width="112" height="44" rx="22" fill="#fff"/><text x="120" y="228" text-anchor="middle" font-family="Bricolage Grotesque,system-ui,sans-serif" font-weight="600" font-size="25" letter-spacing="3" fill="#1d2a44">MYKA</text><text x="120" y="240" text-anchor="middle" font-size="5.6" letter-spacing=".6" fill="#1d2a44">GREEK FROZEN YOGURT</text>'}
 if(st==="culture"){i='<text x="50" y="230" font-family="Georgia,Times,serif" font-weight="700" font-size="28" textLength="116" lengthAdjust="spacingAndGlyphs" fill="#111">CULTURE</text><text x="50" y="241" font-family="Georgia,Times,serif" font-size="6" textLength="104" lengthAdjust="spacingAndGlyphs" fill="#111">AN AMERICAN YOGURT COMPANY</text>';for(n=0;n<14;n++){t=n/14*6.283;i+='<circle cx="'+(176+Math.cos(t)*(7+(n%2)*5)).toFixed(1)+'" cy="'+(222+Math.sin(t)*(7+(n%2)*5)).toFixed(1)+'" r="1.5" fill="#2c3e8f"/>'}}
 if(st==="birdies")i='<rect x="60" y="186" width="120" height="70" rx="2" fill="none" stroke="#fff" stroke-width="1.2"/><rect x="64" y="190" width="112" height="62" rx="2" fill="none" stroke="#fff" stroke-width=".6"/><path d="M120 191 l3 3 l-3 3 l-3 -3z M120 247 l3 3 l-3 3 l-3 -3z" fill="#fff"/><text x="120" y="224" text-anchor="middle" font-family="Snell Roundhand,Brush Script MT,Segoe Script,cursive" font-style="italic" font-size="30" fill="#fff">Birdie’s</text><text x="120" y="240" text-anchor="middle" font-size="7" letter-spacing="2.2" fill="#fff">NEW YORK</text>';
 return '<path d="'+d+'" fill="'+(a.body||"#fdfdfb")+'" stroke="'+k+'" stroke-width="2"/><g clip-path="url(#cb)">'+i+'<rect x="150" y="154" width="60" height="140" fill="#000" opacity=".05"/></g><rect x="34" y="144" width="172" height="14" rx="7" fill="'+(a.rim||"#fdfdfb")+'" stroke="'+k+'" stroke-width="2"/>'}
