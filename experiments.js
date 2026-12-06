// Each experiment returns series of [horizontal coordinate, vertical coordinate].
const param = (label,min,max,step,value) => ({label,min,max,step,value});
const axis = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
const trace = (label,points) => ({label,points});
const clamp = (v,min,max)=>Math.max(min,Math.min(max,v));
function braking(v,t,a,m,d) {
  const reaction=v*t, stop=v*v/(2*a);
  return {reaction,stop,reserve:d-reaction-stop-m,physical:d-reaction-stop};
}
function gridSearch(gap) {
  const side=9, goal=80, frontier=[0], parent=new Map(), cost=new Map([[0,0]]);
  const score=n=>cost.get(n)+16-n%side-Math.floor(n/side);
  let visited=0;
  while(frontier.length) {
    frontier.sort((a,b)=>score(b)-score(a));
    const node=frontier.pop(); visited++;
    if(node===goal) {
      const path=[];
      for(let n=goal;n!==undefined;n=parent.get(n)) path.unshift([n%side,Math.floor(n/side)]);
      return {path,visited};
    }
    const x=node%side,y=Math.floor(node/side);
    for(const [nx,ny] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
      if(nx<0||ny<0||nx>=side||ny>=side||(nx===4&&ny!==gap)) continue;
      const next=ny*side+nx, distance=cost.get(node)+1;
      if(distance>=(cost.get(next)??Infinity)) continue;
      cost.set(next,distance);parent.set(next,node);
      if(!frontier.includes(next)) frontier.push(next);
    }
  }
  return {path:[],visited};
}
function noise(seed) {
  let n=seed>>>0;
  const uniform=()=>((n=(1664525*n+1013904223)>>>0)+1)/4294967297;
  return ()=>Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform());
}
const labs = {};
function defineLab(id,title,x,y,params,model,run) {
  if(Object.hasOwn(labs,id))throw new Error('Laboratorio duplicado: '+id);
  labs[id]={id,title,x,y,params,model,run};
}
defineLab('matrix','Transformaciones matriciales','x (u)','y (u)',[param('Escala horizontal',-2,3,.1,1),param('Cizalla',-2,2,.1,.7)],'A = [[s,k],[0,1]]. Las columnas transforman los vértices del cuadrado unidad.',([s,k])=>{
  const points=[[0,0],[1,0],[1,1],[0,1],[0,0]];
  return [trace('Original',points),trace('Transformado',points.map(([x,y])=>[s*x+k*y,y]))];
});
defineLab('eigen','Valores y vectores propios','Paso k','Componente (u)',[param('λ₁',-1.3,1.3,.05,.8),param('λ₂',-1.3,1.3,.05,1.1)],'Iteración exacta de A = diag(λ₁, λ₂) desde x₀ = (1,1). Cada componente sigue su propio modo.',values=>values.map((v,j)=>trace('Modo '+(j+1),axis(21,k=>[k,v**k]))));
defineLab('gradient','Descenso de gradiente','Iteración k','x (u)',[param('Tasa η',0,1.1,.01,.18)],'J(x) = x². El gradiente es 2x. Se parte de x = 2. Compara η = 0.5, 1 y 1.1.',([eta])=>[trace('Iterado',axis(26,k=>[k,2*(1-2*eta)**k]))]);
defineLab('phase','Retrato de fase','Posición (m)','Velocidad (m/s)',[param('Amortiguamiento (s⁻¹)',0,3,.1,.4)],'Oscilador de frecuencia natural 1 rad/s, x″ = −x − bx′. Euler semiimplícito con paso fijo de 0.02 s.',([b])=>{
  let x=1,v=0; return [trace('Trayectoria',axis(601,k=>{const pt=[x,v];v+=.02*(-x-b*v);x+=.02*v;return pt}))];
});
defineLab('pid','Control PID','Tiempo (s)','Posición (m)',[param('Kp (s⁻²)',0,12,.1,4),param('Ki (s⁻³)',0,3,.1,.2),param('Kd (s⁻¹)',0,5,.1,2)],'Masa unitaria, referencia de 1 m, acción en aceleración. Derivada sobre la medición, acción limitada a ±5 m/s². Integrador sin anti-windup.',([p,i,d])=>{
  let x=0,v=0,sum=0;return [trace('Referencia',[[0,1],[8,1]]),trace('Posición',axis(401,k=>{const pt=[k*.02,x],e=1-x;sum+=e*.02;v+=clamp(p*e+i*sum-d*v,-5,5)*.02;x+=v*.02;return pt}))];
});
defineLab('observer','Observador de Luenberger','Tiempo (s)','Posición (m)',[param('Polo repetido −α (magnitud, s⁻¹)',.1,5,.1,1.5),param('Sesgo del sensor (m)',-.5,.5,.05,0)],'Movimiento a velocidad constante de 1 m/s. Se mide posición. L = [2α,α²]ᵀ sitúa los dos polos en −α. Euler explícito, Δt = 0.02 s.',([a,b])=>{
  let x=2,v=0;const pts=axis(251,k=>{const t=k*.02,r=t+b-x,pt=[t,x];x+=.02*(v+2*a*r);v+=.02*a*a*r;return pt});
  return [trace('Real',[[0,0],[5,5]]),trace('Medida',[[0,b],[5,5+b]]),trace('Estimada',pts)];
});
defineLab('kalman','Filtro de Kalman','Muestra k','Posición (m)',[param('Varianza R (m²)',.01,2,.01,.3),param('Semilla',1,100,1,7)],'Posición real constante de 1 m, sensor gaussiano independiente. Prior N(0,1), Q = 0. La covarianza decrece al actualizar.',([r,seed])=>{
  let x=0,p=1;const rand=noise(seed),measure=[],estimate=[];
  for(let k=1;k<=50;k++){const y=1+Math.sqrt(r)*rand(),gain=p/(p+r);x+=gain*(y-x);p*=1-gain;measure.push([k,y]);estimate.push([k,x])}
  return [trace('Real',[[1,1],[50,1]]),trace('Medida',measure),trace('Estimada',estimate)];
});
defineLab('network','Red neuronal pequeña','Entrada x','Salida ŷ',[param('Peso w₁',-4,4,.1,2),param('Peso w₂',-4,4,.1,-1)],'Propagación en una red 1–2–1 con dos activaciones tanh. ŷ = tanh(w₁x + 1) + tanh(w₂x − 0.5). Pesos ajustados manualmente.',([a,b])=>[trace('Predicción',axis(101,i=>{const x=i/25-2;return [x,Math.tanh(a*x+1)+Math.tanh(b*x-.5)]}))]);
defineLab('attention','Self-attention','Índice del token','Peso de atención',[param('Entrada del primer token',-3,3,.1,.5)],'Dos tokens escalares X=(x,1), con proyecciones identidad Q=K=V=X. Se muestran ambas filas de softmax(QKᵀ), con dₖ=1.',([x])=>[x,1].map((q,i)=>{const w=1/(1+Math.exp(q*(1-x)));return trace('Consulta '+(i+1)+' · salida '+(w*x+1-w).toFixed(2),[[1,w],[2,1-w]])}));
defineLab('astar','Búsqueda A*','Columna (celda)','Fila (celda)',[param('Abertura en la pared',0,8,1,4)],'Cuadrícula 9×9, cuatro vecinos y costo unitario. La pared ocupa la columna 4 salvo una abertura. Heurística Manhattan.',([gap])=>{
  const r=gridSearch(gap);return [...axis(9,y=>y).filter(y=>y!==gap).map(y=>trace('Pared',[[3.8,y],[4.2,y]])),trace('Camino · '+r.visited+' expansiones',r.path)];
});
defineLab('brake','Distancia de frenado','Tiempo (s)','Posición (m)',[param('Velocidad (m/s)',0,15,.1,4),...['Adquisición','Procesamiento neuronal','Planificación','Comunicación','Actuación'].map(s=>param(s+' (ms)',0,500,5,40)),param('Desaceleración (m/s²)',.5,8,.1,2),param('Detección (m)',1,50,.5,8),param('Margen requerido (m)',0,5,.1,1)],'Escenario hipotético 1D. Obstáculo inmóvil, velocidad inicial constante durante los retardos en serie y frenado uniforme. La reserva descuenta el margen solicitado.',p=>{
  const v=p[0],t=p.slice(1,6).reduce((a,b)=>a+b,0)/1000,[a,meter,margin]=p.slice(6),r=braking(v,t,a,margin,meter),end=t+v/a;
  return [trace('Obstáculo',[[0,meter],[end,meter]]),trace('Reacción · '+r.reaction.toFixed(2)+' m',[[0,0],[t,r.reaction]]),trace('Frenado · '+r.stop.toFixed(2)+' m · reserva '+r.reserve.toFixed(2)+' m · '+(r.physical<=0?'contacto previsto':r.reserve<0?'margen insuficiente':'margen suficiente'),axis(51,i=>{let s=v/a*i/50;return [t+s,r.reaction+v*s-.5*a*s*s]}))];
});
function planarStep(s,thrust,torque,mass,inertia,g,dt) {
  const [x,z,theta,vx,vz,w]=s;
  return [x+vx*dt,z+vz*dt,theta+w*dt,vx-dt*thrust*Math.sin(theta)/mass,vz+dt*(thrust*Math.cos(theta)/mass-g),w+dt*torque/inertia];
}
defineLab('pvtol','Proyecto PVTOL','Tiempo (s)','Altura (m)',[param('Masa (kg)',.5,3,.1,1),param('Inercia (kg·m²)',.05,.5,.01,.1),param('Gravedad (m/s²)',1,12,.1,9.8),param('Empuje adicional (N)',-2,2,.1,0),param('Par externo (N·m)',-.1,.1,.01,0),param('Ruido del sensor (m)',0,.5,.01,.1)],'PVTOL planar sin arrastre ni suelo. Empuje corporal y par angular, regulador PD de altura y actitud, referencia z = 1 m. Sensor simulado con semilla 7 y estimador α–β. El controlador usa el estado real como referencia experimental.',([m,I,g,extra,torque,sigma])=>{
  let state=[0,0,0,0,0,0],h=0,v=0;const rand=noise(7),real=[],measured=[],estimated=[],states=[];
  for(let k=0;k<=500;k++){let [x,z,theta,vx,vz,w]=state;states.push([k*.01,...state]);const y=z+sigma*rand(),pred=h+.01*v,res=y-pred;h=pred+.15*res;v+=.008*res/.01;
    real.push([k*.01,z]);measured.push([k*.01,y]);estimated.push([k*.01,h]);
    state=planarStep(state,clamp(m*(g+4*(1-z)-3*vz)+extra,0,40),I*(-5*theta-3*w)+torque,m,I,g,.01)}
  const results=[trace('Altura real',real),trace('Medición',measured),trace('Estimación',estimated)];results.states=states;return results;
});
