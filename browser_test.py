"""Run with Python + Playwright; optional URL for deployed-site testing."""
import json,sys,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Static(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw): super().__init__(*a,directory='public',**kw)
    def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Static)
threading.Thread(target=server.serve_forever,daemon=True).start()
url=sys.argv[1] if len(sys.argv)>1 else f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
    ran=0
    for engine in [pw.chromium,pw.firefox,pw.webkit]:
        if len(sys.argv)>2 and engine.name!=sys.argv[2]:continue
        try: browser=engine.launch()
        except Exception as e:
            print('SKIP',engine.name,str(e).splitlines()[0]);continue
        ran+=1
        for w in [320,390,768,1024,1440]:
            p=browser.new_page(viewport={'width':w,'height':850})
            p.set_default_timeout(7000);p.set_default_navigation_timeout(20000)
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.on('request',lambda r: errors.append(r.url) if not r.url.startswith(url) and not r.url.startswith('blob:') else None)
            def fits():
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('dialog[open],button,article,.poster .row,.caption,.panel')].every(e=>e.scrollWidth<=e.clientWidth+1)"),(engine.name,w,p.evaluate("[...document.querySelectorAll('*')].filter(e=>e.scrollWidth>e.clientWidth+1&&e.clientWidth>0).slice(0,6).map(x=>x.tagName+x.id)"))
            p.goto(url)
            assert p.inner_text('#status')=='Regression'
            fits()
            assert p.evaluate("""[...document.querySelectorAll('.panel .bubble,.panel .result b,.panel button,.stub button')].every(el=>{
                const r=el.getBoundingClientRect()
                return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
            })"""),(engine.name,w,'covered control or inbox')
            p.click('#mini');p.click('#use')
            assert p.locator('#tape button').count()==3
            saved=p.url
            p.click('#fix')
            assert '3 of 3' in p.inner_text('#summary')
            p.click('#twin')
            assert p.inner_text('#status')=='Pass' and p.inner_text('#inboxes').count('1 offer')==2
            p.goto(saved);p.locator('#status').filter(has_text='Regression').wait_for()
            p.click('#edit');fits()
            p.fill('#words','notify someone?')
            assert p.is_disabled('#approve')
            p.select_option('#start','cancel');p.select_option('#b','mute');p.click('#approve')
            assert 'Missed offer' in p.inner_text('#inboxes')
            p.click('#edit');p.select_option('#a','mute');p.click('#approve')
            assert p.inner_text('#status')=='Pre-existing'
            p.click('#fix');assert p.inner_text('#status')=='Repaired'
            with p.expect_download() as wait:p.click('#export')
            assert json.loads(wait.value.path().read_text(encoding='utf8'))['results']['selected']['status']=='Repaired'
            assert p.locator('#silence').evaluate('e=>getComputedStyle(e).color')=='rgb(255, 255, 255)'
            p.click('#silence');assert 'Missed offer' in p.inner_text('#inboxes') and '2 of 3' in p.inner_text('#summary')
            p.click('#silence');assert '3 of 3' in p.inner_text('#summary')
            p.click('#own');p.click('#example');p.click('#grade');fits()
            assert 'Regression' in p.inner_text('#verdict')
            p.fill('#data','close - ?');p.click('#grade');assert 'Unresolved' in p.inner_text('#verdict')
            p.fill('#data','<script> - 3');p.click('#grade');assert 'Row 1' in p.inner_text('#verdict')
            p.click('#dismiss');p.click('#reset');p.click('#replay');p.click('#replay');p.click('#tape button:last-child')
            p.goto(url+'#v1=null');p.locator('#toast').filter(has_text='Invalid').wait_for()
            assert not errors,errors
            print('PASS',engine.name,w,flush=True)
            p.close()
        browser.close()
    assert ran>0
server.shutdown()
