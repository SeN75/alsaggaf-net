"""python build.py : writes index.html from people.json and scenes.json. Run it after changing either file."""
import json
from html import escape as e
from pathlib import Path
D=Path(__file__).resolve().parent
people=json.loads((D/'people.json').read_text('utf-8'));scenes=json.loads((D/'scenes.json').read_text('utf-8'))
links='\n'.join(f'''<a href="{e(p['url'])}" style="--c:{p['colors'][2]};--f:{p['font']}" aria-label="{e(p['name']['ar']+'، '+p['line']['ar'])}"><i class="hit"></i><i class="lab"><span class="this">هذا </span><span class="name">{e(p['short']['ar'])}</span><i class="line">{e(p['line']['ar'])}</i><i class="go">اضغط وادخل موقعه</i></i></a>''' for p in people)
data=json.dumps(dict(people=people,scenes=scenes),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
names='، '.join(p['short']['ar'] for p in people)
(D/'index.html').write_text(f'''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>آل السقاف | Alsaggaf</title>
<meta name="description" content="{names}. اختر واحد وادخل موقعه.">
<meta name="theme-color" content="#050505">
<link rel="canonical" href="https://alsaggaf.net/">
<meta property="og:type" content="website"><meta property="og:url" content="https://alsaggaf.net/"><meta property="og:title" content="آل السقاف | Alsaggaf"><meta property="og:description" content="{names}. اختر واحد وادخل موقعه.">
<meta property="og:image" content="https://alsaggaf.net/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.png"><link rel="apple-touch-icon" href="apple-touch-icon.png">
<script>document.documentElement.classList.add('live')</script>
<link rel="stylesheet" href="style.css">
<link rel="modulepreload" href="app.js"><link rel="modulepreload" href="shader.js">
</head>
<body>
<h1>آل السقاف</h1>
<canvas aria-hidden="true"></canvas>
<nav aria-label="آل السقاف">
{links}
</nav>
<div class="ui" id="top"><button id="sound" type="button">شغّل الصوت</button><button id="lang" type="button" lang="en">English</button></div>
<div class="ui" id="bar"><div id="dots"></div><button id="all" type="button">شوف الكل</button></div>
<div id="end"></div>
<script type="application/json" id="data">{data}</script>
<script type="module" src="app.js"></script>
</body>
</html>
''','utf-8',newline='\n')
print('index.html:',len(people),'people')
