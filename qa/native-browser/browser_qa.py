#!/usr/bin/env python3
"""Synthetic renderer/layout QA only. Never executes native app bootstrap or SDKs."""
import argparse, contextlib, hashlib, html, http.server, json, os, pathlib, re, secrets, shutil, socket, subprocess, tempfile, threading, time, urllib.parse, urllib.request, zipfile
from html.parser import HTMLParser

SCRIPT_IDS = ('uni-r4-renderer', 'uni-r4-personal-routes')
SCRIPT_SHA256 = {'uni-r4-renderer':'6bea44e2b13ddf7a2c9cec1986a3387bdb0620dc3c1df0bee2831832071e91f6','uni-r4-personal-routes':'3ea66773f0c7d7e7b82c7ddb0c19dd20936f87eb70f3323cc55d9d27e83a1563'}
WIDTHS = (320,390,430,768,1440)
THEMES = ('light','dark')
ROOT = pathlib.Path(__file__).resolve().parent
DANGEROUS = re.compile(r'\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts|eval|Function|localStorage|sessionStorage)\b|document\s*\.\s*cookie|\bimport\s*\(')
CSP = "default-src 'none'; script-src 'nonce-{nonce}'; style-src 'unsafe-inline'; img-src data:; font-src data:; frame-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'; worker-src 'none'; media-src 'none'; manifest-src 'none'; frame-ancestors 'self'"

class Candidate(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.styles=[]; self.scripts={}; self.node=None
    def handle_starttag(self, tag, attrs):
        if tag in ('style','script'):
            if self.node: raise ValueError('unexpected nested raw-text node')
            self.node=[tag,dict(attrs),[]]
    def handle_data(self,data):
        if self.node:self.node[2].append(data)
    def handle_endtag(self,tag):
        if self.node and self.node[0]==tag:
            _,attrs,chunks=self.node;self.node=None;content=''.join(chunks)
            if tag=='style':
                if set(attrs)-{'id','media'} or re.search(r'@import|https?:|<\s*/?style',content,re.I): raise ValueError('external/unsafe CSS marker')
                if any(not x.strip().strip(chr(34)+chr(39)).lower().startswith('data:') for x in re.findall(r'url\(([^)]*)\)',content,re.I)): raise ValueError('non-data CSS URL')
                if attrs.get('id') in ('uni-r4-scoped-layer','uni-r4-personal-layer'):
                    if attrs.get('media')!='not all': raise ValueError('unexpected candidate CSS gate')
                    attrs.pop('media')
                self.styles.append((attrs,content))
            elif attrs.get('id') in SCRIPT_IDS:
                key=attrs['id']
                if set(attrs)!={'id'} or key in self.scripts or DANGEROUS.search(content) or re.search(r'https?:|</script',content,re.I) or hashlib.sha256(content.encode()).hexdigest()!=SCRIPT_SHA256[key]:
                    raise ValueError('renderer allowlist failed: '+key)
                self.scripts[key]=content
    def verify(self):
        if set(self.scripts)!=set(SCRIPT_IDS):raise ValueError('candidate renderer missing')
        for key in ('uni-r4-scoped-layer','uni-r4-personal-layer'):
            if sum(a.get('id')==key for a,_ in self.styles)!=1: raise ValueError('missing/duplicate CSS '+key)

def parse_candidate(blob):
    p=Candidate();p.feed(blob.decode('utf-8'));p.close();p.verify();return p

def child(p, platform, theme, nonce, fixture):
    n=html.escape(nonce)
    styles=[]
    for attrs,css in p.styles:
        # Keep style-node order and original media (except gated R4 layers).
        at=''.join(' '+k+'="'+html.escape(attrs[k],quote=True)+'"' for k in ('id','media') if k in attrs)
        styles.append('<style'+at+'>'+css+'</style>')
    scripts=[]
    for key in SCRIPT_IDS:
        scripts.append('<script nonce="'+n+'" id="'+key+'">'+p.scripts[key]+'</script>')
    trap="""'use strict';for(const k of ['fetch','XMLHttpRequest','WebSocket','EventSource','Worker','SharedWorker'])Object.defineProperty(window,k,{value:function(){throw Error('network/worker held in fixture')},configurable:false,writable:false});Object.defineProperty(navigator,'sendBeacon',{value:function(){throw Error('network held in fixture')},configurable:false,writable:false});"""
    return '<!doctype html><html lang="ru" class="'+platform+'-'+theme+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">'+''.join(styles)+'</head><body><main class="wrap uni-legacy-r4-surface"><div class="schedule-shell uni-legacy-r4-surface"><div id="app" class="uni-legacy-r4-surface"></div></div></main><script nonce="'+n+'">'+trap+'</script>'+''.join(scripts)+'<script nonce="'+n+'">'+fixture+'</script></body></html>'

def outer(nonce):
    combos=[[p,t,w] for p in ('tg','vk') for t in THEMES for w in WIDTHS]
    # Sequential frames: each child gets its own actual CSS viewport; no simulated width.
    js="""'use strict';const combos=COMBOS,rows=[];let i=0;
function done(){window.__qaReport=rows;document.getElementById('qa-result').textContent=JSON.stringify(rows);document.body.dataset.done='yes'}
function next(){if(i>=combos.length){done();return}const [p,t,w]=combos[i++],frame=document.createElement('iframe');frame.width=w;frame.height=950;frame.style.border='0';frame.src='/fixture?p='+p+'&t='+t+'&w='+w;frame.title=p+' '+t+' '+w;frame.onload=()=>{let deadline=Date.now()+10000;function poll(){try{const result=frame.contentWindow.__qa;if(result){rows.push(result);frame.remove();next();return}if(Date.now()<deadline){setTimeout(poll,40);return}}catch(e){}rows.push({platform:p,theme:t,expected:w,results:[{screen:'boot',check:'missing report / frame isolation failure',ok:false}]});frame.remove();next()}poll()};document.getElementById('frames').append(frame);}
next();""".replace('COMBOS',json.dumps(combos))
    return '<!doctype html><html><head><meta charset="utf-8"></head><body><div id="frames"></div><pre id="qa-result"></pre><script nonce="'+nonce+'">'+js+'</script></body></html>'

@contextlib.contextmanager
def serve(candidates):
    fixture=(ROOT/'browser_fixture.js').read_text(encoding='utf-8')
    nonce=secrets.token_urlsafe(24)
    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self,*_): pass
        def do_GET(self):
            u=urllib.parse.urlsplit(self.path)
            if self.headers.get('Host')!='127.0.0.1:'+str(self.server.server_port):self.send_error(403);return
            if u.path=='/' and not u.query: body=outer(nonce)
            elif u.path=='/fixture':
                qs=urllib.parse.parse_qs(u.query)
                if set(qs)!={'p','t','w'} or any(len(v)!=1 for v in qs.values()):self.send_error(404);return
                p,t,w=(qs[k][0] for k in ('p','t','w'))
                if p not in candidates or t not in THEMES or w not in map(str,WIDTHS):self.send_error(404);return
                body=child(candidates[p],p,t,nonce,fixture)
            else: self.send_error(404);return
            b=body.encode('utf-8');self.send_response(200)
            self.send_header('Content-Type','text/html; charset=utf-8')
            self.send_header('Content-Security-Policy',CSP.format(nonce=nonce))
            self.send_header('Cache-Control','no-store');self.send_header('Referrer-Policy','no-referrer')
            self.send_header('X-Content-Type-Options','nosniff');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:yield 'http://127.0.0.1:'+str(server.server_port)+'/'
    finally:server.shutdown();server.server_close()

# Only localhost/our own server is used by this driver client. Disable system proxy.
opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def request(base,path,method='GET',data=None):
    if not base.startswith('http://127.0.0.1:'):raise ValueError('non-loopback driver')
    payload=json.dumps(data).encode() if data is not None else None
    r=urllib.request.Request(base+path,data=payload,method=method,headers={'Content-Type':'application/json'})
    with opener.open(r,timeout=20) as res:result=json.load(res)
    if 'value' not in result:raise ValueError('invalid WebDriver response')
    return result['value']

def chrome_args():
    return ['--headless=new','--disable-background-networking','--disable-component-update','--disable-sync','--disable-default-apps','--no-first-run','--no-default-browser-check','--proxy-server=http://127.0.0.1:9','--proxy-bypass-list=127.0.0.1;localhost','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost','--window-size=1600,1000','--disable-dev-shm-usage']

def driver_run(url):
    driver=shutil.which('chromedriver')
    if not driver and os.getenv('CHROMEWEBDRIVER'):driver=str(pathlib.Path(os.environ['CHROMEWEBDRIVER'])/'chromedriver')
    chrome=shutil.which('google-chrome') or shutil.which('chromium')
    if not driver or not chrome or not pathlib.Path(driver).is_file():raise RuntimeError('preinstalled Chrome/ChromeDriver absent; no installation attempted')
    with socket.socket() as sock:sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
    base='http://127.0.0.1:'+str(port)
    proc=subprocess.Popen([driver,'--port='+str(port),'--allowed-ips=127.0.0.1','--log-level=WARNING'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    session=None
    try:
        until=time.monotonic()+15
        while True:
            try:request(base,'/status');break
            except Exception:
                if proc.poll() is not None or time.monotonic()>until:raise RuntimeError('driver startup failed')
                time.sleep(.2)
        session=request(base,'/session','POST',{'capabilities':{'alwaysMatch':{'browserName':'chrome','goog:chromeOptions':{'binary':chrome,'args':chrome_args()}}}})['sessionId']
        route='/session/'+session
        request(base,route+'/url','POST',{'url':url})
        deadline=time.monotonic()+180
        while time.monotonic()<deadline:
            result=request(base,route+'/execute/sync','POST',{'script':'return window.__qaReport || null','args':[]})
            if result is not None:return result
            time.sleep(.2)
        raise TimeoutError('synthetic browser report missing')
    finally:
        if session:
            with contextlib.suppress(Exception):request(base,'/session/'+session,'DELETE')
        proc.terminate()
        with contextlib.suppress(subprocess.TimeoutExpired):proc.wait(timeout=5)
        if proc.poll() is None:proc.kill()

class DumpReport(HTMLParser):
    def __init__(self):super().__init__();self.active=False;self.text=''
    def handle_starttag(self,t,a):
        if t=='pre' and dict(a).get('id')=='qa-result':self.active=True
    def handle_endtag(self,t):
        if t=='pre':self.active=False
    def handle_data(self,d):
        if self.active:self.text+=d

def dump_run(url):
    # Local-only fallback for environments lacking driver. CI never uses this.
    chrome=shutil.which('chromium') or shutil.which('google-chrome')
    if not chrome:raise RuntimeError('no local chromium')
    with tempfile.TemporaryDirectory() as profile:
        args=chrome_args()+['--user-data-dir='+profile,'--dump-dom','--virtual-time-budget=120000']
        if os.getuid()==0:args+=['--no-sandbox']
        proc=subprocess.run([chrome,*args,url],capture_output=True,timeout=200,check=True)
    parsed=DumpReport();parsed.feed(proc.stdout.decode());return json.loads(parsed.text)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--root',type=pathlib.Path,default=pathlib.Path('.'))
    parser.add_argument('--v2-zip',type=pathlib.Path,help='local-only verified private QA input; never used in CI')
    mode=parser.add_mutually_exclusive_group(required=True);mode.add_argument('--driver',action='store_true');mode.add_argument('--local-dump',action='store_true');mode.add_argument('--static',action='store_true')
    a=parser.parse_args()
    if a.v2_zip:
        if a.driver:raise SystemExit('private zip prohibited in CI driver mode')
        actual=hashlib.sha256(a.v2_zip.read_bytes()).hexdigest()
        if actual!='4939c4a8d5e9c8a7ae7e16c74217892e9822a1706df1ab1e84765c918fc4c4b7':raise SystemExit('V2 archive checksum mismatch')
        with zipfile.ZipFile(a.v2_zip) as z: blobs={p:z.read(f) for p,f in [('tg','index.html'),('vk','apps/vk/index.html')]}
    else:blobs={p:(a.root/f).read_bytes() for p,f in [('tg','index.html'),('vk','apps/vk/index.html')]}
    candidates={p:parse_candidate(b) for p,b in blobs.items()}
    for p,c in candidates.items():print(p,'source SHA256',hashlib.sha256(blobs[p]).hexdigest(),'styles',len(c.styles),'renderer blocks',len(c.scripts))
    if a.static:return
    with serve(candidates) as url: report=driver_run(url) if a.driver else dump_run(url)
    expected={(p,t,w) for p in ('tg','vk') for t in THEMES for w in WIDTHS}
    received={(r['platform'],r['theme'],r['expected']) for r in report}
    if received!=expected or len(report)!=len(expected):raise SystemExit('missing/duplicate fixture configurations')
    failures=[];total=0
    for r in report:
        checks=r.get('results',[])
        if len(checks)<100:failures.append((r['platform'],r['theme'],r['expected'],'missing checks',len(checks)))
        total+=len(checks)
        for c in checks:
            if c.get('ok') is not True:failures.append((r['platform'],r['theme'],r['expected'],c.get('screen'),c.get('check'),c.get('details')))
    for failure in failures[:60]:print('FAIL',json.dumps(failure,ensure_ascii=False))
    print('Configurations:',len(report),'checks:',total,'failures:',len(failures),'mode:','driver' if a.driver else 'local dump')
    if failures:raise SystemExit(1)
if __name__=='__main__':main()
