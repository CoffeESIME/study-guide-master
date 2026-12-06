import subprocess,tempfile,pathlib,time,json,urllib.request,websocket,io,base64
from PIL import Image,ImageChops
d=tempfile.mkdtemp()
p=subprocess.Popen([r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe","--headless=new","--no-first-run","--use-angle=swiftshader","--enable-unsafe-swiftshader","--remote-debugging-port=0","--user-data-dir="+d,"about:blank"],stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL)
try:
 f=pathlib.Path(d,"DevToolsActivePort")
 for _ in range(100):
  if f.exists():break
  time.sleep(.1)
 ws=websocket.create_connection(next(tab for tab in json.load(urllib.request.urlopen("http://127.0.0.1:"+f.read_text().splitlines()[0]+"/json/list")) if tab["type"]=="page" and tab["url"]=="about:blank")["webSocketDebuggerUrl"],suppress_origin=True,timeout=20)
 def call(m,**kw):
  ws.send(json.dumps(dict(id=1,method=m,params=kw)))
  while True:
   r=json.loads(ws.recv())
   if r.get("id")==1:return r["result"]
 def js(s):
  r=call("Runtime.evaluate",expression=s,returnByValue=True)
  assert "exceptionDetails" not in r,r
  return r["result"].get("value")
 def shot():return Image.open(io.BytesIO(base64.b64decode(call("Page.captureScreenshot")["data"]))).convert("RGB")
 sheet=Image.new("RGB",(1800,1050))
 for row,(w,h) in enumerate([(1366,800),(390,844),(320,700)]):
  call("Emulation.setDeviceMetricsOverride",width=w,height=h,deviceScaleFactor=1,mobile=False)
  call("Page.navigate",url=pathlib.Path("index.html").resolve().as_uri()+"#inicio");time.sleep(.6)
  for col,page in enumerate(["inicio","modulos","curso/0/0","lab","drone"]):
   if page=="drone":js("document.querySelector('select').selectedIndex=1;document.querySelector('select').dispatchEvent(new Event('change'))")
   else:js("location.hash="+repr(page))
   time.sleep(.3)
   if page=="inicio":print(js("[location.href, document.title, document.body?.innerText.slice(0,600),typeof courses,typeof THREE]"));assert js("document.querySelectorAll('.territories a').length")==6
   if page=="curso/0/0":
    for k,msg in [(0,"Revisa"),(1,"Correcto")]:
     js("document.querySelectorAll('[data-answer]')["+str(k)+"].click()");assert msg in js("document.querySelector('.feedback').textContent")
   if page=="lab":
    js("document.querySelector('#pause').click()");time.sleep(.3);assert js("document.querySelector('#pause').textContent")=="Reanudar"
   if page=="drone":
    js("document.querySelector('input').value=100");time.sleep(.3);assert "2.00 m/s" in js("document.querySelector('output').textContent")
    r=js("document.querySelector('.lab').getBoundingClientRect().toJSON()");x=r['x']+r['width']/2;y=r['y']+80
    before=shot()
    for action,dx in [('mousePressed',0),('mouseMoved',40),('mouseReleased',40)]:call('Input.dispatchMouseEvent',type=action,x=x+dx,y=y,button='left')
    time.sleep(.2);assert ImageChops.difference(before,shot()).getbbox()
   print(w,page,"overflow",js("document.documentElement.scrollWidth-innerWidth"),flush=True)
   assert js("document.documentElement.scrollWidth<=document.documentElement.clientWidth");im=shot();im.thumbnail((360,350));sheet.paste(im,(col*360,row*350))
 sheet.save(".nexo-review.jpg")
finally:p.terminate()



