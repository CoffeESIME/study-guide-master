function notePreview(text) {
  return escapeHtml(text).split('\n').map(line=>{
    if(!line)return '<br>';
    const body=line.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\$([^$]+)\$/g,'<math><mtext>$1</mtext></math>');
    if(/^#{1,3} /.test(body))return `<h3>${body.replace(/^#{1,3} /,'')}</h3>`;
    return `<p>${body}</p>`;
  }).join('');
}
function extendNotebook(note){
  const form=get('noteform'),text=get('noteText'),original=form.onsubmit;
  const extra=document.createElement('div');
  extra.innerHTML=`<label><input type="checkbox" id="favorite"> Favorito</label><label>Resultado experimental <select id="attached">${option('','Sin asociación')}${personal.experiments.map(e=>option(e.date,labs[e.id].title+' · '+new Date(e.date).toLocaleString('es-MX'))).join('')}</select></label><details><summary>Vista previa de Markdown y fórmulas</summary><p>Admite encabezados, **negrita**, \`código\` y expresiones Unicode entre signos $.</p><div id="previewNote"></div></details>`;
  const items=[...modules.map(m=>['modulo/'+m.id,m.title]),...bridges.map(b=>['puente/'+b.id,byId[b.a].title+' → '+byId[b.b].title]),...Object.values(labs).map(l=>['experimento/'+l.id,l.title]),...Object.entries(references).map(([k,r])=>['biblioteca/'+k,r[0]])];
  extra.insertAdjacentHTML('beforeend','<details><summary>Enlazar módulos, puentes, laboratorios y lecturas</summary><div class="checks">'+items.map(([key,title])=>`<label><input type="checkbox" data-resource="${key}" ${note?.resources?.includes(key)?'checked':''}> ${title}</label>`).join('')+'</div></details>');
  if(note?.resources?.length)extra.insertAdjacentHTML('beforeend','<div class="flow">'+items.filter(([key])=>note.resources.includes(key)).map(([key,title])=>link(key,title)).join('')+'</div>');
  form.querySelector('button').before(extra);
  get('favorite').checked=!!note?.favorite;get('attached').value=note?.experiment||'';
  const preview=()=>get('previewNote').innerHTML=notePreview(text.value);
  text.oninput=preview;preview();
  let current=note;
  form.onsubmit=e=>{const history=current?.history||[],prior=current?{text:current.text,date:current.date,tags:current.tags,links:[...current.links]}:null;
    original(e);if(!text.value.trim())return;
    current=personal.notes.at(-1);current.history=[...history,...(prior?[prior]:[])];current.resources=[...form.querySelectorAll('[data-resource]:checked')].map(el=>el.dataset.resource);current.favorite=get('favorite').checked;current.experiment=get('attached').value;persist();
    if(location.hash!=='#nota/'+current.id)location.hash='nota/'+current.id;else showHistory(current);
  };
  function showHistory(n){get('noteHistory')?.remove();const section=document.createElement('section');section.id='noteHistory';section.className='block';section.innerHTML='<h2>Historial de la reflexión</h2>'+(n?.history||[]).slice().reverse().map(v=>`<details><summary>${escapeHtml(new Date(v.date).toLocaleString('es-MX'))}</summary>${notePreview(v.text)}</details>`).join('');if(n?.history?.length)form.after(section)}
  showHistory(note);
  const filter=get('filterNotes'),filterFn=filter.oninput;
  const fav=document.createElement('label');fav.innerHTML='<input type="checkbox"> Solo favoritos';filter.parentNode.after(fav);
  const apply=()=>{filterFn({target:filter});if(fav.firstChild.checked){for(const a of get('notes').querySelectorAll('a'))a.hidden=!personal.notes.find(n=>'#nota/'+n.id===a.hash)?.favorite;if(!get('notes').querySelector('a:not([hidden])'))get('notes').textContent='Sin favoritos para esta búsqueda.'}};
  fav.firstChild.onchange=filter.oninput=apply;
}

