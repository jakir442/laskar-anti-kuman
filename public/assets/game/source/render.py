from lib import *
from playwright.sync_api import sync_playwright
def render(jobs):
    with sync_playwright() as pw:
        b=pw.chromium.launch(); pg=b.new_page()
        for path,w,h,s in jobs:
            p=path if path.startswith('/') else os.path.join(OUT,path); os.makedirs(os.path.dirname(p),exist_ok=True)
            pg.set_viewport_size({'width':w,'height':h}); pg.set_content(f'<style>*{{margin:0;padding:0}}svg{{display:block}}</style>{s}')
            pg.screenshot(path=p,omit_background=True)
        b.close()
