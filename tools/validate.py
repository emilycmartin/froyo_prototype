import json,glob,sys
bad=0
src={s["id"] for s in json.load(open("data/shared/sources.json"))}
for f in sorted(glob.glob("data/shops/*.json")):
    s=json.load(open(f)); sid=f.split("/")[-1][:-5]; w=[]
    if s["id"]!=sid: w.append("id does not match filename")
    p=s["pricing"]
    if p.get("grade") not in list("ABCD") or p.get("src") not in src: w.append("pricing needs grade and a logged source")
    if p["model"]=="byWeight" and not all("oz" in i for i in s["items"]): w.append("by-weight items need oz")
    if p["model"]=="bySize" and not p.get("sizes"): w.append("bySize needs sizes")
    for i in s["items"]:
        if not {"id","name","kind","look"}<=set(i): w.append("item missing fields: "+str(i.get("id")))
        n=i.get("nutrition")
        if n and (n.get("src") not in src or n.get("grade") not in list("ABCD")): w.append("nutrition needs grade and source: "+i["id"])
    print(sid,"OK" if not w else w); bad+=bool(w)
sys.exit(bad)
