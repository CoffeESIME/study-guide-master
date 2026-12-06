Object.assign(references,{
 modern:['Modern Robotics','Kevin M. Lynch y Frank C. Park','2017','Libro y material educativo','https://modernrobotics.northwestern.edu/nu-gm-book-resource/','Tras estudiar matrices, explora movimientos rígidos y cambios de marco.'],
 probrobot:['Probabilistic Robotics','Sebastian Thrun, Wolfram Burgard y Dieter Fox','2005 · ISBN 9780262201629','Libro','https://mitpress.mit.edu/9780262201629/probabilistic-robotics/','Estudia primero probabilidad condicional y después filtrado recursivo y localización.'],
 sutton:['Reinforcement Learning: An Introduction','Richard S. Sutton y Andrew G. Barto','2018 · 2.ª edición · ISBN 9780262039246','Libro','https://mitpress.mit.edu/9780262039246/reinforcement-learning/','Después de probabilidad, estudia los procesos de decisión de Markov y la programación dinámica.'],
 aima:['Artificial Intelligence: A Modern Approach','Stuart Russell y Peter Norvig','4.ª edición estadounidense','Libro','https://aima.cs.berkeley.edu/','Comienza por búsqueda y después compara agentes lógicos y probabilísticos.'],
 vision:['Deep Learning for Computer Vision (CS231n)','Stanford University','Primavera de 2026','Curso','https://cs231n.stanford.edu/','Tras la propagación de gradientes, estudia convolución y reconocimiento visual.'],
 language:['Natural Language Processing with Deep Learning (CS224N)','Diyi Yang y Yejin Choi · Stanford','Invierno de 2026','Curso','https://web.stanford.edu/class/cs224n/','De vectores de palabras a atención contextual. Requiere álgebra lineal y redes neuronales.'],
 ode:['Neural Ordinary Differential Equations','Ricky T. Q. Chen, Yulia Rubanova, Jesse Bettencourt y David Duvenaud','2018 · arXiv:1806.07366','Preprint','https://arxiv.org/abs/1806.07366','Compara una capa residual con un campo vectorial parametrizado. El integrador introduce error y coste.'],
 faster:['FASTER: Fast and Safe Trajectory Planner for Navigation in Unknown Environments','Jesus Tordesillas, Brett T. Lopez, Michael Everett y Jonathan P. How','2020 · arXiv:2001.04420v2 (2021)','Preprint','https://arxiv.org/abs/2001.04420','Analiza cómo el espacio conocido condiciona la disponibilidad de una trayectoria de respaldo.'],
 agile:['Learning High-Speed Flight in the Wild','A. Loquercio, E. Kaufmann, R. Ranftl, M. Mueller, V. Koltun y D. Scaramuzza','2021 · Science Robotics','Artículo revisado por pares','https://rpg.ifi.uzh.ch/AgileAutonomy.html','Examina cómo se evalúa la navegación aprendida frente a métodos de planificación.'],
 px4:['PX4 Autopilot User Guide','Proyecto PX4','v1.15','Documentación técnica','https://docs.px4.io/v1.15/en/','Consultar los modos de vuelo después de estudiar regulación y estimación.'],
 ros:['Why ROS 2?','Open Robotics','Folleto distribuido con la documentación Jazzy','Documentación técnica','https://docs.ros.org/en/jazzy/_downloads/adb1c3484c0da58a307d5e9ecc1c18e6/ros2-brochure-a4-print.pdf','Introducción a la arquitectura de software robótica. Leer después de identificar los módulos del lazo autónomo.'],
 torch:['PyTorch Documentation','Proyecto PyTorch','Documentación en línea','Documentación técnica','https://docs.pytorch.org/docs/stable/index.html','Consulta autograd al implementar derivadas y entrenamiento.']
});
byId.rl.ref='sutton';byId.grafos.ref='aima';byId.percepcion.ref='vision';byId.bayes.ref='probrobot';
const prerequisites={espectro:['matrices'],estabilidad:['espectro'],observador:['matrices','estabilidad'],latente:['matrices'],red:['matrices'],plan:['percepcion'],gradiente:['objetivo'],entrenar:['gradiente','red'],optimo:['objetivo','estabilidad'],mpc:['optimo'],rl:['bayes'],atencion:['matrices']};
const researchRefs=['agile','probrobot','ode','sutton','aima','attention'];


