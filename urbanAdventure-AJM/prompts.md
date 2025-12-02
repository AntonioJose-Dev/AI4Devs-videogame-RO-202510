Contexto del proyecto:
Estamos desarrollando un videojuego 2D de plataformas urbano llamado "Urban Adventure AJM" como proyecto destacado del máster AI4Devs. Ya existe una constitución del proyecto, una especificación funcional completa y un plan técnico detallado generados con Spec Kit en otro proyecto. Aquí estamos en el repositorio oficial del máster, en la carpeta `urbanAdventure-AJM`, donde irá la versión final del juego que verá el profesorado.

Rol que debes asumir:
Actúa como principal game developer con más de 15 años de experiencia en juegos 2D/3D y estándares AAA. Tu objetivo es generar un `index.html` limpio, profesional y fácil de revisar, siguiendo las mejores prácticas de HTML5 y respetando las restricciones del ejercicio: solo HTML, CSS y JavaScript vanilla, sin frameworks.

Tarea:
Genera el contenido completo del archivo `index.html` para este proyecto, con estas características:

- Documento HTML5 válido.
- Idioma del documento: `es`.
- Título de la pestaña: `Urban Adventure AJM`.
- Estructura preparada para un juego en canvas:
  - Etiqueta `anvas>` centrada en la página, con un `id` claro (por ejemplo `gameCanvas`) y dimensiones base 800x600.
  - Un contenedor para el HUD básico (vidas, puntuación, nivel) si se necesita dentro del HTML, o deja listo un contenedor si el HUD se va a dibujar sobre el canvas.
- Enlaces correctos a:
  - `styles.css` como hoja de estilos principal.
  - `main.js` como script principal, cargado al final del `<body>` con `type="module"` si vas a usar `import/export`.
- Estructura de secciones mínima:
  - Una cabecera simple con el nombre del juego.
  - Un contenedor principal para el canvas del juego.
  - Un pequeño bloque de texto que explique los controles básicos (teclado) para facilitar la corrección del ejercicio.
- Accesibilidad básica:
  - Atributo `aria-label` adecuado en el canvas.
  - Uso semántico de etiquetas (`<header>`, `<main>`, `<footer>` si aplica).

Requisitos de calidad:
- No incluyas estilos inline: todo el diseño visual irá en `styles.css`.
- No incluyas lógica de juego en el HTML: solo referencias a los archivos JS.
- Código indentado de forma consistente y fácil de leer.
- Comentarios solo donde aporten contexto (por ejemplo, explicar la zona del canvas y por qué está así estructurada).

Devuélveme únicamente el contenido del `index.html`, listo para pegar, sin explicaciones adicionales.

------------------------------------------------

Prompt para styles.css:

text
Contexto del proyecto:
Seguimos desarrollando el videojuego 2D de plataformas urbano "Urban Adventure AJM" en el repositorio oficial del máster AI4Devs, carpeta `urbanAdventure-AJM`. Ya existe un `index.html` con un canvas de 800x600 (`#gameCanvas`), un contenedor principal `#gameContainer`, una sección de controles `#controls` y un `header` con el título del juego.

Rol:
Actúa como principal game developer y UI/UX designer con experiencia en juegos 2D. Tu objetivo es generar un `styles.css` limpio, profesional y fácil de leer, que refuerce la temática urbana y facilite la corrección.

Tarea:
Genera el contenido completo de `styles.css` con estas características:

- Estilo general:
  - Fondo de página oscuro con un ligero degradado o variación que recuerde a una ciudad de noche.
  - Tipografía sans-serif legible.
  - Colores de acento que refuercen estilo urbano (por ejemplo, combinaciones tipo neón para el título y HUD).

- Layout:
  - Centrar vertical y horizontalmente el contenedor principal del juego en pantallas de escritorio.
  - El `#gameContainer` debe tener un fondo y borde sutil que lo destaquen sin distraer del canvas.
  - El canvas (`#gameCanvas`) debe mostrarse sin distorsión, respetando los 800x600, con un borde simple o sombra ligera.

- Título y cabecera:
  - Estilo destacado para el `<h1>` del header, con tipografía más grande y color de acento.
  - Alineación centrada o ligeramente superior a la zona del canvas.

- Sección de controles (`#controls`):
  - Estilo discreto pero legible, con un fondo ligeramente más oscuro o un recuadro.
  - Lista de controles con márgenes adecuados y buen espaciado de líneas.
  - Tamaño de fuente cómodo para lectura.

- HUD (preparación):
  - Estilo base para posibles elementos del HUD dentro de `#hudContainer` si se activan (por ejemplo, texto de vidas y puntuación).
  - Asegúrate de que el texto del HUD sea muy legible sobre el fondo del juego (colores de alto contraste).

- Responsividad básica:
  - Asegura que, en pantallas más pequeñas, el contenido se mantenga centrado y el canvas se vea completo aunque haya que hacer scroll vertical.
  - No intentes hacer canvas responsive escalando: mantén el tamaño fijo 800x600, pero adapta márgenes y alineación.

Requisitos de calidad:
- No uses frameworks CSS ni reset externos.
- Código bien indentado, organizado por secciones con comentarios aclaratorios (por ejemplo: /* Layout */, /* Header */, /* Canvas */, /* Controles */, /* HUD */).
- Evita estilos innecesariamente complejos; prioriza claridad y legibilidad.

Devuélveme únicamente el contenido de `styles.css`, listo para pegar, sin explicaciones adicionales.

--------------------------------

Contexto del proyecto:
Estamos en la carpeta `urbanAdventure-AJM` del repositorio oficial del máster AI4Devs. Ya existen `index.html` (con canvas `#gameCanvas`) y `styles.css` con el tema urbano nocturno. En el proyecto paralelo de Spec Kit tenemos constitución, especificación funcional, plan técnico y un `speckit.tasks.md` que define fases y módulos (Game, InputHandler, Player, Enemy, Level, etc.).

Rol:
Actúa como principal game developer con experiencia en motores 2D. Tu objetivo ahora NO es implementar todo el juego, sino crear una base sólida en `main.js` sobre la que luego podamos iterar: inicialización, bucle principal y estructura de clases mínimas.

Tarea:
Genera el contenido completo inicial de `main.js` con estas características:

1) Estructura general
- Usar `strict mode`.
- Organizar el código usando módulos ES6 (este archivo será el “entry point” y podrá importar otros más adelante, aunque por ahora todo esté en este archivo).
- Encapsular la lógica en una clase `Game` que reciba el contexto del canvas y las dimensiones (`width`, `height`).

2) Inicialización del canvas
- Obtener el elemento `#gameCanvas` y su contexto 2D.
- Definir constantes para el ancho y alto del canvas (800 y 600) y aplicarlas si hace falta.
- Manejar el caso en el que el contexto no se pueda obtener (log de error simple).

3) Clase Game (versión base)
- Propiedades mínimas: `width`, `height`, `lastTime`, `deltaTime`, `running`.
- Métodos:
  - `update(deltaTime)`: de momento solo actualizará un contador o estado interno sencillo.
  - `draw(context)`: de momento dibujará un fondo simple y un texto placeholder tipo “Urban Adventure AJM” para comprobar que el loop funciona.
- Deja comentarios claros indicando dónde se integrarán más adelante el jugador, enemigos, niveles, colisiones, etc.

4) Game loop
- Implementar un bucle principal usando `requestAnimationFrame`.
- Calcular `deltaTime` entre frames usando marca de tiempo (`timestamp`).
- Solo avanzar la lógica si `running` es true.
- Llamar a `game.update(deltaTime)` y `game.draw(context)` en cada frame.

5) Controles básicos de ejecución
- Iniciar el juego automáticamente cuando se cargue el script.
- Preparar, con comentarios, dónde conectaremos más adelante el sistema de entrada (teclado) y estados de juego (pausa, game over).

Requisitos de calidad:
- Código bien organizado, con comentarios solo para explicar la estructura y los puntos de extensión futuros.
- Nombres claros de variables y funciones.
- No implementes aún jugador, enemigos, armas ni colisiones: solo la base del motor y un render simple de prueba.

Devuélveme únicamente el contenido de `main.js`, listo para pegar, sin explicaciones adicionales.


------------------------------------------------------------------------

Contexto del proyecto:
Estamos en la carpeta `urbanAdventure-AJM` del repositorio del máster AI4Devs. Ya tenemos:
- `index.html` con canvas `#gameCanvas` de 800x600.
- `styles.css` con estética urbana nocturna.
- `main.js` con:
  - Constantes `CANVAS_WIDTH` y `CANVAS_HEIGHT`.
  - Clase `Game` base con `update` y `draw` simples.
  - Inicialización del canvas y game loop con `requestAnimationFrame`.

Rol:
Actúa como principal game developer experto en juegos 2D de plataformas. Tu objetivo ahora es añadir al juego una PRIMERA versión funcional del jugador y de los controles de teclado, manteniendo el código limpio y preparado para futuras extensiones (enemigos, niveles, colisiones…).

Tarea:
Modifica `main.js` para incorporar:

1) Clase Player
- Crea una clase `Player` dentro de este archivo.
- Propiedades mínimas:
  - `x`, `y`: posición inicial del jugador (centrado horizontalmente y cerca de la parte inferior del canvas).
  - `width`, `height`: tamaño del jugador (por ejemplo 40x60).
  - `vx`, `vy`: velocidad horizontal y vertical.
  - `speed`: velocidad de movimiento lateral.
  - `jumpForce`: fuerza de salto.
  - `onGround`: booleano para saber si puede volver a saltar.
- Métodos:
  - `update(deltaTime, input, gravity, groundY)`: actualiza posición y velocidad aplicando:
    - Movimiento lateral según teclas pulsadas (izquierda/derecha).
    - Gravedad sobre `vy` mientras no esté en el suelo.
    - Salto cuando se pulsa la tecla de salto y `onGround` es true.
    - Limitación para que no salga del canvas por los lados.
  - `draw(context)`: dibuja al jugador como una figura simple (por ejemplo un rectángulo con color llamativo) para depurar.

2) Sistema de entrada (Input)
- Implementa una clase o estructura `InputHandler` sencilla dentro de este mismo archivo.
- Debe:
  - Escuchar eventos `keydown` y `keyup` en `window`.
  - Mantener un conjunto o mapa de teclas activas.
  - Exponer un método o propiedad para consultar si una tecla está pulsada.
- Teclas a soportar:
  - Movimiento izquierda/derecha: `ArrowLeft` y `ArrowRight` (y opcionalmente `A` y `D`).
  - Salto: `Space` (y opcionalmente `ArrowUp` o `W`).

3) Integración en la clase Game
- La clase `Game` debe:
  - Crear una instancia de `InputHandler`.
  - Crear una instancia de `Player`.
  - Definir constantes internas básicas, por ejemplo:
    - `gravity` (número pequeño, p.ej. 0.5).
    - `groundY` (altura del “suelo” dentro del canvas).
  - En `update(deltaTime)`:
    - Llamar a `player.update(deltaTime, this.input, this.gravity, this.groundY)`.
  - En `draw(context)`:
    - Limpiar el canvas (por ejemplo con `clearRect` o rellenando fondo negro).
    - Dibujar el jugador.
    - Mantener, si quieres, un pequeño texto de depuración discreto.

4) Game loop
- Asegúrate de que el loop existente llama a `game.update(deltaTime)` y `game.draw(ctx)` con las nuevas funcionalidades.
- No añadas aún enemigos, niveles ni colisiones con plataformas complejas: solo jugador y “suelo” conceptual (por ejemplo una línea base usando `groundY`).

Requisitos de calidad:
- Mantén comentarios claros para indicar dónde se ampliará después (enemigos, plataformas, colisiones).
- No introduzcas dependencias externas.
- Nombres de clases, propiedades y métodos deben ser autoexplicativos.

Entrega:
Devuélveme únicamente el contenido completo y actualizado de `main.js`, listo para pegar, sin explicaciones adicionales.


----------------------------------------------------------------

Contexto del proyecto:
En `urbanAdventure-AJM` ya tenemos:
- Motor base con game loop funcionando.
- Clase `Game` que gestiona actualización y dibujado.
- Clase `Player` con movimiento lateral, salto, gravedad y suelo básico.
- Clase `InputHandler` para teclado.
- Render de depuración (posición, velocidad, estado de suelo).

Rol:
Actúa como principal game developer especializado en plataformas 2D. El objetivo ahora es añadir plataformas estáticas y que el jugador pueda moverse y saltar sobre ellas con colisiones sólidas, manteniendo el código limpio y extensible.

Tarea:
Extiende `main.js` para añadir soporte de PLATAFORMAS con estas características:

1) Clase Platform
- Crea una clase `Platform` con:
  - Propiedades: `x`, `y`, `width`, `height`.
  - Método `draw(context)`: dibuja la plataforma como un rectángulo simple (por ejemplo gris oscuro o similar al suelo, pero distinguible).
- Las plataformas son estáticas (no se mueven).

2) Gestión de plataformas en Game
- En la clase `Game`, añade una colección (array) `this.platforms`.
- Crea un método `createTestPlatforms()` o similar que:
  - Genere varias plataformas en posiciones interesantes, por ejemplo:
    - Una plataforma baja a la izquierda.
    - Una más alta en el centro.
    - Otra más alta a la derecha.
  - Use dimensiones razonables (por ejemplo 120x20).
- Llama a este método desde el constructor de `Game` para inicializar la escena de prueba.

3) Colisiones jugador–plataforma
- Implementa en la lógica de `Player.update(...)` o en un método auxiliar de `Game` (elige la opción más limpia pero mantenible) la detección de colisiones AABB entre el jugador y cada plataforma.
- Comportamiento deseado:
  - El jugador puede caer sobre una plataforma desde arriba: cuando sus pies cruzan la parte superior de la plataforma, debe quedar “plantado” en ella.
  - Al estar sobre una plataforma, `onGround` debe ser true, permitiendo volver a saltar.
  - No debe atravesar verticalmente la plataforma hacia abajo.
  - No hace falta, de momento, bloquear colisiones laterales complejas: prioriza el caso de “caer y quedar encima”.
- Usa constantes o parámetros claros para:
  - Altura del jugador.
  - Pequeños ajustes si son necesarios para evitar que se quede “vibrando” en los bordes (por ejemplo, corrigiendo posición y velocidad al detectar colisión desde arriba).

4) Integración en update() y draw()
- En `Game.update(deltaTime)`:
  - Actualiza primero al jugador con gravedad normal.
  - Después, resuelve colisiones con plataformas para corregir posición vertical y estado `onGround`.
- En `Game.draw(context)`:
  - Dibuja el fondo/canvas como hasta ahora.
  - Dibuja todas las plataformas.
  - Dibuja el jugador por encima.
  - Mantén o ajusta el texto de depuración si ayuda.

Requisitos de calidad:
- Mantén el código legible, con comentarios solo donde la intención no sea obvia (por ejemplo, al resolver la colisión vertical).
- No introduzcas físicas avanzadas ni plataformas móviles todavía; solo plataformas estáticas sólidas.
- Asegúrate de que el jugador pueda:
  - Correr por el suelo base.
  - Saltar a las plataformas.
  - Caer desde una plataforma a otra o al suelo de forma natural.

Entrega:
Devuélveme únicamente el contenido completo y actualizado de `main.js`, listo para pegar, sin explicaciones adicionales.

Problema actual:
El jugador puede subirse a las plataformas, pero cuando está encima de una de ellas no puede saltar de nuevo. Solo puede saltar correctamente desde el suelo base.

Objetivo:
Ajustar la lógica de colisiones y el manejo de `onGround` para que el jugador pueda saltar también desde cualquier plataforma sobre la que esté apoyado, manteniendo un comportamiento estable (sin vibraciones ni “teletransportes”).

Tareas específicas sobre `main.js`:
1) Revisa cómo se está calculando actualmente:
   - La colisión vertical entre el jugador y las plataformas.
   - El valor de `onGround` y `vy` cuando el jugador aterriza.
2) Modifica la lógica para que:
   - Cuando se detecte una colisión desde arriba con una plataforma (pies del jugador tocando la parte superior de la plataforma):
     - Se reposicione al jugador justo encima de la plataforma.
     - Se ponga `vy = 0`.
     - Se establezca `onGround = true`.
   - Cuando el jugador no esté ni en el suelo base ni sobre ninguna plataforma, `onGround` vuelva a ser `false`, permitiendo que la gravedad actúe y evitando saltos dobles en el aire.
3) Asegúrate de que:
   - El salto se puede activar tanto desde el suelo base como desde la parte superior de una plataforma.
   - No se producen rebotes extraños ni bloqueos al moverse por el borde de una plataforma.

Requisitos:
- Mantén el enfoque actual (colisiones AABB simples) y el estilo del código existente.
- Añade comentarios solo donde la intención de la corrección no sea obvia (por ejemplo, al distinguir si la colisión viene “desde arriba”).

Devuélveme el contenido completo y actualizado de `main.js`, listo para pegar, sin explicaciones adicionales.


----------------------------------------------------------------------------------------


Contexto del proyecto:
En `urbanAdventure-AJM` ya tenemos:
- Motor base con game loop estable.
- Clase `Game` que gestiona actualización y dibujado.
- Clase `Player` con movimiento lateral, salto, gravedad y colisiones con suelo y plataformas.
- Clase `InputHandler` para teclado.
- Clase `Platform` con varias plataformas de prueba.

Rol:
Actúa como principal game developer especializado en IA simple para juegos 2D de plataformas. El objetivo ahora es añadir el PRIMER tipo de enemigo: un enemigo patrulla básico que se mueve horizontalmente entre dos puntos y que puede dañar al jugador al contacto.

Tarea:
Extiende `main.js` para añadir “Enemigo tipo Patrulla” con estas características:

1) Clase Enemy (Patrol)
- Crea una clase `Enemy` con:
  - Propiedades:
    - `x`, `y`, `width`, `height`.
    - `speed`: velocidad horizontal.
    - `direction`: 1 o -1 para indicar hacia dónde se mueve.
    - `leftLimit`, `rightLimit`: límites de su patrulla en el eje X.
    - `active`: booleano por si en el futuro queremos desactivarlo (por ejemplo, al morir).
  - Métodos:
    - `update(deltaTime)`: 
      - Mueve al enemigo en el eje X según `speed * direction`.
      - Cuando alcanza `leftLimit` o `rightLimit`, invierte `direction`.
    - `draw(context)`:
      - Dibuja al enemigo como un rectángulo de color llamativo (por ejemplo rojo) para distinguirlo claramente del jugador y de las plataformas.

2) Gestión de enemigos en Game
- En la clase `Game`, añade una colección `this.enemies = []`.
- Crea un método `createTestEnemies()` o similar que:
  - Cree al menos 2 enemigos de tipo patrulla:
    - Uno que patrulle sobre el suelo base.
    - Otro que patrulle sobre una de las plataformas.
  - Configure correctamente sus posiciones iniciales, tamaño, velocidad y límites de patrulla.
- Llama a `createTestEnemies()` desde el constructor de `Game`.

3) Detección de colisión jugador–enemigo
- Implementa una detección de colisión AABB simple entre el jugador y cada enemigo activo.
- Comportamiento por ahora:
  - Si hay colisión, considera que el jugador “recibe daño”.
  - Para esta primera versión, implementa una reacción sencilla:
    - Por ejemplo, hacer un “knockback” suave (empujar un poco al jugador hacia atrás y hacia arriba) o reiniciar su posición a un punto seguro.
    - También puedes, de forma simple, mostrar un mensaje de depuración o restar una vida si ya existe un sistema de vidas.
- Asegúrate de que esta lógica esté centralizada en `Game.update(deltaTime)` para que sea fácil de extender después (daño, vidas, invulnerabilidad temporal, etc.).

4) Integración en update() y draw()
- En `Game.update(deltaTime)`:
  - Actualiza primero al jugador y resuelve colisiones con plataformas como hasta ahora.
  - Después:
    - Actualiza cada enemigo (`enemy.update(deltaTime)`).
    - Comprueba colisión jugador–enemigo y aplica la reacción definida.
- En `Game.draw(context)`:
  - Dibuja plataformas.
  - Dibuja enemigos.
  - Dibuja el jugador al final (por encima).
  - Mantén o ajusta el texto de depuración si ayuda (por ejemplo, indicando si hay colisión reciente).

Requisitos de calidad:
- Mantén el estilo y organización actuales del archivo.
- No añadas todavía ataques del jugador ni muerte definitiva de enemigos; esto vendrá con el sistema de armas.
- Debe ser fácil, leyendo el código, localizar:
  - Definición de la clase `Enemy`.
  - Dónde se crean los enemigos.
  - Dónde se actualizan y dibujan.
  - Dónde se gestionan las colisiones con el jugador.

Entrega:
Devuélveme únicamente el contenido completo y actualizado de `main.js`, listo para pegar, sin explicaciones adicionales.


---------------------------------------------------------------


Contexto del proyecto:
En `urbanAdventure-AJM` ya tenemos:
- Motor base con game loop.
- Clase `Game` que actualiza y dibuja todo.
- Clase `Player` con movimiento, salto, gravedad y colisiones con suelo y plataformas.
- Clase `InputHandler` para teclado.
- Clase `Platform` y algunas plataformas de prueba.
- Clase `Enemy` de tipo patrulla, con colisión simple jugador–enemigo que provoca un pequeño knockback.

Rol:
Actúa como principal game developer con foco en game feel y UX. El objetivo ahora es convertir la colisión con enemigos en un sistema claro de daño y vidas, con feedback visible para el jugador.

Tarea:
Extiende `main.js` para añadir SISTEMA DE VIDAS + INVULNERABILIDAD TEMPORAL + HUD mínimo:

1) Ampliar Player con sistema de vidas
- Añade a la clase `Player`:
  - Propiedades:
    - `lives` (por ejemplo 3 al inicio).
    - `isInvulnerable` (booleano).
    - `invulnerableTimer` (tiempo restante en milisegundos).
    - Opcional: `maxLives` para futuras mejoras.
- Añade métodos o lógica interna para:
  - `takeDamage(knockbackX, knockbackY)`:
    - Si `isInvulnerable` es true, no hace nada.
    - Si no:
      - Resta 1 a `lives` (sin bajar de 0).
      - Aplica un pequeño knockback modificando `vx`/`vy` o directamente `x`/`y`.
      - Activa `isInvulnerable = true` y pone `invulnerableTimer` a, por ejemplo, 1000 ms.
  - En `update(...)`, reduce `invulnerableTimer` con `deltaTime` y cuando llega a 0, pone `isInvulnerable = false`.

2) Ajustar colisión jugador–enemigo
- En la lógica de `Game.update(deltaTime)` donde se detecta colisión jugador–enemigo:
  - Sustituye la reacción actual por una llamada a `player.takeDamage(...)` con un knockback razonable (por ejemplo empujar al jugador ligeramente hacia atrás y hacia arriba).
  - No restes vidas ni apliques knockback fuera de `Player.takeDamage` para centralizar la lógica.

3) HUD de vidas básico
- En `Game.draw(context)`:
  - Dibuja en la esquina superior izquierda o superior derecha un HUD sencillo que indique:
    - `Vidas: X` (usando `player.lives`).
  - Asegúrate de que el texto sea legible sobre el fondo (usa color claro y sombra si hace falta).
- Opcionalmente, cuando `isInvulnerable` sea true, puedes:
  - Dibujar al jugador con un color diferente o un efecto sencillo (por ejemplo parpadeo controlado por un condicional en `draw`).

4) Condición simple de “game over” (versión mínima)
- Añade una propiedad en `Game`, por ejemplo `isGameOver`.
- Si `player.lives` llega a 0:
  - Marca `isGameOver = true`.
  - Detén la lógica principal del juego (por ejemplo, no actualizar jugador ni enemigos cuando `isGameOver` es true).
  - En `draw`, muestra un mensaje centrado tipo “GAME OVER – Pulsa R para reiniciar” (solo placeholder por ahora).
- Opcional: captura la tecla `R` en `InputHandler` y, si `isGameOver` es true, resetea el juego llamando a un método `reset()` de `Game` (si lo ves razonable en esta fase).

Requisitos de calidad:
- Mantén el estilo y estructura actual de `main.js`.
- Centraliza la lógica de daño dentro de `Player`.
- Asegúrate de que:
  - Un solo contacto con un enemigo solo quite 1 vida gracias a la invulnerabilidad temporal.
  - El HUD refleje correctamente el número de vidas restante.
  - El juego no se rompa al llegar a 0 vidas (se queda en estado de “game over” controlado).

Entrega:
Devuélveme únicamente el contenido completo y actualizado de `main.js`, listo para pegar, sin explicaciones adicionales.


-----------------------------------------------------------------


Contexto del proyecto:
En `urbanAdventure-AJM` ya tenemos:
- Motor base con game loop.
- Clase `Game` que actualiza y dibuja jugador, plataformas y enemigos.
- Clase `Player` con movimiento, salto, gravedad, colisiones, sistema de vidas, invulnerabilidad y manejo de daño.
- Clase `InputHandler` que gestiona teclado.
- Clase `Platform`.
- Clase `Enemy` (patrulla) que daña al jugador al colisionar.
- Estado de GAME OVER con reinicio mediante tecla R.

Rol:
Actúa como principal game developer experto en diseño de combate 2D sencillo. El objetivo ahora es añadir un ARMA BÁSICA para el jugador: un disparo simple que permita eliminar enemigos, respetando la arquitectura limpia que ya tenemos.

Tarea:
Extiende `main.js` para añadir:

1) Sistema de entrada para disparo
- En `InputHandler`, añade soporte para una tecla de disparo:
  - Por ejemplo: tecla `K` o `Control` derecho.
- Debe existir una forma clara de detectar un “disparo” sin que se quede disparando infinitamente al mantener la tecla pulsada (por ejemplo, detectar flanco de pulsación o usar un cooldown en el jugador).

2) Clase Projectile
- Crea una clase `Projectile` con:
  - Propiedades:
    - `x`, `y`, `width`, `height`.
    - `speedX` (velocidad horizontal).
    - `direction` (1 o -1, basada en la dirección de mirada del jugador si la tenemos, o por defecto hacia la derecha).
    - `active` (para marcar proyectiles que deben eliminarse).
  - Métodos:
    - `update(deltaTime)`: mueve el proyectil en X y lo marca como inactivo si sale fuera del canvas.
    - `draw(context)`: dibuja el proyectil como un rectángulo pequeño (por ejemplo, color cian/neón).

3) Ampliar Player para disparar
- Añade al `Player`:
  - Propiedades:
    - `projectiles` (array) o delega en `Game` según veas más limpio, pero mantén una estructura clara.
    - `fireCooldown` (tiempo mínimo entre disparos, por ejemplo 300 ms).
    - `fireTimer` (tiempo restante hasta poder disparar otra vez).
    - Opcional: `facingDirection` (1 o -1) actualizado en función del movimiento lateral reciente.
- Lógica:
  - En `update(...)`, reduce `fireTimer` con `deltaTime`.
  - Crea un método `tryShoot()` que:
    - Solo permita disparar si `fireTimer <= 0`.
    - Cree un nuevo `Projectile` en la posición del jugador (ligeramente adelantado en X y centrado en Y).
    - Le asigne `direction` según `facingDirection` (o hacia la derecha si aún no lo gestionamos).
    - Añada el proyectil al array correspondiente.
    - Reinicie `fireTimer` a `fireCooldown`.
- Conexión con la entrada:
  - En el flujo de actualización (por ejemplo en `Game.update`), si la tecla de disparo está activa y las condiciones se cumplen, llama a `player.tryShoot()`.

4) Gestión de proyectiles en Game
- Decide dónde vivirán los proyectiles:
  - O bien `Game` mantiene un array global `this.projectiles`.
  - O bien los proyectiles están en `player.projectiles` y `Game` los recorre para actualizar/dibujar.
- En `Game.update(deltaTime)`:
  - Actualiza todos los proyectiles (`update`).
  - Elimina los que estén `active === false` o fuera del canvas.
- En `Game.draw(context)`:
  - Dibuja los proyectiles entre plataformas/enemigos y el jugador (para que se vean bien).

5) Colisión proyectil–enemigo
- Implementa detección AABB entre cada proyectil activo y cada enemigo activo.
- Cuando un proyectil impacta a un enemigo:
  - Marca el proyectil como inactivo.
  - Marca el enemigo como eliminado:
    - Por ejemplo, `enemy.active = false` y luego lo filtras del array.
  - Opcional: añade un pequeño efecto visual sencillo (cambio de color breve, o simplemente que desaparezca) y/o incrementa una variable de puntuación si ya existe o la quieres empezar.

Requisitos de calidad:
- Mantén el estilo actual de `main.js` (comentarios claros, secciones separadas).
- Evita duplicar lógica de colisiones: si ya tienes funciones auxiliares para AABB, reutilízalas.
- Asegúrate de que:
  - El jugador no pueda disparar más rápido de lo que permite el cooldown.
  - Los proyectiles desaparezcan fuera de pantalla.
  - Los enemigos mueran de forma consistente al ser alcanzados.

Entrega:
Devuélveme únicamente el contenido completo y actualizado de `main.js`, listo para pegar, sin explicaciones adicionales.
   

-----------------------------------------------------


Contexto del proyecto:
En `urbanAdventure-AJM` ya tenemos:
- Motor base con game loop estable.
- Clase `Game` que gestiona jugador, plataformas, enemigos y proyectiles.
- Clase `Player` con movimiento, salto, colisiones, sistema de vidas, invulnerabilidad y arma básica (disparo con tecla K, cooldown).
- Clase `Enemy` (patrulla) que daña al jugador.
- Sistema de game over y reinicio con R.
- HUD con al menos indicador de vidas.

Rol:
Actúa como principal game developer experto en diseño de power-ups. El objetivo ahora es añadir CAJAS SORPRESA que otorguen mejoras claras al jugador y hagan el juego más interesante.

Tarea:
Extiende `main.js` para añadir cajas sorpresa y efectos de power-up básicos:

1) Clase PowerUpBox (Caja sorpresa)
- Crea una clase `PowerUpBox` con:
  - Propiedades:
    - `x`, `y`, `width`, `height`.
    - `type` (por ejemplo: `'extraLife'`, `'fastShot'`).
    - `active` (bool).
  - Métodos:
    - `draw(context)`: dibuja la caja como un rectángulo diferenciado (por ejemplo, color amarillo con borde) y, si quieres, una marca simple (letra o icono minimalista).
- La caja es estática (no se mueve).

2) Gestión de cajas en Game
- En `Game`, añade una colección `this.powerUpBoxes = []`.
- Crea un método `createTestPowerUpBoxes()` que:
  - Genere al menos 2 cajas:
    - Una accesible en el suelo o plataforma baja con tipo `'extraLife'`.
    - Otra en una plataforma algo más difícil con tipo `'fastShot'`.
  - Añade estas cajas al array `powerUpBoxes`.
- Llama a `createTestPowerUpBoxes()` desde el constructor de `Game`.

3) Activación de la caja sorpresa
- Define cómo se activa una caja (elige una opción y sé consistente):
  - Opción A: al colisionar el jugador físicamente con la caja.
  - Opción B: al disparar a la caja con un proyectil.
- Implementa detección de colisión correspondiente:
  - Si se activa:
    - Marca la caja como inactiva (deja de dibujarse/contar).
    - Llama a un método tipo `applyPowerUp(type)` en `Game` o directamente en `Player`, según sea más limpio.

4) Efectos de power-up
Implementa al menos estos dos tipos:

- `extraLife`:
  - Si `player.lives` es menor que `player.maxLives` (o un valor fijo como 5), incrementa en 1.
  - Opcional: feedback visual (texto “+1 vida” durante un momento).

- `fastShot` (mejora temporal del arma):
  - Reduce el `fireCooldown` del jugador (por ejemplo de 300 ms a 120 ms) durante un tiempo limitado (por ejemplo 5 segundos).
  - Para ello:
    - Añade al jugador propiedades como:
      - `baseFireCooldown`.
      - `currentFireCooldown`.
      - `powerUpTimer` o un mapa de timers si lo ves necesario.
    - Al aplicar `fastShot`, ajusta `currentFireCooldown` y arranca un temporizador.
    - En `update(...)`, reduce el temporizador y, cuando se agote, restaura `currentFireCooldown` a `baseFireCooldown`.

5) HUD / feedback de power-ups
- En `Game.draw(context)`:
  - Además de las vidas, muestra una pequeña línea de texto indicando el último power-up activo, por ejemplo:
    - “Power-up: Disparo rápido (3.2s)” mientras dure.
    - O “Power-up: Ninguno” cuando no haya.
- Asegúrate de que el texto sea legible y no tape información crítica.

6) Limpieza y consistencia
- Filtra de los arrays las cajas inactivas y proyectiles usados cuando corresponda.
- Mantén los nombres y estilo consistentes con el resto de `main.js`.
- Comenta brevemente donde la intención no sea obvia (por ejemplo, en la restauración del cooldown tras el temporizador).

Entrega:
Devuélveme únicamente el contenido completo y actualizado de `main.js`, listo para pegar, sin explicaciones adicionales.


-----------------------------------------------------------


Contexto del proyecto:
En `urbanAdventure-AJM` ya tenemos un “sandbox” jugable:
- Motor base con game loop.
- Game, Player, InputHandler, Platform, Enemy, Projectile y PowerUpBox.
- Vidas, invulnerabilidad, HUD, game over + reinicio.
- Power-ups: extraLife y fastShot.

Rol:
Actúa como principal game designer y game developer. El objetivo ahora es transformar este sandbox en un NIVEL 1 completo y estructurado, preparado para que en el futuro se puedan añadir Nivel 2 y Nivel 3.

Tarea:
Refactoriza y amplía `main.js` para introducir un sistema sencillo de niveles empezando por Nivel 1.

1) Estructura de datos para un Level
- Define una estructura (objeto JS) para describir un nivel, por ejemplo:
  - `name`
  - `playerStart` (x, y)
  - `platforms`: array de objetos { x, y, width, height }
  - `enemies`: array con datos mínimos para crear enemigos patrulla { x, y, width, height, speed, leftLimit, rightLimit }
  - `powerUpBoxes`: array con { x, y, width, height, type }
  - `goal`: posición de meta o zona de salida (por ahora, un rectángulo en el extremo derecho).
- Crea un objeto concreto `LEVEL_1` con un diseño coherente:
  - Estética “urbana” básica:
    - Plataformas tipo “edificios” escalonados hacia la derecha.
  - Camino claro de progreso:
    - Suelo inicial seguro.
    - Plataformas intermedias.
    - Zona de meta en el extremo derecho del nivel.
  - Distribución:
    - 2–3 enemigos en posiciones razonables.
    - 1 caja de vida en una zona relativamente accesible.
    - 1 caja de disparo rápido en una zona algo más desafiante.

2) Integración de Level en Game
- En `Game`, añade propiedades:
  - `currentLevelData` (el objeto de nivel actual).
  - `goalArea` (rectángulo calculado a partir de `level.goal`).
- Crea un método `loadLevel(levelData)` que:
  - Resetea y coloca al jugador en `playerStart`.
  - Construye `this.platforms`, `this.enemies`, `this.powerUpBoxes` a partir de los arrays del nivel.
  - Configura `this.goalArea`.
  - Resetea estados de HUD, power-ups temporales y cualquier contador relevante (pero no resetea configuración global del juego).
- En el constructor de `Game`, llama a `this.loadLevel(LEVEL_1)` en lugar de crear plataformas/enemigos/cajas “a mano”.

3) Meta del nivel y detección de final
- Define visualmente la meta:
  - En `draw`, representa `goalArea` (por ejemplo, como una puerta, columna o bloque de color llamativo en el extremo derecho).
- En `update`:
  - Si el jugador colisiona con `goalArea`:
    - Marca un estado `levelCompleted = true`.
    - Detén el juego de forma similar a `game over`, pero con mensaje de victoria.
- En `draw`:
  - Si `levelCompleted` es true, muestra un mensaje centrado tipo:
    - “Nivel 1 completado – Pulsa N para continuar”.
  - Asegúrate de que se diferencia visualmente del mensaje de game over.

4) Teclas para reinicio / siguiente nivel
- Mantén la tecla `R` para reiniciar el nivel actual (vidas, estado, etc.).
- Prepara la tecla `N` para, en el futuro, cargar Nivel 2:
  - Por ahora, si `levelCompleted` es true y se pulsa `N`, simplemente vuelve a cargar `LEVEL_1` (simulando bucle) o muestra un mensaje de “Próximamente Nivel 2”.
- Gestiona estas teclas en `InputHandler` y en la lógica de `Game.update`.

5) Limpieza y consistencia
- Elimina o adapta el código viejo que creaba plataformas, enemigos o cajas “hardcodeados” fuera del sistema de niveles.
- Mantén el archivo organizado por secciones (constantes, clases, sistema de niveles, Game, loop…).
- Asegúrate de que:
  - El juego arranca siempre en Nivel 1 con diseño consistente.
  - Se puede completar el nivel llegando a la meta.
  - Siguen funcionando:
    - Vidas, daño, game over, reinicio con R.
    - Disparo básico y eliminación de enemigos.
    - Power-ups y HUD.

Entrega:
Devuélveme únicamente el contenido completo y actualizado de `main.js`, listo para pegar, sin explicaciones adicionales.


----------------------------------------------------------------------------------


Contexto del proyecto:
En `urbanAdventure-AJM` ya existe:
- Un sistema de niveles basado en objetos tipo LEVEL_1 (con playerStart, platforms, enemies, powerUpBoxes, goal, etc.).
- La clase Game usa `loadLevel(levelData)` para construir plataformas, enemigos, cajas y meta a partir de esos datos.
- Al completar nivel, se muestra un mensaje de “Nivel completado” y, al pulsar N, actualmente se recarga el mismo nivel (o un comportamiento provisional).

Rol:
Actúa como principal game designer y game developer. El objetivo ahora es definir una trilogía de niveles urbanos (Nivel 1, 2 y 3) y hacer que el juego progrese de uno a otro al pulsar N tras completarlos.

Tarea:
Extiende `main.js` para añadir LEVEL_2 y LEVEL_3 y un sistema de progresión entre niveles:

1) Definir LEVEL_2 y LEVEL_3
- Mantén la misma estructura de datos que LEVEL_1 (playerStart, platforms, enemies, powerUpBoxes, goal, name, etc.).
- Diseña cada nivel con dificultad progresiva:

  - LEVEL_1 (ya existe):
    - Introductorio. Mantenerlo como está o hacer ajustes mínimos si hace falta.

  - LEVEL_2:
    - Más verticalidad: más plataformas en distintas alturas.
    - Más enemigos (por ejemplo 3–4) y colocados de forma que obliguen a usar salto y disparo.
    - Al menos 2 cajas:
      - Una de vida en una zona moderadamente accesible.
      - Una de disparo rápido en una zona más arriesgada.
    - Meta algo más lejana / alta, obligando a usar bien las plataformas.

  - LEVEL_3:
    - Nivel desafío:
      - Plataformas más separadas (requieren saltos más precisos).
      - Enemigos en posiciones que obliguen a usar power‑ups o moverse con cuidado.
      - Menos cajas de ayuda (por ejemplo 1 de vida y 1 de disparo rápido en zonas difíciles).
    - Meta en el extremo derecho superior, de modo que el jugador sienta “culminación”.

2) Sistema de índices de nivel en Game
- En la clase Game, añade:
  - Un array `this.levels = [LEVEL_1, LEVEL_2, LEVEL_3]`.
  - Una propiedad `this.currentLevelIndex = 0`.
- Modifica `loadLevel` para que:
  - Acepte un índice o un objeto de nivel:
    - Por ejemplo, `loadLevelByIndex(index)` que:
      - Ajuste `this.currentLevelIndex`.
      - Llame internamente a `loadLevel(this.levels[index])`.
- En el constructor de Game:
  - Inicia el juego con `this.loadLevelByIndex(0)` (Nivel 1).

3) Progresión al pulsar N tras completar
- En la lógica donde gestionas `levelCompleted` y la tecla N:
  - Si `levelCompleted` es true y el jugador pulsa N:
    - Si `currentLevelIndex` es menor que `this.levels.length - 1`:
      - Incrementa `currentLevelIndex` y carga el siguiente nivel (`loadLevelByIndex(currentLevelIndex)`).
      - Resetea estados necesarios (vidas, power‑ups temporales, HUD, flags de game over / completed).
    - Si `currentLevelIndex` ya está en el último nivel (LEVEL_3):
      - Puedes:
        - O bien volver a LEVEL_1 (loop).
        - O bien mostrar un mensaje de “Has completado todos los niveles” y dejar al jugador decidir si reiniciar con R.
      - Implementa la opción que consideres más clara, con un mensaje visible.

4) HUD y mensajes
- Ajusta el mensaje de “Nivel completado” para que muestre:
  - El nombre del nivel actual (por ejemplo “Nivel 2 completado”).
  - Instrucción “Pulsa N para continuar” que lleve al siguiente nivel (o mensaje final si ya es el 3).
- Opcional: en el HUD en la esquina, muestra también el nombre del nivel actual (por ejemplo “Nivel: 2”).

5) Limpieza
- Asegúrate de que:
  - R sigue reiniciando el nivel actual (usando `currentLevelIndex`).
  - El sistema de game over funciona correctamente en cualquier nivel.
  - No quedan restos de código antiguo que construyan plataformas/enemigos/cajas fuera del sistema de niveles.

Entrega:
Devuélveme únicamente el contenido completo y actualizado de `main.js`, listo para pegar, sin explicaciones adicionales.


---------------------------------------------------------------------------------------------


Contexto:
En `urbanAdventure-AJM` el jugador actualmente se representa como un rectángulo verde simple. Quiero mantener la misma caja de colisión para no romper nada de la jugabilidad, pero darle un aspecto visual mucho más atractivo, como si fuera un “amigo protagonista” estilizado (personaje urbano sencillo) usando solo dibujo en canvas (sin sprites externos por ahora).

Rol:
Actúa como principal game artist + game developer para juegos 2D con canvas. Tu objetivo es mejorar el aspecto visual del jugador y sus efectos, sin cambiar la lógica de físicas, colisiones ni controles.

Tareas sobre `main.js`:

1) Rediseño visual del jugador
- Mantén las propiedades de tamaño y colisión (width/height) de Player tal y como están.
- Modifica el método `Player.draw(context)` para que en vez de un simple rectángulo sólido:
  - Dibuje un “muñeco” urbano usando formas básicas:
    - Cuerpo principal (rectángulo).
    - Cabeza (rectángulo o círculo encima).
    - Detalle mínimo de ropa (por ejemplo una camiseta de color y una franja que parezca mochila).
  - Usa una paleta coherente con el juego (neones y contraste sobre el fondo oscuro).
- Asegúrate de que el origen de dibujo siga alineado con `this.x`, `this.y` y el tamaño del rectángulo de colisión, para no cambiar cómo se pisa plataformas o choca con enemigos.

2) Estados visuales del jugador
- Añade variaciones de color/estilo para estos estados:
  - Estado normal.
  - Estado con power‑up de disparo rápido activo.
  - Estado invulnerable tras recibir daño (por ejemplo parpadeo o color más claro).
- Implementa el cambio de aspecto solo en `draw`, usando flags ya existentes en Player (`isInvulnerable`, power‑ups activos, etc.), sin modificar la lógica de daño.
- Ejemplos:
  - Power‑up activo: resalta al personaje con un borde brillante o cambia color de la “camiseta”.
  - Invulnerable: alterna cada pocos frames entre visible/invisible o entre dos colores.

3) Detalle visual ligero al disparar
- Sin añadir partículas complejas, mejora ligeramente el aspecto de los proyectiles:
  - Cambia su color a algo tipo “neón cian”.
  - Puedes añadir una pequeña “cola” (dibujar un rectángulo más claro detrás) dentro del mismo `Projectile.draw(context)`.

4) No romper nada de la jugabilidad
- No cambies:
  - Tamaño real del hitbox del jugador (width/height).
  - Lógica de colisiones, físicas, vidas, enemigos, niveles ni controles.
- Todo el trabajo debe limitarse a cómo se dibuja en pantalla (Player.draw y, si quieres, pequeños ajustes visuales en Projectile.draw).
- Mantén el estilo de comentarios y organización actual del archivo.

Entrega:
Devuélveme únicamente el contenido actualizado de `main.js` (o al menos la parte relevante de las funciones de dibujado si el archivo es muy grande), listo para pegar, sin explicaciones adicionales. No cambies otros archivos a menos que sea estrictamente necesario.


------------------------------------------------------------------------------------------------------------------


Quiero ajustar el aspecto visual del jugador de `urbanAdventure-AJM` para que se parezca al chico de esta referencia (pelo azul, ropa clara estilo urbano) usando solo dibujo en canvas, sin sprites externos.

Contexto:
- El jugador ya se dibuja en `Player.draw(context)` como un personaje sencillo encima del rectángulo de colisión.
- No quiero cambiar físicas, tamaño del hitbox, colisiones ni controles. Solo el aspecto visual.

Rol:
Actúa como game artist + game developer. Tu objetivo es rediseñar `Player.draw(context)` para acercar el personaje al estilo de la foto: 
- Pelo corto azul.
- Sudadera/camiseta clara.
- Pantalón claro (beige).
- Zapatillas blancas.
Todo en versión “pixel/rectángulos” muy simple, pero reconocible.

Tareas específicas en `main.js`:

1) Mantener hitbox
- No cambies `this.width` ni `this.height` ni la posición base (`this.x`, `this.y`).
- Todo el dibujo debe seguir encajado dentro de ese rectángulo, usando sub‑rectángulos:
  - Parte inferior: piernas/pantalón claros.
  - Parte media: torso con sudadera/camiseta clara.
  - Parte superior: cabeza con pelo azul.

2) Rediseñar Player.draw(context)
- Dentro de `draw`:
  - Dibuja primero el rectángulo base de colisión (si quieres, transparente u oscuro) solo como guía.
  - Encima, dibuja:
    - Pantalón en tono beige claro.
    - Zapatillas blancas (franja muy pequeña abajo).
    - Torso con camiseta/sudadera clara, con algún detalle mínimo (por ejemplo, franja o bolsillo).
    - Cabeza en color piel y encima una “capa” de pelo azul (rectángulo fino).
- Usa colores que contrasten bien con el fondo negro del juego y conserven el estilo de neón general.

3) Respetar estados visuales actuales
- Mantén la lógica que ya tengas para:
  - Cambiar aspecto cuando hay power‑up activo (por ejemplo borde luminoso).
  - Mostrar estado invulnerable (parpadeo o cambio de color).
- Adapta esos efectos al nuevo diseño (por ejemplo, cambiando solo el contorno o aplicando un tinte ligero), sin eliminar funcionalidad.

4) No tocar el resto del juego
- No modifiques:
  - Clases Enemy, Platform, Projectile, PowerUpBox.
  - Sistema de niveles, HUD, mensajes.
- Limita los cambios a `Player.draw(context)` y, como mucho, a constantes de color asociadas al jugador si ya existen.

Entrega:
Devuélveme el contenido actualizado del método `Player.draw(context)` (y cualquier constante de color nueva asociada al jugador si la añades), listo para pegar, sin cambiar nada más.


-----------------------------------------------------------------------


Quiero mejorar el apartado visual del combate en `urbanAdventure-AJM` sin cambiar la jugabilidad. El objetivo es que se note claramente que el jugador lleva un arma y dispara proyectiles de energía con buen feedback, tomando como referencia el estilo de juegos 2D con disparo arcade (ver ejemplo general en el vídeo enlazado, sin copiar nada concreto).

Contexto actual:
- El jugador ya se dibuja como un personaje tipo pixel con cabeza, cuerpo y colores definidos.
- Los proyectiles existen y dañan a los enemigos, pero visualmente son muy simples.
- No quiero cambiar físicas, daño, cooldowns ni colisiones: solo gráficos.

Rol:
Actúa como game artist + programmer experto en canvas 2D. Mejora SOLO las partes de dibujo relacionadas con el arma, los proyectiles y el impacto, manteniendo el código estable.

Tareas en `main.js`:

1) Arma visible en Player.draw
- En `Player.draw(context)`:
  - Añade un “brazo + pistola” en el lado hacia el que dispara el jugador.
  - Usa rectángulos simples:
    - Brazo en color similar a la ropa.
    - Pistola en gris oscuro o metálico.
  - Posiciona el arma aproximadamente a la mitad de la altura del cuerpo, apuntando horizontalmente.
  - Si ya tienes una propiedad de dirección (facingDirection), usa esa para dibujar el arma a izquierda o derecha; si no, puedes suponer que siempre dispara hacia la derecha.

2) Flash de disparo
- Cuando el jugador dispara (en el momento en que se crea un nuevo Projectile):
  - Activa un pequeño timer visual en el Player (por ejemplo `muzzleFlashTimer` en milisegundos).
- En `Player.draw`:
  - Si `muzzleFlashTimer > 0`, dibuja un pequeño destello (rectángulo/triángulo amarillo o blanco) en la punta de la pistola.
  - Decrementa `muzzleFlashTimer` en `update` para que dure muy poco (por ejemplo 80–120 ms).

3) Proyectil con efecto “energía”
- En `Projectile.draw(context)`:
  - Dibuja el proyectil como:
    - Un rectángulo principal en color cian/neón.
    - Una “cola” más clara y semitransparente detrás, usando `globalAlpha` o un color con menor opacidad.
  - Opcional: añade un pequeño borde de otro color (por ejemplo blanco) para que destaque sobre el fondo oscuro.

4) Feedback al impactar enemigos
- Cuando un proyectil colisione con un enemigo:
  - Antes de marcarlo como inactivo/eliminarlo, guarda un estado visual breve en el Enemy, por ejemplo:
    - `hitFlashTimer` en el enemigo impactado.
  - En `Enemy.draw(context)`:
    - Si `hitFlashTimer > 0`, dibuja el enemigo en un color de “impacto” (blanco/amarillo brillante).
    - Cuando `hitFlashTimer` llega a 0 y el enemigo está marcado como destruido, deja de dibujarlo como ahora.
- Mantén la lógica de vida y eliminación igual que antes; el “flash” es solo visual.

Restricciones:
- No cambies tamaños de hitbox ni colisiones.
- No modifiques las teclas ni el comportamiento de daño/disparo.
- Limita los cambios a:
  - `Player.draw` y la lógica necesaria para `muzzleFlashTimer`.
  - `Projectile.draw`.
  - `Enemy.draw` y la mínima lógica para `hitFlashTimer`.
- Mantén el estilo de comentarios y organización actuales.

Entrega:
Devuélveme el `main.js` actualizado completo (o al menos las secciones modificadas de Player, Projectile y Enemy), listo para pegar, sin explicaciones adicionales.


-----------------------------------------------------------------------------------

Objetivo:
Mejorar el fondo de `urbanAdventure-AJM` para que el escenario tenga más profundidad y vida, SIN usar imágenes externas, solo canvas y código. Ya tengo un skyline básico por nivel; quiero subirlo de nivel.

Rol:
Actúa como game artist + programmer en canvas 2D. No cambies nada de la jugabilidad; solo el dibujo del fondo dentro de `Game.draw(context)`.

Tareas:

1) Segunda capa de skyline (parallax sencillo)
- En `Game.draw(context)`, antes de dibujar plataformas y entidades:
  - Mantén la capa actual de edificios pero considérela “capa cercana”.
  - Añade una **capa lejana** detrás:
    - Edificios más bajos, más anchos y de un color más oscuro/desaturado.
    - Dibújalos con menos detalle (menos ventanas).
  - Si ya tengo cámara/scroll horizontal:
    - Aplica un parallax simple:
      - Capa lejana se mueve más lento que la cámara (por ejemplo cameraX * 0.3).
      - Capa cercana se mueve un poco más rápido (cameraX * 0.6).
  - Asegúrate de restaurar la transformación del contexto (`save`/`restore` o `translate` inverso) para no romper el resto del dibujo.

2) Ventanas que parpadean
- En la capa de skyline (al menos la cercana):
  - Elige algunas “columnas” de ventanas para que tengan un **parpadeo muy suave**:
    - Implementa un pequeño sistema de animación basado en tiempo:
      - Por ejemplo, una lista de “ventanas animadas” con un `timer` y un `on` booleano.
      - Cada cierto tiempo aleatorio (entre 1 y 4 segundos), cambia el estado de esas ventanas (encendidas/apagadas).
  - En `update(deltaTime)` de `Game`:
    - Actualiza esos timers.
  - Visualmente:
    - Usa 2 tonos de amarillo (uno más brillante cuando están “on”, otro más apagado o apagadas cuando están “off”).

3) Ajuste fino del color del cielo por nivel
- Mantén la idea actual de degradado distinto por nivel, pero:
  - Define una pequeña paleta de colores en constantes, por ejemplo:
    - LEVEL_1_SKY_TOP, LEVEL_1_SKY_BOTTOM
    - LEVEL_2_SKY_TOP, etc.
  - Asegúrate de que:
    - Nivel 1 = noche más “tranquila” (azules).
    - Nivel 2 = noche profunda (violetas).
    - Nivel 3 = atardecer/rojo (rojos/naranjas), pero sin que el fondo quede demasiado oscuro para ver edificios.
- Usa estos colores para crear gradientes verticales limpios con `createLinearGradient`.

Restricciones:
- No cambies el tamaño del canvas ni la lógica de colisiones, cámara o niveles.
- No toques Player, Enemy ni plataformas salvo que sea estrictamente necesario para el fondo.
- No introduzcas nuevas dependencias ni imágenes; todo debe dibujarse con rectángulos y gradientes.

Salida:
Devuélveme el `main.js` actualizado completo (o, como mínimo, la parte de `Game.update` y `Game.draw` más cualquier constante nueva relacionada con el fondo), listo para pegar.

-------------------------------------------------------------------------------------------------------

Objetivo:
Mejorar el aspecto de las plataformas y del entorno inmediato en `urbanAdventure-AJM` para que se vean menos “bloques grises genéricos” y más como estructuras urbanas coherentes, respetando el estilo actual y sin cambiar la jugabilidad.

Rol:
Actúa como game artist + programmer en canvas 2D. No cambies físicas ni colisiones; solo dibujo y pequeños detalles visuales alrededor de las plataformas.

Tareas:

1) Plataformas diferenciadas por nivel
- En `Platform.draw(context)`:
  - Mantén el rectángulo base (hitbox), pero dibuja encima diferentes estilos según el nivel actual:
    - Nivel 1:
      - Plataformas tipo “azotea de edificio”:
        - Superficie con borde superior claro.
        - Patas o columnas sencillas debajo en algunos casos (1 o 2 soportes oscuros).
    - Nivel 2:
      - Plataformas con aspecto más industrial:
        - Añade líneas verticales y horizontales simulando vigas.
        - Colores algo más fríos (gris azulado).
    - Nivel 3:
      - Plataformas más “pesadas”:
        - Borde superior roto/irregular (dibujado con pequeños escalones).
        - Tonos algo más cálidos (gris con toque rojizo) para encajar con el cielo.
  - Usa el nivel actual desde Game (por ejemplo, `this.currentLevelIndex` o similar) para decidir el estilo visual, pero sin cambiar las dimensiones de colisión.

2) Detalles de entorno simples
- Añade una capa ligera de “mobiliario urbano” muy simple, dibujada en `Game.draw(context)` DESPUÉS del fondo y ANTES de las plataformas:
  - Por ejemplo:
    - Alguna señal rectangular sobre un poste.
    - Una barandilla en alguna plataforma (línea horizontal con soportes verticales).
    - Un par de focos/lámparas muy simples (círculo con halo tenue).
- Estas piezas deben ser puramente decorativas (no colisionables) y estar definidas por nivel con unos pocos objetos en un array, para que no ensucien mucho el código.

3) Coherencia y legibilidad
- Asegúrate de que:
  - El color de las plataformas contrasta siempre bien con el fondo y con el personaje.
  - Los detalles no interfieren con la lectura de juego (no pongas demasiadas líneas ni elementos que confundan con enemigos o cajas).
- Si introduces colores nuevos, define constantes para ellos (por ejemplo, PLATFORM_LEVEL1_COLOR, etc.) para mantener consistencia.

Restricciones:
- No cambies el tamaño ni la posición de las plataformas a nivel lógico (LEVEL_1, LEVEL_2, LEVEL_3 se mantienen).
- No añadas nuevas colisiones ni físicas.
- No toques Player, Enemy, Projectile ni HUD salvo que sea imprescindible para el dibujo de plataformas.

Salida:
Devuélveme el `main.js` actualizado (al menos `Platform.draw` y cualquier código nuevo de entorno en `Game.draw`), listo para pegar.


-----------------------------------------------------------------------------------------

Objetivo:
Dar más “juice” al PERSONAJE JUGADOR en `urbanAdventure-AJM` manteniendo el mismo hitbox y jugabilidad. Quiero que se sienta más vivo y responsivo con pequeñas animaciones y efectos, usando solo canvas.

Rol:
Actúa como game programmer + game artist. No cambies físicas, colisiones ni controles; solo animación y dibujo de Player y efectos asociados.

Tareas sobre Player en `main.js`:

1) Animación de idle (bobbing suave)
- Añade a Player una propiedad `idlePhase` (float).
- En `update(deltaTime)`:
  - Si el jugador está en el suelo y no se está moviendo horizontalmente (vx ≈ 0):
    - Incrementa `idlePhase` con el tiempo (por ejemplo, `idlePhase += deltaTime * 0.005`).
  - Si se mueve o está en el aire:
    - Suaviza `idlePhase` hacia 0.
- En `draw(context)`:
  - Aplica un pequeño desplazamiento vertical basado en `Math.sin(idlePhase)` de 1–2 píxeles solo para el dibujo (no para la colisión), para que el personaje haga un ligero “rebote” al estar quieto.

2) Estela de salto
- Crea una estructura sencilla para “ghosts” del jugador:
  - Por ejemplo, `this.jumpTrails = []`, donde cada elemento guarda:
    - x, y, width, height y opacidad.
- Cuando el jugador inicia un salto (en el momento en que se cambia la velocidad vertical para saltar):
  - Añade 1–2 “ghosts” a `jumpTrails` con la posición actual del jugador.
- En `Player.update(deltaTime)`:
  - Actualiza `jumpTrails` reduciendo poco a poco su opacidad y eliminando los que ya son casi transparentes.
- En `Player.draw(context)`:
  - Dibuja primero los ghosts con un color claro y baja opacidad (por ejemplo, el mismo color del jugador pero más transparente), ligeramente desplazados hacia abajo, para que parezca una estela.

3) Aura clara de power-up
- Cuando el jugador tenga un power-up de disparo rápido activo (usa la variable que ya exista para ello):
  - En `draw(context)`:
    - Dibuja un rectángulo o halo ligeramente más grande alrededor del personaje:
      - Borde de color amarillo/cian, con algo de transparencia.
      - Puedes hacerlo parpadear suavemente usando `Math.sin` y el tiempo global.
- Cuando no haya power-up:
  - No dibujes el aura.

4) Feedback al recibir daño (sin cambiar lógica de vidas)
- Si ya existe `isInvulnerable`/`invulnerableTimer`:
  - En `draw(context)`:
    - Mientras `isInvulnerable` sea true, haz que el personaje parpadee:
      - Por ejemplo, dibuja solo en frames alternos (`if (Math.floor(timer*20) % 2 === 0) { dibujar }`).
      - O alterna entre color normal y un color más claro.

Restricciones:
- No cambies `this.width`, `this.height`, `this.x` ni `this.y` a nivel de físicas; cualquier desplazamiento visual debe ser solo en el dibujo.
- No toques Enemy, Platform, Projectile ni HUD salvo que sea estrictamente necesario para estos efectos.
- Mantén el estilo de código y comentarios actual.

Salida:
Devuélveme `main.js` actualizado, en particular la clase Player (`constructor`, `update`, `draw` y cualquier nuevo método/propiedad), listo para pegar.


---------------------------------------------------------------------------------

El fondo actual de `urbanAdventure-AJM` ha quedado vistoso pero cansa un poco la vista: demasiado brillo en algunos edificios y demasiada sensación de movimiento/parpadeo.

Objetivo:
Suavizar el fondo para que sea agradable y legible durante partidas largas, manteniendo el estilo urbano nocturno y la sensación de profundidad.

Tareas sobre `main.js` (Game.draw y lo que uses para el skyline/parallax):

1) Reducir brillo y contraste de edificios cercanos
- Baja la luminosidad de las torres más claras:
  - Cambia los colores de los edificios amarillos muy brillantes por tonos más suaves (amarillo más apagado o gris cálido).
- Mantén buen contraste con plataformas y jugador, pero evita colores casi blancos en grandes superficies del fondo.

2) Suavizar parallax
- Si la capa lejana y la cercana usan multiplicadores tipo `cameraX * 0.3` y `cameraX * 0.6`:
  - Reduce un poco estos factores para que el movimiento del fondo sea más sutil.
  - Ejemplo: lejana `cameraX * 0.15`, cercana `cameraX * 0.4` (ajusta a ojo).
- El objetivo es que el jugador note profundidad, pero que el foco siga claramente en plataformas y personajes, sin marear.

3) Calmar el parpadeo de ventanas
- Aumenta los tiempos mínimos y máximos de cambio de estado de las ventanas animadas:
  - Si ahora cambian entre 1 y 4 segundos, súbelo a, por ejemplo, entre 3 y 8 segundos.
- Limita el número de “ventanas animadas”:
  - Haz que solo un pequeño porcentaje de columnas de ventanas tengan animación.
- Asegúrate de que no haya un patrón donde muchas ventanas cambien de golpe a la vez.

4) Verificación de legibilidad
- Comprueba que:
  - El HUD sigue siendo perfectamente legible sobre el cielo.
  - El jugador, enemigos, cajas y meta destacan por encima del fondo.
- Si hace falta, oscurece un poco más la zona del horizonte para que las plataformas se lean mejor.

Restricciones:
- No cambies nada de físicas, colisiones, niveles ni controles.
- No elimines el skyline ni el parallax; solo ajústalos para que sean más suaves.
- Mantén el estilo de código actual (constantes para colores, etc.).

Salida:
Devuélveme el `main.js` actualizado (al menos las partes de configuración de colores del fondo, parallax y animación de ventanas), listo para pegar.


-------------------------------------------------------------------------------------------


Quiero hacer un último ajuste artístico al skyline de `urbanAdventure-AJM` para que sea más limpio y profesional dentro del estilo minimalista actual.

Objetivo:
- Menos edificios en pantalla, más grandes y bien separados.
- Fondo claramente en segundo plano y jugabilidad (jugador, enemigos, plataformas, cajas) en primer plano.
- Paleta de colores coherente y reducida.

Tareas en `main.js` (zona de configuración y dibujo del skyline):

1) Reducir número de edificios visibles
- En la estructura que uses para los edificios de primer plano:
  - Limita la cantidad total a algo como 3–5 edificios grandes repartidos a lo largo del nivel.
  - Elimina/omite el resto de columnas/torres que ahora recargan el fondo.
- Asegúrate de que haya huecos claros entre edificios, no un muro continuo.

2) Ajustar alturas y anchos
- Para los edificios que queden en primer plano:
  - Varía altura y ancho de forma notable (por ejemplo, uno bajo y ancho, otro alto y estrecho, etc.).
  - Evita que ninguno tenga la misma altura que las plataformas donde está el jugador:
    - Máximo, que acaben un poco por debajo de la línea de plataformas principales.

3) Capas y prioridad visual
- Define explícitamente dos capas:
  - Capa lejana: edificios muy oscuros (casi negro), con pocos detalles o ninguno.
  - Capa cercana: los pocos edificios grandes que quedarán, en un marrón/gris suave más claro.
- Dibuja SIEMPRE en este orden:
  1) Cielo (gradiente).
  2) Edificios lejanos.
  3) Edificios cercanos.
  4) Plataformas, jugador, enemigos, cajas, meta.
- Revisa que el color de plataformas sea ligeramente más claro o con más contraste que los edificios cercanos, para que la mirada vaya a la jugabilidad.

4) Paleta de colores coherente
- Define constantes de color (si no existen) para:
  - SKY_COLOR_TOP / SKY_COLOR_BOTTOM.
  - BUILDING_FAR_COLOR.
  - BUILDING_NEAR_COLOR.
  - PLATFORM_COLOR.
- Usa estas constantes en lugar de valores sueltos, para evitar mezclas raras.

Restricciones:
- No cambies tamaño de canvas, físicas, colisiones, niveles ni cámara.
- No añadas edificios nuevos complejos; se trata de simplificar y equilibrar lo que ya hay.
- Mantén el rendimiento (pocos edificios, pocas operaciones).

Salida:
Devuélveme el `main.js` actualizado (al menos la parte donde se definen y dibujan los edificios), listo para pegar.


-------------------------------------------------------------------------------------------------

Objetivo:
Mejorar la PRESENTACIÓN de `urbanAdventure-AJM` para que se vea como un producto cuidado: HUD claro en la parte superior del juego y panel de controles profesional integrado, sin depender de scroll hacia abajo.

Rol:
Actúa como front-end dev + UI designer. No cambies la jugabilidad, solo la forma de presentar la información al jugador.

Tareas:

1) HUD superior unificado
- En `main.js`, en `Game.draw(context)`:
  - Revisa el código que pinta:
    - Vidas.
    - Power-up.
    - Nivel actual.
  - Asegúrate de que:
    - Están alineados de forma limpia en la parte superior del canvas, en una única banda HUD.
    - Usan una tipografía y tamaños consistentes.
    - El texto tiene fondo sutil (rectángulo semitransparente) para garantizar legibilidad sobre cualquier cielo.
  - Orden recomendado:
    - Esquina superior izquierda: “Vidas: X”.
    - Debajo o al lado: “Power-up: ...”.
    - Esquina superior derecha: “Nivel: Nivel X”.

2) Panel de controles dentro del canvas (overlay opcional)
- Añade una pequeña funcionalidad para mostrar/ocultar un **panel de controles** en overlay sobre el juego usando una tecla, por ejemplo `H` (de “Help”):
  - Cuando el jugador pulsa `H`:
    - Pausa la actualización del juego (como si fuera una pantalla de ayuda).
    - Dibuja un rectángulo grande semitransparente centrado en el canvas.
    - Dentro, lista los controles:
      - Movimiento.
      - Salto.
      - Disparo.
      - R y N.
    - Incluye un texto tipo “Pulsa H para volver al juego”.
  - Cuando vuelve a pulsar `H`, quita el overlay y reanuda la actualización normal.
- Mantén también la sección de controles en `index.html` para la documentación, pero el panel in-game será lo que vea el profesor sin hacer scroll.

3) Ajuste de la sección “Controles” en index.html
- En `index.html`, localiza la sección de controles actual.
- Haz que:
  - Sea compacta y clara, sin texto redundante.
  - Use el mismo orden de controles que el panel in-game.
- Asegúrate de que no hay contradicciones entre lo que dice ahí y lo que realmente hace el juego.

4) Detalles de estilo en `styles.css`
- Ajusta la sección de “Controles” para que:
  - Quede visible sin tener que hacer mucho scroll (por ejemplo, márgenes razonables).
  - Tenga un título claro y quizás un marco/sombra ligera acorde con el resto del sitio.
- No cambies el estilo general del título “Urban Adventure AJM”, que ya funciona bien.

Restricciones:
- No cambies teclas de control existentes; solo añade `H` para mostrar/ocultar ayuda.
- No rompas la lógica de pausa/game over/nivel completado; el overlay de ayuda debe convivir con eso:
  - Si el juego está en game over o nivel completado, `H` puede estar deshabilitado o simplemente no hacer nada.
- No añadas librerías ni imágenes externas.

Salida:
- Devuélveme:
  - `main.js` actualizado con el nuevo HUD unificado y overlay de ayuda.
  - `index.html` y `styles.css` actualizados para la sección de controles.
  - Un breve listado de cambios por archivo al final de tu respuesta.


------------------------------------------------------------------------------------------------

Objetivo:
Dar un último salto visual a `urbanAdventure-AJM` añadiendo:
1) Detalles de entorno: vegetación sencilla (árboles, arbustos) para romper tanta geometría rígida.
2) Un HUD más “de juego comercial”, con iconos y paneles, similar en espíritu a los ejemplos de juegos móviles (corazones/vidas, icono de energía, etc.), pero hecho solo con canvas y CSS, sin imágenes externas.

Rol:
Actúa como game artist + UI designer en canvas 2D. No cambies jugabilidad ni controles, solo entorno visual y HUD.

Tareas:

1) Vegetación y detalles urbanos simples
- En `main.js`, dentro de `Game.draw(context)`:
  - Después de dibujar el cielo y los edificios lejanos, pero ANTES de las plataformas, dibuja algunos elementos decorativos:
    - Árboles sencillos:
      - Tronco: rectángulo marrón oscuro.
      - Copa: 2–3 rectángulos o un path redondeado en verde oscuro.
    - Arbustos/bordes:
      - Rectángulos bajos verdes en primer plano.
  - Colócalos en posiciones fijas por nivel (usa arrays por nivel), pocos y bien espaciados para no recargar.
  - Asegúrate de que nunca tapen al jugador ni plataformas; son solo decoración de fondo.

2) HUD tipo “panel” con iconos geométricos
- Revisa la parte actual del HUD en `Game.draw(context)` (vidas, power-up, nivel).
- En vez de solo texto suelto:
  - Crea un panel superior semitransparente que ocupe todo el ancho del canvas, de poca altura.
  - Dentro del panel:
    - A la izquierda:
      - Dibuja un “icono de corazón” usando formas básicas (rectángulos + triángulos o un pequeño path) y al lado el texto `x Vidas`.
    - En el centro:
      - Muestra el texto de `Power-up` con un pequeño icono cuadrado o de rayo delante.
    - A la derecha:
      - Muestra el texto de `Nivel: Nivel X` dentro de una pequeña caja o “píldora” (rectángulo con esquinas redondeadas).
  - Usa colores acordes con el resto del juego (fondos oscuros, texto claro, acentos en neón).

3) Coherencia y legibilidad
- Asegúrate de que:
  - El panel HUD tiene suficiente opacidad para que el texto sea legible sobre cualquier cielo, pero deja ver un poco el fondo.
  - El tamaño de fuente y padding interno sean consistentes.
- Si ya existe texto de HUD anterior, sustitúyelo por este sistema de panel; no lo dupliques.

4) Sin romper nada
- No cambies:
  - Lógica de vidas, power-ups, niveles, game over ni controles.
- La vegetación y demás detalles NO deben tener colisiones ni afectar a la jugabilidad.
- No añadas imágenes externas; todos los iconos (corazón, rayo, etc.) deben ser formas dibujadas con canvas.

Salida:
Devuélveme `main.js` actualizado (en especial la parte de `Game.draw` y las estructuras de datos para elementos decorativos por nivel), y si tocas algo del CSS para el canvas o la página, también `styles.css`, completos y listos para pegar.

----------------------------------------------------------------------------------------------

Objetivo:
Mejorar dos cosas en `urbanAdventure-AJM`:
1) Vegetación/entorno: que los árboles y arbustos se vean más cuidados, aunque sigan siendo formas simples.
2) HUD: integrar en la parte superior del juego los textos de controles básicos (mover, saltar, disparar) en lugar de tenerlos sueltos abajo.

Rol:
Actúa como game artist + UI designer usando solo canvas y CSS, sin imágenes externas ni cambios en la jugabilidad.

Tareas en `main.js`:

1) Vegetación más cuidada (árboles y arbustos)
- Reemplaza el dibujo actual de árboles/arbustos por algo más trabajado, pero geométrico:
  - Árbol:
    - Tronco: rectángulo estrecho marrón.
    - Copa: 2–3 “bloques” escalonados o rectángulos con esquinas suavizadas simulando copa (por ejemplo, tres niveles de verde de más oscuro a más claro).
    - Opcional: una ligera sombra en el suelo (rectángulo muy oscuro con baja opacidad).
  - Arbusto:
    - Base: rectángulo bajo verde oscuro.
    - Encima: 2–3 rectángulos más pequeños y claros, desalineados, para dar volumen.
- Coloca pocos elementos pero bien definidos:
  - Usa arrays por nivel (por ejemplo `this.decorationTreesLevel1 = [...]`) con posiciones concretas.
  - Dibuja SIEMPRE por detrás de plataformas y jugador.
- Asegúrate de que la vegetación no tapa elementos jugables ni interfiere con la lectura.

2) HUD con controles integrados
- En `Game.draw(context)`, en la banda superior donde ya se muestran “Vidas”, “Power-up” y “Nivel”:
  - Mantén el panel superior (fondo semitransparente) o créalo si aún no está.
  - Dentro de este panel, organiza así:
    - IZQUIERDA:
      - Icono de corazón (formas simples) + texto `x Vidas`.
    - CENTRO:
      - Texto de `Power-up: ...` como ya está, con su pequeño icono si existe.
    - DERECHA ARRIBA:
      - `Nivel: Nivel X`.
    - DERECHA ABAJO (o en una fila inferior del mismo panel):
      - Pequeña línea de texto con los controles principales, por ejemplo:
        - `Controles: ←/→ mover · Espacio saltar · K disparar`
- De esta forma, al mirar el HUD el jugador y el profesor ven al instante:
  - Estado (vidas, power-up, nivel).
  - Controles básicos, sin necesidad de ir al panel inferior.

3) Limpiar textos duplicados
- Si actualmente se dibujan textos de controles en otra parte del canvas (por ejemplo abajo en zona de juego), elimínalos para no duplicar información.
- Mantén la sección “Controles” en `index.html` solo como documentación estática, pero que el HUD in‑game sea la referencia principal.

Restricciones:
- No cambies físicas, tamaños de plataformas, colisiones, niveles ni controles.
- No añadas imágenes ni librerías; todo debe ser canvas puro.
- Mantén el rendimiento: pocos árboles/arbustos y operaciones simples.

Salida:
Devuélveme `main.js` actualizado completo (especialmente:
- funciones de dibujo de vegetación
- y la parte de `Game.draw` donde se pinta el HUD),
listo para pegar.


------------------------------------------------------------------------------------------------


Quiero un último pulido visual serio en `urbanAdventure-AJM`, centrado en:
1) Skyline (edificios) y entorno urbano.
2) HUD superior con un recuadro de controles integrado, limpio y profesional.

Rol:
Actúa como game artist + UI designer en canvas 2D, respetando las restricciones: solo HTML/CSS/JS, sin imágenes externas ni cambios en la jugabilidad.

Tareas en `main.js`:

1) Paleta de edificios unificada (far / mid / near)
- Define TRES constantes de color para edificios:
  - `BUILDING_FAR_COLOR` (casi negro, muy oscuro).
  - `BUILDING_MID_COLOR` (gris azulado oscuro).
  - `BUILDING_NEAR_COLOR` (marrón/gris suave, pero todavía oscuro).
- Revisa TODO el código que dibuja edificios en los niveles:
  - Sustituye colores sueltos por estas constantes.
  - No uses tonos más claros que `BUILDING_NEAR_COLOR` para edificios.
- Asegúrate de que en todos los niveles:
  - Capa lejana usa solo `BUILDING_FAR_COLOR`.
  - Capa media usa solo `BUILDING_MID_COLOR`.
  - Capa cercana (los bloques grandes visibles) usa solo `BUILDING_NEAR_COLOR`.

2) Ajuste de alturas y silueta
- Revisa las alturas de los edificios cercanos:
  - Evita cortes bruscos contra el cielo:
    - Ningún edificio debe llegar pegado al borde superior del canvas.
    - Deja siempre un margen de cielo por encima.
  - Varía alturas de forma más suave (por ejemplo, escalonadas).
- Distribuye los edificios cercanos para que parezcan parte de un skyline:
  - 3–5 bloques por nivel, bien espaciados.
  - Alterna alturas y anchos, pero sin valores extremos.

3) Detalles urbanos simples que integren el entorno
- Añade algunos detalles usando formas muy simples:
  - En los edificios cercanos:
    - Bandas verticales de ventanas solo en algunos, no en todos.
  - En el “suelo”:
    - 1–2 farolas (poste + círculo amarillento con baja opacidad como luz).
    - 1–2 señales/barreras (rectángulos de color llamativo en el fondo o cerca del borde inferior).
- Estos detalles deben:
  - Usar la misma paleta (sin introducir colores chillones nuevos).
  - Estar claramente en segundo plano (detrás de plataformas y jugador).
  - No interferir con la lectura de gameplay.

4) HUD superior limpio + recuadro de controles
- En `Game.draw(context)`, rediseña el HUD superior para que:
  - Sea una banda oscura semitransparente en la parte superior del canvas.
  - Contenga, alineado, lo siguiente:
    - IZQUIERDA: icono de corazón + `x Vidas`.
    - CENTRO: texto de power-up (o “Sin power-up”).
    - DERECHA: “Nivel: Nivel X” dentro de una píldora o recuadro redondeado (como ya tienes, pero bien alineado).
- Añade dentro del HUD, en una segunda línea o pequeño recuadro a la derecha/inferior:
  - Un texto compacto de controles, por ejemplo:
    - `Controles: ←/→ mover · Espacio saltar · K disparar`
  - Este texto debe ir dentro de un rectángulo pequeño con fondo algo más claro, para separarlo visualmente.
- Quita cualquier texto de controles que se dibuje en otras zonas del canvas para no duplicar información.
- Mantén la sección “Controles” en `index.html` como documentación, pero el HUD debe verse profesional por sí mismo.

Restricciones:
- No cambies físicas, tamaño de hitboxes, posiciones de plataformas ni comportamiento de niveles.
- No cambies las teclas de control.
- No añadas imágenes ni librerías externas.
- Mantén el rendimiento: pocos edificios y pocos detalles extra.

Salida:
Devuélveme `main.js` actualizado completo (especialmente:
- constantes de colores de edificios,
- dibujo del skyline y detalles urbanos,
- y la función `Game.draw` con el nuevo HUD),
listo para pegar.


----------------------------------------------------------------------------------------

Objetivo:
Mejorar el aspecto del PERSONAJE, ENEMIGOS y CAJAS en `urbanAdventure-AJM` para que se vean más “diseñados” y humanos, manteniendo exactamente las mismas hitboxes y físicas (solo cambios de dibujo).

Rol:
Actúa como game artist + programmer en canvas 2D. No cambies lógica de movimiento, colisiones ni tamaños reales; solo el arte basado en rectángulos.

Tareas:

1) Personaje más humano (sin cambiar hitbox)
- En la clase Player (`draw(context)`):
  - Mantén `this.x`, `this.y`, `this.width`, `this.height` como caja de colisión.
  - Dentro de esa caja, dibuja un cuerpo más humanoide:
    - Piernas: dos rectángulos verticales separados, en un color ligeramente distinto al pantalón/zapatillas.
    - Torso: rectángulo central (sudadera/camiseta) con un par de detalles simples (franja, bolsillo).
    - Brazos:
      - Brazo que sostiene el arma visible y alineado con la pistola.
      - Brazo “trasero” insinuado con un rectángulo más corto.
    - Cabeza: como ahora, pero con un poco más de detalle (por ejemplo, línea de ojos completa y un pequeño degradado en el pelo azul).
  - Asegúrate de que el personaje sigue encajando dentro del rectángulo de colisión (no agrandes el hitbox).

2) Enemigos con forma más clara
- En la clase Enemy (`draw(context)`):
  - Rediseña el enemigo para que parezca un pequeño robot/dron más reconocible:
    - Cuerpo: rectángulo principal.
    - “Patas” o soporte: 2–3 rectángulos finos bajo el cuerpo.
    - “Cabeza” o módulo superior: pequeño rectángulo encima con un “ojo” rojo bien centrado.
    - Antenas o salientes laterales muy simples.
  - Usa una paleta coherente:
    - Cuerpo gris oscuro.
    - Detalles en un color de alerta (rojo / naranja).
  - Mantén el mismo ancho/alto de colisión que ahora.

3) Cajas de power-up más icónicas
- En la clase PowerUpBox (`draw(context)`):
  - Diferencia claramente los tipos:
    - `extraLife`:
      - Caja de color verde/azul.
      - Icono de cruz/corazón sencillo dentro.
    - `fastShot`:
      - Caja de color naranja/amarillo.
      - Icono de rayo dentro.
  - Dibuja la caja con:
    - Borde ligeramente más oscuro.
    - Pequeña sombra inferior (rectángulo oscuro con baja opacidad) para dar sensación de volumen.
  - Asegúrate de que siguen teniendo el mismo tamaño y posición de colisión.

4) Coherencia y limpieza
- No cambies:
  - El tamaño real de hitboxes de Player, Enemy ni PowerUpBox.
  - Ninguna constante de físicas (gravedad, velocidad, etc.).
- Todo desplazamiento extra debe ser solo visual dentro de `draw`.
- Mantén el estilo geométrico actual (rectángulos, sin sprites externos), pero con un poco más de detalle y volumen.

Salida:
Devuélveme `main.js` actualizado, especialmente los métodos `draw` de Player, Enemy y PowerUpBox, listo para pegar.


---------------------------------------------------------------------------------------

Quiero mejorar SOLO los EFECTOS VISUALES de disparo y power-ups en `urbanAdventure-AJM`, sin cambiar la jugabilidad. La idea es que:
- Disparo normal y disparo con power-up se vean claramente distintos.
- Al coger un power-up haya un efecto “wow” (anillo + partículas) pero sencillo, todo con canvas.

Rol:
Actúa como game artist + effects programmer en canvas 2D. No cambies físicas, daño ni tiempos de power-up; solo gráficos y partículas.

Tareas:

1) Diferenciar disparo normal vs disparo con power-up
- En `Projectile.draw(context)` y donde se cree el proyectil:
  - Disparo normal:
    - Mantén un tamaño moderado y color base (por ejemplo blanco/amarillo suave).
    - Estela simple (si ya existe).
  - Disparo con power-up activo (disparo rápido):
    - Cambia claramente:
      - Color principal (por ejemplo cian/neón).
      - Añade una estela doble: una principal y otra más tenue detrás.
      - Opcional: ligera vibración horizontal (pequeño offset alterno en X al dibujar).
    - Todo esto solo afecta al dibujo; la colisión sigue siendo la misma.

2) Efecto de activación al coger un power-up (anillo + partículas)
- Cuando el jugador recoge una caja de power-up:
  - Además de la lógica actual, dispara un efecto visual centrado en el jugador.
- Implementa:
  - Un anillo expansivo:
    - Representado como círculo o rectángulo redondeado alrededor del jugador.
    - Radio que aumenta rápido y alpha que disminuye hasta 0.
    - Color según el tipo de power-up (verde/azul para vida, amarillo/naranja para disparo rápido).
  - Un pequeño grupo de partículas:
    - 6–10 partículas que salen en arco hacia arriba (no en todas direcciones):
      - Velocidad con componente vertical positiva (suben y luego caen un poco).
      - Vida corta (0.3–0.6 s).
    - Colores coherentes con el power-up.
- Gestiona estas partículas en Game:
  - Añade arrays (por ejemplo `this.powerUpRings`, `this.powerUpParticles`).
  - Actualízalos en `Game.update(deltaTime)` (posición, vida, opacidad).
  - Dibuja en `Game.draw(context)`:
    - Después del fondo y edificios.
    - Por encima del jugador/enemigos o justo por debajo, según se vea mejor.

3) Efecto de “apagado” del power-up
- Cuando el power-up de disparo rápido se termina:
  - Crea un pequeño efecto sutil en el jugador:
    - Por ejemplo, un anillo que se contrae o se desvanece rápido.
    - O partículas pequeñas que caen hacia abajo (como chispas que se apagan).
- Este efecto debe ser breve y no molestar a la jugabilidad.

4) Coherencia y rendimiento
- No cambies:
  - Hitboxes de proyectiles.
  - Daño, velocidad ni cadencia real del disparo.
- Limita el número de partículas por evento para que el rendimiento se mantenga (pocas y vida corta).
- Usa constantes de color compartidas cuando sea posible, para mantener la paleta limpia.

Restricciones:
- No toques la lógica de niveles, controles ni HUD.
- No añadas imágenes ni librerías; todo debe ser canvas puro.
- Los cambios deben ser totalmente compatibles con el estado actual del juego.

Salida:
Devuélveme `main.js` actualizado, en particular:
- `Projectile` (creación y `draw`),
- la lógica de recogida/fin de power-ups,
- y las nuevas estructuras y funciones de partículas/anillos de power-up,
listo para pegar.


---------------------------------------------------------------------------------------

Quiero mejorar SOLO los ENEMIGOS en `urbanAdventure-AJM` para que:
- Tengan una silueta más clara de robot/dron.
- Tengan una micro-animación que los haga parecer “vivos”.
Todo sin cambiar hitbox ni comportamiento.

Rol:
Actúa como game artist + programmer en canvas 2D. Trabaja sobre la clase Enemy (sobre todo `draw` y, si hace falta, `update`).

Tareas:

1) Silueta de robot/dron más clara
- Mantén `this.x`, `this.y`, `this.width`, `this.height` como hitbox.
- Dentro de ese rectángulo, redibuja el enemigo como un pequeño robot:
  - Cuerpo principal: rectángulo central gris oscuro.
  - Cabeza/módulo superior: rectángulo más pequeño encima del cuerpo.
  - Ojo rojo:
    - Círculo o rectángulo centrado en la “cabeza”.
    - Borde más oscuro alrededor para que destaque.
  - Patas/soporte:
    - 2–3 rectángulos finos bajo el cuerpo, simulando patas metálicas.
  - Antenas:
    - Pequeños rectángulos o líneas finas en las esquinas superiores de la cabeza.

2) Micro-animación (idle) para que parezcan activos
- Añade a Enemy una propiedad de fase, por ejemplo `idlePhase`.
- En `Enemy.update(deltaTime)`:
  - Incrementa `idlePhase` con el tiempo (`idlePhase += deltaTime * 0.004` o similar).
- En `Enemy.draw(context)`:
  - Aplica una ligera oscilación vertical al dibujo (no al hitbox):
    - Calcula un offset `offsetY = Math.sin(idlePhase) * 2` (2 píxeles máximo).
    - Dibuja el enemigo en `this.y + offsetY`, pero NO cambies `this.y` real.
  - Opcional: haz que el ojo parpadee:
    - Usa `Math.sin(idlePhase)` o un contador para cambiar el brillo/tamaño del ojo cada cierto tiempo.

3) Feedback de impacto más claro (si no está ya)
- Si ya existe un estado de “impacto” o `hitFlashTimer`:
  - En `draw`, durante ese estado:
    - Cambia brevemente el color del cuerpo (por ejemplo a blanco/amarillo) antes de que desaparezca.
- Si no existe:
  - Añade un `hitFlashTimer` sencillo que se activa en la colisión con proyectil y se reduce en `update`.

Restricciones:
- No cambies el tamaño de la hitbox ni la forma en que se calcula la colisión con jugador/proyectiles.
- No alteres velocidades, patrones de movimiento ni daño.
- No toques Player, PowerUpBox, HUD ni otros elementos.

Salida:
Devuélveme la clase Enemy actualizada (constructor, `update`, `draw` y cualquier nueva propiedad como `idlePhase` o `hitFlashTimer`), lista para pegar en `main.js`.

------------------------------------------------------------------------------------------------------------

Quiero mejorar el COMPORTAMIENTO de los enemigos en `urbanAdventure-AJM` para que no solo sean estáticos, sino que puedan PERSEGUIR al jugador y atacarle, manteniendo el estilo actual y sin romper la jugabilidad básica.

Rol:
Actúa como game programmer. Trabaja sobre la clase Enemy y, si es necesario, toca mínimamente Game para pasarle la referencia del jugador, pero sin cambiar físicas globales ni hitboxes.

Tareas:

1) Dos modos de comportamiento: patrulla y persecución
- En la clase Enemy:
  - Añade un estado interno, por ejemplo `this.state = 'patrol' | 'chase'`.
  - Mantén el comportamiento actual como modo `patrol` (si ya se mueven; si no, basta con que se queden quietos).
- En `Enemy.update(deltaTime, player)`:
  - Calcula la distancia horizontal hasta el jugador: `dx = player.x - this.x`.
  - Si `Math.abs(dx)` es menor que un rango (por ejemplo 400 px) y la diferencia vertical no es enorme (por ejemplo `Math.abs(player.y - this.y) < 150`):
    - Cambia `this.state` a `'chase'`.
  - Si el jugador sale de ese rango, vuelve a `'patrol'`.

2) Movimiento de persecución sencillo
- Cuando `this.state === 'chase'`:
  - Haz que el enemigo se mueva hacia el jugador en horizontal:
    - Si `dx > 0` → mover a la derecha.
    - Si `dx < 0` → mover a la izquierda.
  - Usa una velocidad de persecución moderada (por ejemplo una constante `ENEMY_CHASE_SPEED`), menor que la velocidad máxima del jugador para que siempre se pueda escapar o reposicionarse.
- Cuando `this.state === 'patrol'`:
  - Mantén su comportamiento actual (quieto o patrullando según lo que ya tengas).

3) Ataque por contacto más claro
- El juego ya resta vida al jugador al contactar con un enemigo; mejora la sensación de ataque:
  - Cuando se detecte colisión jugador–enemigo y se aplique daño:
    - Aumenta brevemente la velocidad del enemigo hacia el jugador (pequeña “embestida” durante unos pocos frames), usando un `attackBoostTimer` si hace falta.
    - Activa un pequeño `hitFlashTimer` en el enemigo para que cambie de color muy breve al golpear.
- Asegúrate de que:
  - No se acumule daño varias veces en el mismo frame (respeta el sistema de invulnerabilidad del jugador si ya existe).

4) Integración con Game
- Ajusta la llamada a `enemy.update` desde Game para pasarle la referencia al jugador:
  - Por ejemplo: `enemy.update(deltaTime, this.player);`
- No cambies nada del sistema de niveles, HUD, power-ups ni controles.

Restricciones:
- No cambies los tamaños de hitbox de enemigos ni del jugador.
- No toques gravedad ni físicas globales.
- Mantén el rendimiento (cálculos sencillos por enemigo).

Salida:
Devuélveme la clase Enemy actualizada (constructor, `update`, `draw` si tocas el flash de impacto) y las partes de Game donde se llama a `enemy.update`, listas para pegar en `main.js`.


----------------------------------------------------------------------------------------------------------------------------

Contexto:
Estoy trabajando en `urbanAdventure-AJM`, un juego 2D de plataformas urbano hecho SOLO con HTML, CSS y JavaScript vanilla usando canvas. El proyecto ya tiene:
- 3 niveles con scroll horizontal.
- Jugador con movimiento, salto y disparo.
- Enemigos que hacen daño por contacto.
- Cajas de power-up (vida y disparo rápido).
- HUD con vidas, arma actual y nivel.

Stack y restricciones:
- Solo HTML, CSS y JS vanilla.
- No se pueden usar librerías ni assets externos (sprites, imágenes, etc.).
- No quiero romper lo que ya funciona; los cambios deben ser incrementales.

Rol:
Actúa como game programmer y game designer 2D con canvas. Respeta la arquitectura actual (`Player`, `Enemy`, `Projectile`, `PowerUpBox`, `Game`) y mejora el juego añadiendo nuevas MECÁNICAS, no solo cambios visuales.

Objetivo:
Quiero añadir, de forma ordenada y coherente:
1) Plataformas por las que el jugador pueda dejarse caer hacia abajo (drop-through).
2) Enemigos capaces de disparar al jugador.
3) Un sistema de vida con barra (0–100) en lugar de 3 vidas fijas.
4) Cajas con varios tipos de armas/buffos (no solo vida y disparo rápido), reflejadas en el HUD.

Tareas concretas:

1) Plataformas drop-through (bajar hacia abajo)
- En la definición de niveles:
  - Añade una forma de marcar qué plataformas son “atravesables hacia abajo”, por ejemplo una propiedad `canDropThrough: true`.
- En la lógica de colisión de Player con plataformas:
  - El jugador se apoya encima de estas plataformas como ahora.
  - Si el jugador está de pie sobre una plataforma `canDropThrough` y mantiene pulsada la tecla de abajo (ArrowDown o S) durante un breve instante:
    - Ignora temporalmente la colisión con esa plataforma concreta para que el jugador caiga a través.
  - No permitas atravesar el suelo base del nivel ni plataformas que no estén marcadas como drop-through.

2) Enemigos que disparan
- Extiende la clase `Enemy` para soportar enemigos tiradores sin romper los existentes:
  - Por ejemplo, propiedades: `canShoot: boolean`, `shootCooldown`, `projectileSpeed`, `detectionRange`.
- Comportamiento:
  - Si `canShoot` es true y el jugador está dentro de un rango horizontal razonable (por ejemplo 400 px) y en una franja vertical limitada:
    - Cada cierto tiempo (`shootCooldown`) el enemigo dispara un proyectil hacia la posición del jugador.
- Implementación de proyectiles enemigos:
  - Reutiliza la clase `Projectile` añadiendo una bandera `isEnemyProjectile` o crea una clase simple específica.
  - Los proyectiles enemigos:
    - Hacen daño al jugador al contacto (respetando su invulnerabilidad si ya existe).
    - No dañan a otros enemigos.
    - Se destruyen al salir de la pantalla o al colisionar.
  - Dibuja los proyectiles enemigos con un color y forma claramente distintos a los del jugador.

3) Sistema de vida con barra (0–100)
- Cambia el sistema de vidas del jugador:
  - En lugar de 3 vidas discretas, usa una variable `health` (por ejemplo de 0 a 100).
  - El daño por contacto con enemigos o proyectiles enemigos debe restar una cantidad fija (ej. 20 puntos) o configurable mediante constantes.
  - Si `health <= 0`, se dispara el mismo flujo de game over que ahora.
- HUD:
  - Sustituye el contador de vidas por una barra de vida:
    - Rectángulo de fondo (marco) + rectángulo interior proporcional a `health / maxHealth`.
    - Colores de la barra según porcentaje (verde >50, amarillo 20–50, rojo <20) si es razonable.
- Cajas de vida:
  - En lugar de sumar “+1 vida”, que aumenten la barra de vida en un porcentaje (ej. +30) sin superar el máximo.

4) Cajas con varias armas/buffos
- Extiende `PowerUpBox` para manejar varios tipos de power-up:
  - Por ejemplo: `type: 'health' | 'fastShot' | 'damageBoost' | 'shield'`.
- Comportamiento:
  - `health`:
    - Rellena parte de la barra de vida (como se ha definido arriba).
  - `fastShot`:
    - Reduce el tiempo entre disparos del jugador durante X segundos.
  - `damageBoost`:
    - Aumenta el daño que hace cada proyectil del jugador durante X segundos.
  - `shield`:
    - Reduce o anula el daño recibido durante X segundos (puedes reutilizar el estado de invulnerabilidad).
- HUD:
  - En el bloque central del HUD, muestra SIEMPRE el estado del arma/power-up:
    - “Arma: básica”
    - “Arma: disparo rápido (Xs)”
    - “Arma: daño extra (Xs)”
    - “Escudo activo (Xs)”
  - Gestiona los timers de cada buff en `Game.update` o en Player:
    - Al agotarse, vuelve al estado básico.
- Visual:
  - Cada tipo de caja debe tener color e icono propios (corazón, rayo, explosión, escudo) usando solo formas de canvas.
  - Mantén coherencia con la paleta actual.

Restricciones duras:
- No cambies tamaño del canvas ni estructura de archivos (`index.html`, `styles.css`, `main.js`, etc.).
- No introduzcas librerías ni assets externos (sprites, imágenes).
- No modifiques las teclas de control que ya existen (solo usar ArrowDown/S para drop-through si aún no están asignadas).
- No rehagas los niveles desde cero; solo ajusta lo mínimo si alguna mecánica nueva lo requiere.
- No rompas las mecánicas actuales de movimiento, salto, disparo básico, transición de niveles y HUD; todo debe seguir funcionando.

Salida esperada:
- Devuélveme `main.js` completo y actualizado con:
  - Cambios en `Player`, `Enemy`, `Projectile`, `PowerUpBox` y `Game` para soportar:
    - plataformas drop-through,
    - enemigos que disparan,
    - barra de vida,
    - y nuevos tipos de power-ups.
  - Cualquier constante nueva (por ejemplo `PLAYER_MAX_HEALTH`, `ENEMY_PROJECTILE_DAMAGE`, duraciones de buffs).
- Si necesitas modificar el HUD o estilos de la barra de vida, incluye también las versiones actualizadas de `index.html` y `styles.css`.


-----------------------------------------------------------------------------

Contexto:
Juego `urbanAdventure-AJM` en canvas. Player ya se mueve y salta sobre plataformas.

Rol:
Actúa como game programmer 2D.

Objetivo:
Permitir que el jugador pueda DEJARSE CAER hacia abajo desde ciertas plataformas “finas”, sin atravesar el suelo base ni todas las plataformas.

Tareas:
1) Marcar plataformas drop-through
- En la definición de niveles, añade una propiedad booleana `canDropThrough` a las plataformas que deben poder atravesarse hacia abajo.

2) Lógica en colisión con Player
- En la detección de colisión vertical del jugador con plataformas:
  - Si la plataforma NO tiene `canDropThrough`, funciona todo como ahora.
  - Si `canDropThrough === true`:
    - Comportamiento normal salvo cuando el jugador mantenga pulsada la tecla de abajo (ArrowDown o S).
    - Mientras el jugador está sobre esa plataforma y mantiene abajo:
      - Ignora temporalmente la colisión con ESA plataforma para que el jugador caiga.

3) Seguridad:
- No permitir que esta lógica afecte al suelo base ni a otras plataformas no marcadas.
- No cambiar físicas ni tamaño de hitbox del jugador.

Salida:
Devuélveme `main.js` actualizado:
- cómo se definen plataformas (con `canDropThrough`)
- y la parte de colisiones Player–plataforma con esta nueva lógica.


------------------------------------------------------------------------------------------

Contexto:
En `urbanAdventure-AJM` ya hay enemigos que dañan por contacto y existe clase Projectile.

Rol:
Actúa como game programmer 2D.

Objetivo:
Añadir ENEMIGOS TIRADORES que disparen proyectiles hacia el jugador dentro de un rango, usando el sistema actual de proyectiles.

Tareas:
1) Extender Enemy
- Añade propiedades a Enemy:
  - `canShoot` (boolean).
  - `shootCooldown` (ms entre disparos).
  - `timeSinceLastShot`.
  - `shootRange` (distancia horizontal máxima).
- En el constructor, permite configurar `canShoot` y parámetros vía datos del nivel.

2) Lógica de disparo
- En `Enemy.update(deltaTime, player, projectilesArray)`:
  - Si `canShoot` es false → comportamiento actual.
  - Si `canShoot` es true:
    - Calcula distancia horizontal al jugador.
    - Si `Math.abs(dx) <= shootRange` y el jugador está en una franja vertical razonable:
      - Incrementa `timeSinceLastShot`.
      - Si `timeSinceLastShot >= shootCooldown`:
        - Crea un nuevo proyectil que viaja desde el enemigo hacia el jugador:
          - Reutiliza Projectile con una bandera `isEnemyProjectile = true`.
        - Reinicia `timeSinceLastShot`.

3) Proyectiles enemigos
- En Projectile:
  - Añade `isEnemyProjectile`.
  - En las colisiones:
    - Si `isEnemyProjectile` → solo daña al jugador.
    - Si NO → solo daña a enemigos como ahora.
- Dibuja proyectiles enemigos con color distinto (por ejemplo cian).

4) Integración
- En Game:
  - Pasa referencia de `player` y del array global de proyectiles a `enemy.update`.

Restricciones:
- No cambiar hitbox de Enemy ni de Projectile.
- No modificar controles ni físicas generales.

Salida:
Devuélveme `main.js` actualizado:
- clase Enemy (constructor, update, draw si tocas color al disparar),
- clase Projectile,
- y la parte de Game que llama a `enemy.update`.


-------------------------------------------------------------------------------------------------------

Contexto:
En `urbanAdventure-AJM` las cajas ya dan vida o disparo rápido, y el HUD muestra el arma actual.

Rol:
Actúa como game programmer y diseñador de power-ups.

Objetivo:
Extender las CAJAS para soportar varios BUFFOS: vida, disparo rápido, daño extra y escudo temporal, y reflejarlos en el HUD.

Tareas:
1) Tipos de power-up
- En `PowerUpBox`, usa `type: 'health' | 'fastShot' | 'damageBoost' | 'shield'`.
- En los datos de nivel, asigna tipo a cada caja.

2) Efectos en Player / Game
- Añade en Player o Game:
  - `hasFastShot` + `fastShotTimer`.
  - `hasDamageBoost` + `damageBoostTimer`.
  - `hasShield` + `shieldTimer`.
- Al recoger caja:
  - `health`: suma X puntos a la barra de vida (sin pasar de máximo).
  - `fastShot`: activa `hasFastShot = true`, ajusta cadencia de disparo, pone `fastShotTimer`.
  - `damageBoost`: activa flag, hace que cada proyectil haga más daño a enemigos mientras dure el timer.
  - `shield`: activa flag, hace que el daño recibido sea 0 o reducido mientras dure.

3) Actualizar timers
- En `Game.update(deltaTime)` o Player.update:
  - Resta `deltaTime` a cada timer activo.
  - Al llegar a 0, desactiva el buff y devuelve parámetros básicos (cadencia, daño, defensa).

4) HUD
- En el bloque central del HUD:
  - Muestra:
    - “Arma: básica” (sin buffs).
    - “Arma: disparo rápido (Xs)”.
    - “Arma: daño extra (Xs)”.
    - “Escudo activo (Xs)” cuando corresponda.
- Asegúrate de redondear el tiempo visible (por ejemplo a un decimal).

5) Visual de cajas
- En `PowerUpBox.draw`:
  - Color e icono distintos por tipo:
    - health → azul/corazón.
    - fastShot → naranja/rayo.
    - damageBoost → rojo/explosión.
    - shield → verde/escudo.

Restricciones:
- No cambiar controles.
- No romper la lógica de power-ups ya existente; solo extenderla.

Salida:
Devuélveme `main.js` actualizado (Player, Game, PowerUpBox, cualquier constante nueva) listo para pegar.

----------------------------------------------------------------

Contexto:
En `urbanAdventure-AJM` ya tengo enemigos que se mueven y pueden disparar al jugador. Quiero enriquecer su COMPORTAMIENTO sin romper nada.

Rol:
Actúa como game programmer 2D en canvas. Toca solo Enemy, Game y, si hace falta, datos de niveles.

Objetivo:
Añadir DOS patrones de enemigo nuevos:
1) Enemigos que patrullan un tramo fijo.
2) Enemigos “torreta” que no se mueven, solo disparan cuando el jugador está en rango.

Tareas:

1) Tipos de comportamiento
- En Enemy, añade una propiedad `behavior` con posibles valores:
  - `'static'` (comportamiento actual básico).
  - `'patrol'`
  - `'turret'`
- En los datos de nivel, permite configurar `behavior` por enemigo.

2) Patrulla
- Para enemigos con `behavior === 'patrol'`:
  - Añade propiedades:
    - `patrolLeftX`, `patrolRightX` (límites de patrulla).
    - `patrolSpeed`.
  - En `update`:
    - Mueve al enemigo de izquierda a derecha entre esos límites.
    - Al llegar a un extremo, invierte la dirección.
  - No cambies la lógica de disparo/contacto; solo el movimiento horizontal.

3) Torreta
- Para enemigos con `behavior === 'turret'`:
  - No se mueven (ignora movimiento horizontal).
  - Solo disparan:
    - Usa `canShoot`, `shootRange` y `shootCooldown` ya existentes.
    - Solo si el jugador está más o menos a la misma altura (franja vertical pequeña) y dentro de `shootRange`.

4) Integración en niveles
- En LEVEL_1 / 2 / 3:
  - Marca explícitamente algunos enemigos como `behavior: 'patrol'` y otros `behavior: 'turret'`.
  - Para patrulla, define límites razonables (por ejemplo 2–3 plataformas de ancho).

Restricciones:
- No cambies hitboxes ni daño.
- No alteres controles del jugador.
- Mantén el comportamiento actual para enemigos sin `behavior` (trátalo como `'static'` por defecto).

Salida:
Devuélveme `main.js` actualizado:
- clase Enemy (constructor, update),
- y las definiciones de niveles donde se configuran `behavior` y límites de patrulla.


-----------------------------------------------------------------------------------------

Contexto:
`urbanAdventure-AJM` ya tiene 3 niveles completos, enemigos, power-ups, HUD y barra de vida. Quiero añadir una capa ligera de puntuación/recompensa que premie jugar bien sin romper nada.

Rol:
Actúa como game designer + programmer 2D.

Objetivo:
Añadir:
1) Coleccionables opcionales en los niveles (por ejemplo “chips de datos”).
2) Un sistema de combo sencillo por eliminar enemigos seguidos sin recibir daño.

Tareas:

1) Coleccionables de nivel
- Crea una clase simple `Collectible`:
  - Propiedades: `x`, `y`, `width`, `height`, `collected`.
  - Método `update` (si hace falta) y `draw`.
- En los datos de LEVEL_1 / 2 / 3:
  - Define unos pocos coleccionables en posiciones algo desafiantes pero justas.
- En Game:
  - Mantén un array `this.collectibles`.
  - En `update`:
    - Comprueba colisión jugador–collectible.
    - Al recoger:
      - Marca `collected = true`.
      - Suma 1 a un contador global `this.collectedCount` o por nivel.
  - En `draw`:
    - Dibuja solo los que no estén recogidos.
- HUD:
  - Muestra en la banda superior (quizá a la derecha del arma) algo tipo:
    - `Chips: X/Y` donde Y es el total por nivel.

2) Sistema de combo por eliminar enemigos
- En Game:
  - Añade:
    - `this.comboCount = 0;`
    - `this.comboTimer = 0;`
    - una constante `COMBO_RESET_TIME` (por ejemplo 3 segundos).
- Cada vez que un enemigo muere por un disparo del jugador:
  - Incrementa `comboCount`.
  - Resetea `comboTimer` al valor máximo.
- En `update(deltaTime)`:
  - Si `comboCount > 0`:
    - Reduce `comboTimer`.
    - Si `comboTimer <= 0`, resetea `comboCount = 0`.
- Al recibir daño el jugador:
  - Resetea inmediatamente `comboCount = 0` y `comboTimer = 0`.

3) Feedback visual del combo
- Cuando `comboCount >= 2`:
  - Muestra un pequeño texto en pantalla, por ejemplo cerca del jugador o en el HUD:
    - “Combo x2”, “Combo x3”, etc.
  - Haz que este texto:
    - Tenga una pequeña animación de aparecer/desvanecerse (usando alpha o tamaño).
- Opcional:
  - Podrías dar una pequeña recompensa visual extra al final de un nivel si el jugador ha alcanzado un combo alto o ha recogido todos los coleccionables, pero NO es obligatorio.

Restricciones:
- No cambies físicas, controles ni estructura de niveles.
- Los coleccionables no deben bloquear el camino ni ser necesarios para completar el nivel; son 100 % opcionales.
- Mantén el rendimiento: pocos coleccionables y lógica de combo sencilla.

Salida:
Devuélveme `main.js` actualizado con:
- Clase `Collectible`.
- Manejo de `this.collectibles`, `this.collectedCount`.
- Lógica y HUD para los coleccionables y el combo.
Incluye cualquier constante nueva que introduzcas.

------------------------------------------------------


Contexto:
En `urbanAdventure-AJM` los coleccionables son “chips” azules simples. Quiero que visualmente recuerden al logo del máster (cuadrado oscuro con símbolo claro en el centro), usando solo formas de canvas (sin cargar la imagen real).

Rol:
Actúa como game artist en canvas 2D.

Objetivo:
Rediseñar `Collectible.draw(context)` para que:
- Sea un cuadrado que recuerde al logo del máster.
- Tenga suficiente contraste con el fondo y las plataformas.
- Mantenga el mismo tamaño / hitbox.

Tareas:
1) Forma básica
- Dibuja un cuadrado base con:
  - Color de fondo azul/verde oscuro.
  - Borde algo más claro.

2) “Logo” interior estilizado
- Dentro del cuadrado:
  - Dibuja una forma simple que recuerde al logo:
    - Por ejemplo, un rectángulo blanco en forma de “L” o símbolo geométrico centrado.
- Usa 1–2 colores máximo para no recargar.

3) Animación ligera
- Mantén o añade una animación idle muy sutil:
  - Pequeño “bobbing” vertical de 1 píxel usando `Math.sin`.
  - O un pulso suave de brillo en el borde.
- Sin cambiar `x`/`y` reales de la colisión; solo offsets de dibujo.

Restricciones:
- No cambiar tamaño del collectible ni su hitbox.
- No usar imágenes externas ni fuentes especiales.
- No modificar la lógica de recogida (solo el dibujo).

Salida:
Devuélveme la implementación actualizada de `Collectible.draw` y cualquier constante de color nueva que introduzcas.


------------------------------------------------------------------------------------------

Contexto:
En `urbanAdventure-AJM` ya tengo movimiento, salto, disparos, enemigos y HUD. Quiero añadir “game juice” sin cambiar la jugabilidad.

Rol:
Actúa como game feel programmer 2D en canvas.

Objetivo:
Añadir:
1) Efecto de polvo/impacto al aterrizar desde cierta altura.
2) Pequeño shake de cámara al recibir daño fuerte o al matar un enemigo con combo alto.

Tareas:

1) Polvo al aterrizar
- En Player:
  - Detecta el momento en que el jugador pasa de estar en el aire a estar en el suelo:
    - Por ejemplo, si en el frame anterior `onGround === false` y ahora `onGround === true` y la velocidad vertical anterior era suficientemente alta.
  - En ese momento:
    - Crea varias partículas de “polvo” en la zona de los pies:
      - Clase simple `DustParticle` o array de objetos con `x, y, vx, vy, life, color, alpha`.
      - Vida corta (0.2–0.4 s), movimiento hacia los lados y arriba, se desvanecen.
- En Game:
  - Mantén un array `this.dustParticles`.
  - En `update(deltaTime)`:
    - Actualiza posición, vida y alpha de cada partícula.
    - Elimina las que hayan expirado.
  - En `draw(context)`:
    - Dibuja las partículas de polvo justo por encima del suelo/plataformas pero por debajo del jugador.

2) Shake de cámara
- En Game:
  - Añade propiedades:
    - `this.cameraShakeX = 0;`
    - `this.cameraShakeY = 0;`
    - `this.cameraShakeTimer = 0;`
  - Añade un método `triggerCameraShake(intensity, duration)` que:
    - Ponga `cameraShakeTimer = duration`.
    - Guarde `intensity`.
- En `update(deltaTime)`:
  - Si `cameraShakeTimer > 0`:
    - Reduce `cameraShakeTimer`.
    - Calcula un pequeño offset aleatorio:
      - `cameraShakeX = (Math.random() - 0.5) * intensity;`
      - `cameraShakeY = (Math.random() - 0.5) * intensity;`
  - Si `cameraShakeTimer <= 0`:
    - `cameraShakeX = cameraShakeY = 0;`
- En `draw(context)`:
  - Aplica el shake ANTES de dibujar el mundo:
    - `context.save();`
    - `context.translate(-this.cameraX + this.cameraShakeX, this.cameraShakeY);`
    - Dibuja mundo y entidades.
    - `context.restore();`
  - Asegúrate de no aplicar doble translate.

3) Cuándo disparar el shake
- Cuando el jugador reciba daño (vida baja):
  - Llama a `triggerCameraShake` con intensidad pequeña (por ejemplo 4 px) y duración corta (0.15 s).
- Opcional: cuando se consiga un combo alto (ej. `comboCount >= 3` y se mata un enemigo):
  - Llama con intensidad algo menor, para dar feedback positivo.

Restricciones:
- No cambiar físicas ni controles.
- No romper el sistema de cámara actual: todo el shake debe ser un offset pequeño adicional.
- Mantener las partículas ligeras (pocas, vida corta) para no afectar al rendimiento.

Salida:
Devuélveme `main.js` actualizado con:
- Clase/estructura de partículas de polvo.
- Propiedades y funciones de camera shake en Game.
- Los puntos del código donde se dispara cada efecto.

-----------------------------------------------------------------------------------------------------

Contexto:
En `urbanAdventure-AJM` tengo:
- 3 niveles con meta/puerta final.
- Coleccionables “chips” con contador en HUD.
- Sistema de muerte y reinicio de nivel.

Rol:
Actúa como game designer/programmer 2D.

Objetivo:
Añadir:
1) Una meta/puerta que reaccione a haber recogido TODOS los chips del nivel.
2) Un checkpoint visual donde reaparecer tras morir en niveles largos.

Tareas:

1) Meta condicionada a chips
- En Game o en los datos del nivel:
  - Mantén el número total de chips del nivel (`totalChipsLevel`).
- Comportamiento:
  - El jugador puede seguir completando el nivel como ahora SIN necesidad de recoger todos los chips (no hagas el juego injusto).
  - Pero si `collectedChips === totalChipsLevel`:
    - Al tocar la meta:
      - Muestra un mensaje especial (“Nivel completado al 100%” o similar).
      - Opcional: pequeño efecto visual en la puerta (color distinto, partículas).
- HUD:
  - Ya muestra `Chips: X/Y`; asegúrate de que `Y` es el total correcto por nivel.

2) Checkpoint
- Define una estructura `Checkpoint`:
  - Propiedades: `x`, `y`, `activated`.
  - Método `draw` con icono simple (por ejemplo, una bandera o pilar luminoso).
- En los datos de nivel:
  - Opcionalmente, añade uno o varios checkpoints con sus coordenadas.
- En Game:
  - Mantén:
    - `this.checkpoints` (array).
    - `this.activeCheckpoint` (null o referencia).
- Comportamiento:
  - Cuando el jugador colisione con un checkpoint:
    - Márcalo como `activated = true`.
    - Guarda su referencia en `activeCheckpoint`.
    - Muestra brevemente un mensaje o efecto visual.
  - Cuando el jugador muera:
    - Si `activeCheckpoint` existe:
      - Reaparece en `activeCheckpoint.x / y` con vida restaurada (o parte de ella), sin reiniciar todo el nivel.
    - Si NO hay checkpoint activado:
      - Comportamiento actual (reinicio desde el inicio).

3) Dibujo e integración
- Dibuja los checkpoints en el mundo con la cámara (coordenadas de mundo + translate).
- Cuando un checkpoint esté activado:
  - Dibuja una versión “iluminada” (otro color o brillo).
- Asegúrate de que checkpoints no bloquean el paso ni interfieren con plataformas.

Restricciones:
- No cambiar el tamaño del canvas ni la estructura de archivos.
- No hacer obligatorios los chips para completar el nivel (solo dar premio visual y quizá texto extra).
- No alterar controles ni físicas.

Salida:
Devuélveme `main.js` actualizado con:
- Clase/estructura `Checkpoint`.
- Manejo de `totalChipsLevel`, `collectedChips`, meta condicionada.
- Lógica de respawn en checkpoint al morir.
Y, si añades mensajes nuevos de nivel completado, indícame dónde se dibujan.

---------------------------------------------------------------------------------------------


Contexto:
En `urbanAdventure-AJM` ya tengo un personaje jugable (ahora se llamará KEVIN). Quiero añadir un segundo personaje BABA y un selector al iniciar partida para elegir entre KEVIN y BABA. Todo debe seguir siendo HTML/CSS/JS vanilla y canvas, sin imágenes externas (BABA también se dibuja con formas).

Rol:
Actúa como game programmer + game artist 2D.

Objetivo:
Añadir:
1) Dos “skins” de jugador: KEVIN (actual) y BABA (nuevo).
2) Una pantalla/menu de selección de personaje al empezar la partida o reiniciar desde el inicio.
3) Que la elección afecte solo a la apariencia (y, como mucho, a pequeños detalles de HUD), no a la jugabilidad básica.

Tareas:

1) Sistema de personaje seleccionado
- En Game (o en un módulo global):
  - Añade una propiedad `selectedCharacter` que pueda ser `'KEVIN'` o `'BABA'`.
- Cuando se crea el Player:
  - Pasa `selectedCharacter` al constructor:
    - `this.player = new Player(this, this.selectedCharacter);`
- En la clase Player:
  - Guarda `this.characterType = characterType` y úsalo en `draw(context)` para decidir cómo dibujar.

2) Dibujos de KEVIN y BABA
- Mantén el diseño actual como KEVIN:
  - Mismo estilo/cuerpo que ya tienes.
- Añade diseño para BABA:
  - Basado en la foto de referencia, pero simplificado a formas geométricas:
    - Sudadera oscura con un pequeño icono rojo en el pecho.
    - Pantalones oscuros.
    - Pelo más claro, barba ligera (línea en la cara).
  - Importante: NO uses la foto; solo inspírate para colores y formas.
- Ambos personajes:
  - Deben compartir la MISMA hitbox (`width`/`height`) y mismas físicas.

3) Pantalla de selección de personaje
- Añade un estado en Game, por ejemplo `this.state = 'characterSelect' | 'playing' | ...`.
- Al iniciar el juego (antes de crear el Player definitivo):
  - Estado inicial: `'characterSelect'`.
- En `update`:
  - Si `state === 'characterSelect'`, no actualices lógica de niveles, solo escucha input para la selección.
- En `draw`:
  - Si `state === 'characterSelect'`:
    - Dibuja un fondo sencillo (por ejemplo, el skyline oscurecido).
    - En el centro, muestra:
      - Una caja/columna con el sprite de KEVIN (dibujado con Player.draw en modo preview).
      - Otra con el sprite de BABA.
      - Nombres debajo: “KEVIN” y “BABA”.
    - Indica controles, por ejemplo:
      - Flecha izquierda/derecha para resaltar opción.
      - Enter / Espacio para confirmar.

4) Input de selección
- Usa teclado:
  - Izquierda/Derecha (o A/D) para mover un cursor o marco entre KEVIN y BABA.
  - Enter o Espacio para confirmar.
- Al confirmar:
  - Fija `this.selectedCharacter` al elegido.
  - Crea el Player con ese tipo.
  - Cambia `state` a `'playing'` y arranca el nivel 1 como hasta ahora.

5) Integración con reinicio de partida
- Si se reinicia todo el juego (desde menú principal o al terminar todos los niveles):
  - Vuelve al estado `'characterSelect'`.
- Si solo se reinicia nivel (`R`), mantén el personaje ya elegido.

Restricciones:
- No cambies físicas, controles ni tamaños de hitbox del jugador.
- No uses imágenes externas ni assets; KEVIN y BABA deben dibujarse con canvas (rectángulos, líneas, etc.).
- No rompas HUD ni mecánicas actuales; la única diferencia debe ser visual y, como mucho, el nombre mostrado.

Salida:
Devuélveme `main.js` actualizado con:
- Estado `characterSelect` en Game (update/draw/input).
- Constructor de Player adaptado a `characterType`.
- Lógica de selección de KEVIN/BABA.
Si necesitas tocar algo de `index.html` (por ejemplo, texto de instrucciones), inclúyelo también.

-----------------------------------------------------------------------------

Contexto:
En `urbanAdventure-AJM` ya tengo:
- Disparo básico del jugador.
- Buffs como disparo rápido y daño extra (lógica de daño/cadencia).
- HUD que muestra un texto con el arma actual.

Rol:
Actúa como game programmer + game artist 2D en canvas.

Objetivo:
Hacer que CADA estado de arma tenga un aspecto de proyectil y HUD claramente distinto, sin cambiar la jugabilidad (daño/cadencia se mantienen como están, solo mejoramos la presentación).

Tareas:

1) Estados de arma claros en código
- En Player o Game, define un enum/string para el arma actual:
  - `'basic'`, `'fastShot'`, `'damageBoost'` (y el estado sin arma especial).
- Asegúrate de que:
  - Los buffs ya existentes (disparo rápido, daño extra) ponen este estado correctamente.
  - Al terminar un buff, se vuelve a `'basic'`.

2) Proyectiles distintos según arma
- En el lugar donde se crea el Projectile del jugador:
  - Pasa el tipo de arma al proyectil (por ejemplo `weaponType`).
- En la clase Projectile (`draw(context)`):
  - Si es proyectil del jugador (`!isEnemyProjectile`):
    - `weaponType === 'basic'`:
      - Tamaño actual o ligeramente menor.
      - Color blanco o amarillo suave.
      - Estela simple (si ya existe).
    - `weaponType === 'fastShot'`:
      - Proyectil algo más largo/angosto (rectángulo horizontal).
      - Color cian/neón.
      - Doble estela: una principal y otra más tenue justo detrás.
    - `weaponType === 'damageBoost'`:
      - Proyectil un poco más grande.
      - Color base amarillo/anaranjado con borde rojo.
      - Pequeñas “chispas” alrededor (2–3 píxeles dibujados cerca).
- No cambies hitboxes ni velocidad; solo dibujo.

3) HUD por arma
- En el bloque central del HUD:
  - Muestra icono + texto según `weaponType`:
    - basic → icono de bala simple + “Arma: básica”.
    - fastShot → icono de rayo + “Arma: disparo rápido (Xs)” (usa el timer existente).
    - damageBoost → icono de explosión o bala gruesa + “Arma: daño extra (Xs)”.
- Los iconos deben ser formas canvas (pequeños rectángulos/triángulos) y compartir la paleta del juego.

Restricciones:
- No cambiar daño ni cadencia (eso ya está implementado).
- No modificar controles.
- No romper la compatibilidad con proyectiles enemigos (estos deben seguir viéndose como hasta ahora).

Salida:
Devuélveme `main.js` actualizado:
- Creación de proyectiles con `weaponType`.
- `Projectile.draw` adaptado a cada estado de arma.
- HUD central con icono + texto por arma.

-----------------------------------------------------------------------------------------

Contexto:
En `urbanAdventure-AJM` ya existe un buff de escudo (o quiero añadirlo) que reduce/anula daño temporalmente. Necesito que sea MUY visible cuando el escudo está activo.

Rol:
Actúa como game programmer + VFX artist 2D en canvas.

Objetivo:
1) Añadir un AURA de escudo alrededor del jugador cuando el buff está activo.
2) Dar feedback visual claro al bloquear un golpe con escudo.

Tareas:

1) Estado de escudo en Player
- Asegúrate de que Player (o Game) tiene:
  - `hasShield` (boolean).
  - `shieldTimer` (ms restantes).
- El buff de escudo (caja correspondiente) debe:
  - Poner `hasShield = true`.
  - Inicializar `shieldTimer` con la duración actual.
- En `update(deltaTime)`:
  - Reducir `shieldTimer` cuando `hasShield` sea true.
  - Al llegar a 0, poner `hasShield = false`.

2) Aura de escudo (dibujo)
- En `Player.draw(context)`:
  - Si `hasShield` es true:
    - Dibuja primero un rectángulo redondeado o un “marco” alrededor del jugador:
      - Un poco más grande que su hitbox.
      - Color verde/azul cian con alpha (transparencia) baja.
    - Haz que el aura pulse:
      - Usa un valor basado en tiempo (por ejemplo `Math.sin(globalTime * 0.005)`):
        - Para variar ligeramente el grosor del borde o la alpha.
- Asegúrate de que:
  - El aura no cambia la hitbox.
  - Solo es visual.

3) Bloqueo de daño con escudo
- En la lógica donde el jugador recibe daño (contacto con enemigo o proyectil enemigo):
  - Si `hasShield` es true:
    - O bien anula totalmente el daño.
    - O bien lo reduce (por ejemplo la mitad).
  - Además, dispara un pequeño efecto visual:
    - Llama a un método `triggerShieldHitEffect(x, y)`.

4) Efecto visual al bloquear
- Implementa un pequeño sistema de partículas para el escudo:
  - Array `this.shieldHitParticles` en Game.
  - `triggerShieldHitEffect(x, y)`:
    - Crea 6–10 partículas que:
      - Salen desde alrededor del jugador en direcciones radiales.
      - Usan colores del escudo (verde/azul).
      - Vida corta (0.2–0.4 s).
- En `update(deltaTime)`:
  - Actualiza estas partículas (posición, vida, alpha).
- En `draw(context)`:
  - Dibuja las partículas por encima del jugador o justo en la misma capa.

5) HUD para escudo
- En el HUD (bloque de arma o aparte):
  - Cuando `hasShield` sea true:
    - Muestra un indicador claro, por ejemplo:
      - Texto “Escudo activo (Xs)” junto al arma.
      - O un pequeño icono de escudo al lado de la barra de vida.
  - Usa el `shieldTimer` para mostrar el tiempo restante (redondeado).

Restricciones:
- No cambiar tamaños de hitbox ni físicas.
- No tocar lógica de otros buffs salvo para coexistir bien (por ejemplo, poder tener escudo + daño extra a la vez).
- No introducir imágenes externas.

Salida:
Devuélveme `main.js` actualizado:
- Estado y lógica de escudo (hasShield, shieldTimer).
- `Player.draw` con aura.
- Efecto de partículas de impacto de escudo.
- Ajustes en HUD para mostrar escudo activo.


-----------------------------------------------------------------------------------------------------

Contexto:
En `urbanAdventure-AJM` ya existe una clase Enemy con:
- Daño por contacto.
- Algunos pueden patrullar y/o disparar.
Quiero añadir VARIOS TIPOS de enemigo con estadísticas y patrones distintos, manteniendo la misma infraestructura (Enemy + datos de nivel).

Rol:
Actúa como game programmer 2D.

Objetivo:
Añadir al menos estos 3 tipos de enemigo:
- `basic`: el que ya tengo ahora.
- `tank`: más vida, lento, puede disparar.
- `fast`: menos vida, muy rápido, solo contacto (no dispara).
Y usar un campo `enemyType` en los datos de nivel para controlar su comportamiento.

Tareas:

1) Sistema de tipos en Enemy
- En la clase Enemy:
  - Añade una propiedad `enemyType` (string) con valores `'basic' | 'tank' | 'fast'` (y trata `undefined` como `'basic'`).
  - En el constructor, recibe `enemyType` desde los datos de nivel.

2) Stats por tipo
- Define constantes o lógica interna para cada tipo:
  - `basic`:
    - Vida actual (la que ya usas).
    - Velocidad actual.
    - Daño por contacto actual.
  - `tank`:
    - Vida multiplicada (por ejemplo x3 respecto a basic).
    - Velocidad horizontal menor (por ejemplo la mitad).
    - Puede tener el mismo daño por contacto o algo más alto.
  - `fast`:
    - Vida menor (por ejemplo la mitad de basic).
    - Velocidad horizontal mayor (por ejemplo x1.5 o x2).
    - Solo daño por contacto; `canShoot` debe ser false siempre.
- Ajusta el código para que Enemy use estos valores al inicializarse.

3) Comportamiento por tipo
- `basic`:
  - Comportamiento actual (patrulla/persecución según ya esté configurado).
- `tank`:
  - Mantén patrulla/persecución si están activados.
  - Si `canShoot` está configurado true en datos de nivel:
    - Dispara menos a menudo (shootCooldown más alto), pero sus balas pueden hacer más daño (usa una constante de daño de proyectil de tanque).
- `fast`:
  - Nunca dispara (forzar `canShoot = false`).
  - Movimiento:
    - Si ya tienes persecución, úsala con la nueva velocidad alta.
    - Si está en patrulla, que patrulle más tramo o más rápido.

4) Dibujo por tipo
- En `Enemy.draw(context)`:
  - Cambia ligeramente el aspecto según `enemyType`:
    - `basic`: igual que ahora.
    - `tank`:
      - Más ancho/alto visualmente DENTRO de la misma hitbox (no cambies colisión).
      - Color más oscuro y detalles de “blindaje” (líneas horizontales).
    - `fast`:
      - Más estrecho y “afilado”.
      - Color más vivo (por ejemplo rojo/anaranjado).
- Mantén la hitbox numérica igual que antes; solo cambia el relleno visual.

5) Integración en niveles
- En LEVEL_1 / LEVEL_2 / LEVEL_3:
  - Añade `enemyType` a algunos enemigos:
    - Deja varios como `basic`.
    - Marca algunos como `tank` (por ejemplo en zonas más avanzadas).
    - Marca otros como `fast` en tramos donde se note su velocidad.
  - Ajusta sus propiedades `canShoot`, `behavior` y rangos para que tenga sentido (por ejemplo, algunos tanks-torreta y algunos fast-persecución).

Restricciones:
- No cambies teclas de control ni físicas globales.
- No aumentes tanto la dificultad que el juego se vuelva imposible; los nuevos tipos deben sentirse más desafiantes, pero justos.
- No rompas la lógica ya existente de patrulla, persecución y disparo; solo extiéndela según `enemyType`.

Salida:
Devuélveme `main.js` actualizado con:
- Clase Enemy extendida (`enemyType`, stats y draw por tipo).
- Lógica de disparo y movimiento adaptada a cada tipo.
- Definiciones de niveles con algunos enemigos marcados como `basic`, `tank` y `fast`.

-------------------------------------------------

Contexto:
`urbanAdventure-AJM` ya tiene 3 niveles, meta final y (tras el cambio anterior) un mini‑boss en el último nivel. Al terminar el juego, ahora solo muestro un mensaje simple.

Rol:
Actúa como game UX designer/programmer 2D.

Objetivo:
Añadir una PANTALLA FINAL DE ESTADÍSTICAS cuando el jugador complete el juego (tras vencer al boss y llegar a la meta del nivel 3).

Tareas:

1) Estadísticas a registrar
- En Game, añade contadores globales (para toda la partida):
  - `totalDeaths`
  - `totalEnemiesDefeated`
  - `totalChipsCollected`
  - `maxComboAchieved`
  - `characterUsed` (KEVIN o BABA)
- Asegúrate de que:
  - `totalDeaths` se incrementa cada vez que el jugador muere.
  - `totalEnemiesDefeated` aumenta cuando un enemigo muere (incluye boss).
  - `totalChipsCollected` suma todos los niveles (puede ser suma de los ya existentes).
  - `maxComboAchieved` se actualiza cuando `comboCount` supera el máximo previo.
  - `characterUsed` se fija al seleccionar personaje.

2) Estado de “juego completado”
- Añade un estado en Game: `this.state = 'characterSelect' | 'playing' | 'gameOver' | 'gameCompleted'`.
- Cuando el jugador:
  - Haya derrotado al boss (flag true).
  - Y alcance la meta final del nivel 3:
    - Cambia `state` a `'gameCompleted'`.

3) Dibujo de la pantalla de estadísticas
- En `Game.draw(context)`:
  - Si `state === 'gameCompleted'`:
    - No dibujes el mundo jugable; dibuja una pantalla centrada:
      - Título: “Urban Adventure AJM – Estadísticas de la misión”.
      - Lista de estadísticas:
        - Personaje usado.
        - Tiempo total de juego (si tienes un timer global; si no, puedes omitir).
        - Total de muertes.
        - Enemigos derrotados (incluido boss).
        - Chips recogidos (X / total posible).
        - Combo máximo.
      - Mensaje extra si:
        - Todos los chips recogidos en los 3 niveles.
        - Cero muertes (por ejemplo “Run perfecta”).
    - Indica teclas:
      - “R – Volver a jugar desde nivel 1”.
      - “H o Esc – Volver al selector de personaje / menú principal”.

4) Input en estado gameCompleted
- En `update`:
  - Si `state === 'gameCompleted'`:
    - No actualices lógica del mundo.
    - Solo escucha teclas:
      - `R` → reinicia contadores y vuelve a jugar desde nivel 1 manteniendo personaje.
      - `H` o `Esc` → resetea contadores y vuelve al estado `characterSelect`.

Restricciones:
- No cambiar controles durante el juego normal.
- No reiniciar las estadísticas antes de mostrarlas (solo al pedir nueva partida).
- No alterar físicas ni niveles.

Salida:
Devuélveme `main.js` actualizado con:
- Nuevos contadores globales.
- Estado `gameCompleted`.
- Lógica de transición a esa pantalla al terminar el juego.
- Dibujo de la pantalla de estadísticas.

---------------------------------------------------------------------

Contexto:
En `urbanAdventure-AJM` ya tengo todo el juego completo (3 niveles, buffs, boss, estadísticas, selector de personaje KEVIN/BABA). Quiero añadir un selector de DIFICULTAD (Normal / Difícil) que solo cambie constantes, no mecánicas ni controles.

Rol:
Actúa como game designer/programmer 2D.

Objetivo:
Añadir un modo “Normal” y un modo “Difícil” que afecten:
- Vida inicial del jugador.
- Daño recibido.
- Duración de buffs.
- Quizá agresividad de enemigos (velocidad/disparo).

Tareas:

1) Sistema de dificultad
- En Game:
  - Añade `this.difficulty = 'NORMAL' | 'HARD'`.
- En la pantalla de selección (donde ya elijo KEVIN/BABA):
  - Añade un pequeño selector de dificultad:
    - Por ejemplo, con teclas:
      - Arriba/abajo para cambiar entre NORMAL y HARD.
      - Mostrar en pantalla qué está seleccionado.
  - Al confirmar personaje:
    - Guarda la dificultad elegida en `this.difficulty`.

2) Constantes por dificultad
- Define un objeto o funciones que devuelvan constantes según dificultad, por ejemplo:
  - `PLAYER_MAX_HEALTH_NORMAL / HARD`.
  - `DAMAGE_FROM_ENEMY_NORMAL / HARD`.
  - `BUFF_DURATION_FASTSHOT_NORMAL / HARD`, etc.
- Al iniciar partida (Game reset):
  - Usa `this.difficulty` para:
    - Fijar `player.maxHealth` y salud inicial.
    - Configurar daño de enemigos/proyectiles enemigos.
    - Configurar duración de buffs (fastShot, damageBoost, shield).

3) Ajustes sugeridos para HARD
- HARD:
  - Vida inicial menor (ej. 70 en vez de 100).
  - Daño recibido mayor (ej. x1.5).
  - Duración de buffs algo menor (ej. 70–80 % del tiempo de NORMAL).
  - Opcional: ligeros incrementos de velocidad o frecuencia de disparo de enemigos (no exagerar).
- NORMAL:
  - Igual que tus valores actuales, para no romper el balance que ya tienes.

4) HUD y estadísticas
- En HUD:
  - Muestra la dificultad actual en pequeño (por ejemplo: “Modo: Normal / Difícil”).
- En la pantalla final de estadísticas:
  - Incluye la dificultad usada en la partida.

Restricciones:
- No cambiar controles ni estructura de niveles.
- No hacer HARD imposible; solo un reto más alto usando constantes.
- No duplicar código de lógica; usa funciones/constantes parametrizadas por dificultad.

Salida:
Devuélveme `main.js` actualizado con:
- `this.difficulty`, selección en la pantalla inicial.
- Uso de dificultad en vida, daño y duración de buffs.
- HUD/estadísticas mostrando la dificultad.

-------------------------------------------------------------------------

Contexto:
`urbanAdventure-AJM` ya tiene 3 niveles, checkpoints, HUD completo y pantalla final de estadísticas. Quiero mejorar aún más la UX con tiempo por nivel y detalles visuales.

Rol:
Actúa como game UX programmer 2D.

Objetivo:
Añadir:
1) Cronómetro por nivel (visible en HUD y estadísticas).
2) Indicador visual claro del checkpoint activo.
3) Sombra simple bajo el jugador (y opcionalmente algunos enemigos) para dar profundidad.

Tareas:

1) Cronómetro por nivel
- En Game:
  - Añade `this.levelTime = 0;` (ms o segundos).
- En `update(deltaTime)` cuando `state === 'playing'`:
  - Suma a `levelTime` el tiempo transcurrido.
- Cuando cambias de nivel:
  - Guarda el tiempo del nivel actual en un array, por ejemplo `this.levelTimes[index] = this.levelTime`.
  - Resetea `this.levelTime = 0;` para el nuevo nivel.
- En HUD:
  - Muestra en la banda superior, quizá junto a “Nivel”:
    - Tiempo del nivel en formato mm:ss (o ss con un decimal).
- En pantalla final de estadísticas:
  - Muestra:
    - Tiempo por nivel.
    - Tiempo total (suma de `levelTimes`).

2) Indicador visual de checkpoint activo
- En la estructura `Checkpoint`:
  - Asegúrate de que tiene `activated`.
- En `Checkpoint.draw(context)`:
  - Si NO está activado:
    - Dibuja la base normal (pilar/bandera apagada).
  - Si `activated`:
    - Cambia color a uno brillante (neón).
    - Añade un halo suave alrededor (rectángulo/círculo semitransparente).
    - Opcional: pulso ligero con `Math.sin` para dar vida.
- Cuando el jugador active un checkpoint:
  - Marca correctamente `activated = true` para ese y, si quieres, desactiva los anteriores.

3) Sombra debajo del jugador (y enemigos)
- En Player:
  - En `draw(context)`:
    - Antes de dibujar el cuerpo:
      - Calcula una posición de “suelo” (por ejemplo `shadowY = this.y + this.height` o la plataforma donde está).
      - Dibuja un óvalo/rectángulo ancho y bajo justo debajo:
        - Color negro con baja opacidad.
        - Ligero blur simulado ampliando el óvalo.
- Para enemigos (opcional):
  - Reutiliza la misma idea en `Enemy.draw(context)`:
    - Un óvalo pequeño bajo sus pies.
- Asegúrate de:
  - No usar la sombra para colisiones; es puramente visual.

Restricciones:
- No cambiar físicas ni controles.
- No hacer que el cronómetro afecte a la jugabilidad (es informativo).
- Mantener el rendimiento: una sombra simple (no muchas operaciones extra).

Salida:
Devuélveme `main.js` actualizado:
- Gestión de `levelTime` y `levelTimes`.
- HUD con el cronómetro.
- Pantalla de estadísticas con tiempos.
- Dibujo de checkpoint activado.
- Sombra en `Player.draw` (y opcionalmente en Enemy).

--------------------------------------------------------------------------

Contexto:
En `urbanAdventure-AJM` ya tengo:
- Selector de personaje (KEVIN / BABA).
- 3 niveles, boss final y pantalla de estadísticas.
Quiero añadir una MICRO‑NARRATIVA ligera que dé personalidad a KEVIN y BABA, sin sistemas complejos.

Rol:
Actúa como game UX/game writer ligero, trabajando solo con texto y lógica de estados en JS/canvas.

Objetivo:
1) Mostrar una pequeña INTRO de historia al empezar partida, distinta según el personaje.
2) Añadir una o dos frases al FINAL (pantalla de estadísticas) que cierren esa mini historia en función del personaje y del rendimiento del jugador.

Tareas:

1) Estado de “intro de historia”
- En Game:
  - Añade un estado `this.state = 'characterSelect' | 'intro' | 'playing' | 'gameOver' | 'gameCompleted'` (adaptando si ya los tienes).
- Tras seleccionar personaje y dificultad:
  - En lugar de pasar directamente a `playing`, pasa a `state = 'intro'`.
  - Guarda el personaje elegido en `this.selectedCharacter`.

2) Contenido de la intro
- En `Game.draw(context)`:
  - Si `state === 'intro'`:
    - Dibuja un fondo sencillo (oscurece el skyline o usa un rectángulo negro semitransparente).
    - Muestra un recuadro central con texto corto, según personaje:
      - Si `selectedCharacter === 'KEVIN'`:
        - Algo en la línea de:
          - “KEVIN, un héroe urbano, debe cruzar la ciudad para entregar unos datos críticos al máster AI4Devs antes de que sea demasiado tarde.”
      - Si `selectedCharacter === 'BABA'`:
        - Algo en la línea de:
          - “BABA, un tipo paranoico obsesionado con iluminatis y reptilianos, cree que solo él puede evitar una conspiración usando los datos del máster AI4Devs.”
    - Bajo el texto, muestra:
      - “Pulsa Espacio o Enter para comenzar”.
- En `update`:
  - Si `state === 'intro'`:
    - Ignora lógica de juego.
    - Espera a que el jugador pulse Espacio/Enter.
    - Al hacerlo:
      - Inicializa nivel 1 como ahora.
      - Cambia `state` a `'playing'`.

3) Frases finales ligadas a estadísticas
- En la pantalla de `gameCompleted` (estadísticas):
  - Además de las stats que ya muestras, añade un bloque de texto final según personaje y desempeño:
    - Basado en:
      - `selectedCharacter` (KEVIN/BABA).
      - Si el jugador venció al mini‑boss (debe ser true para llegar aquí).
      - Datos como:
        - `totalChipsCollected` vs total posible.
        - `totalDeaths`.
  - Ejemplos de lógica:
    - Si KEVIN:
      - Y recogió todos los chips y pocas muertes:
        - Mensaje tipo:
          - “KEVIN consiguió entregar todos los datos al máster AI4Devs. La ciudad está a salvo… por ahora.”
      - Si muchas muertes o pocos chips:
        - “KEVIN llegó al máster AI4Devs con parte de los datos dañados. Quizá la próxima misión sea aún más dura.”
    - Si BABA:
      - Con muchos chips:
        - “BABA confirmó todas sus teorías sobre iluminatis y reptilianos. Nadie en AI4Devs volverá a dormir tranquilo.”
      - Con pocas recogidas / muchas muertes:
        - “BABA sigue convencido de la conspiración, pero sus pruebas son… cuestionables. Al menos la ciudad sigue en pie.”
- Mantén los textos breves (2–3 líneas por variante) y solo hechos con `fillText`.

4) Integración con controles existentes
- En estado `gameCompleted`:
  - Mantén las teclas que ya tengas para reiniciar o volver al selector.
- No cambies nada de `playing`, boss ni HUD durante la partida.

Restricciones:
- No crear sistemas de diálogo complejos; solo textos en intro y final.
- No usar fuentes externas; usa la tipografía actual.
- Mantener la longitud del texto razonable para que quepa dentro del canvas sin romper layout.

Salida:
Devuélveme `main.js` actualizado con:
- Nuevo estado `intro`.
- Lógica de transición `characterSelect -> intro -> playing`.
- Textos de intro/final por personaje integrados en `Game.draw`.

----------------------------------------------------------------------------------------

Contexto:
`urbanAdventure-AJM` ya está muy avanzado: skyline nocturno, plataformas, personajes, HUD, partículas, boss, etc. Todo en HTML/CSS/JS vanilla con canvas. Ahora quiero un ÚLTIMO PULIDO VISUAL fino, centrado en paleta de colores coherente y transiciones suaves (fundidos) entre escenas, sin tocar mecánicas.

Rol:
Actúa como principal game artist/programmer 2D orientado a “polish final”.

Objetivo:
1) Unificar y limpiar la PALETA de colores (fondo, edificios, plataformas, elementos jugables, HUD).
2) Añadir fundidos rápidos (fade in/out) al cambiar de nivel, empezar partida y entrar/salir del boss/pantalla final.

Tareas:

1) Paleta de colores unificada
- En `main.js`, define un objeto o conjunto de constantes de color, por ejemplo:
  - SKY_COLOR_TOP / SKY_COLOR_BOTTOM (noche azul/morada suave).
  - BUILDING_FAR_COLOR, BUILDING_MID_COLOR, BUILDING_NEAR_COLOR (oscuros, desaturados).
  - PLATFORM_COLOR_BASE, PLATFORM_OUTLINE_COLOR.
  - PLAYER_MAIN_COLOR, ENEMY_BASIC_COLOR, ENEMY_TANK_COLOR, ENEMY_FAST_COLOR, BOSS_COLOR.
  - POWERUP_HEALTH_COLOR, POWERUP_FASTSHOT_COLOR, POWERUP_DAMAGE_COLOR, POWERUP_SHIELD_COLOR.
  - HUD_BACKGROUND_COLOR, HUD_TEXT_COLOR, HUD_HIGHLIGHT_COLOR (neón del máster).
- Recorre el código de dibujo (Game.draw, Player.draw, Enemy.draw, Platform.draw, PowerUpBox.draw, Collectible.draw, etc.) y:
  - Sustituye valores de color “sueltos” (strings tipo `'#xxx'`, `rgb(...)`) por estas constantes.
  - Asegúrate de que:
    - Fondo y edificios usan solo la paleta de ciudad nocturna.
    - Elementos interactivos (jugador, enemigos, cajas, chips, checkpoint, meta) tienen siempre más contraste que el fondo.
- Ajusta tonos para que:
  - No haya blancos puros en el fondo (reservar blancos/brillos para HUD y proyectiles).
  - Los acentos de color (neón HUD, power-ups) sean coherentes entre sí.

2) Revisión rápida de contraste
- Verifica en código (o con comentarios) que:
  - Texto del HUD se dibuja SIEMPRE sobre un fondo oscuro (HUD_BACKGROUND_COLOR) para máxima legibilidad.
  - Las cajas y chips no comparten color exacto con plataformas o edificios.
- Si alguna combinación queda muy poco visible, ajusta la constante correspondiente.

3) Sistema de fundidos (fade in/out)
- En Game:
  - Añade propiedades:
    - `this.fadeAlpha = 0;`
    - `this.fadeDirection = 0;` // -1 apagando, 1 encendiendo, 0 sin fade
    - `this.fadeCallback = null;`
- Implementa un método `startFade(direction, duration, callback)`:
  - `direction`:
    - `1` = fade in desde negro (alpha 1 → 0).
    - `-1` = fade out hacia negro (alpha 0 → 1).
  - `duration` en ms.
  - `callback` opcional que se ejecuta cuando el fade termina (por ejemplo, para cambiar de nivel).
  - Maneja internamente un timer para interpolar `fadeAlpha` entre 0 y 1 según `direction` y `duration`.

4) Actualización y dibujo del fade
- En `update(deltaTime)`:
  - Si `fadeDirection !== 0`:
    - Actualiza el timer y `fadeAlpha`.
    - Cuando termine:
      - Fija `fadeAlpha` a 0 o 1 según el caso.
      - Llama a `fadeCallback` si existe.
      - Pone `fadeDirection = 0` y limpia `fadeCallback`.
- En `draw(context)`:
  - Después de dibujar TODO (mundo + HUD + overlays):
    - Si `fadeAlpha > 0`:
      - Dibuja un rectángulo negro de tamaño canvas con `globalAlpha = fadeAlpha`.
      - Restaura alpha al finalizar.

5) Dónde usar los fundidos
- Al pasar de:
  - Selector de personaje/dificultad → intro → inicio del Nivel 1:
    - Aplica un pequeño fade in desde negro al empezar a jugar.
- Al cambiar de nivel (Nivel 1 → 2, 2 → 3):
  - Cuando se completa el nivel:
    - Inicia un fade out corto (negro).
    - En el `callback` del fade out, cambia de nivel y luego lanza un fade in corto.
- Al entrar en fight del mini‑boss (si tienes una zona definida):
  - Opcionalmente, un brevísimo fade in/out muy suave o solo un oscurecido rápido para dar dramatismo.
- Al pasar a la pantalla de estadísticas finales:
  - Después de llegar a la meta final, un fade out y luego la pantalla de stats entra con fade in.

Restricciones:
- No cambiar mecánicas, físicas ni controles.
- No usar librerías ni imágenes externas; solo canvas y estos overlays de color.
- Mantener los fades rápidos (0.3–0.6 s) para no hacer el juego lento.
- Asegúrate de que el overlay de fade NO tapa permanentemente el HUD; solo mientras dura la transición.

Salida:
Devuélveme `main.js` actualizado con:
- Definición centralizada de la paleta de colores.
- Código de dibujo actualizado usando esas constantes.
- Implementación del sistema de fade (propiedades, `startFade`, actualización y dibujo).
- Lugares donde se llama al fade en cambios de estado/ nivel.

--------------------------------------------------------------------------------

Contexto:
Tengo `urbanAdventure-AJM`, un juego 2D de plataformas hecho SOLO con HTML, CSS y JavaScript vanilla usando canvas (sin imágenes, sprites ni librerías externas). El juego tiene 3 niveles, personajes, enemigos, HUD, buffs, boss y muchas mecánicas. Ahora necesito una AUDITORÍA VISUAL y MEJORA DE FONDOS/PALETA sin romper las restricciones del ejercicio del máster.

Rol:
Actúa como senior game artist y UX auditor especializado en juegos 2D minimalistas hechos con formas geométricas. Tu trabajo es revisar el proyecto actual y proponer mejoras concretas de ARTE VISUAL (no mecánicas) que maximicen el impacto dentro de las limitaciones técnicas.

Restricciones absolutas del ejercicio (NO ROMPER):
- Solo HTML, CSS y JavaScript vanilla.
- Solo canvas para dibujo (sin SVG complejo).
- NO se pueden usar imágenes externas, sprites, tilesets ni assets gráficos.
- NO librerías ni frameworks (ni para gráficos ni para nada).
- TODO debe dibujarse con formas básicas de canvas: rectángulos, círculos, líneas, paths, gradientes.

Objetivo:
Revisar y MEJORAR dramáticamente la presentación visual de los 3 niveles (fondos, paletas, atmósfera) y la coherencia visual general del juego, respetando TODAS las restricciones.

Tareas de auditoría y mejora:

1) REVISAR fondos actuales de los 3 niveles
- Analiza cómo están dibujados ahora:
  - Nivel 1: ¿qué colores de cielo, edificios, vegetación?
  - Nivel 2: ídem.
  - Nivel 3: ¿es rojo? ¿funciona bien o se ve forzado?
- Detecta problemas:
  - Paletas que no transmiten ambiente claro.
  - Colores que compiten con elementos jugables.
  - Falta de jerarquía visual (fondo vs foreground).
  - Monotonía: si los 3 niveles se ven muy parecidos.

2) PROPONER paleta y atmósfera por nivel
- Nivel 1 (intro urbana):
  - Debe sentirse como el inicio de una ciudad nocturna calmada pero tensa.
  - Propuesta:
    - Cielo: gradiente azul profundo a azul oscuro (noche).
    - Edificios lejanos: grises muy oscuros, desaturados.
    - Edificios medios: grises azulados.
    - Plataformas: tonos ligeramente más claros que edificios cercanos.
    - Vegetación: verdes oscuros con toques de amarillo (farolas).
    - Acentos: luces cálidas en ventanas (pequeños rectángulos amarillos en edificios lejanos).
  
- Nivel 2 (medio urbano):
  - Debe sentirse más denso, peligroso, quizá lluvia o niebla visual.
  - Propuesta:
    - Cielo: gradiente azul noche a violeta oscuro.
    - Edificios: más morados/azules profundos.
    - Plataformas: grises fríos con toques de neón cian.
    - Vegetación: menos presente, más industrial.
    - Acentos: algunas luces neón en edificios (rectángulos verticales cian/magenta).
    - Opcional: simular lluvia con líneas verticales finas semitransparentes que bajan (solo visual, no física).

- Nivel 3 (final, boss):
  - Debe sentirse climático, peligroso, quizá zona industrial o apocalíptica.
  - Propuesta:
    - Cielo: gradiente rojo oscuro a naranja/negro (como atardecer industrial o incendio lejano).
    - Edificios: siluetas negras o gris carbón con detalles rojos.
    - Plataformas: metálicas (grises con reflejos rojizos).
    - Vegetación: casi ninguna o quemada (marrones muy oscuros).
    - Acentos: luces rojas de alarma (rectángulos pequeños parpadeantes).
    - Opcional: pequeñas partículas de ceniza flotando (puntos blancos/grises que suben lento).

3) IMPLEMENTAR mejoras en código
- En `main.js`, para cada nivel (LEVEL_1, LEVEL_2, LEVEL_3):
  - Define constantes específicas de paleta por nivel, por ejemplo:
    - `LEVEL_1_PALETTE = { skyTop, skyBottom, buildingFar, buildingMid, buildingNear, platformBase, accent, ... }`
  - En `Game.draw(context)`:
    - Usa la paleta del nivel actual al dibujar cielo, edificios, plataformas.
- Añade efectos atmosféricos opcionales por nivel (sin romper rendimiento):
  - Nivel 2: líneas de lluvia (dibuja 20–30 líneas verticales finas que se actualizan cada frame).
  - Nivel 3: partículas de ceniza (array de 15–20 partículas pequeñas que flotan).

4) ASEGURAR jerarquía visual clara
- Revisa que en TODOS los niveles:
  - Fondo (cielo + edificios lejanos) es el más oscuro y desaturado.
  - Plataformas y estructuras jugables tienen más contraste.
  - Personaje, enemigos, cajas, chips destacan claramente sobre todo lo demás.
  - HUD siempre legible (fondo oscuro semitransparente).

5) COHERENCIA de estilo
- Asegúrate de que:
  - Los 3 niveles comparten el MISMO estilo de dibujo (mismos tipos de formas, grosores de línea, radios de esquinas).
  - La transición entre niveles se siente como progresión (calma → peligro → climax), no como 3 juegos distintos.
  - Todos los elementos usan la misma paleta limitada (por ejemplo, máximo 5–6 colores base + variaciones de luminosidad).

6) PEQUEÑOS TOQUES EXTRA (opcionales pero muy efectivos)
- Nivel 1:
  - Algunas ventanas de edificios "encendidas" (rectángulos amarillos pequeños, aleatorios pero fijos).
- Nivel 2:
  - Señales de neón parpadeantes en edificios (alternar entre dos colores cada segundo).
- Nivel 3:
  - Parpadeo sutil del cielo rojo (variar ligeramente la luminosidad con Math.sin para simular explosiones lejanas).

Restricciones de implementación:
- No cambiar mecánicas, controles, físicas ni estructura de niveles.
- No romper rendimiento: efectos atmosféricos deben ser livianos (pocas partículas, cálculos simples).
- No usar imágenes, SVG complejo ni librerías.

Salida esperada:
Devuélveme `main.js` actualizado con:
- Paletas específicas por nivel (constantes de color).
- Código de dibujo de fondos adaptado a cada paleta.
- Efectos atmosféricos opcionales implementados (lluvia Nivel 2, ceniza Nivel 3).
- Cualquier ajuste necesario en Player/Enemy/PowerUpBox para asegurar contraste con los nuevos fondos.
Y un breve resumen de cambios visuales por nivel al final de tu respuesta.

--------------------------------------------------------------------------------------

Contexto:
En `urbanAdventure-AJM` ya tengo varios tipos de enemigo (`basic`, `tank`, `fast`, torretas, boss). Ahora se diferencian sobre todo por color y vida/velocidad, pero VISUALMENTE se parecen demasiado.

Rol:
Actúa como game artist + enemy designer en un juego 2D minimalista (solo rectángulos y formas simples en canvas).

Objetivo:
Rediseñar la APARIENCIA de cada tipo de enemigo para que:
- Se distingan claramente por SILUETA, no solo por color.
- Se pueda reconocer su tipo de un vistazo incluso en blanco y negro.
- Mantengan las mismas hitboxes y mecánicas (no cambiar colisiones ni comportamiento).

Tareas:

1) Mantener datos actuales
- NO cambies:
  - `enemyType` existentes (`basic`, `tank`, `fast`, `turret`, `boss` si lo hay).
  - Vida, daño, velocidad, patrones de ataque.
  - Tamaño de las hitboxes (width/height usados para colisión).
- Solo modifica el interior del método `Enemy.draw(context)` y, si hace falta, pequeñas variables de “offset” de dibujo.

2) Silueta para cada tipo
- `basic`:
  - Forma estándar de referencia.
  - Cuerpo rectangular simple, tamaño actual.
  - Piernas/pies mínimos para indicar que camina.
- `tank`:
  - Más ancho y “pesado” visualmente (relleno dentro de la misma hitbox).
  - Base tipo oruga o patas gruesas (2–3 rectángulos muy anchos abajo).
  - Parte superior con “torreta” cuadrada.
- `fast`:
  - Más alto y estrecho.
  - Piernas largas (rectángulos verticales finos).
  - Cabeza más pequeña, ligeramente inclinada hacia delante (sensación de velocidad).
- `turret`:
  - Base fija ancha y baja (rectángulo tipo pedestal).
  - Cañón claramente diferenciado (rectángulo alargado que sobresale hacia el jugador).
  - Opcional: pequeñas “patitas” laterales para anclar al suelo.
- `boss`:
  - Más grande dentro de su caja.
  - Varias secciones apiladas (por ejemplo, cuerpo + cabeza + “corona” o antenas).
  - Ojos/luces múltiples para que se note su importancia.

3) Coherencia con la paleta actual
- Usa la paleta fría urbana (grises azulados) como base:
  - `basic`: gris azulado medio.
  - `tank`: más oscuro con detalles claros.
  - `fast`: cuerpo algo más claro pero con detalles vivos ( rojo/orange para zonas de peligro).
  - `turret`: base igual que plataformas, cañón en color de alerta.
  - `boss`: mezcla de tonos con luces rojas para destacar.
- Mantén colores de proyectiles como están.

4) Readabilidad
- Asegúrate de que:
  - Incluso si se desatura la pantalla (todo en escala de grises), se puede distinguir tipo de enemigo solo por forma.
  - Los puntos de peligro (por ejemplo, cañón de torreta, ojo del enemigo que dispara) tienen color/acento consistente.

Restricciones:
- No modificar tamaño de hitboxes ni posiciones de spawn.
- No cambiar la lógica de movimiento/ataque, solo su DIBUJO.
- No añadir imágenes externas ni usar nada que no sea canvas básico.

Salida:
Devuélveme `main.js` con:
- `Enemy.draw(context)` actualizado para cada `enemyType` con nuevas siluetas.
- Comentarios breves indicando cómo distinguir visualmente cada tipo.

---------------------------------------------------------------------------

Contexto:
En `urbanAdventure-AJM` ahora, tras elegir personaje/dificultad, aparece directamente una pantalla de texto (intro) dentro del canvas, pero no hay un menú principal claro con “Start”.

Rol:
Actúa como game UX designer/programmer 2D.

Objetivo:
1) Ajustar la pantalla de INTRO para que el texto quede centrado y bien maquetado.
2) Añadir un MENÚ PRINCIPAL sencillo con:
   - Título del juego.
   - Opciones: “Start” (jugar) y “Controles” (opcional).
   - Flujo: Menú → Selector personaje/dificultad → Intro → Nivel 1.

Tareas:

1) Estados de juego
- En Game, asegúrate de tener estados claros:
  - `'mainMenu'`, `'characterSelect'`, `'intro'`, `'playing'`, `'gameOver'`, `'gameCompleted'`.
- Estado inicial al cargar la página: `'mainMenu'`.

2) Menú principal
- En `Game.draw(context)`:
  - Si `state === 'mainMenu'`:
    - Dibuja el fondo oscuro del canvas


---------------------------------------------------------------------------

Contexto:
En `urbanAdventure-AJM` ya tengo varios estados (mainMenu, characterSelect, intro, playing, gameOver, gameCompleted). Durante la partida (state === 'playing') NO puedo:
- Pausar.
- Volver al menú principal sin recargar la página.

Rol:
Actúa como game UX programmer 2D.

Objetivo:
Añadir un sistema de PAUSA accesible durante la partida:
- Tecla Esc (o P) abre un menú de pausa.
- Opciones básicas: Reanudar, Reiniciar nivel, Volver al menú principal.

Tareas:

1) Nuevo estado 'paused'
- En Game, añade el estado `'paused'`.
- Durante `state === 'paused'`:
  - No se actualiza la lógica de juego (ni físicas, ni enemigos, ni timers).
  - Solo se dibuja el mundo congelado + overlay de pausa + menú.

2) Entrada a pausa desde 'playing'
- En el manejador de teclado:
  - Si `state === 'playing'` y el jugador pulsa Esc (o P):
    - Cambia `state` a `'paused'`.

3) Menú de pausa (overlay)
- En `Game.draw(context)`:
  - Si `state === 'paused'`:
    - Dibuja primero la escena tal como estaba en el frame anterior (puedes reutilizar el último frame dibujando el mundo igual que en 'playing').
    - Encima, dibuja un rectángulo semitransparente cubriendo el canvas.
    - En el centro, dibuja un recuadro con tres opciones:
      - “Reanudar”.
      - “Reiniciar nivel”.
      - “Volver al menú principal”.
- Manejo de input en pausa:
  - Permite moverte por las opciones con ↑/↓ o W/S.
  - Enter o Espacio confirma la opción seleccionada.

4) Acciones del menú de pausa
- Reanudar:
  - Cambia `state` de `'paused'` a `'playing'`.
  - Mantén todos los contadores (vida, tiempo de nivel, etc.).
- Reiniciar nivel:
  - Resetea el nivel actual como ya haces con la tecla R (usa la misma función).
  - Cambia `state` a `'playing'`.
- Volver al menú principal:
  - Resetea el juego a estado inicial:
    - Limpia enemigos actuales, partículas, timers, etc.
    - Vuelve a `state = 'mainMenu'`.
    - Mantén (si quieres) la última dificultad/selección para mostrarlas como valor por defecto.

Restricciones:
- No cambiar controles básicos de movimiento ni disparo.
- No romper el flujo actual mainMenu → characterSelect → intro → playing.
- No añadir librerías ni imágenes.

Salida:
Devuélveme `main.js` con:
- Estado `'paused'` implementado.
- Manejo de Esc/P para entrar/salir de pausa.
- Menú de pausa dibujado y funcional.
Añade en el HUD superior, en la banda donde ya se muestran controles, una pequeña indicación:
- Texto: “Esc: Pausa”.
- Colocado a la derecha del bloque de controles actuales.

No cambies estilos principales del HUD, solo añade esta línea de texto.

--------------------------------------------------------------------------------------

Contexto:
Quiero mejorar el HUD superior de `Urban Adventure` tomando como referencia juegos donde, arriba a la izquierda, se ve:
- Un retrato/mini icono del personaje.
- Su nombre.
- Vida actual (la barra verde que ya tengo) y otros datos.

Todo debe seguir las normas del máster: solo HTML/CSS/JS y canvas, sin imágenes externas.

Rol:
Actúa como game UI/artist minimalista en 2D.

Objetivo:
Rediseñar el HUD superior IZQUIERDO para que muestre un bloque compacto con:
- Mini icono de KEVIN/BABA.
- Nombre del personaje.
- Barra de vida actual (reutilizando la que ya existe).
De forma parecida al ejemplo que tengo (retrato + HP), pero en estilo simple geométrico.

Tareas en `main.js`:

1) Bloque HUD de personaje
- En `Game.draw(context)`, donde ahora se dibuja la vida:
  - Agrupa en un solo bloque en la esquina superior izquierda:
    - Un recuadro para el icono del personaje:
      - Pequeño rectángulo / “mini sprite” dibujado con las mismas formas que el personaje, pero simplificado.
      - Cambia según `selectedCharacter` (KEVIN/BABA).
    - A la derecha del icono:
      - Texto con el nombre del personaje (“KEVIN” o “BABA”).
      - Debajo, la barra de vida actual (verde sobre fondo oscuro) que ya usa `currentHealth` / `maxHealth`.
- Asegúrate de que todo ese bloque:
  - Está alineado bien con el margen izquierdo y superior del canvas.
  - No se solapa con el resto del HUD (chips, nivel, modo, tiempo).

2) Estilo visual
- Usa la paleta actual:
  - Marco del icono y texto en cian.
  - Fondo del bloque en azul oscuro semitransparente si hace falta para legibilidad.
- Mantén la misma barra de vida (mismo tamaño o muy parecido), pero integrada dentro del bloque (no perdida arriba suelta).

3) Compatibilidad
- No cambies la lógica de vida; solo lees los mismos valores que ya usas.
- No muevas otros elementos del HUD más de lo necesario; solo ajusta su X si hace falta para que no choquen con el nuevo bloque de personaje.

Restricciones:
- No usar imágenes ni sprites externos: el icono del personaje debe ser dibujo canvas simple.
- No modificar controles, físicas ni niveles.
- No tocar el menú principal ni otras pantallas.

Salida:
Devuélveme `main.js` con:
- El nuevo bloque HUD de personaje (icono + nombre + barra de vida) arriba a la izquierda.
- El resto del HUD adaptado si hace falta para que todo quede limpio.

--------------------------------------------------------------------------------

Contexto:
Ya tengo el archivo de música preparado en `assets/music/main-theme.mp3`.
Quiero integrarlo en el juego para que suene de fondo durante la partida.

Rol:
Actúa como game audio programmer.

Objetivo:
Implementar música de fondo que:
- Empiece cuando el jugador pulse START o entre al selector de personaje.
- Se reproduzca en loop.
- Se pueda activar/desactivar con la tecla M.
- Se pause automáticamente cuando el juego esté en pausa.

Tareas:

1) Crear el objeto Audio en main.js
- Al inicio del código (donde declaras variables globales), añade:
const bgMusic = new Audio('assets/music/main-theme.mp3');
bgMusic.loop = true;
bgMusic.volume = 0.3;

text

2) Reproducir al pulsar START
- Cuando el estado cambie de `mainMenu` a `characterSelect` o `playing`:
- Llama a: `bgMusic.play().catch(e => console.log('Audio bloqueado:', e));`
- Solo debe intentar reproducirse UNA vez; no reiniciar en cada cambio de pantalla.

3) Control con tecla M
- Añade detección de la tecla M:
- Si la música está en pausa: `bgMusic.play()`
- Si está sonando: `bgMusic.pause()`
- Muestra en el HUD (esquina superior derecha, por ejemplo) un pequeño texto:
- "🔊 M: ON" si está sonando.
- "🔇 M: OFF" si está pausada.

4) Pausa/reanudación automática
- Cuando `state === 'paused'`:
- Pausa la música: `bgMusic.pause()`
- Al reanudar (`state === 'playing'` de nuevo):
- Reanuda: `bgMusic.play()`

5) Manejo de errores
- Si el navegador bloquea el autoplay:
- Muestra un pequeño mensaje temporal: "Pulsa cualquier tecla para activar audio"
- Al primer input (tecla/clic), intenta `bgMusic.play()` de nuevo.

Restricciones:
- No usar librerías externas.
- No cambiar controles principales (mover, saltar, disparar).
- La música debe ser sutil (volumen 0.3 o similar).

Salida:
Devuélveme `main.js` con:
- Audio creado y configurado.
- Reproducción al pulsar START.
- Control con tecla M visible en HUD.
- Pausa/reanudación automática.

--------------------------------------------------------------------------------------
Auditoria Codigo-

PRIORIDAD: REFACTOR PASO 1 – SOLO LIMPIEZA SEGURA

Objetivo: Mejorar la calidad interna y la legibilidad del código, SIN CAMBIAR el comportamiento del juego, ni dividir aún en módulos, ni alterar el flujo de jugabilidad del ejercicio.

Enfoque:
- No debes modificar físicas, lógica principal del juego, ni añadir nuevos sistemas grandes.
- No cambies nombres de estados, ni estructura de archivos (todo sigue en main.js de momento).
- Después de cada cambio asegúrate de que el juego se comporta igual (los mismos tests visuales y de controles deben seguir funcionando).

Tareas para esta primera ronda:
1. Extrae pequeñas funciones helpers para colisiones AABB y lógica repetida, siempre dejando los nombres y argumentos claros.
2. Trocea ligeramente las funciones más largas (`Game.update`, `Game.draw`), agrupando bloques lógicos en funciones privadas internas (por ejemplo: `updatePlayer`, `updateEnemies`, `drawHUD`, etc.), manteniendo la llamada principal igual.
3. Extrae magic numbers usados en lógica y draw (colores, anchos, parámetros de física) a un bloque de constantes en la cabecera, con nombres suficientemente descriptivos (sin romper referencias).
4. Limpia comentarios redundantes u obsoletos (“TODO:”, duplicados, comentarios que repiten el código), pero deja los realmente útiles y añade un par de aclaraciones cuando el porqué no sea obvio.
5. Estandariza nombres de variables para que sean claros y consistentes (solo los más confusos, sin hacer refactor masivo de nombres).

RESTRICCIONES DURAS:
- Nunca cambies la estructura del game loop ni los nombres de estados.
- No modifiques cómo se inicializan ni se seleccionan los niveles.
- No alteres físicas, IA, ni interacción usuario-juego.
- No metas nuevos archivos, ni rompas la compatibilidad con el código del ejercicio.
- Haz commit o guarda una copia después de cada grupo de cambios para poder revertir si algo se rompe.

ENTREGA ESPERADA:
- El bloque de helpers nuevos.
- Las funciones largas partidas en helpers, mostrando antes y después.
- Constantes extraídas y cómo las has usado.
- Lista (breve) de nombres de variable mejorados y comentario.
- Explicación si has tocado algo por “acoplamiento difícil” o dependencias, aclarando el motivo.

Marca cada grupo de cambios con:
// REFACTOR PASO 1: limpieza, helpers y constantes

Con esto avanzamos mucho en calidad y orden, manteniendo el juego seguro para las pruebas y entregas.

--------------------------------------------------------------------------

PRIORIDAD: REFACTOR PASO 2 – CONTINUAR LIMPIEZA SEGURA

Objetivo: Seguir mejorando calidad interna del código, aplicando el mismo enfoque seguro del Paso 1 pero ahora enfocándonos en el método draw(), nombres de variables y extracción de más magic numbers.

Contexto del Paso 1 completado:
- Ya tenemos helpers para update(): updateParticles(), updateVisualEffects(), updateEntities()
- Ya extraímos constantes de spawn, partículas, animaciones
- Ya limpiamos comentarios obsoletos
- checkAABBCollision() ya está centralizado

Tareas para el Paso 2:

1. REFACTORIZAR Game.draw() (similar a update())
   - Dividir en funciones helper privadas:
     - drawBackground() - Fondo, parallax, elementos visuales de fondo
     - drawPlatforms() - Plataformas y suelo
     - drawEntities() - Coleccionables, checkpoints, NPCs
     - drawEnemies() - Enemigos y sus efectos
     - drawPlayer() - Jugador y sus efectos (trails, etc.)
     - drawProjectiles() - Proyectiles y balas
     - drawParticles() - Todas las partículas
     - drawUI() - HUD, menús, overlays, textos flotantes
   - Mantener Game.draw() como orquestador que llama a estos helpers en orden
   - NO cambiar el orden de dibujado (es crítico para las capas visuales)

2. EXTRAER MÁS MAGIC NUMBERS
   - Buscar números hardcodeados en:
     - Métodos de dibujado (tamaños de fuente, offsets, anchos de línea)
     - Lógica de física (gravedad, fricciones, velocidades)
     - Timers y duraciones
     - Colores en formato hex o rgba
   - Crear constantes con nombres descriptivos
   - Agruparlas por categoría (UI, PHYSICS, VISUAL_EFFECTS, etc.)

3. ESTANDARIZAR NOMBRES DE VARIABLES
   - Foco en las más confusas:
     - Variables con nombres de 1-2 letras sin contexto claro (excepto i, j en loops)
     - Mezcla de español/inglés
     - Abreviaciones poco claras
   - Cambiar a nombres descriptivos en inglés
   - Ejemplos:
     - vx, vy → velocityX, velocityY (donde el contexto no sea obvio)
     - distX, distY → distanceX, distanceY
     - Variables en español → traducir a inglés consistente

4. DOCUMENTAR FUNCIONES COMPLEJAS
   - Añadir JSDoc comments a:
     - Funciones helper nuevas
     - Métodos públicos importantes de clases
     - Funciones con lógica no obvia
   - Formato:
     ```
     /**
      * Descripción breve de qué hace
      * @param {Type} paramName - Descripción
      * @returns {Type} Descripción del retorno
      */
     ```

5. LIMPIEZA ADICIONAL
   - Eliminar variables no usadas
   - Consolidar declaraciones de variables similares
   - Simplificar condicionales complejos donde sea seguro

RESTRICCIONES DURAS (IGUALES AL PASO 1):
- NO cambiar comportamiento del juego
- NO modificar físicas, IA, ni interacción usuario
- NO crear nuevos archivos todavía (todo en main.js)
- NO cambiar nombres de estados ni estructura del game loop
- NO alterar el orden de dibujado en draw()
- Probar después de cada grupo de cambios

ENTREGA ESPERADA:
- Game.draw() dividido en helpers (mostrar estructura antes/después)
- Lista de nuevas constantes extraídas con sus valores
- Lista de nombres de variables estandarizados (antes → después)
- Ejemplos de JSDoc añadidos
- Resumen de líneas de código reducidas/mejoradas

Marca todos los cambios con:
// REFACTOR PASO 2: draw helpers, constantes y nombres

Con esto tendremos el código mucho más limpio, mantenible y profesional, listo para futuras mejoras más profundas.

------------------------------------------------------------------------------


PRIORIDAD: REFACTOR PASO 3 – ESTANDARIZACIÓN Y LIMPIEZA FINAL

Objetivo: Completar la limpieza del código estandarizando nombres de variables, eliminando código muerto y simplificando lógica compleja donde sea seguro.

Contexto de Pasos 1 y 2 completados:
- ✅ Helpers de colisión (checkAABBCollision)
- ✅ Game.update() dividido en helpers (updateParticles, updateVisualEffects, updateEntities)
- ✅ Game.draw() dividido en helpers (drawBackground, drawPlatforms, drawEntities, etc.)
- ✅ +50 constantes extraídas con nombres descriptivos
- ✅ JSDoc en todos los helpers nuevos

Tareas para el Paso 3:

1. ESTANDARIZAR NOMBRES DE VARIABLES
   
   A) En clases principales (Player, Enemy, Platform, Projectile):
   - Velocidades:
     - vx, vy → velocityX, velocityY (solo donde el contexto no sea inmediatamente obvio)
     - Si ya está claro por el contexto (ej: dentro de método update de física), déjalos
   
   B) Distancias y deltas:
   - distX, distY → distanceX, distanceY
   - dx, dy → deltaX, deltaY (cuando representen diferencias)
   
   C) Variables en español → inglés:
   - Buscar variables con nombres en español y traducirlas consistentemente
   - Mantener coherencia: si cambias una, cámbiala en todos sus usos
   
   D) Abreviaciones poco claras:
   - temp → temporary o un nombre más específico
   - val → value o más específico
   - arr → array o nombre descriptivo del contenido
   - obj → object o nombre específico

2. ELIMINAR CÓDIGO NO USADO
   - Buscar:
     - Variables declaradas pero nunca usadas
     - Funciones definidas pero nunca llamadas
     - Imports o referencias obsoletas
     - Código comentado que ya no es necesario
   - Usar herramienta de análisis estático si está disponible
   - Documentar qué se elimina y por qué

3. SIMPLIFICAR CONDICIONALES COMPLEJOS
   - Buscar condicionales con múltiples condiciones anidadas
   - Extraer a variables booleanas con nombres descriptivos:
     ```
     // Antes:
     if (this.x > 0 && this.x < CANVAS_WIDTH && this.y > 0 && this.y < CANVAS_HEIGHT) {
     
     // Después:
     const isWithinBounds = this.x > 0 && this.x < CANVAS_WIDTH && 
                           this.y > 0 && this.y < CANVAS_HEIGHT;
     if (isWithinBounds) {
     ```
   - Simplificar expresiones booleanas redundantes
   - Usar early returns para reducir anidación

4. CONSOLIDAR DECLARACIONES
   - Agrupar declaraciones de variables relacionadas:
     ```
     // Antes:
     let x = 0;
     let y = 0;
     let width = 50;
     let height = 50;
     
     // Después (si tiene sentido):
     let x = 0, y = 0;
     let width = 50, height = 50;
     ```
   - Usar destructuring donde mejore legibilidad:
     ```
     const { x, y, width, height } = this.player;
     ```

5. VERIFICAR CONSISTENCIA const/let
   - Cambiar let a const donde la variable no se reasigne
   - Esto ayuda a identificar intenciones y previene bugs

6. LIMPIEZA DE COMENTARIOS FINALES
   - Revisar comentarios que quedaron del refactor anterior
   - Asegurar que explican el "por qué", no el "qué"
   - Eliminar comentarios redundantes que repiten el código

ENFOQUE PASO A PASO:
1. Primero haz cambios en UNA clase pequeña (ej: Platform o Projectile)
2. Prueba que funciona
3. Continúa con las demás clases
4. Deja Player, Enemy y Game para el final (son las más complejas)

RESTRICCIONES DURAS:
- NO cambiar comportamiento del juego
- NO modificar lógica de física o IA
- NO cambiar nombres de propiedades públicas que se usan entre clases (sin verificar todas las referencias primero)
- Probar después de cada clase refactorizada
- Si un cambio de nombre afecta muchas líneas, hacerlo con búsqueda/reemplazo cuidadosa

CASOS ESPECIALES A PRESERVAR:
- Variables de loop estándar: i, j, k (están bien así)
- Coordenadas en contextos matemáticos obvios: x, y (pueden quedarse)
- Variables de física bien establecidas: vx, vy en contextos claros

ENTREGA ESPERADA:
- Lista de cambios de nombres (tabla: antes → después, con ubicación)
- Código muerto eliminado (qué se eliminó y de dónde)
- Ejemplos de condicionales simplificados (antes/después)
- Cantidad de let → const convertidos
- Resumen de mejoras en legibilidad

Marca todos los cambios con:
// REFACTOR PASO 3: nombres estándar y limpieza final

MÉTRICA DE ÉXITO:
- Código más fácil de leer para alguien nuevo
- Sin warnings de variables no usadas
- Nombres autoexplicativos (menos necesidad de comentarios)
- Condicionales más claros y legibles
- Base sólida para futuros refactors arquitectónicos

Con este paso 3 completaremos la limpieza del código dejándolo en estado profesional, listo para consideraciones de modularización o arquitectura más avanzada si fuera necesario.
