"""Opens every page in Firefox or in WebKit (the engine inside Safari), presses the buttons and moves the sliders,
and reports script errors, formulas that failed, and anything wider than the page.
python tests/browsers.py firefox --binary PATH --driver PATH [--size 1366x650] [--shots FOLDER]
python tests/browsers.py webkit   (needs WebKitWebDriver and a display, such as xvfb-run)"""
import argparse, pathlib, sys, time
from selenium import webdriver

a = argparse.ArgumentParser(); a.add_argument("browser"); a.add_argument("--binary"); a.add_argument("--driver"); a.add_argument("--size", default="1366x650"); a.add_argument("--shots"); a = a.parse_args()
if a.browser == "firefox":
    o = webdriver.FirefoxOptions(); o.add_argument("-headless"); o.binary_location = a.binary
    d = webdriver.Firefox(options=o, service=webdriver.FirefoxService(a.driver))
else:
    o = webdriver.WebKitGTKOptions(); o.binary_location = a.binary or "/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser"; o.add_argument("--automation")
    d = webdriver.WebKitGTK(options=o, service=webdriver.WebKitGTKService(a.driver or "/usr/bin/WebKitWebDriver"))

PAGES = "const s=document.createElement('script');s.textContent='window.PAGES=[\"\",...LIST.map(l=>l.id),...PRIMERS.map(p=>\"primer/\"+p.id)]';document.head.append(s);window.errs=[];addEventListener('error',e=>errs.push(e.message));return (window.wrappedJSObject||window).PAGES.slice()"
LOOK = """const v=e=>e.getClientRects().length>0, m=document.querySelector('main>:not([hidden])'), W=document.documentElement.clientWidth;
return {errors:(window.errs||[]).splice(0), wide:document.documentElement.scrollWidth-W, broken:m.querySelectorAll('.katex-error').length,
 bare:/\\\\(frac|mathbf|text)|\\$[^$]{1,40}\\$/.test(m.innerText), empty:[...m.querySelectorAll('svg')].filter(v).filter(s=>!s.childElementCount).length,
 fonts:[...document.fonts].filter(f=>f.status==='error').length}"""
PRESS = """const v=e=>e.getClientRects().length>0, m=document.querySelector('main>:not([hidden])'); let n=0;
m.querySelectorAll('details:not([open])').forEach(d=>{d.open=true;n++});
m.querySelectorAll('.lab button:not(:disabled), .checks button, .hand1 button').forEach(b=>{if(v(b)&&!b.closest('a')){b.click();n++}});
m.querySelectorAll('input[type=range]').forEach(r=>{if(v(r)){for(const q of [r.min,r.max]){r.value=q;r.dispatchEvent(new Event('input',{bubbles:true}));n++}}}); return n"""
bad = pressed = 0
try:
    w, h = map(int, a.size.split("x")); d.set_window_size(w, h + 250); d.get(pathlib.Path(__file__).resolve().parent.parent.joinpath("index.html").as_uri())
    dw, dh = d.execute_script("return [outerWidth-innerWidth, outerHeight-innerHeight]"); d.set_window_size(w + dw, h + dh); time.sleep(.4)
    pages = list(d.execute_script(PAGES))
    for p in pages:
        d.execute_script("location.hash=arguments[0]", p); time.sleep(.15); looks = [("first", d.execute_script(LOOK))]
        if a.shots: d.save_screenshot(f"{a.shots}/{a.browser}-{(p or 'home').replace('/', '-')}.png")
        pressed += d.execute_script(PRESS); time.sleep(.25); looks.append(("after", d.execute_script(LOOK)))
        for when, r in looks:
            wrong = {k: x for k, x in r.items() if (x > 1 if k == "wide" else x)}
            if wrong: bad += 1; print(p or "home", when, wrong)
    size = d.execute_script("return [innerWidth,innerHeight]")
    print(a.browser, d.capabilities.get("browserVersion"), size, f"{len(pages)} pages, {pressed} presses,", f"{bad} problems" if bad else "all fine")
finally:
    d.quit()
sys.exit(bool(bad))
