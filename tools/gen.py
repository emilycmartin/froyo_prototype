import json,re
old=open("/mnt/user-data/outputs/froyo-cup-prototype.html").read()
css=re.search(r"<style>(.*?)</style>",old,re.S).group(1)+"\n#shops,#sizes{margin:8px 0}\n"
def look(s,c): return {"shape":s,"color":c}
def mk(i,n,l,oz=None,nut=None,**k):
    d={"id":i,"kind":"topping","name":n,"look":l}
    if oz is not None: d["oz"]=oz; d["g"]="D"
    if nut: d["nutrition"]=dict(zip(("kcalPerOz","sugarGPerOz","proteinGPerOz"),nut),grade="B",src="S20")
    d.update(k); return d
def base(n,oz=None):
    d={"id":"base","kind":"base","name":n,"look":look("round","#f6f3ec")}
    if oz: d["oz"]=oz; d["g"]="D"
    return d
PH={"placeholder":True,"g":"D"}
shops={
"mimis":{"name":"Mimi’s","blurb":"Self-serve, $1.20 per ounce.","art":{"word":"Mimi’s","size":76},
 "pricing":{"model":"byWeight","rate":1.20,"grade":"C","verified":False,"src":"S00"},
 "items":[base("Greek yogurt scoop",2),mk("pistachio","Pistachio sauce",look("drizzle","#7f9f3a"),0.4),mk("baklava","Baklava crumble",look("crumble","#c98f2e"),0.5),mk("cookie-dough","Cookie dough",look("chunk","#9a6a42"),0.6),mk("berries","Berries",look("round","#b3274b"),0.7),mk("honey","Honey drizzle",look("drip","#e0a21a"),0.3)]},
"16handles":{"name":"16 Handles","blurb":"Self-serve, $0.72 per ounce for vanilla (user-reported). Topping nutrition is from the brand’s PDF.","art":{"word":"16 Handles","size":44},
 "pricing":{"model":"byWeight","rate":0.72,"grade":"C","verified":False,"src":"S21","note":"vanilla, self-serve; unconfirmed whether toppings use the same rate"},
 "items":[base("Vanilla froyo",2),mk("cookie-dough","Chocolate chunk cookie dough",look("chunk","#9a6a42"),0.6,(136,10,1)),mk("cinnamon-toast","Cinnamon Toast Crunch",look("flake","#c9893a"),0.4,(119,9,1)),mk("cocoa-puffs","Cocoa Puffs",look("flake","#5a3a22"),0.4,(105,9,1)),mk("almonds","Chopped almonds",look("crumble","#c9a36b"),0.4,(160,1,6)),mk("reeses-pieces","Reese’s Pieces",look("round","#e08a1e"),0.5,(139,15,3)),mk("fruit-snacks","Welch’s fruit snacks",look("round","#8a3b8f"),0.5,(92,13,1))]},
"gogreek":{"name":"Go Greek","blurb":"Self-serve, $1.35 per ounce. Menu items are not necessarily comprehensive.","art":{"word":"Go Greek","size":50},
 "pricing":{"model":"byWeight","rate":1.35,"grade":"C","verified":False,"src":"S00"},
 "items":[base("Greek yogurt",2),mk("honey","Honey drizzle",look("drip","#e0a21a"),0.3,**PH),mk("berries","Berries",look("round","#b3274b"),0.7,**PH),mk("granola","Granola",look("flake","#b98a4a"),0.5,**PH),mk("pistachios","Pistachios",look("crumble","#8aa04a"),0.4,**PH)]},
"myka":{"name":"MYKA","blurb":"Staff-built, priced by size. Menu items and extras are not necessarily comprehensive.","art":{"word":"MYKA","size":70},
 "pricing":{"model":"bySize","grade":"D","verified":False,"src":"S00","extraTopping":2.0,"sizes":[{"id":"s","name":"Small","price":10,"toppingsIncluded":1},{"id":"l","name":"Large","price":15.99,"toppingsIncluded":1}]},
 "items":[base("Greek yogurt + kefir"),mk("honey","Honey",look("drip","#e0a21a"),**PH),mk("berries","Berries",look("round","#b3274b"),**PH),mk("pistachios","Pistachios",look("crumble","#8aa04a"),**PH)]},
"culture":{"name":"Culture","blurb":"Staff-built. Small from $5.50; topping price is inferred.","art":{"word":"Culture","size":52},
 "pricing":{"model":"bySize","grade":"D","verified":False,"src":"S05","extraTopping":2.5,"sizes":[{"id":"s","name":"Small","price":5.5,"toppingsIncluded":0}]},
 "items":[base("Greek yogurt"),mk("honey","Honey",look("drip","#e0a21a"),**PH),mk("berries","Berries",look("round","#b3274b"),**PH),mk("walnuts","Walnuts",look("crumble","#a67c52"),**PH)]},
"madisonfare":{"name":"Madison Fare","blurb":"Staff-built. Small about $8.50 with one topping; premium surcharge is inferred.","art":{"word":"Madison Fare","size":36},
 "pricing":{"model":"bySize","grade":"D","verified":False,"src":"S05","extraTopping":2.0,"sizes":[{"id":"s","name":"Small","price":8.5,"toppingsIncluded":1}]},
 "items":[base("Tart Greek yogurt"),mk("pistachio-kataifi","Pistachio kataifi",look("crumble","#7f9f3a"),premium=6.5,**PH),mk("honey","Honey",look("drip","#e0a21a"),**PH),mk("berries","Berries",look("round","#b3274b"),**PH)]},
"birdies":{"name":"Birdie’s","blurb":"Staff-built. Small $8, medium $10, large $12, one topping included. Extras use the $2.00 midpoint of $1.50–$2.50.","art":{"word":"Birdie’s","size":54},
 "pricing":{"model":"bySize","grade":"C","verified":False,"src":"S00","extraTopping":2.0,"sizes":[{"id":"s","name":"Small","price":8,"toppingsIncluded":1},{"id":"m","name":"Medium","price":10,"toppingsIncluded":1},{"id":"l","name":"Large","price":12,"toppingsIncluded":1}]},
 "items":[base("Tart yogurt"),mk("cookie-dough","Cookie dough",look("chunk","#9a6a42"),**PH),mk("gummies","Gummies",look("round","#d1456b"),**PH),mk("sprinkles","Sprinkles",look("flake","#4a7fd1"),**PH)]},
}
for i,s in shops.items():
    s["id"]=i; s["schema"]=1
    json.dump(s,open(f"data/shops/{i}.json","w"),ensure_ascii=False,indent=1)
json.dump(list(shops),open("data/index.json","w"))
cmp=[("culture",5.5,"C"),("birdies",8,"C"),("16handles",8,"D"),("madisonfare",8.5,"C"),("myka",10,"C"),("gogreek",10.99,"C"),("mimis",11,"C")]
json.dump([{"shop":a,"price":b,"grade":c} for a,b,c in cmp],open("data/shared/comparison.json","w"))
json.dump([{"id":"S00","title":"Compiled from research notes"},{"id":"S05","title":"NYU Washington Square News froyo ranking"},{"id":"S20","title":"16 Handles toppings nutrition PDF (brand)","url":"https://16handles.com/16Handles_Toppings_Nutritional_Information.pdf"},{"id":"S21","title":"User-reported 16 Handles vanilla price"}],open("data/shared/sources.json","w"),ensure_ascii=False)
a=old[old.index("var fresh=false;"):old.index("function add(i)")]
a=re.sub(r"function shape\(.*?\n}\n",lambda m:"",a,flags=re.S)
a=a.replace("shape(it.n,120+x,y)","shape(it.look||{},120+x,y)").replace(">Mimi’s</text>",">'+(window.CUP_WORD||\"\")+'</text>").replace('font-size=\\"76\\"','font-size=\\"\'+(window.CUP_SIZE||76)+\'\\"')
shape='''function shape(l,x,y){var c=l.color||"#999",s=l.shape;
 if(s==="drizzle")return '<path d="M'+(x-12)+' '+(y-2)+' q6 -9 12 0 t12 0" fill="none" stroke="'+c+'" stroke-width="4.5" stroke-linecap="round"/>';
 if(s==="crumble")return '<path d="M'+(x-6)+' '+y+' l4 -7 l8 1 l3 6 l-6 4z" fill="'+c+'" stroke="rgba(0,0,0,.45)"/><path d="M'+(x+7)+' '+(y-1)+' l3 -4 l5 2 l-1 4z" fill="'+c+'" stroke="rgba(0,0,0,.45)"/>';
 if(s==="round")return '<circle cx="'+x+'" cy="'+(y-5)+'" r="5.5" fill="'+c+'" stroke="rgba(0,0,0,.45)"/><circle cx="'+(x-2)+'" cy="'+(y-7)+'" r="1.5" fill="#fff" opacity=".6"/>';
 if(s==="drip")return '<path d="M'+x+' '+(y-2)+' c0 8 -3 12 -1 20" fill="none" stroke="'+c+'" stroke-width="3.5" stroke-linecap="round"/><circle cx="'+(x-1)+'" cy="'+(y+19)+'" r="3" fill="'+c+'"/>';
 if(s==="flake")return '<rect x="'+(x-7)+'" y="'+(y-5)+'" width="5" height="4" rx="1" fill="'+c+'" transform="rotate(-20 '+x+' '+y+')"/><rect x="'+(x-1)+'" y="'+(y-7)+'" width="5" height="4" rx="1" fill="'+c+'"/><rect x="'+(x+4)+'" y="'+(y-3)+'" width="5" height="4" rx="1" fill="'+c+'" transform="rotate(25 '+x+' '+y+')"/>';
 return '<rect x="'+(x-6)+'" y="'+(y-8)+'" width="12" height="9" rx="3" fill="'+c+'" stroke="rgba(0,0,0,.45)"/><circle cx="'+(x-2)+'" cy="'+(y-5)+'" r="1.4" fill="rgba(0,0,0,.6)"/><circle cx="'+(x+3)+'" cy="'+(y-3)+'" r="1.4" fill="rgba(0,0,0,.6)"/>';}
'''
open("src/art.js","w").write("/* Cup art: swirl layers + parametric toppings. Globals: cup, $, window.CUP_WORD, window.CUP_SIZE */\n"+a+shape)
open("index.css.tmp","w").write(css)
