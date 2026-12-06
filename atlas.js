const menus=[['inicio','Inicio','⌂'],['atlas','Atlas','◎'],['temario','Temario','▤'],['puentes','Puentes conceptuales','⇄'],['laboratorios','Laboratorios','∿'],['proyecto','Proyecto longitudinal','⬡'],['investigacion','Investigación','⌖'],['biblioteca','Biblioteca','▥'],['cuaderno','Cuaderno','▧'],['progreso','Progreso','◴']];
const architecture=[['Mundo físico','estabilidad'],['Percepción','percepcion'],['Estimación','observador'],['Predicción','red'],['Decisión','rl'],['Planificación','grafos'],['Control','optimo'],['Memoria','latente'],['Seguridad','plan']];
function field(){
  const curves=axis(36,i=>{const a=i*Math.PI/18;const pts=axis(146,j=>{const t=j*.035,r=105*Math.exp(-.30*t),x=r*Math.cos(t*1.6+a),y=r*Math.sin(t*1.6+a);return [(180+1.32*x+.5*y).toFixed(1),(130+.72*y-.29*x).toFixed(1)].join(',')});return `<polyline points="${pts.join(' ')}" fill="none" stroke="${i%6===0?'#e3f2c5':'#85cbb0'}" opacity="${.37+(i%5)*.11}" stroke-width="${i%6===0?1.6:1}"/>`}).join('');
  return `<svg viewBox="0 0 360 265" role="img" aria-label="Trayectorias convergentes de un sistema lineal estable"><defs><pattern id="mesh" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#7baca3" stroke-opacity=".17"/></pattern></defs><rect width="360" height="265" fill="url(#mesh)"/><g stroke="#71998e" stroke-dasharray="3 5"><path d="M8 130H352 M180 12V250"/></g>${curves}<circle cx="180" cy="130" r="3" fill="#edb781"/><g fill="#afc6b8" font-size="9" font-family="monospace"><text x="334" y="145">x₁</text><text x="187" y="16">x₂</text></g></svg>`;
}
function territoriesView(){return `<div class="territories">${territories.map(([name,full,color,min,max],i)=>link('territorio/'+(i+1),`<span class="symbol" style="color:${color}">${['∑','∿','◉','⠿','⋈','⬡'][i]}</span><span><strong>${name}</strong><small>${max-min+1} módulos</small></span><b>↗</b>`)).join('')}</div>`}
function homePage(){
  const last=byId[personal.last],start=last||byId.matrices;
  app.innerHTML=`<section class="cover"><div class="covercopy"><div class="kicker"><span class="pin"></span> ATLAS DE INGENIERÍA</div><h1>Sistemas<br><em>autónomos.</em></h1><p>¿Cómo puede un sistema artificial percibir una realidad parcialmente desconocida, construir una representación de ella, anticipar lo que sucederá, tomar decisiones y actuar de forma segura?</p>${link('atlas','Explorar el atlas &nbsp; ↗','action')} ${link('rutas','Rutas de estudio →','textlink')}</div><figure>${link('experimento/phase',field())}<figcaption>FIG. 01 &nbsp; / &nbsp; Retrato de fase <span>↗</span></figcaption></figure></section><div class="homebar">${link('concepto/'+start.id,`<small>${last?'CONTINUAR ESTUDIO':'PRIMER RECORRIDO'}</small><strong>${start.title} &nbsp; →</strong>`)}${link('proyecto','<small>PROYECTO LONGITUDINAL</small><strong>Del PVTOL al agente autónomo &nbsp; →</strong>')}</div><section class="block"><div class="sectiontitle"><div><div class="kicker">TEMARIO</div><h2>Territorios de conocimiento</h2></div>${link('temario','Ver temario ↗')}</div>${territoriesView()}</section>${block('Arquitectura de un sistema autónomo',`<p>Selecciona un bloque para explorar su fundamento. En un sistema físico estos procesos pueden operar a distintas frecuencias.</p><div class="flow">${architecture.map(([s,id])=>link('concepto/'+id,s)).join('')}</div>`)}${block('Mesa de estudio',row('puentes','Puentes conceptuales')+row('laboratorios','Laboratorios disponibles')+row('progreso','Conceptos pendientes y repasos')+row('cuaderno','Última reflexión',escapeHtml(personal.notes.at(-1)?.text.slice(0,80)||'Abrir el cuaderno')))}`;
}
const legacyMapping={1:[2],2:[2],3:[2],4:[0],5:[4],6:[5,6],8:[3],11:[0],12:[1]};
function syllabus(territory){const group=territory?territories[Number(territory)-1]:null;
  app.innerHTML=heading('TEMARIO',group?group[1]:'Territorios de conocimiento','Dieciocho módulos con temas de estudio, lecturas disponibles y conexiones interdisciplinarias.')+(group?[group]:territories).map(t=>block(t[0],modules.filter(m=>territoryOf(m.id)===t).map(m=>row('modulo/'+m.id,m.title,`${m.topics.length} temas del programa`)).join(''))).join('')+row('modulos','Archivo de lecciones guiadas');
}
function modulePage(m){const cs=concepts.filter(c=>c.module===m.id);
  app.innerHTML=heading(territoryOf(m.id)[1],m.title)+block('Material disponible',cs.map(c=>row('concepto/'+c.id,c.title,'Concepto del atlas')).join('')+(legacyMapping[m.id]||[]).map(i=>row('curso/'+i+'/0',courses[i][0],'Curso guiado con ejercicios')).join('')||'El desarrollo de las lecciones de este módulo está planificado.')+block('Programa de estudio',`<ul class="topics">${m.topics.map(s=>`<li>${escapeHtml(s)}</li>`).join('')}</ul>`);
}
function library(id){const entries=id&&references[id]?[[id,references[id]]]:Object.entries(references);
  app.innerHTML=heading('FUENTES','Biblioteca científica','Catálogo local. Los enlaces abren el recurso original.')+entries.map(([k,[title,author,year,type,url,why]])=>`<article class="resource"><div class="kicker">${type} · ${year}</div><h2><a href="${url}" target="_blank" rel="noreferrer">${title} ↗</a></h2><p>${author}</p><p>${why}</p><div>${concepts.filter(c=>c.ref===k||referenceLinks[k]?.includes(c.id)).map(c=>conceptLink(c.id)).join(' ')}</div><label>Estado de lectura <select data-ref="${k}">${['Pendiente','En lectura','Leído'].map(s=>option(s,s)).join('')}</select></label></article>`).join('');
  app.querySelectorAll('[data-ref]').forEach(el=>{el.value=personal.reading[el.dataset.ref]||'Pendiente';el.onchange=()=>{personal.reading[el.dataset.ref]=el.value;persist()}});
}
const research=[
 ['Percepción neuronal de obstáculos','percepcion','Contrastar profundidad geométrica y estimación monocular ante cambios de iluminación.','Error absoluto de profundidad por distancia; coste por imagen.'],
 ['Predicción de riesgos de colisión','bayes','Comparar velocidad constante y posición constante al predecir un cruce con ruido controlado.','Error de posición frente al horizonte y cobertura de intervalos.'],
 ['Control híbrido neuronal y matemático','mpc','Comparar un modelo nominal y uno con corrección aprendida al variar la masa fuera del entrenamiento.','Error de seguimiento, esfuerzo y violaciones de restricciones.'],
 ['Evasión mediante aprendizaje por refuerzo','rl','Evaluar una política frente a A* y seguimiento en mapas con semillas reservadas.','Tasa de llegada, contactos, duración y dispersión entre semillas.'],
 ['Razonamiento espacial neuro-simbólico','grafos','Comparar reglas espaciales y búsqueda geométrica al ocultar relaciones en el mapa.','Planes válidos, abstenciones y sensibilidad a relaciones incorrectas.'],
 ['Agentes multimodales para navegación aérea','atencion','Comparar interpretación de instrucciones con una gramática determinista en escenas simuladas ambiguas.','Éxito por instrucción, coste de inferencia y decisiones ambiguas.']
];
function researchPage(){app.innerHTML=heading('INVESTIGACIÓN','Líneas de investigación','Seis propuestas preliminares. Establecer novedad requiere contrastarlas con la literatura.')+research.map(([s,id,exp,metric],i)=>`<details class="resource"><summary>${s}</summary><h3>Primer experimento</h3><p>${exp}</p><h3>Métricas</h3><p>${metric}</p>${researchProtocol(i)}<div class="actions">${conceptLink(id)}${link('biblioteca/'+researchRefs[i],references[researchRefs[i]][0])}${link('biblioteca/'+byId[id].ref,'Lectura de base')}${link('cuaderno/'+id,'Formular hipótesis ↗')}</div></details>`).join('')}
function routesPage(){const weeks=['matrices','espectro','bayes','objetivo','estabilidad','optimo','observador','mpc','percepcion','red','atencion','grafos','latente','rl','plan','entrenar'];
  app.innerHTML=heading('PLAN DE ESTUDIO','Rutas de aprendizaje')+routes.map(([name,ids])=>`<details class="resource"><summary>${name}</summary><div class="flow">${ids.map(conceptLink).join('')}</div></details>`).join('')+block('Plan de dieciséis semanas',`<label>Horas por semana <input id="hours" type="number" min="1" max="40" value="${personal.hours}"></label><p id="time"></p>${weeks.map((id,i)=>row('concepto/'+id,`Semana ${i+1} · ${byId[id].title}`)).join('')}`);
  const update=()=>get('time').textContent=`${personal.hours*16} horas previstas en total. Distribuye cada semana entre estudio, laboratorio y reflexión.`;get('hours').onchange=e=>{personal.hours=clamp(Math.round(+e.target.value)||5,1,40);e.target.value=personal.hours;persist();update()};update();
}
function progressPage(){
  app.innerHTML=heading('ESPACIO PERSONAL','Progreso conceptual','Cada dimensión de dominio se registra de forma independiente.')+block('Dominio por concepto',concepts.map(c=>row('concepto/'+c.id,c.title,`${personal.mastery[c.id]?.length||0} de 8 dimensiones registradas`)).join(''))+block('Repasos programados',Object.entries(personal.reviews).map(([id,date])=>row('concepto/'+id,byId[id].title,date<=Date.now()?'Pendiente':new Date(date).toLocaleDateString('es-MX'))).join('')||'Programa un repaso desde la lectura de un concepto.')+block('Copia de seguridad',`<p>La importación reemplaza el cuaderno, las lecturas, los experimentos y el progreso con los de la copia seleccionada.</p><div class="actions"><button id="backup">Exportar JSON</button><label>Importar copia <input type="file" id="restore" accept=".json"></label></div><p role="status" id="restoreStatus"></p>`);
  get('backup').onclick=()=>download('nexo-respaldo.json',JSON.stringify({version:1,atlas:personal,lessons:done},null,2),'application/json');
  get('restore').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;const v=JSON.parse(await file.text());if(v.version!==1||!validState(v.atlas)||!plain(v.lessons)||Object.entries(v.lessons).some(([k,b])=>!/^\d+-\d+$/.test(k)||b!==true))throw Error();if(!confirm('¿Reemplazar el estado personal con esta copia?'))return;personal=v.atlas;done=v.lessons;save();persist();navigate();get('restoreStatus').textContent='Copia restaurada.'}catch{get('restoreStatus').textContent='Archivo incompatible. Se conserva el estado actual.'}};
}
function searchPage(){
  const libraryIndex=[...concepts.map(c=>['concepto/'+c.id,c.title,c.summary]),...modules.map(m=>['modulo/'+m.id,m.title,m.topics.join(' · ')]),...Object.values(labs).map(l=>['experimento/'+l.id,l.title,'Laboratorio']),...bridges.map(b=>['puente/'+b.id,byId[b.a].title+' → '+byId[b.b].title,b.why]),...Object.entries(references).map(([k,r])=>['biblioteca/'+k,r[0],r[1]])];
  app.innerHTML=heading('ÍNDICE LOCAL','Buscar en NEXO')+'<label>Concepto, tema o recurso <input type="search" id="query" autofocus></label><div id="results"></div>';
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),show=()=>{const q=norm(get('query').value.trim());get('results').innerHTML=libraryIndex.filter(([,t,d])=>norm(t+' '+d).includes(q)).map(([u,t,d])=>row(u,t,d.slice(0,120))).join('')||'Sin coincidencias.'};get('query').oninput=show;show();get('query').focus();
}
const projectStages=['Sistema físico planar','Control de altura y actitud','Sensores y estimación','Percepción de obstáculos','Navegación en cuadrícula','Aprendizaje de dinámicas','Anticipación de riesgos','Razonamiento semántico','Integración autónoma'];
function projectPage(){app.innerHTML=heading('PROYECTO LONGITUDINAL','Del PVTOL al agente autónomo','Experimenta con un modelo planar de seis estados. Compara la altura real, medida y estimada al cambiar la masa, el par y el ruido.')+row('experimento/pvtol','Abrir banco de pruebas PVTOL','Dinámica, regulación PD y sensor de altura')+block('Desarrollo del proyecto',projectStages.map((s,i)=>`<div class="row">${s}<small>${i<3?'Modelo inicial disponible':i===3?'Mapa conocido y contacto puntual':i===4?'A* con seguimiento planar':'Planificado'}</small></div>`).join(''))+row('experimento/navigation','Ejecutar navegación PVTOL con obstáculos')+row('experimento/astar','Planificación en cuadrícula')+row('experimento/brake','Frenado y distancia de detección')}
function navigate(){
  dispose();dispose=()=>{};const [page='inicio',id,j]=location.hash.slice(1).split('/');let active=page||'inicio';
  switch(active){
    case 'inicio':homePage();break;
    case 'atlas':{const center=Object.hasOwn(byId,id)?id:'matrices';graphPage(center);attachDiagram(center);break;}
    case 'temario':syllabus();break;
    case 'territorio':syllabus(id);active='temario';break;
    case 'modulo':modulePage(modules.find(m=>m.id===Number(id))||modules[0]);active='temario';break;
    case 'concepto':conceptPage(Object.hasOwn(byId,id)?id:'matrices');active='atlas';break;
    case 'puentes':app.innerHTML=heading('INTERDISCIPLINA','Puentes conceptuales')+bridges.map(listBridge).join('');break;
    case 'puente':bridgePage(bridges.find(b=>b.id===id)?.id||bridges[0].id);active='puentes';break;
    case 'laboratorios':app.innerHTML=heading('EXPERIMENTACIÓN','Laboratorios','Cambia los parámetros, contrasta configuraciones y guarda resultados reproducibles.')+Object.values(labs).map(l=>row('experimento/'+l.id,l.title,l.model)).join('')+row('lab','Laboratorio 3D','Red neuronal y equilibrio vertical');break;
    case 'experimento':experiment(Object.hasOwn(labs,id)?id:'matrix');active=id==='pvtol'?'proyecto':'laboratorios';break;
    case 'proyecto':projectPage();break;
    case 'investigacion':researchPage();break;
    case 'biblioteca':library(id);break;
    case 'cuaderno':case 'nota':notebook(id,active==='nota');active='cuaderno';break;
    case 'progreso':progressPage();break;
    case 'rutas':routesPage();break;
    case 'buscar':searchPage();break;
    case 'curso':if(courses[id]?.[5]?.[j])lesson(+id,+j);else home(true);active='temario';break;
    case 'modulos':home(true);active='temario';break;
    case 'lab':laboratory();active='laboratorios';break;
    default:homePage();active='inicio';
  }
  const backlinks=personal.notes.filter(n=>n.resources?.includes(page+'/'+id));
  if(backlinks.length)app.insertAdjacentHTML('beforeend',block('Reflexiones enlazadas',backlinks.map(n=>row('nota/'+n.id,escapeHtml(n.text.slice(0,100)))).join('')));
  get('crumb').textContent=menus.find(m=>m[0]===active)?.[1]||({buscar:'Búsqueda',rutas:'Rutas de estudio'})[active];
  document.title='NEXO · '+(app.querySelector('h1')?.textContent||'Atlas');
  document.querySelectorAll('.rail nav a').forEach(a=>{if(a.hash==='#'+active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  document.body.dataset.theme=personal.theme;document.body.classList.remove('openmenu');get('menu').setAttribute('aria-expanded','false');window.scrollTo(0,0);
}
document.querySelector('.rail nav').innerHTML=menus.map(([id,title,symbol])=>link(id,`<i aria-hidden="true">${symbol}</i>${title}`)).join('');
get('menu').onclick=()=>{get('menu').setAttribute('aria-expanded',document.body.classList.toggle('openmenu'))};
get('theme').onclick=()=>{personal.theme=personal.theme==='dark'?'light':'dark';document.body.dataset.theme=personal.theme;persist()};
get('storage').textContent=storageIssue;
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();location.hash='buscar'}});
document.querySelector('.skip').onclick=e=>{e.preventDefault();app.focus()};
window.addEventListener('hashchange',navigate);navigate();

