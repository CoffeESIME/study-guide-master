"""Run with Python, websocket-client and a Chromium browser (set NEXO_BROWSER)."""
import base64
import json
import os
from pathlib import Path
import subprocess
import tempfile
import threading
import time
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial

import websocket

root = Path(__file__).resolve().parents[1]
browser = os.environ.get('NEXO_BROWSER', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
    process = subprocess.Popen([browser, '--headless=new', '--no-first-run', '--disable-extensions',
                                '--remote-debugging-port=0', '--user-data-dir='+profile, 'about:blank'],
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        active = Path(profile, 'DevToolsActivePort')
        for _ in range(200):
            if active.exists():
                break
            time.sleep(.1)
        port = active.read_text().splitlines()[0]
        tabs = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list'))
        ws = websocket.create_connection(next(t['webSocketDebuggerUrl'] for t in tabs if t['type']=='page'), suppress_origin=True, timeout=15)
        errors = []
        def call(method, **params):
            ws.send(json.dumps(dict(id=1, method=method, params=params)))
            while True:
                response=json.loads(ws.recv())
                if response.get('method')=='Runtime.exceptionThrown':
                    errors.append(response['params'])
                if response.get('id')==1:
                    return response['result']
        def js(code):
            result=call('Runtime.evaluate',expression=code,returnByValue=True)
            assert 'exceptionDetails' not in result, result
            return result['result'].get('value')
        def until(code):
            for _ in range(75):
                if js(code):
                    return
                time.sleep(.08)
            raise AssertionError(code)
        def visit(route):
            js('location.hash='+json.dumps(route))
            time.sleep(.08)
        call('Runtime.enable')
        call('Emulation.setDeviceMetricsOverride',width=1366,height=800,deviceScaleFactor=1,mobile=False)
        call('Page.navigate',url=base)
        until("document.querySelector('.cover')!==null")
        assert js("document.querySelectorAll('.territories a').length")==6
        if target := os.environ.get('NEXO_SCREENSHOT'):
            Path(target).write_bytes(base64.b64decode(call('Page.captureScreenshot',format='png')['data']))
        visit('concepto/matrices')
        js("document.querySelector('[data-m]').click()")
        visit('experimento/matrix')
        js("document.querySelector('[data-p]').value=2;document.querySelector('[data-p]').dispatchEvent(new Event('input'));get('compare').click();get('record').click()")
        assert js("get('baseline').textContent.includes('2')")
        visit('puente/observador-latente')
        js("document.querySelector('a[href*=\u0022cuaderno/observador+latente\u0022]').click()")
        until("!!document.getElementById('noteText')")
        js("get('noteText').value='Una hipótesis de prueba';get('favorite').checked=true;document.querySelector('[data-resource]').checked=true;get('noteform').requestSubmit()")
        call('Page.reload')
        until("document.getElementById('notes')?.textContent.includes('hipótesis')")
        assert js("personal.notes[0].links.length===2 && personal.notes[0].resources.length===1 && personal.notes[0].favorite && personal.mastery.matrices.includes(0) && personal.experiments.length===1")
        js("get('noteText').value='Hipótesis revisada';get('noteform').requestSubmit()")
        assert js("personal.notes[0].history.length===1")
        visit('atlas/observador')
        js("get('target').value='plan';get('path').click()")
        assert js("get('pathout').textContent.includes('seguridad')")
        js("get('scope').selectedIndex=1;get('scope').dispatchEvent(new Event('input'))")
        assert js("get('net').querySelectorAll('rect').length===concepts.length")
        visit('rutas')
        assert js("app.textContent.includes('De la optimización a la decisión')")
        for concept in ('objetivo','gradiente','entrenar','optimo','mpc','rl'):
            visit('concepto/'+concept)
            assert js("!!app.querySelector('.equation')")
        visit('experimento/navigation')
        assert js("app.textContent.includes('Meta alcanzada')")
        visit('progreso')
        js("""const backup=JSON.stringify({version:1,atlas:personal,lessons:done});
              const data=new DataTransfer();data.items.add(new File([backup],'nexo.json',{type:'application/json'}));
              window.confirm=()=>true;get('restore').files=data.files;get('restore').dispatchEvent(new Event('change'))""")
        until("get('restoreStatus')?.textContent.includes('restaurada')")
        visit('buscar')
        js("get('query').value='algebra';get('query').dispatchEvent(new Event('input'))")
        assert js("get('results').textContent.includes('Álgebra')")
        visit('curso/0/0')
        js("document.querySelectorAll('[data-answer]')[1].click()")
        assert js("document.querySelector('.feedback').textContent.includes('Correcto')")
        for width in (390,320):
            call('Emulation.setDeviceMetricsOverride',width=width,height=800,deviceScaleFactor=1,mobile=True)
            for route in ('inicio','temario','atlas','concepto/observador','experimento/pvtol','experimento/brake','proyecto','cuaderno','biblioteca','rutas','curso/0/0','progreso'):
                visit(route)
                assert js('document.documentElement.scrollWidth<=document.documentElement.clientWidth'), (width,route,js("[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>document.documentElement.clientWidth+1).slice(0,12).map(el=>[el.tagName,el.className,el.clientWidth])"))
        assert not errors, errors
        print('OK: navegación, laboratorio, puente, nota, recarga, búsqueda, progreso y ancho móvil.')
    finally:
        process.terminate()
        process.wait(timeout=10)
        server.shutdown()

