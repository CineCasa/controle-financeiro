#!/usr/bin/env python3
"""Monta o sistema a partir dos módulos.

  python3 tools/build.py web      -> index.html (usa css/ e js/ como arquivos separados; é o que vai para a Vercel)
  python3 tools/build.py bundle   -> caixa.html (tudo num arquivo só, para pré-visualização)
"""
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parent.parent
modo = sys.argv[1] if len(sys.argv) > 1 else "web"
tpl = (raiz / "template.html").read_text(encoding="utf-8")
ordem = json.loads((raiz / "js" / "ordem.json").read_text())

PWA = '''<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#141a2b">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Visor Finances"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="icon" href="favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
'''
SW = "if('serviceWorker' in navigator&&location.protocol=='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));"

if modo == "web":
    html = tpl.replace("<title>Caixa — controle financeiro</title>", "<title>Visor Finances</title>\n" + PWA)
    html = html.replace("<!--CSS-->", '<link rel="stylesheet" href="css/estilo.css">')
    scripts = "".join(f'<script src="js/{n}"></script>\n' for n in ordem) + f"<script>{SW}</script>"
    html = html.replace("<!--JS-->", scripts)
    (raiz / "index.html").write_text(html, encoding="utf-8")
else:
    css = (raiz / "css" / "estilo.css").read_text(encoding="utf-8")
    js = "".join((raiz / "js" / n).read_text(encoding="utf-8") for n in ordem)
    html = tpl.replace("<!--CSS-->", f"<style>{css}</style>").replace("<!--JS-->", f"<script>{js}</script>")
    (raiz / "out").mkdir(exist_ok=True)
    (raiz / "out" / "caixa.html").write_text(html, encoding="utf-8")
print("ok", modo)
