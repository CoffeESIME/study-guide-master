const notation={
 matrices:'x tiene n coordenadas, A tiene m filas y n columnas, e y tiene m coordenadas. Las unidades dependen de la transformación.',
 espectro:'A es una matriz cuadrada; v es un vector propio no nulo y λ es su factor de escala.',
 estabilidad:'x es el estado, t el tiempo en segundos y A el generador continuo; sus autovalores tienen unidad s⁻¹.',
 observador:'x es el estado real de dimensión n, x̂ su estimación, e=x−x̂. A es n×n, B es n×m, u tiene m entradas, y tiene p medidas, C es p×n y L es n×p.',
 latente:'y es una observación; f la codifica en un latente z y g la transforma en una reconstrucción ŷ.',
 red:'x es la entrada, W y V son matrices de pesos, b y c son sesgos, h es el vector oculto e ŷ la predicción.',
 percepcion:'X y Z son posición lateral y profundidad en la cámara, en metros. f y c son focal horizontal y centro principal en píxeles. u es la coordenada horizontal del píxel.',
 plan:'v es velocidad en m/s, τ retardo en s, a magnitud de desaceleración en m/s², m el margen solicitado y d la distancia requerida en m.',
 objetivo:'x es una decisión, C el conjunto admisible, J el costo y x★ un minimizador.',
 gradiente:'xₖ es el iterado de índice k, η es la tasa positiva y ∇J el gradiente de la función objetivo.',
 entrenar:'w es el vector de parámetros, xᵢ la entrada, yᵢ el objetivo, f la red y n el número de ejemplos.',
 optimo:'xₖ y uₖ son estado y acción. Q y R son matrices de ponderación simétricas; en el costo cuadrático habitual Q es semidefinida positiva y R definida positiva.',
 mpc:'H es el horizonte en pasos, ℓ es el costo de etapa, V el costo terminal; f propaga el estado x bajo la acción u.',
 rl:'s y s′ son estados sucesivos, r es recompensa, π la política, Vπ su valor y γ el descuento. La esperanza usa transiciones y acciones bajo π.',
 bayes:'x es el estado desconocido e y la observación. p(x) es la previa y p(y|x) la verosimilitud. La constante normalizadora es la evidencia p(y).',
 grafos:'n es el nodo, g(n) el costo acumulado, h(n) la estimación hasta la meta y f(n) la prioridad.',
 atencion:'Para N tokens, Q y K tienen forma N×dₖ, V tiene forma N×dᵥ e Y tiene forma N×dᵥ. Softmax opera por filas.',
 difuso:'d y D son distancias en las mismas unidades, D>0, y μ es un grado adimensional entre cero y uno.',
 memoria:'q y k son vectores no nulos en el mismo espacio; ‖·‖ es la norma euclídea y el resultado es adimensional.',
 secuencias:'yᵢ representa la observación en el paso i. Cada factor es una probabilidad o densidad condicional.',
 muestreo:'s es la señal en tiempo continuo, T el periodo en segundos, k un índice entero y fₛ la frecuencia en Hz.',
 dinamica:'x,z son posición en m, m es masa en kg, θ es inclinación en rad, T es empuje en N, I es inercia en kg·m², M es par en N·m y g es gravedad en m/s².',
 metodo:'A y B denotan los métodos comparados, Jᵢ es la métrica en la escena i y Δᵢ es la diferencia pareada en sus mismas unidades.'
};
const mathMarkup={
 espectro:'<mi>A</mi><mi>v</mi><mo>=</mo><mi>λ</mi><mi>v</mi><mspace width="1em"/><mi>v</mi><mo>≠</mo><mn>0</mn>',
 objetivo:'<msup><mi>x</mi><mo>★</mo></msup><mo>∈</mo><munder><mtext>arg min</mtext><mrow><mi>x</mi><mo>∈</mo><mi>C</mi></mrow></munder><mi>J</mi><mo>(</mo><mi>x</mi><mo>)</mo>',
 plan:'<mi>d</mi><mo>=</mo><mi>v</mi><mi>τ</mi><mo>+</mo><mfrac><msup><mi>v</mi><mn>2</mn></msup><mrow><mn>2</mn><mi>a</mi></mrow></mfrac><mo>+</mo><mi>m</mi>',
 gradiente:'<msub><mi>x</mi><mrow><mi>k</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>=</mo><msub><mi>x</mi><mi>k</mi></msub><mo>−</mo><mi>η</mi><mo>∇</mo><mi>J</mi><mo>(</mo><msub><mi>x</mi><mi>k</mi></msub><mo>)</mo>',
 bayes:'<mi>p</mi><mo>(</mo><mi>x</mi><mo>|</mo><mi>y</mi><mo>)</mo><mo>=</mo><mfrac><mrow><mi>p</mi><mo>(</mo><mi>y</mi><mo>|</mo><mi>x</mi><mo>)</mo><mi>p</mi><mo>(</mo><mi>x</mi><mo>)</mo></mrow><mrow><mi>p</mi><mo>(</mo><mi>y</mi><mo>)</mo></mrow></mfrac>'
};
function renderEquation(c){return `<math display="block" aria-label="${escapeHtml(c.formula)}">${mathMarkup[c.id]||'<mtext>'+escapeHtml(c.formula)+'</mtext>'}</math>`}

