#!/usr/bin/env python3
"""Synthetic renderer/layout QA only. Never executes native app bootstrap or SDKs."""
import argparse, base64, struct, zlib, contextlib, hashlib, html, http.server, json, os, pathlib, re, secrets, shutil, socket, subprocess, tempfile, threading, time, urllib.parse, urllib.request, urllib.error, zipfile
from html.parser import HTMLParser

SCRIPT_IDS = ('uni-r4-renderer', 'uni-r4-personal-routes', 'uni-r4-winter', 'uni-r4-appearance', 'uni-r4-editor-markup', 'uni-r4-shell-mount')
SCRIPT_SHA256 = {'uni-r4-renderer':'7401cb8d4ffb8cf60d95fe2957550bda9ea6475ec5e20f4ac1220d22689f72a4','uni-r4-personal-routes':'3ea66773f0c7d7e7b82c7ddb0c19dd20936f87eb70f3323cc55d9d27e83a1563','uni-r4-appearance':'d6fb90564983b83de8d1262785dae27f1e6f169776fa79a873fedcdac07ac10d','uni-r4-editor-markup':'a2d1f209f3e93eeec406561a4689783dd438a41e0ac62abc662b7e269cd2313e','uni-r4-winter':'c9ddade9b86a337d4ca41b3dfdb3fb4db9ec819a192ca547956b1729a540e1ec','uni-r4-shell-mount':'55cd86379336d7caf3a8747f0c386d7c282ac07e22b88be19ca2c770da73df33'}
APPROVED_PRIMARY={'tg':'d935b0212fa7980137fd2d139be713ddf2b2f1982e0e0767ccf64d62e694c254','vk':'1c760356a8a4d5bbabe9ddb3892e9c65437332431d4da876eaa15143506336b8'}
NATIVE_COMPAT_SHA256={'tg':'d681af6f9f10287d8658236c1e291fa46918a31994efef5857794215f50695f4','vk':'759b1f480b097b59b82c1938217d21eb477d745b80fa439fe90393772072afbb'}
APPROVED_LAYERS={'uni-r4-approved-group':'ff5bb4c87cc606ec7e9534465914f3cde3bcf19f2a7bfae562abde4f947414db','uni-r4-personal-layer':'04caef455760a3f9fd5f0732dbf9bab717676791c646f7fbf6d4794213c60b0e','uni-r4-approved-appearance':'0ebe9da8b637a595dd0a3a5e8d6d28e6b10ea30a507778c49f7e51b9f8876949'}
FRAGMENTS={
 'reminders':(r"(    let body=Q\.reminders\(serviceData,today,.*?\n    return body\.replace\('<div class=\"service-page uni-legacy-r4-surface\">','<div class=\"service-page uni-legacy-r4-surface\">'\+fence\);\n)",'11aa699ee46f07f76d98cc764518fa7b0bc8cb0fe227e62fc00514fd14168db0'),
 'agenda':(r"(  function serviceReminderItems\(\)\{.*?\n  \}\n)",'958756335558a01988130d6f303e2f25b489d649b73ddc37796132fa0a9f4cd1'),
 'theme':(r"(  function uniR4SettingsThemePaint\(\)\{.*?\n  \}\n)",'8e0cfb6c1d9193f98dd9a9470c92779e2d609884893c7331512249f11b4b104e'),
 'winterpaint':(r"(function uniR4WinterPaint\(\)\{.*?\n\}\n)",'08efcd65a416b6e64bc13a29345f300abcf43e26c1d23371bdaaa991ce99a67b'),
 'density':(r"(  function syncAppearanceControls\(\) \{.*?\n  \}\n)",'a86f25d8f1b24c19b4000e3d0d09209336183d854b6893afa1ed7ba26c671b1f')
}
WIDTHS = (320,390,430,768,1440)
THEMES = ('light','dark')
SHOT_DEFAULT=('day','month','service','settings')
SHOT_MODES=SHOT_DEFAULT+('teachers','hostel','reminders','task')
SHOT_WIDTH=390
SHOT_HEIGHT=844
SHOT_MAX_BYTES=300000
SHOT_CHUNK=8000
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
                    if attrs.get('media')!='all': raise ValueError('full-shell gate: approved primary CSS must already be active')
                self.styles.append((attrs,content))
            elif attrs.get('id') in SCRIPT_IDS:
                key=attrs['id']
                # SVG namespace identifier is not a request destination; only the
                # exact pinned winter script may contain its two createElementNS literals.
                checked=content.replace('http://www.w3.org/2000/svg','') if key=='uni-r4-winter' and content.count('http://www.w3.org/2000/svg')==2 else content
                if set(attrs)!={'id'} or key in self.scripts or DANGEROUS.search(checked) or re.search(r'https?:|</script',checked,re.I) or hashlib.sha256(content.encode()).hexdigest()!=SCRIPT_SHA256[key]:
                    raise ValueError('renderer allowlist failed: '+key)
                self.scripts[key]=content
    def verify(self,platform):
        if set(self.scripts)!=set(SCRIPT_IDS):raise ValueError('full-shell gate: candidate pure renderer/mount missing')
        expected={'uni-r4-scoped-layer':APPROVED_PRIMARY[platform],**APPROVED_LAYERS,'uni-r4-native-compat':NATIVE_COMPAT_SHA256[platform]}
        for key,digest in expected.items():
            items=[css for a,css in self.styles if a.get('id')==key]
            if len(items)!=1 or hashlib.sha256(items[0].encode()).hexdigest()!=digest:raise ValueError('full-shell gate: approved CSS digest mismatch '+key)
        if sum(a.get('id')=='uni-r4-native-compat' for a,_ in self.styles)!=1:raise ValueError('full-shell gate: native compatibility style missing/duplicate')

VOID={'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
DROP={'script','style','iframe','object','embed','link','meta','base','audio','video','source','track','foreignobject','noscript'}
class ShellMarkup(HTMLParser):
    # Extract the candidate's actual static body, preserving structure/visible markup.
    # No synthetic wrappers; executable/external elements and links are inert.
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.html_attrs=None;self.body_attrs=None;self.inbody=False;self.skip=[];self.parts=[];self.ids={};self.classes=set()
    @staticmethod
    def clean(attrs,tag):
        out=[]
        for k,v in attrs:
            if k.startswith('on') or k in {'srcset','action','formaction','autofocus','target','ping','poster','background','integrity','nonce'}:continue
            if v is None:out.append(k);continue
            if k in {'href','xlink:href'}:
                if tag=='a':v='#'
                elif not v.startswith('#'):continue
            elif k=='src':
                if tag!='img' or not re.match(r'^data:image/(?:png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$',v):continue
            elif k=='style' and re.search(r'url\s*\(|@import|expression\s*\(|javascript:',v,re.I):raise ValueError('unsafe inline style in shell')
            elif re.search(r'https?:|javascript:|^//',v,re.I):continue
            out.append(k+'="'+html.escape(v,quote=True)+'"')
        return (' '+' '.join(out)) if out else ''
    def handle_starttag(self,t,a):
        if t=='html' and self.html_attrs is None:self.html_attrs=dict(a);return
        if t=='body' and self.body_attrs is None:self.body_attrs=dict(a);self.inbody=True;return
        if not self.inbody:return
        if self.skip:
            if t not in VOID:self.skip.append(t)
            return
        if t in DROP:
            if t not in VOID:self.skip.append(t)
            return
        attrs=dict(a);self.parts.append('<'+t+self.clean(a,t)+'>')
        if attrs.get('id'):self.ids[attrs['id']]=self.ids.get(attrs['id'],0)+1
        self.classes.update((attrs.get('class') or '').split())
    def handle_startendtag(self,t,a):
        self.handle_starttag(t,a)
        if t not in VOID:self.handle_endtag(t)
    def handle_endtag(self,t):
        if self.skip:
            if t==self.skip[-1]:self.skip.pop()
            return
        if t=='body':self.inbody=False;return
        if self.inbody and t not in VOID:self.parts.append('</'+t+'>')
    def handle_data(self,d):
        if self.inbody and not self.skip:self.parts.append(html.escape(d,quote=False))
    def handle_entityref(self,n):
        if self.inbody and not self.skip:self.parts.append('&'+n+';')
    def handle_charref(self,n):
        if self.inbody and not self.skip:self.parts.append('&#'+n+';')
    def verify(self,platform):
        tokens=(self.html_attrs or {}).get('class','').split()
        if 'uni-rc2' not in tokens or platform+'-light' not in tokens:raise ValueError('full-shell gate: actual root is not approved UNI theme')
        if self.body_attrs is None:raise ValueError('full-shell gate: body missing')
        for ident in ('app','tabs','status-line','status-text','uni-header-slot'):
            if self.ids.get(ident)!=1:raise ValueError('full-shell gate: actual required shell element missing/duplicate '+ident)
        for cls in ('wrap','top-shell','topbar','schedule-shell','kgeu-footer','author-brand','uni-r7-teacher-sub'):
            if cls not in self.classes:raise ValueError('full-shell gate: actual required shell class missing '+cls)
        return ''.join(self.parts)

def parse_candidate(blob):
    source=blob.decode('utf-8')
    shell=ShellMarkup();shell.feed(source);shell.close()
    classes=(shell.html_attrs or {}).get('class','').split()
    if 'tg-light' in classes and 'vk-light' not in classes:platform='tg'
    elif 'vk-light' in classes and 'tg-light' not in classes:platform='vk'
    else:raise ValueError('full-shell gate: actual provider root missing/ambiguous')
    shell.verify(platform)
    p=Candidate();p.feed(source);p.close();p.verify(platform)
    fragments={}
    for k,(pattern,digest) in FRAGMENTS.items():
        matches=re.findall(pattern,source,re.S)
        if len(matches)!=1 or hashlib.sha256(matches[0].encode()).hexdigest()!=digest or DANGEROUS.search(matches[0]) or re.search(r'https?:|</script',matches[0],re.I):
            raise ValueError('reviewed private visual fragment mismatch '+k)
        fragments[k]=matches[0]
    p.shell=shell;p.platform=platform;p.fragments=fragments;return p

def fragment_script(f):
    code=(ROOT/'visual_fragments_template.js').read_text(encoding='utf-8')
    for k,v in f.items():
        marker='/*__UNI_'+k.upper()+'__*/'
        if code.count(marker)!=1:raise ValueError('visual fragment marker mismatch')
        code=code.replace(marker,v)
    if '/*__UNI_' in code or DANGEROUS.search(code) or re.search(r'https?:|</script',code,re.I):raise ValueError('unsafe visual fragment wrapper')
    return code

def child(p, platform, theme, nonce, fixture):
    n=html.escape(nonce)
    styles=[]
    for attrs,css in p.styles:
        # Keep exact style-node order and actual media gates; no fixture activation.
        at=''.join(' '+k+'="'+html.escape(attrs[k],quote=True)+'"' for k in ('id','media') if k in attrs)
        styles.append('<style'+at+'>'+css+'</style>')
    scripts=[]
    for key in SCRIPT_IDS:
        scripts.append('<script nonce="'+n+'" id="'+key+'">'+p.scripts[key]+'</script>')
    scripts.append('<script nonce="'+n+'" id="uni-qa-reviewed-visual-fragments">'+fragment_script(p.fragments)+'</script>')
    trap="""'use strict';for(const k of ['fetch','XMLHttpRequest','WebSocket','EventSource','Worker','SharedWorker'])Object.defineProperty(window,k,{value:function(){throw Error('network/worker held in fixture')},configurable:false,writable:false});Object.defineProperty(navigator,'sendBeacon',{value:function(){throw Error('network held in fixture')},configurable:false,writable:false});"""
    if platform!=p.platform:raise ValueError('provider/actual shell mismatch')
    attrs=dict(p.shell.html_attrs);classes=attrs.get('class','').split()
    # Theme set is the only synthetic shell adjustment. Actual approved root, body
    # and shell classes are retained, never injected to make a candidate pass.
    attrs['class']=' '.join(platform+'-'+theme if x==platform+'-light' else x for x in classes)
    shell=p.shell.verify(platform)
    return '<!doctype html><html'+ShellMarkup.clean(attrs.items(),'html')+'><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="referrer" content="no-referrer">'+''.join(styles)+'</head><body'+ShellMarkup.clean(p.shell.body_attrs.items(),'body')+'>'+shell+'<script nonce="'+n+'">'+trap+'</script>'+''.join(scripts)+'<script nonce="'+n+'">'+fixture+'</script></body></html>'

def outer(nonce):
    combos=[[p,t,w] for p in ('tg','vk') for t in THEMES for w in WIDTHS]
    # Sequential frames: each child gets its own actual CSS viewport; no simulated width.
    js="""'use strict';const combos=COMBOS,rows=[];let i=0;
function done(){window.__qaReport=rows;document.getElementById('qa-result').textContent=JSON.stringify(rows);document.body.dataset.done='yes'}
function next(){if(i>=combos.length){done();return}const [p,t,w]=combos[i++],frame=document.createElement('iframe');frame.width=w;frame.height=950;frame.style.border='0';frame.src='/fixture?p='+p+'&t='+t+'&w='+w;frame.title=p+' '+t+' '+w;frame.onload=()=>{let deadline=Date.now()+10000;function poll(){try{const result=frame.contentWindow.__qa;if(result){rows.push(result);frame.remove();next();return}if(Date.now()<deadline){setTimeout(poll,40);return}}catch(e){}rows.push({platform:p,theme:t,expected:w,results:[{screen:'boot',check:'missing report / frame isolation failure',ok:false}]});frame.remove();next()}poll()};document.getElementById('frames').append(frame);}
next();""".replace('COMBOS',json.dumps(combos))
    return '<!doctype html><html><head><meta charset="utf-8"></head><body><div id="frames"></div><pre id="qa-result"></pre><script nonce="'+nonce+'">'+js+'</script></body></html>'

def outer_shot(nonce,mode,platform):
    # Representative viewport: actual iframe content, no full browser or profile.
    js="""'use strict';const f=document.getElementById('shotframe');let deadline=Date.now()+15000;function poll(){try{const r=f.contentWindow.__qaShot;if(r){window.__shotReady=r;return}}catch(e){}if(Date.now()<deadline)setTimeout(poll,40);else window.__shotReady={ready:false}}f.addEventListener('load',poll);f.src=URL;""".replace('URL',json.dumps('/fixture?p='+platform+'&t=light&w=390&shot='+mode))
    return '<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0"><iframe id="shotframe" width="390" height="844" title="Synthetic visual evidence" style="border:0;display:block"></iframe><script nonce="'+nonce+'">'+js+'</script></body></html>'

@contextlib.contextmanager
def serve(candidates,screenshot_platform=None):
    fixture=(ROOT/'browser_fixture.js').read_text(encoding='utf-8')
    nonce=secrets.token_urlsafe(24)
    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self,*_): pass
        def do_CONNECT(self): self.send_error(403)
        def do_POST(self): self.send_error(405)
        def do_GET(self):
            # Accept direct and proxy absolute-form GET only for this exact fixture origin.
            # This server never forwards requests and never opens CONNECT tunnels.
            u=urllib.parse.urlsplit(self.path)
            host='127.0.0.1:'+str(self.server.server_port)
            if self.headers.get('Host')!=host or u.fragment or (u.scheme or u.netloc) and (u.scheme!='http' or u.netloc!=host):self.send_error(403);return
            if u.path=='/' and not u.query: body=outer(nonce)
            elif u.path=='/shot':
                qs=urllib.parse.parse_qs(u.query)
                if screenshot_platform not in ('tg','vk') or set(qs)!={'mode'} or len(qs['mode'])!=1 or qs['mode'][0] not in SHOT_MODES:self.send_error(404);return
                body=outer_shot(nonce,qs['mode'][0],screenshot_platform)
            elif u.path=='/fixture':
                qs=urllib.parse.parse_qs(u.query)
                if set(qs) not in ({'p','t','w'},{'p','t','w','shot'}) or any(len(v)!=1 for v in qs.values()):self.send_error(404);return
                p,t,w=(qs[k][0] for k in ('p','t','w'))
                if p not in candidates or t not in THEMES or w not in map(str,WIDTHS):self.send_error(404);return
                if 'shot' in qs and (p!=screenshot_platform or t!='light' or w!='390' or qs['shot'][0] not in SHOT_MODES):self.send_error(404);return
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
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):return None
opener=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
ERROR_CODES={'unknown error','session not created','invalid argument','invalid session id','timeout','script timeout','no such window','unknown command','unsupported operation','unexpected alert open','javascript error','unable to set cookie','element not interactable','stale element reference','no such element'}
NET_ERRORS={'ERR_NAME_NOT_RESOLVED','ERR_PROXY_CONNECTION_FAILED','ERR_CONNECTION_REFUSED','ERR_TUNNEL_CONNECTION_FAILED','ERR_BLOCKED_BY_CLIENT','ERR_INVALID_URL','ERR_UNSAFE_PORT','ERR_CONNECTION_RESET','ERR_TIMED_OUT','ERR_NETWORK_CHANGED','ERR_ADDRESS_UNREACHABLE','ERR_ABORTED','ERR_INVALID_RESPONSE','ERR_HTTP_RESPONSE_CODE_FAILURE','ERR_INTERNET_DISCONNECTED','ERR_CONNECTION_CLOSED','ERR_PROXY_AUTH_UNSUPPORTED','ERR_NO_SUPPORTED_PROXIES','ERR_CONNECTION_FAILED','ERR_PROXY_CERTIFICATE_INVALID'}
STAGES={'webdriver','status','session','navigate','execute','delete','screenshot','find-element'}
def safe_driver_error(body):
    """Expose only allowlisted W3C error category and Chromium net error token.
    Never echo paths, URLs, session identifiers, stacks or free-form messages."""
    try:
        v=json.loads(body).get('value',{})
        if not isinstance(v,dict):return 'unclassified'
        error=v.get('error')
        category=error if isinstance(error,str) and error in ERROR_CODES else 'unclassified'
        message=v.get('message')
        if not isinstance(message,str):return category
        net=re.search(r'net::(ERR_[A-Z0-9_]{1,60})(?![A-Z0-9_])',message)
        return category+(' net::'+net[1] if net and net[1] in NET_ERRORS else '')
    except (ValueError,TypeError,AttributeError):return 'unclassified'

def request(base,path,method='GET',data=None,stage='webdriver'):
    if not re.fullmatch(r'http://127\.0\.0\.1:[0-9]{1,5}',base) or stage not in STAGES:raise ValueError('non-loopback driver or unknown stage')
    payload=json.dumps(data).encode() if data is not None else None
    r=urllib.request.Request(base+path,data=payload,method=method,headers={'Content-Type':'application/json'})
    try:
        with opener.open(r,timeout=35) as res:
            if stage=='screenshot':result=json.loads(res.read(2_000_000))
            else:result=json.load(res)
    except urllib.error.HTTPError as e:
        detail='unclassified'
        try:detail=safe_driver_error(e.read(32768))
        except (OSError,ValueError):pass
        finally:e.close()
        raise RuntimeError(f'WebDriver {stage} HTTP {e.code}: {detail}') from None
    except (urllib.error.URLError,TimeoutError):
        raise RuntimeError(f'WebDriver {stage}: local transport unavailable or timed out') from None
    if not isinstance(result,dict) or 'value' not in result:raise ValueError('invalid WebDriver response')
    return result['value']

def fixture_origin(url):
    m=re.fullmatch(r'http://127\.0\.0\.1:([0-9]{1,5})/',url)
    if not m or not 1<=int(m[1])<=65535:raise ValueError('fixture origin must be exact loopback')
    return url[:-1]

def preflight(url):
    fixture_origin(url)
    try:
        with opener.open(url,timeout=5) as r:
            if r.status!=200 or "connect-src 'none'" not in r.headers.get('Content-Security-Policy','') or b'id="qa-result"' not in r.read(65536):
                raise RuntimeError('fixture root preflight mismatch')
    except (urllib.error.URLError,TimeoutError):raise RuntimeError('fixture root preflight unavailable') from None

def chrome_args(url):
    # Loopback-only rejecting proxy; never forwards, including external IPs and CONNECT.
    # Absolute-form requests to the fixture itself work even if Chrome bypass matching differs.
    origin=fixture_origin(url)
    return ['--headless=new','--disable-background-networking','--disable-component-update','--disable-sync','--disable-default-apps','--no-first-run','--no-default-browser-check','--proxy-server='+origin,'--proxy-bypass-list=127.0.0.1;localhost','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1','--window-size=1600,1000','--disable-dev-shm-usage']

def validate_png(value):
    if not isinstance(value,str) or len(value)>4*((SHOT_MAX_BYTES+2)//3):raise ValueError('screenshot exceeds bounded PNG limit')
    raw=base64.b64decode(value,validate=True)
    if len(raw)<33 or len(raw)>SHOT_MAX_BYTES or raw[:8]!=b'\x89PNG\r\n\x1a\n' or raw[12:16]!=b'IHDR':raise ValueError('invalid synthetic PNG')
    w,h=struct.unpack('>II',raw[16:24])
    if (w,h) not in {(SHOT_WIDTH*n,SHOT_HEIGHT*n) for n in (1,2,3)}:raise ValueError('screenshot is not exact fixture viewport')
    if raw[24]!=8 or raw[25] not in (2,6):raise ValueError('unsupported PNG screenshot format')
    # Verify CRCs and strip ancillary metadata (text, paths, color profile etc.).
    # Only compressed pixel samples and essential RGB(A) PNG chunks reach stdout.
    pos=8;clean=[raw[:8]];seen=[];ended=False
    while pos+12<=len(raw):
        n=struct.unpack('>I',raw[pos:pos+4])[0];end=pos+12+n
        if n>SHOT_MAX_BYTES or end>len(raw):raise ValueError('invalid PNG chunk length')
        typ=raw[pos+4:pos+8];payload=raw[pos+8:pos+8+n]
        if zlib.crc32(typ+payload)&0xffffffff!=struct.unpack('>I',raw[end-4:end])[0]:raise ValueError('invalid PNG CRC')
        if typ in (b'IHDR',b'IDAT',b'IEND'):clean.append(raw[pos:end]);seen.append(typ)
        elif not typ or not 97<=typ[0]<=122:raise ValueError('unexpected critical PNG chunk')
        pos=end
        if typ==b'IEND':ended=True;break
    if not ended or pos!=len(raw) or seen[0]!=b'IHDR' or seen[-1]!=b'IEND' or seen.count(b'IHDR')!=1 or seen.count(b'IEND')!=1 or b'IDAT' not in seen:raise ValueError('incomplete PNG screenshot')
    return b''.join(clean),w,h

def capture_shots(base,route,url,platform,modes=SHOT_DEFAULT):
    ok=True
    for mode in modes:
        try:
            target=url+'shot?mode='+mode
            request(base,route+'/url','POST',{'url':target},stage='navigate')
            deadline=time.monotonic()+25
            while time.monotonic()<deadline:
                d=request(base,route+'/execute/sync','POST',{'script':"return {root:location.href===arguments[0]&&!!document.getElementById('shotframe'),shot:window.__shotReady||null}",'args':[target]},stage='execute')
                if not isinstance(d,dict) or d.get('root') is not True:raise RuntimeError('screenshot fixture root mismatch')
                if d.get('shot') is not None:break
                time.sleep(.15)
            else:raise TimeoutError('screenshot fixture incomplete')
            shot=d['shot']
            if not isinstance(shot,dict) or shot.get('ready') is not True or shot.get('mode')!=mode:raise RuntimeError('screenshot fixture not ready')
            el=request(base,route+'/element','POST',{'using':'css selector','value':'#shotframe'},stage='find-element')
            ident=el.get('element-6066-11e4-a52e-4f735466cecf') if isinstance(el,dict) else None
            if not isinstance(ident,str) or not re.fullmatch(r'[A-Za-z0-9._-]{1,256}',ident):raise RuntimeError('invalid screenshot element')
            png=request(base,route+'/element/'+ident+'/screenshot',stage='screenshot')
            raw,w,h=validate_png(png);canonical=base64.b64encode(raw).decode()
            parts=[canonical[i:i+SHOT_CHUNK] for i in range(0,len(canonical),SHOT_CHUNK)]
            print('UNI_QA_SHOT_META',platform,mode,w,h,len(raw),hashlib.sha256(raw).hexdigest(),'layout_ok',shot.get('layoutOk') is True,'parts',len(parts))
            for i,part in enumerate(parts,1):print('UNI_QA_SHOT_PNG',platform,mode,f'{i}/{len(parts)}',part)
        except Exception as e:
            # Do not echo raw exception from screenshot, potential path/URL.
            detail=str(e) if isinstance(e,RuntimeError) and str(e).startswith('WebDriver ') else type(e).__name__
            print('UNI_QA_SHOT_FAIL',platform,mode,detail);ok=False
    return ok

def driver_run(url,screenshot_platform=None,screenshot_modes=SHOT_DEFAULT):
    preflight(url)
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
            try:request(base,'/status',stage='status');break
            except Exception:
                if proc.poll() is not None or time.monotonic()>until:raise RuntimeError('driver startup failed')
                time.sleep(.2)
        session=request(base,'/session','POST',{'capabilities':{'alwaysMatch':{'browserName':'chrome','pageLoadStrategy':'eager','goog:chromeOptions':{'binary':chrome,'args':chrome_args(url)}}}},stage='session')['sessionId']
        if not isinstance(session,str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,128}',session):
            session=None;raise RuntimeError('invalid session identifier')
        route='/session/'+session
        request(base,route+'/url','POST',{'url':url},stage='navigate')
        deadline=time.monotonic()+180
        while time.monotonic()<deadline:
            result=request(base,route+'/execute/sync','POST',{'script':"return {root:location.href===arguments[0]&&!!document.getElementById('qa-result'),ready:document.readyState,report:window.__qaReport||null}",'args':[url]},stage='execute')
            if not isinstance(result,dict):raise RuntimeError('invalid browser poll')
            if result.get('root') is not True and result.get('ready')!='loading':raise RuntimeError('browser did not load expected loopback fixture root')
            if result.get('root') is True and result.get('report') is not None:
                shots_ok=capture_shots(base,route,url,screenshot_platform,screenshot_modes) if screenshot_platform else True
                return result['report'],shots_ok
            time.sleep(.2)
        raise TimeoutError('synthetic browser report missing')
    finally:
        if session:
            with contextlib.suppress(Exception):request(base,'/session/'+session,'DELETE',stage='delete')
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
        args=chrome_args(url)+['--user-data-dir='+profile,'--dump-dom','--virtual-time-budget=120000']
        if os.getuid()==0:args+=['--no-sandbox']
        proc=subprocess.run([chrome,*args,url],capture_output=True,timeout=200,check=True)
    parsed=DumpReport();parsed.feed(proc.stdout.decode());return json.loads(parsed.text)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--root',type=pathlib.Path,default=pathlib.Path('.'))
    parser.add_argument('--v2-zip',type=pathlib.Path,help='local-only verified private QA input; never used in CI')
    mode=parser.add_mutually_exclusive_group(required=True);mode.add_argument('--driver',action='store_true');mode.add_argument('--local-dump',action='store_true');mode.add_argument('--static',action='store_true')
    parser.add_argument('--screenshots',choices=('tg','vk'),help='explicit synthetic 390px light PNG evidence in stdout; no artifact uploads')
    parser.add_argument('--screenshot-modes',default=','.join(SHOT_DEFAULT),help='comma-separated explicit synthetic mode subset')
    a=parser.parse_args()
    screenshot_modes=tuple(a.screenshot_modes.split(','))
    if not screenshot_modes or len(set(screenshot_modes))!=len(screenshot_modes) or any(m not in SHOT_MODES for m in screenshot_modes):raise SystemExit('invalid screenshot mode subset')
    if a.screenshots and not a.driver:raise SystemExit('screenshots require driver mode')
    if a.v2_zip:
        if a.driver:raise SystemExit('private zip prohibited in CI driver mode')
        actual=hashlib.sha256(a.v2_zip.read_bytes()).hexdigest()
        if actual!='4939c4a8d5e9c8a7ae7e16c74217892e9822a1706df1ab1e84765c918fc4c4b7':raise SystemExit('V2 archive checksum mismatch')
        with zipfile.ZipFile(a.v2_zip) as z: blobs={p:z.read(f) for p,f in [('tg','index.html'),('vk','apps/vk/index.html')]}
    else:blobs={p:(a.root/f).read_bytes() for p,f in [('tg','index.html'),('vk','apps/vk/index.html')]}
    candidates={p:parse_candidate(b) for p,b in blobs.items()}
    if any(c.platform!=p for p,c in candidates.items()):raise SystemExit('provider root mismatch')
    for p,c in candidates.items():print(p,'source SHA256',hashlib.sha256(blobs[p]).hexdigest(),'styles',len(c.styles),'renderer blocks',len(c.scripts))
    if a.static:return
    with serve(candidates,a.screenshots) as url:
        report,shots_ok=driver_run(url,a.screenshots,screenshot_modes) if a.driver else (dump_run(url),True)
    expected={(p,t,w) for p in ('tg','vk') for t in THEMES for w in WIDTHS}
    received={(r['platform'],r['theme'],r['expected']) for r in report}
    if received!=expected or len(report)!=len(expected):raise SystemExit('missing/duplicate fixture configurations')
    failures=[];total=0
    for r in report:
        checks=r.get('results',[])
        if len(checks)<129:failures.append((r['platform'],r['theme'],r['expected'],'missing checks',len(checks)))
        total+=len(checks)
        for c in checks:
            if c.get('ok') is not True:failures.append((r['platform'],r['theme'],r['expected'],c.get('screen'),c.get('check'),c.get('details')))
    for failure in failures[:60]:print('FAIL',json.dumps(failure,ensure_ascii=False))
    print('Configurations:',len(report),'checks:',total,'failures:',len(failures),'mode:','driver' if a.driver else 'local dump')
    if failures or not shots_ok:raise SystemExit(1)
if __name__=='__main__':main()
