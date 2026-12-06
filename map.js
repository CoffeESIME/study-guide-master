function atlasDiagram(center,edges,settings) {
  const neighbors=new Set([center,...edges.filter(b=>b.a===center||b.b===center).flatMap(b=>[b.a,b.b])]);
  const display=concepts.filter(c=>(settings.global||neighbors.has(c.id))&&(!settings.territory||territoryOf(c.module)[0]===settings.territory)&&(!settings.level||levelOf(c.id)===settings.level));
  if(!display.length)return '<p>No hay conceptos con estos filtros.</p>';
  const coords={},global=settings.global,cols=3,rows=Math.ceil(display.length/cols);
  const height=global?rows*100+50:350,width=700;
  display.forEach((c,i)=>{
    if(global){coords[c.id]=[125+225*(i%cols),45+100*Math.floor(i/cols)];return}
    const sats=display.filter(n=>n.id!==center),angle=2*Math.PI*sats.indexOf(c)/Math.max(1,sats.length)-Math.PI/2;
    coords[c.id]=c.id===center?[350,175]:[350+210*Math.cos(angle),175+115*Math.sin(angle)];
  });
  const paths=edges.filter(b=>coords[b.a]&&coords[b.b]).map(b=>{
    const [x,y]=coords[b.a],[u,v]=coords[b.b];return `<a href="#puente/${b.id}"><title>${b.type} · ${b.why}</title><path d="M${x} ${y}L${u} ${v}" stroke="var(--muted)" fill="none" stroke-width="1.5"/><path d="M${x} ${y}L${u} ${v}" stroke="transparent" stroke-width="12"/></a>`;
  });
  const nodes=display.map(c=>{const [x,y]=coords[c.id],t=territoryOf(c.module);return `<a href="#atlas/${c.id}" aria-label="${c.title}"><rect x="${x-101}" y="${y-19}" width="202" height="38" rx="4" fill="var(--panel)" stroke="${c.id===center?'var(--lime)':t[2]}"/><text x="${x}" y="${y+4}" text-anchor="middle" fill="var(--text)" font-size="12">${c.title}</text></a>`});
  return `<svg style="width:${settings.zoom}%;min-width:${Math.round(580*settings.zoom/100)}px;display:block" viewBox="0 0 ${width} ${height}" role="group" aria-label="Grafo navegable">${paths.join('')}${nodes.join('')}</svg>`;
}
function levelOf(id){const depth=k=>Math.max(0,...(prerequisites[k]||[]).map(n=>1+depth(n)));return ['Fundamental','Intermedio','Avanzado'][Math.min(depth(id),2)]}
function attachDiagram(id) {
  const area=app.querySelector('.constellation'),settings={global:false,territory:'',level:'',type:'',zoom:100};
  area.className='graphwork';
  area.innerHTML=`<div class="actions"><label>Vista <select id="scope"><option>Vecindario</option><option>Global</option></select></label><label>Territorio <select id="territoriesFilter">${option('','Todos')}${territories.map(t=>option(t[0],t[0])).join('')}</select></label><label>Relación <select id="relationFilter">${option('','Todas')}${[...new Set(bridges.map(b=>b.type))].map(s=>option(s,s)).join('')}</select></label><label>Nivel <select id="levelFilter">${option('','Todos')}${['Fundamental','Intermedio','Avanzado'].map(s=>option(s,s)).join('')}</select></label><label>Zoom <input id="zoom" type="range" min="60" max="180" step="10" value="100"></label></div><div class="graphscroll" tabindex="0" aria-label="Desplazar mapa"><div id="net"></div></div>${row('concepto/'+id,byId[id].title,byId[id].summary)}`;
  function update(){settings.global=get('scope').selectedIndex===1;settings.territory=get('territoriesFilter').value;settings.level=get('levelFilter').value;settings.type=get('relationFilter').value;settings.zoom=+get('zoom').value;get('net').innerHTML=atlasDiagram(id,bridges.filter(b=>!settings.type||b.type===settings.type),settings)}
  area.querySelectorAll('select,input').forEach(el=>el.oninput=update);update();
  get('path').onclick=()=>{const ids=graphPath(id,get('target').value);get('pathout').innerHTML=ids.length?`<h3>Explorador de conexiones</h3>${ids.map(conceptLink).join(' → ')}${ids.slice(1).map((n,i)=>{const b=bridges.find(b=>[b.a,b.b].includes(n)&&[b.a,b.b].includes(ids[i]));return row('puente/'+b.id,b.type,b.why)}).join('')}`:'Sin camino documentado.'};
}

