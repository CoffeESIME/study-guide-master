function planarController(state,target,mass,inertia,g) {
  const [x,z,angle,vx,vz,w]=state;
  const ax=clamp(2*(target[0]-x)-2.8*vx,-3,3);
  const az=clamp(2*(target[1]-z)-2.8*vz,-3,3);
  const desired=-Math.atan2(ax,g+az);
  return [mass*Math.hypot(ax,g+az),inertia*(22*(desired-angle)-8*w)];
}
function heightSensor(z,sigma,rand){return z+sigma*rand()}
function altitudeFilter(estimate,y,dt){const [z,v]=estimate,pred=z+v*dt,res=y-pred;return [pred+.15*res,v+.008*res/dt]}
function planarScenario([gap,m,sigma,seed]){
  const {path}=gridSearch(gap),rand=noise(seed),dt=.02,I=.12,g=9.81;
  const walls=axis(9,i=>i).filter(i=>i!==gap);
  const track=[],estimateTrace=[],measuredTrace=[],realTrace=[];
  let state=[0,0,0,0,0,0],estimate=[0,0],waypoint=1,contact=false,reached=false;
  for(let k=0;k<=5500;k++){
    const [x,z]=state,y=heightSensor(z,sigma,rand);estimate=altitudeFilter(estimate,y,dt);
    if(k%10===0){track.push([x,z]);estimateTrace.push([k*dt,estimate[0]]);measuredTrace.push([k*dt,y]);realTrace.push([k*dt,z])}
    contact=walls.some(row=>Math.abs(x-4)<=.5&&Math.abs(z-row)<=.5);
    if(contact)break;
    const target=path[waypoint];if(Math.hypot(x-target[0],estimate[0]-target[1])<.15){
      if(waypoint===path.length-1){reached=true;break}waypoint++;
    }
    const observed=state.slice();observed[1]=estimate[0];observed[4]=estimate[1];
    const [T,M]=planarController(observed,path[waypoint],m,I,g);
    state=planarStep(state,T,M,m,I,g,dt);
  }
  const blocks=walls.map(z=>trace('Obstáculo',[[3.5,z-.5],[4.5,z-.5],[4.5,z+.5],[3.5,z+.5],[3.5,z-.5]]));
  return {map:[...blocks,trace('Referencia A*',path),trace(contact?'Contacto':reached?'Meta alcanzada':'Tiempo agotado',track)],height:[trace('Real',realTrace),trace('Medida',measuredTrace),trace('Estimada',estimateTrace)]};
}
defineLab('navigation','PVTOL con planificación A*','Posición horizontal (m)','Altura (m)',[param('Abertura (fila)',0,8,1,4),param('Masa (kg)',.5,3,.1,1),param('Ruido de altura (m)',0,.4,.02,.04),param('Semilla',1,100,1,7)],'Escenario planar con celdas de 1 m, mapa conocido y objetivo en (8,8) m. A* proporciona puntos de paso. Un regulador en cascada sigue la ruta usando altura y velocidad vertical estimadas. Posición horizontal y actitud se suponen conocidas. Se detecta contacto de una masa puntual en cada paso de 20 ms. Una ruta libre en el mapa puede producir contacto durante el seguimiento.',p=>planarScenario(p).map);

