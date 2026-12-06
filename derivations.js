const derivations={
 matrices:{
 title:'Reconstruir una transformación a partir de su base',
 steps:['Elige e₁=(1,0) y e₂=(0,1). Todo vector x se escribe como x₁e₁+x₂e₂.','La linealidad distribuye el operador sobre la suma. Por tanto A(x)=x₁A(e₁)+x₂A(e₂). Con imágenes (2,0) y (1,1), la primera coordenada es 2x₁+x₂ y la segunda x₂.','El determinante vale 2. El área de cualquier paralelogramo se duplica. Esta matriz conserva el origen, pero cambia longitudes y ángulos. Una rotación propia debe satisfacer además AᵀA=I y det(A)=1.'],
 task:'Implementa A sobre los cuatro vértices de un cuadrado. Cambia la primera columna a cero y explica por qué se pierde información.',
 code:'import numpy as np\nA = np.array([[2., 1.], [0., 1.]])\nx = np.array([1., 1.])\ny = A @ x\nassert np.allclose(np.linalg.solve(A, y), x)'},
 espectro:{
 title:'Del modo propio al crecimiento temporal',
 steps:['Si Av=λv, entonces A²v=A(λv)=λ²v. Por inducción Aᵏv=λᵏv. Esto determina el efecto exacto de k transiciones sobre esa recta.','En una base propia x₀=Σcᵢvᵢ, cada coeficiente evoluciona como cᵢλᵢᵏ. Con λ=−0.8 la orientación alterna y la amplitud decrece.','Un contraejemplo al decaimiento monótono es A=[[0.8,4],[0,0.8]]. Desde (0,1), el primer paso da (4,0.8). Ambos autovalores valen 0.8. El acoplamiento explica el crecimiento transitorio.'],
 task:'Compara la norma de Aᵏx₀ durante 30 pasos para una matriz diagonal y para el contraejemplo. Distingue máximo transitorio y comportamiento asintótico.',
 code:'import numpy as np\nA = np.array([[.8, 4.], [0., .8]])\nx = np.array([0., 1.])\nfor k in range(30):\n    print(k, np.linalg.norm(x))\n    x = A @ x'},
 estabilidad:{
 title:'Comparar evolución exacta y discretización',
 steps:['Para ẋ=λx, integrar durante Δt da exactamente xₖ₊₁=exp(λΔt)xₖ.','Euler hacia delante reemplaza la exponencial por su aproximación de primer orden 1+λΔt. Para λ=−2 s⁻¹, |1−2Δt|<1 requiere 0<Δt<1 s.','Si Δt=1.2 s, la solución continua decae, pero la aproximación multiplica por −1.4 en cada paso. Reducir el paso cambia el algoritmo numérico, no la planta.'],
 task:'Determina qué paso produce un cambio de signo artificial aunque la aproximación todavía converja.',
 code:'from math import exp\nfor dt in (0.1, 0.6, 1.2):\n    print(dt, exp(-2*dt), 1-2*dt)'},
 observador:{
 title:'Derivar la dinámica del error',
 steps:['Para x=(posición, velocidad), usa A=[[0,1],[0,0]], C=[1,0]. La matriz de observabilidad se forma apilando C y CA. En este caso resulta la identidad de orden dos.','Define e=x−x̂. Resta la ecuación del observador a la de la planta. La entrada conocida Bu se cancela. Si y=Cx queda ė=(A−LC)e.','Para L=(l₁,l₂), el polinomio de A−LC es s²+l₁s+l₂. Igualar con (s+1)(s+2) da l₁=3 s⁻¹ y l₂=2 s⁻². Con ruido de medición n, aparece el término −Ln; aumentar ganancia también amplifica esa perturbación.'],
 task:'Añade un sesgo de 0.2 m al laboratorio. Predice el residuo y el error de posición después del transitorio antes de ejecutar.',
 code:'import numpy as np\nA = np.array([[0., 1.], [0., 0.]])\nC = np.array([[1., 0.]])\nL = np.array([[3.], [2.]])\nprint(np.linalg.eigvals(A-L@C))'},
 gradiente:{
 title:'Obtener el intervalo de tasas estables',
 steps:['Aproxima J(x+δ) por J(x)+J′(x)δ. Escoger δ=−ηJ′(x), con η positivo, reduce el modelo local en η|J′(x)|².','Para J(x)=a x²/2 con a>0, la iteración exacta es xₖ₊₁=(1−ηa)xₖ. La reducción asintótica desde cualquier inicio exige |1−ηa|<1.','Despejando se obtiene 0<η<2/a. En varias dimensiones, para una cuadrática estrictamente convexa, la curvatura máxima limita la tasa y la mínima puede hacer lento el modo más plano.'],
 task:'Prueba η=0.25, 0.75 y 1 para J=x². Explica qué curvas alternan signo y cuáles convergen.',
 code:'for eta in (.25, .75, 1.):\n    x = 2.\n    for _ in range(5):\n        x -= eta*2*x\n    print(eta, x)'},
 bayes:{
 title:'Ponderar dos fuentes de información',
 steps:['Para el estado previo N(m,P) y un sensor directo e independiente con ruido N(0,R), el logaritmo negativo del posterior contiene (x−m)²/(2P)+(y−x)²/(2R).','Iguala la derivada a cero. El resultado m⁺=(Rm+Py)/(P+R) se puede escribir m+K(y−m), donde K=P/(P+R). La nueva varianza es PR/(P+R).','Para m=0 m, P=1 m², y=2 m y R=3 m², K=0.25, m⁺=0.5 m y P⁺=0.75 m². Reutilizar una medición como si fuera independiente produciría exceso de confianza.'],
 task:'Simula dos sensores cuyos errores se repiten exactamente. Compara la varianza predicha bajo independencia con el error observado.',
 code:'m, P, y, R = 0., 1., 2., 3.\nK = P/(P+R)\nprint(m+K*(y-m), (1-K)*P)'},
 optimo:{
 title:'Resolver un horizonte de un paso',
 steps:['Con dinámica escalar x₁=x₀+u y pesos q>0, r>0, sustituye la dinámica en J=q(x₀+u)²+ru². La variable de decisión es u.','La condición de primer orden es 2q(x₀+u)+2ru=0. La segunda derivada 2(q+r)>0 certifica el mínimo global único.','Despeja u★=−q x₀/(q+r). Para q=r=1, x₀=4, el óptimo libre es −2. Con el intervalo [−1,1], la solución restringida es −1 porque la cuadrática escalar crece al alejarse del mínimo.'],
 task:'Aumenta r mientras mantienes x₀ y q. Interpreta el costo en desviación final que aceptas para reducir el esfuerzo.',
 code:'x0, q, r = 4., 1., 1.\nu = max(-1., min(1., -q*x0/(q+r)))\nprint(u, q*(x0+u)**2+r*u*u)'},
 plan:{
 title:'Separar distancia de reacción y frenado',
 steps:['Durante el retardo total τ se mantiene la velocidad v. Integrar la velocidad durante ese intervalo da dᵣ=vτ. Los cinco retardos se suman porque el modelo los supone secuenciales.','Durante el frenado la aceleración es −a, con a>0. Usando v dv/dx=−a entre v y 0, la distancia es d_f=v²/(2a).','Si D es la distancia detectada, D−dᵣ−d_f es la separación final. Restar además el margen solicitado mide la reserva. Una reserva negativa puede indicar margen insuficiente sin contacto.'],
 task:'Duplica v manteniendo los demás parámetros. Antes de ejecutar, predice qué término se duplica y cuál se cuadruplica.',
 code:'v, tau, a, D, margin = 4., .2, 2., 8., 1.\nreaction = v*tau\nstop = v**2/(2*a)\nprint(D-reaction-stop, D-reaction-stop-margin)'}
};
function derivationView(id){const d=derivations[id];if(!d)return '';return `<section><h2>${d.title}</h2><ol>${d.steps.map(s=>`<li>${s}</li>`).join('')}</ol><details><summary>Implementación reproducible en Python</summary><pre><code>${escapeHtml(d.code)}</code></pre></details><h2>Problema de implementación</h2><p>${d.task}</p></section>`}

