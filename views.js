const link=(url,label,cls='')=>`<a class="${cls}" href="#${url}">${label}</a>`;
const conceptLink=id=>link('concepto/'+id,byId[id].title,'chip');
const heading=(section,title,desc='')=>`<div class="pagehead"><div class="kicker">${section}</div><h1>${title}</h1>${desc?`<p>${desc}</p>`:''}</div>`;
const block=(title,content)=>`<section class="block"><h2>${title}</h2>${content}</section>`;
const row=(url,title,detail='')=>link(url,`<span>${title}${detail?`<small>${detail}</small>`:''}</span><b aria-hidden="true">↗</b>`,'row');
const option=(id,label)=>`<option value="${escapeHtml(id)}">${escapeHtml(label)}</option>`;
const get=id=>document.getElementById(id);
const listBridge=b=>row('puente/'+b.id,`${byId[b.a].title} → ${byId[b.b].title}`,b.type);
const colorSeries=['#91d3a4','#e7af78','#8ab6df','#cc9eca'];
function plot(series,xLabel,yLabel,domain=series) {
  const points=domain.flatMap(s=>s.points);
  if(!points.length)return '';
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(0,...ys),maxY=Math.max(...ys,0);
  const X=v=>56+500*(v-minX)/(maxX-minX||1),Y=v=>188-150*(v-minY)/(maxY-minY||1);
  const tick=v=>Number(v.toPrecision(3));
  return `<svg class="chart" viewBox="0 0 590 230" role="img" aria-label="${xLabel} frente a ${yLabel}"><text x="12" y="21">${yLabel}</text>${axis(5,k=>{const x=minX+(maxX-minX)*k/4,y=minY+(maxY-minY)*k/4;return `<path class="gridline" d="M${X(x)} 36V188 M56 ${Y(y)}H556"/><text x="${X(x)}" y="206" text-anchor="middle">${tick(x)}</text><text x="48" y="${Y(y)+4}" text-anchor="end">${tick(y)}</text>`}).join('')}${series.map((s,i)=>{const color=colorSeries[(s.label==='Pared'?0:i)%4];return `<polyline fill="none" stroke="${color}" stroke-width="2.4" points="${s.points.map(([x,y])=>`${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')}"/>`}).join('')}<text x="305" y="226" text-anchor="middle">${xLabel}</text></svg><div class="legend">${series.map((s,i)=>series.findIndex(other=>other.label===s.label)===i?`<span style="--ink:${colorSeries[i%4]}">${escapeHtml(s.label)}</span>`:'').join('')}</div>`;
}
function experiment(id) {
  const l=labs[id],p=l.params.map(c=>c.value);let comparison=null,timer=0,frame=1;
  let curves=l.run(p);const samples=()=>Math.max(...curves.map(s=>s.points.length));
  app.innerHTML=heading(id==='pvtol'?'PROYECTO LONGITUDINAL':'LABORATORIO',l.title,l.model)+`<div class="bench"><section class="instrument"><div id="plot"></div><div class="actions"><button id="play">Reproducir</button><button id="step">Paso</button><button id="reset">Reiniciar</button></div></section><div class="settings"><h2>Parámetros</h2>${l.params.map((c,i)=>`<label>${c.label} <output id="out${i}">${c.value}</output><input data-p="${i}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}"></label>`).join('')}</div></div><div class="actions"><button id="compare">Fijar comparación</button><button id="record">Guardar en cuaderno</button><button id="export">Exportar resultados</button></div><div id="baseline"></div><p role="status" id="labstatus"></p>${block('Conceptos relacionados',concepts.filter(c=>c.lab===id).map(c=>conceptLink(c.id)).join(' ')||link('temario','Explorar temario'))}`;
  const stop=()=>{clearInterval(timer);timer=0;get('play').textContent='Reproducir'};
  const draw=()=>{const domain=comparison?curves.concat(l.run(comparison)):curves;get('plot').innerHTML=plot(curves.map(s=>({...s,points:s.points.slice(0,Math.max(1,Math.ceil(frame*s.points.length)))})),l.x,l.y,domain);if(curves.states){const s=curves.states[Math.min(curves.states.length-1,Math.max(0,Math.ceil(frame*curves.states.length)-1))];get('plot').insertAdjacentHTML('beforeend','<div class="actions">'+s.map((v,i)=>['t (s)','x (m)','z (m)','θ (rad)','vₓ (m/s)','v𝓏 (m/s)','ω (rad/s)'][i]+' = '+v.toFixed(3)).join(' · ')+'</div>')}if(comparison)get("baselinePlot").innerHTML=plot(l.run(comparison),l.x,l.y,domain)};
  const advance=(single=false)=>{const count=samples();const step=single?1:Math.max(1,Math.ceil(count/50));frame=(frame>=1?1:Math.min(count,Math.round(frame*count)+step))/count;draw();if(frame===1)stop()};
  app.querySelectorAll('[data-p]').forEach(input=>input.oninput=()=>{const i=+input.dataset.p;p[i]=+input.value;curves=l.run(p);get('out'+i).value=p[i];stop();frame=1;draw()});
  get('play').onclick=()=>{if(timer){stop();return}advance();timer=setInterval(advance,100);get('play').textContent='Pausar'};
  get('step').onclick=()=>{stop();advance(true)};get('reset').onclick=()=>experimentReset();
  function experimentReset(){stop();l.params.forEach((c,i)=>{p[i]=c.value;app.querySelector(`[data-p="${i}"]`).value=c.value;get('out'+i).value=c.value});curves=l.run(p);frame=1;draw()}
  get('compare').onclick=()=>{comparison=[...p];get('baseline').innerHTML=block('Configuración de referencia',`<p>${comparison.map((v,i)=>`${l.params[i].label} = ${v}`).join(' · ')}</p>`+'<div id="baselinePlot"></div>');draw()};
  get('export').onclick=()=>download(id+'.json',JSON.stringify({version:1,id,params:p,axes:[l.x,l.y],series:curves,states:curves.states,comparison},null,2),'application/json');
  get('record').onclick=()=>{personal.experiments.push({id,params:[...p],date:new Date().toISOString()});persist();get('labstatus').textContent='Experimento guardado en el cuaderno.'};
  draw();dispose=()=>clearInterval(timer);
}
function conceptPage(id) {
  const c=byId[id],t=territoryOf(c.module),related=bridges.filter(b=>b.a===id||b.b===id);
  personal.last=id;persist();
  app.innerHTML=heading(t[1],c.title)+`<div class="readinglayout"><div class="margin">${link('modulo/'+c.module,modules[c.module-1].title)}<h3>Prerrequisitos</h3>${(prerequisites[id]||[]).map(conceptLink).join(" ")||"Punto de entrada"}<h3>En este recorrido</h3>${(demos.find(d=>d[1].includes(id))?.[1]||[id]).map(n=>link('concepto/'+n,byId[n].title,n===id?'current':'')).join('')}</div><article class="paper"><p class="lead">${c.summary}</p><h2>Formulación</h2><p>${notation[id]||""}</p><div class="equation">${renderEquation(c)}</div><h2>Ejemplo y condiciones</h2><p>${c.example}</p>${derivationView(id)}${c.lab?row('experimento/'+c.lab,labs[c.lab].title,'Abrir laboratorio'):''}<h2>Recuperación activa</h2><p>${c.question}</p>${link('cuaderno/'+id,'Escribir una reflexión →','action')}<h2>Dominio conceptual</h2>${masteryLabels.map((s,i)=>`<label class="check"><input type="checkbox" data-m="${i}" ${(personal.mastery[id]||[]).includes(i)?'checked':''}> ${s}</label>`).join('')}<button id="review">Programar repaso en 3 días</button></article><div class="margin"><h3>Puentes conceptuales</h3>${related.map(b=>link('puente/'+b.id,byId[b.a===id?b.b:b.a].title+' ↗')).join('')}<h3>Referencia</h3>${link('biblioteca/'+c.ref,references[c.ref][0])}<h3>Cuaderno</h3>${personal.notes.filter(n=>n.links.includes(id)).map(n=>link('nota/'+n.id,escapeHtml(n.text.slice(0,55)))).join('')||'Sin reflexiones enlazadas.'}</div></div>`;
  app.querySelectorAll('[data-m]').forEach(el=>el.onchange=()=>{const set=new Set(personal.mastery[id]||[]);if(el.checked)set.add(+el.dataset.m);else set.delete(+el.dataset.m);personal.mastery[id]=[...set];persist()});
  get('review').onclick=()=>{personal.reviews[id]=Date.now()+3*86400000;persist();get('review').textContent='Repaso programado'};
}
function bridgePage(id){
  const b=bridges.find(b=>b.id===id),a=byId[b.a],c=byId[b.b];
  app.innerHTML=heading('PUENTE CONCEPTUAL · '+b.type,a.title+' → '+c.title)+`<article class="paper"><p class="lead">${b.why}</p>${[a,c].map(n=>`<h2>${conceptLink(n.id)}</h2><div class="equation">${n.formula}</div><p>${n.example}</p>`).join('')}<h2>Pregunta de investigación</h2><p>${c.question}</p>${link('cuaderno/'+a.id+'+'+c.id,'Registrar hipótesis →','action')}<h2>Lecturas</h2>${[...new Set([a.ref,c.ref])].map(id=>row('biblioteca/'+id,references[id][0])).join('')}</article>`;
}
function graphPath(start,end) {
  const queue=[[start]],seen=new Set([start]);
  for(let i=0;i<queue.length;i++){const path=queue[i],last=path.at(-1);if(last===end)return path;
    for(const edge of bridges.filter(b=>b.a===last||b.b===last)){const next=edge.a===last?edge.b:edge.a;if(!seen.has(next)){queue.push([...path,next]);seen.add(next)}}}
  return [];
}
function graphPage(id='matrices'){
  const c=byId[id]||byId.matrices,near=bridges.filter(b=>b.a===c.id||b.b===c.id),opts=concepts.map(x=>option(x.id,x.title)).join('');
  app.innerHTML=heading('CARTOGRAFÍA','Atlas conceptual','Explora el vecindario de un concepto o busca el camino que lo conecta con otro.')+`<div class="actions"><label>Centro del grafo <select id="center">${opts}</select></label><label>Destino <select id="target">${opts}</select></label><button id="path">Trazar camino</button></div><div id="pathout" aria-live="polite"></div><div class="constellation">${near.map((b,i)=>{const n=byId[b.a===c.id?b.b:b.a];return `<div>${link('atlas/'+n.id,n.title,'satellite')}${link('puente/'+b.id,b.type+' ↗')}</div>`}).join('')}<strong>${conceptLink(c.id)}</strong></div>${block('Relaciones documentadas',near.map(listBridge).join(''))}${block('Reflexiones personales',personal.notes.filter(n=>n.links.includes(c.id)).map(n=>row('nota/'+n.id,escapeHtml(n.text.slice(0,80)))).join('')||'Aún no hay notas enlazadas a este concepto.')}`;
  get('center').value=c.id;get('target').value=c.id==='plan'?'matrices':'plan';get('center').onchange=e=>location.hash='atlas/'+e.target.value;
  get('path').onclick=()=>{const path=graphPath(c.id,get('target').value);get('pathout').innerHTML=path.length?path.map(conceptLink).join(' → '):'Sin camino documentado entre los conceptos.'};
}
function notebook(context='',editing=false){
  const note=editing?personal.notes.find(n=>n.id===context):null,selected=note?.links||context.split('+').filter(id=>byId[id]);
  function cards(q=''){return personal.notes.filter(n=>(n.text+' '+n.tags+' '+n.links.join(' ')).toLowerCase().includes(q.toLowerCase())).slice().reverse().map(n=>row('nota/'+n.id,escapeHtml(n.text.slice(0,100)),escapeHtml(n.tags)+' · '+new Date(n.date).toLocaleDateString('es-MX'))).join('')||'Sin notas para esta búsqueda.'}
  app.innerHTML=heading('ESPACIO PERSONAL','Cuaderno de investigación')+`<form id="noteform" class="paper"><label>Reflexión, hipótesis o experimento<textarea required maxlength="50000" id="noteText" rows="5">${escapeHtml(note?.text||'')}</textarea></label><label>Etiquetas <input id="tags" value="${escapeHtml(note?.tags||'')}" placeholder="Hipótesis, estimación…"></label><details ${selected.length?'open':''}><summary>Conceptos enlazados</summary><div class="checks">${concepts.map(c=>`<label><input type="checkbox" value="${c.id}" ${selected.includes(c.id)?'checked':''}> ${c.title}</label>`).join('')}</div></details><button class="action">Guardar reflexión</button><span role="status" id="notestatus"></span></form>${block('Notas personales',`<label>Buscar por texto, concepto o etiqueta <input id="filterNotes" type="search"></label><div id="notes">${cards()}</div><button id="md">Exportar Markdown</button>`)}${block('Experimentos guardados',personal.experiments.slice().reverse().map(e=>`<details><summary>${labs[e.id].title} · ${new Date(e.date).toLocaleString('es-MX')}</summary><p>${e.params.map((v,i)=>labs[e.id].params[i].label+' = '+v).join(' · ')}</p>${plot(labs[e.id].run(e.params),labs[e.id].x,labs[e.id].y)}</details>`).join('')||'Guarda una configuración desde un laboratorio para reproducir sus resultados aquí.')}`;
  get('filterNotes').oninput=e=>get('notes').innerHTML=cards(e.target.value);
  let active=note?.id;
  get('noteform').onsubmit=e=>{e.preventDefault();const text=get('noteText').value.trim();if(!text)return;const n={id:active||crypto.randomUUID(),text,tags:get('tags').value.trim(),links:[...app.querySelectorAll('.checks input:checked:not([data-resource])')].map(el=>el.value),date:new Date().toISOString()};personal.notes=personal.notes.filter(old=>old.id!==n.id).concat(n);active=n.id;persist();get('notes').innerHTML=cards();get('notestatus').textContent=' Reflexión guardada.'};
  extendNotebook(note);
  get('md').onclick=()=>download('nexo-cuaderno.md',personal.notes.map(n=>`## ${n.date}\n\n${n.text}\n\n${n.links.map(id=>byId[id].title).join(', ')}\n\n${n.tags}`).join('\n\n'),'text/markdown');
}

