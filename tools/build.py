import json,re
h=open("index.html").read()
data={"shops":{},"cmp":json.load(open("data/shared/comparison.json"))}
for i in json.load(open("data/index.json")): data["shops"][i]=json.load(open(f"data/shops/{i}.json"))
h=re.sub(r'<script src="(src/[a-z]+\.js)"></script>',lambda m:"<script>"+open(m.group(1)).read()+"</script>",h)
h=h.replace("<script>/* Pricing","<script>window.FROYO_DATA="+json.dumps(data,ensure_ascii=False)+";</script>\n<script>/* Pricing",1)
open("dist/froyo-cup.html","w").write(h); print("wrote dist/froyo-cup.html",len(h)//1024,"KB")
