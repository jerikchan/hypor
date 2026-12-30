"""Read-only sample of raw HTTP responses. Python 3.10+, curl. No JS or cookies."""
import argparse, concurrent.futures, hashlib, json, re, subprocess
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import quote, unquote, urlsplit


class Page(HTMLParser):
    def __init__(self, body):
        super().__init__()
        self.meta, self.links, self.alt, self.ld = {}, {}, {}, []
        self.text, self.sources, self.title, self.h1 = [], [], [], []
        self.lang = self.tag = ''
        self.errors = self.rows = 0
        self.times = []
        self.feed(body)

    def handle_starttag(self,t,a):
        a = {k:v or '' for k,v in a}
        if t=='html': self.lang=a.get('lang','')
        if t=='meta': self.meta[a.get('property',a.get('name','')).lower()]=a.get('content','')
        if t=='link':
            for rel in a.get('rel','').lower().split():
                self.links.setdefault(rel,[]).append(a.get('href',''))
                if rel=='alternate' and 'hreflang' in a: self.alt[a['hreflang']]=a.get('href','')
        if t=='a' and a.get('href','').startswith('https://'):
            self.sources.append(urlsplit(a['href']).hostname)
        if t=='time' and a.get('datetime'): self.times.append(a['datetime'])
        if t=='tr': self.rows+=1
        if t in ('script','style','title','h1'):
            self.tag='ld' if t=='script' and a.get('type')=='application/ld+json' else t

    def handle_endtag(self,t):
        if t in ('script','style','title','h1'): self.tag=''

    def handle_data(self,s):
        if self.tag=='ld':
            try:
                obj=json.loads(s)
                for item in obj if isinstance(obj,list) else [obj]:
                    self.ld.append(item.get('@type','@graph'))
            except (ValueError,AttributeError): self.errors+=1
        elif self.tag=='title': self.title.append(s)
        elif self.tag not in ('script','style'):
            if self.tag=='h1': self.h1.append(s)
            if s.strip(): self.text.append(s.strip())

def fetch(url):
    # Ignore curlrc. Never send credentials or follow an untrusted redirect.
    cmd=['curl','-q','--globoff','--proto','=http,https','-sS','--max-time','22','--max-filesize','5000000',
         '-w','\n%{response_code}\t%{content_type}\t%{redirect_url}\t%header{x-robots-tag}',url]
    r=subprocess.run(cmd,capture_output=True)
    if r.returncode: return 0,'','','',''
    raw,_,info=r.stdout.decode('utf8','replace').rpartition('\n')
    code,mime,dest,robots=info.split('\t',3)
    return int(code),mime,dest,robots,raw

def scan(cfg, base):
    origin=cfg['origin'].rstrip('/')
    def get(path):
        return fetch(base+quote(path,safe='/%-._~'))
    def audit(pair):
        locale,path=pair
        targets={k:origin+quote(prefix+path,safe='/%-._~') for k,prefix in cfg['locales'].items()}
        rel=cfg['locales'][locale]+path
        code,mime,dest,robots,raw=get(rel)
        p=Page(raw)
        text=' '.join(p.text)
        meta=p.meta
        src=[s for s in set(p.sources) if s and any(s==h or s.endswith('.'+h) for h in cfg.get('sourceHosts',[]))]
        canonical=p.links.get('canonical',[])
        checks={'html':code==200 and 'text/html' in mime,'language':p.lang==locale,
          'brandTitle':cfg['brand'] in ''.join(p.title),'description':bool(meta.get('description','').strip()),
          'heading':bool(p.h1),'icon':bool(p.links.get('icon')),
          'canonical':canonical==[targets[locale]],'indexableDirective':not re.search(r'\b(noindex|none)\b',robots+' '+meta.get('robots',''),re.I),
          'social':all(meta.get('og:'+k) for k in ['title','description','image','type']) and meta.get('og:url')==targets[locale] and meta.get('og:image','').startswith('https://') and bool(meta.get('twitter:card')),
          'jsonLd':bool(p.ld) and not p.errors}
        if len(targets)>1: checks['alternateSet']=all(p.alt.get(k)==v for k,v in targets.items())
        if cfg.get('requiresPwa'):checks['pwaLinks']=all(p.links.get(k) for k in ['manifest','apple-touch-icon'])
        checks = {k:bool(v and code==200 and 'text/html' in mime) for k,v in checks.items()}
        return dict(path=rel,status=code,redirect=dest,title=''.join(p.title),description=meta.get('description'),
            h1=''.join(p.h1),canonical=canonical,alternates=p.alt,types=p.ld,rows=p.rows,
            sourceHosts=sorted(src),timeElements=len(p.times),dates=list(dict.fromkeys(re.findall(r'\d{4}-\d\d-\d\d',text)))[:4],
            textHash=hashlib.sha256(text.encode()).hexdigest(),checks=checks)
    pairs=[(lang,path) for path in cfg['paths'] for lang in cfg['locales']]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        pages=list(pool.map(audit,pairs))
    robots=get('/robots.txt')
    sitemap=get('/sitemap.xml')
    try:
        root=ET.fromstring(sitemap[-1])
        urls=[i.text or '' for i in root.findall('.//{*}loc')]
        kind=root.tag.split('}')[-1]
    except ET.ParseError: urls,kind=[],'unreadable'
    def duplicates(field):
        groups={}
        for p in pages:
            if p['status']==200 and p[field]:groups.setdefault(p[field],[]).append(p['path'])
        return [v for v in groups.values() if len(v)>1]
    inventory={unquote(u) for u in urls}
    totals={k:sum(p['checks'].get(k,False) for p in pages) for k in pages[0]['checks']}
    return {'origin':origin,'sampleBase':base,'pages':pages,
        'passed':totals,
        'duplicateTitles':duplicates('title'),'duplicateText':duplicates('textHash'),'duplicateDescriptions':duplicates('description'),
        'manualQuestions':cfg.get('questions',[]),
        'notFoundStatus':get(cfg['notFound'])[0] if cfg.get('notFound') else None,
        'robots':{'status':robots[0],'excerpt':robots[-1][:800]},
        'sitemap':{'status':sitemap[0],'format':kind,'locations':len(urls),'unique':len(set(urls)),
                   'offOrigin':sum(not u.startswith(origin+'/') for u in urls),
                   'missingSamples':[p['path'] for p in pages if origin+p['path'] not in inventory] if kind=='urlset' else None}}

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('config')
    parser.add_argument('--base',help='Preview origin. Expected metadata still uses config.origin.')
    args=parser.parse_args()
    with open(args.config,encoding='utf8') as f:cfg=json.load(f)
    base=(args.base or cfg['origin']).rstrip('/')
    u=urlsplit(base)
    if u.scheme not in ('http','https') or not u.hostname or u.username or u.password or u.path or u.query or u.fragment:
        parser.error('Expected a trusted origin only')
    if not cfg['paths'] or not cfg['locales']:parser.error('Specify paths and locales')
    if not all(p.startswith('/') for p in cfg['paths']):parser.error('Paths must start with /')
    print(json.dumps(scan(cfg,base),indent=2,ensure_ascii=False))
