# After editing the words, repack the single file with:  python build.py
import re,base64,sys,pathlib
R=pathlib.Path(__file__).parent; out=R.parent/"Sarwani in bloom.html"
M={'.jpg':'image/jpeg','.mp4':'video/mp4','.woff2':'font/woff2'}
uri=lambda p:f"data:{M[pathlib.Path(p).suffix]};base64,"+base64.b64encode((R/p).read_bytes()).decode()
rd=lambda f:(R/f).read_text(encoding='utf8')
css=re.sub(r'url\((fonts/[^)]+)\)',lambda m:f'url({uri(m[1])})',rd('style.css'))
html=re.sub(r'src="(photos/[^"]+)"',lambda m:f'src="{uri(m[1])}"',rd('index.html'))
js=rd('bloom.js'); names=re.findall(r"\['([\w.]+)',[\d.]+,'",js)
files={n:uri('photos/'+(n if n.endswith('.mp4') else n+'.jpg')) for n in names}
import json
js=js.replace('`<video src="photos/${f}"','`<video src="${PACK[f]}"').replace('poster="photos/breeze.jpg"','poster="'+uri('photos/breeze.jpg')+'"').replace('`<img src="photos/${f}.jpg"','`<img src="${PACK[f]}"'); assert js.count('PACK[f]')==2
html=html.replace('<link rel="stylesheet" href="style.css">',f'<style>{css}</style>').replace('<script src="seeds.js"></script>',f'<script>{rd("seeds.js")}const PACK={json.dumps(files)};</script>').replace('<script src="bloom.js"></script>',f'<script>{js}</script>')
assert 'photos/' not in html
out.write_text(html,encoding='utf8'); print(len(names),round(out.stat().st_size/1e6,1),'MB')
