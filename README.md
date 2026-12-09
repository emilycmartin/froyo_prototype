# Froyo cup prototype
Run: `python3 -m http.server 8000` in this folder, then open http://localhost:8000 (data files need a server).
Validate data: `python3 tools/validate.py`. Single-file build: `python3 tools/build.py` -> dist/froyo-cup.html.
Add a shop: copy a file in data/shops/, add its id to data/index.json and data/shared/comparison.json, log sources in data/shared/sources.json.
NFC tag links: `<page>#add-<shopId>-<itemId>` (e.g. #add-mimis-pistachio). Select a shop: `#shop-<shopId>`.
Grades: A official/API, B brand-published, C press/reviews/user, D inferred or placeholder.
