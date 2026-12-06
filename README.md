# NEXO · Atlas de conocimiento e investigación

Aplicación estática en español para estudiar sistemas autónomos. Desde **Inicio → Rutas de estudio**, los dos primeros recorridos conducen del álgebra a la seguridad y de la optimización al aprendizaje por refuerzo. Cada concepto permite abrir su formulación, un puente documentado, la fuente y el cuaderno. En **Progreso** se exporta y restaura el trabajo personal.

## Ejecutar y desplegar

Desde esta carpeta, con Python 3:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Abrir [NEXO local](http://127.0.0.1:8000). Usar el mismo navegador, dirección y puerto para retomar el estado. Para cambiar de equipo u origen, exportar una copia JSON en Progreso e importarla en el nuevo origen.

Para desplegar, copiar los archivos HTML, CSS y JS del directorio raíz, incluido Three.js, a un alojamiento estático con `index.html` como índice. No hay compilación, dependencias de servidor, cuentas ni claves. Los enlaces usan fragmentos y funcionan bajo un subdirectorio. El estudio, los modelos y el catálogo bibliográfico funcionan con archivos locales; consultar las fuentes externas requiere conexión. El despliegue público queda a cargo del propietario.

## Auditoría y decisiones

La versión inicial tenía siete cursos, 21 lecciones, cuestionarios, ejemplos guiados y dos escenas Three.js. La navegación por materia y el progreso binario no permitían registrar qué entiende el estudiante o seguir una relación científica. Las escenas mostraban propagación de señales y equilibrio vertical; la escena de red era ilustrativa y la de vuelo reiniciaba su movimiento cada segundo. Ninguna representaba un simulador planar de seis estados.

Se mantienen las 21 lecciones, sus respuestas, las guías y las rutas `#curso/i/j`, `#modulos` y `#lab`. La clave histórica `nexo-progress` sigue almacenando ejercicios resueltos. La entrada principal pasa al atlas y los cursos anteriores están enlazados desde el temario. Los nuevos modelos explicitan la diferencia entre tiempo continuo y discreto, la interpretación física del estado y el efecto de los retardos. La estabilidad local, la observabilidad y la inferencia aprendida se estudian por separado.

Se conservó JavaScript de navegador para preservar el despliegue y reducir dependencias. Los scripts de datos se cargan antes del enrutador. Las fórmulas emplean MathML nativo y notación Unicode. Los gráficos son SVG interactivos y el laboratorio histórico conserva WebGL. El almacenamiento local guarda notas y parámetros reproducibles en vez de series densas. Para colecciones grandes, adjuntos o trabajo concurrente entre pestañas conviene migrar a IndexedDB.

## Entrega por fases

| Fase | Disponible en esta versión | Alcance posterior |
| --- | --- | --- |
| Fundamentos | Seis territorios, 18 módulos con su temario, búsqueda local, 23 fichas de conceptos, 21 lecciones históricas, claro/oscuro y continuidad de sesión | Desarrollar cada tema del programa hasta nivel de investigación. El listado de un tema no constituye una lección escrita. |
| Atlas | 33 relaciones explicadas, dos recorridos demostrativos, vecindario y mapa global, filtros, zoom, desplazamiento, rutas entre conceptos y acceso a fuentes | Profundizar cada puente con experimentos comparativos propios. La búsqueda devuelve un camino mínimo en número de relaciones, sin inferir relaciones nuevas. |
| Laboratorios | Once laboratorios solicitados, más el banco planar y el escenario de navegación. Parámetros, reproducción, pausa, paso, comparación a escala común, resultados JSON y registro de configuraciones | Extender a EKF, partículas, RRT, optimización multivariable y entrenamiento automático de redes. La red pequeña implementa propagación hacia delante con pesos editables. |
| Proyecto longitudinal | PVTOL de seis estados, regulación PD, ruido y estimación de altura. Segundo escenario con A*, pared con abertura, seguimiento en cascada y detección de contacto | LQR, control difuso, modos deslizantes, sensores con campo de visión, obstáculos móviles y comparación de controladores en el mismo escenario. |
| Cuaderno e investigación | Notas editables, etiquetas, favoritos, historial de ediciones, enlaces de ida y vuelta, resultados asociados, búsqueda, Markdown y copia JSON. Seis líneas de investigación preliminares, 17 fuentes, siete rutas por objetivo y plan de 16 semanas | Revisión sistemática de las hipótesis, fichas de lectura crítica de cada paper y planificación adaptativa del repaso. |
| Ampliación avanzada | El catálogo y las interfaces permiten incorporar nuevos escenarios | Cuadricóptero 3D con dinámica completa, RL entrenado, world models, razonamiento neuro-simbólico e integraciones ROS 2/PX4. |

El dominio se registra con ocho casillas independientes por concepto. El repaso se programa a tres días desde la lectura. El nivel del filtro del atlas representa profundidad en la cadena de prerrequisitos con tres niveles, no una medida de capacidad personal.

## Arquitectura y extensión

- **Módulo o territorio.** En `catalog.js`, añadir un registro con ID numérico, título y lista de temas. En `knowledge.js`, asignarlo al intervalo de un territorio. Los números publicados se conservan. El temario se construye desde estos registros.
- **Concepto.** En `knowledge.js` o `connections.js`, seguir una ficha existente. Proporcionar slug estable, módulo, motivación, fórmula, ejemplo con hipótesis, pregunta abierta, laboratorio opcional y referencia. Añadir definiciones de símbolos a `equations.js`. Para una derivación, incorporar pasos, ejercicio y código en `derivations.js`. Los cursos originales residen en `courses.js` y `guides.js`.
- **Prerrequisito.** En `catalog-links.js`, asociar el ID de la ficha con los IDs previos. Validar que el grafo de prerrequisitos sea acíclico. Las conexiones transversales sí admiten ciclos.
- **Relación o puente.** Añadir origen, destino, tipo y explicación en `knowledge.js` o `connections.js`. Cada relación sustantiva tiene página de puente, comparación de las dos formulaciones, aplicaciones, hipótesis de validez, lecturas y enlace al cuaderno. Los extremos definen la dirección editorial; el explorador permite caminar en ambos sentidos.
- **Laboratorio.** Registrar un ID único mediante `defineLab` en `experiments.js`. Declarar ejes, unidades, parámetros con límites, supuestos y una función pura que devuelva series etiquetadas de pares numéricos. Las fichas lo enlazan por ID. Las vistas renderizan, comparan y exportan esas mismas series.
- **Escenario.** En `scenario.js` componer modelos, sensores, estimador, controlador y planificador. Declarar estado inicial, paso fijo, criterio de terminación y semilla. Registrar el experimento mediante `defineLab`. Añadir una prueba de caso nominal y otra de fallo.
- **Referencia.** En `knowledge.js` o `catalog-links.js` añadir un ID, título, autoría, edición o fecha, tipo, enlace primario y motivo de lectura. Comprobar la ficha original antes de añadir DOI o resultados. Asociar a conceptos y líneas de investigación mediante el ID. El catálogo distingue la versión en arXiv del artículo editorial.
- **Ruta.** Añadir título y secuencia de IDs a `routes` en `knowledge.js`. Para los dos recorridos demostrativos se exige además un puente entre pasos consecutivos.
- **Estado y vistas.** `personal.js` valida copias y gestiona almacenamiento; `notebook.js` amplía la edición y las versiones. `views.js`, `map.js` y `atlas.js` construyen las páginas y la navegación. `research.js` contiene los protocolos preliminares. Mantener parámetros científicos fuera de los componentes de interfaz.

## Pruebas

```powershell
node --test tests/atlas.test.cjs
python tests/browser.py
```

La primera orden utiliza el ejecutor integrado de Node. Comprueba integridad y fuentes del catálogo, rutas, prerrequisitos, equilibrio, espectro, gradiente, convergencia del observador, frenado, caminos A*, resultados finitos y reproducibilidad en los extremos de los controles. También verifica el formato de copia personal. Las verificaciones de enlaces son de integridad interna. La disponibilidad futura de sitios editoriales depende de terceros.

La segunda orden requiere Python con `websocket-client` y un navegador Chromium. En Windows usa Edge; para otro ejecutable definir `NEXO_BROWSER`. El servidor HTTP, los puertos y el perfil del navegador duran solo lo que dura la prueba. Cubre navegación, cambio de parámetros, comparación, cuaderno y recarga, búsqueda, restauración JSON, ruta de optimización, escenario PVTOL, ejercicio histórico y diseño móvil. Definir `NEXO_SCREENSHOT` para guardar una captura opcional de Inicio.

## Límites de interpretación

El PVTOL supone un cuerpo rígido planar y omite aerodinámica, impactos, dinámica de motor y tamaño del vehículo. El escenario de navegación conoce el mapa y detecta contacto puntual en instantes discretos. No modela percepción visual ni valida un dron real. El estimador α–β de altura, el observador de Luenberger del doble integrador y el filtro de Kalman escalar son experimentos distintos. Se identifican sus hipótesis en cada banco.

En el frenado, reacción y desaceleración son fases consecutivas. Se suman retardos hipotéticos, se supone velocidad no negativa y se descuenta un margen independiente. Un déficit de margen no implica necesariamente contacto físico.

En el cuaderno, Markdown admite encabezados, negrita y código en línea; las fórmulas personales utilizan notación Unicode entre signos de dólar. Las notas permanecen en el navegador utilizado. La copia JSON incluye progreso histórico, notas, revisiones y parámetros. Exportar un resultado individual conserva las series numéricas de esa ejecución. Las propuestas de investigación son puntos de partida para una revisión bibliográfica y un diseño experimental.

