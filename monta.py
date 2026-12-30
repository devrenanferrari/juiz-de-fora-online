#!/usr/bin/env python3
"""Monta a pasta publico/ a partir do jogo (jogo/pub): página do site e só os arquivos que o jogo usa."""
import os,re,sys,json,hashlib,shutil
ORIGEM=os.environ.get('ORIGEM','https://juizdeforaonline.up.railway.app');RAIZ=os.path.dirname(os.path.abspath(__file__));JOGO=os.environ.get('JOGO') or (os.path.join(RAIZ,'jogo','pub') if os.path.exists(os.path.join(RAIZ,'jogo','pub','index.html')) else '/home/claude/bab/pub');PUB=os.path.join(RAIZ,'publico')
s=open(JOGO+'/index.html',encoding='utf8').read()
def t(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
# nada vem de fora: motor, fonte e biblioteca moram no próprio site
t('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&display=swap">','')
t("await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js').catch(()=>import('https://unpkg.com/three@0.160.0/build/three.module.min.js'))","await import('/lib/three-0.160.0.min.js')")
s=re.sub(r'<script>window\.BABYLON\|\|document\.write\([^\n]*\n','',s);assert 'unpkg' not in s and 'jsdelivr' not in s
t('<script src="g/babylon-enxuto.js"></script>','<script src="/g/babylon-enxuto.js"></script>')
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
fonte=''.join('@font-face{font-family:"Barlow Condensed";font-weight:%d;font-display:swap;src:url(/lib/barlow-%d.woff2) format("woff2")}'%(w,w) for w in(500,600,700))
cab='''<base href="/">
<meta name="description" content="Jogo de mundo aberto em 3D nas ruas de Juiz de Fora, para jogar no celular, sozinho ou com os amigos.">
<meta name="robots" content="noindex">
<meta property="og:type" content="website">
<meta property="og:title" content="Juiz de Fora Online">
<meta property="og:description" content="Mundo aberto em 3D nas ruas de Juiz de Fora. Abre no celular, sem baixar app.">
<meta property="og:image" content="ORIGEM/capa.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a1420">
<link rel="manifest" href="/site.webmanifest">
<link rel="icon" href="/icone-192.png" type="image/png">
<link rel="apple-touch-icon" href="/icone-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Juiz de Fora">
<link rel="preload" href="/lib/barlow-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="modulepreload" href="/lib/three-0.160.0.min.js">
<link rel="preload" href="/g/tela1a.webp" as="image" fetchpriority="high">
<style>'''+fonte+'''</style>
<script>window.__SITE=1;window.__EU=fetch('/api/eu',{credentials:'same-origin'}).then(r=>r.ok?r.json():null).catch(()=>null);
if('serviceWorker'in navigator)addEventListener('load',()=>setTimeout(()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}),2500))</script>
<style>'''
t('<style>\n/* Plano:',cab.replace('ORIGEM',ORIGEM)+'\n/* Plano:')
os.makedirs(PUB+'/g',exist_ok=True)
# arquivos que o jogo pede
bot=[r'babylon-enxuto\.js',r'(armas4|armas5|moto2|arv2|chao1|carros_min1|cidade5|obj1|p_base|p_and1|p_gen1|p_mov)\.json',r'(obj1_c|mi1_c|carros_min1|manchas|arv|imp)\.webp',r'(m_)?(fach2_c|fach2_n|carro4)\.webp',r'(fach2_c|fach2_n|carro4|pad|padn1|fogo1)\.bin',r'fogo1_[01]\.webp',r'(m_)?ceu_(dia|tarde)\.jpg',r'ceu_(dia|tarde)_p\.jpg',r'padn?[0-6]\.webp',r'fp_\w+1(\.json|_[cn]\.webp)',r'h_\w+\.(json|webp|bin)',r'k_\w+\.json',r'som_[abcd]1\.json',r'som_r_\w+1\.json',r'z_(vi5|ne1|ca1|cb2|sa1|sp1)\.json',r'cara_\w+\.webp',r'tela[123]a\.webp']
usa=re.compile('^('+'|'.join(bot)+')$');tem=set();DE=JOGO+'/g' if os.path.isdir(JOGO+'/g') else PUB+'/g'  # sem jogo/pub/g, ficam os que já estão em publico/g
for f in sorted(os.listdir(DE)):
    if not usa.match(f):continue
    tem.add(f);a,b=DE+'/'+f,PUB+'/g/'+f
    if a==b:continue
    if not os.path.exists(b) or os.path.getsize(a)!=os.path.getsize(b) or os.path.getmtime(a)>os.path.getmtime(b):shutil.copy2(a,b)
for f in os.listdir(PUB+'/g'):
    if f.replace('.br','') not in tem:os.remove(PUB+'/g/'+f)
open(PUB+'/index.html','w',encoding='utf8').write(s)
# lista para o aparelho guardar: nome do arquivo já muda quando o conteúdo muda
fx=sorted(['/g/'+f for f in tem]+['/lib/'+f for f in os.listdir(PUB+'/lib') if not f.endswith(('.txt','.br'))])
ver=hashlib.sha256((s+json.dumps(fx)).encode()).hexdigest()[:10]
sw=open(RAIZ+'/site/sw.js',encoding='utf8').read().replace('__VERSAO__',ver).replace('__LISTA__',json.dumps(fx))
open(PUB+'/sw.js','w',encoding='utf8').write(sw)
for f in os.listdir(RAIZ+'/site'):
    if f!='sw.js':shutil.copy2(RAIZ+'/site/'+f,PUB+'/'+f)
tot=sum(os.path.getsize(PUB+'/g/'+f) for f in tem);print(len(tem),'arquivos',round(tot/1e6,1),'MB, versão',ver)
