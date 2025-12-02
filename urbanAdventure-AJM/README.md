# 🌃 Urban Adventure – Los misterios de AI4Devs

Un juego de plataformas 2D ambientado en una ciudad nocturna de estética cyberpunk. Tu misión: recoger chips de datos, sobrevivir a enemigos robóticos y derrotar al boss final para entregar información crítica al máster AI4Devs.

Desarrollado íntegramente con **HTML5 Canvas**, **CSS** y **JavaScript vanilla**, sin dependencias externas ni frameworks.

---

## 📸 Capturas de pantalla

> **Pendiente de añadir capturas:**  
> - Menú principal  
> - Selector de personaje (KEVIN / BABA)  
> - Gameplay en nivel 2  
> - Enfrentamiento con el boss final  

---

## ✨ Características principales

- **3 niveles progresivos** con aumento de dificultad, enemigos variados y diseño de plataformas más complejo.
- **Selector de personaje**: elige entre **KEVIN** o **BABA**, cada uno con su propia apariencia visual distintiva.
- **Dos modos de dificultad**: NORMAL (ideal para aprender) y HARD (mayor daño enemigo, menos tiempo de buffs).
- **Sistema de vida con barra** (0–100 HP) y sistema de vidas (respawn en checkpoints).
- **4 tipos de enemigos**:
  - `basic`: enemigo estándar con patrulla y disparo.
  - `fast`: más rápido, patrulla agresiva.
  - `tank`: torreta resistente con más vida.
  - `boss`: jefe final en el nivel 3 con patrón de ráfagas y fases.
- **Power-ups** que caen de cajas sorpresa:
  - 💚 `health`: restaura vida.
  - ⚡ `fastShot`: aumenta la cadencia de disparo temporalmente.
  - 💥 `damageBoost`: duplica el daño de los proyectiles.
  - 🛡️ `shield`: protección temporal contra daño.
- **Chips coleccionables** repartidos por los niveles + **master chip** especial en cada nivel.
- **Checkpoints** que guardan el progreso y permiten respawn tras morir.
- **HUD completo y dinámico**: vida, chips recogidos, nivel actual, arma equipada, buffs activos con duración, tiempo de partida y modo de dificultad.
- **Boss final** en el nivel 3 con mecánicas únicas y fases de combate.

---

## 🎮 Controles

| Acción | Teclas |
|--------|--------|
| Mover izquierda | `←` o `A` |
| Mover derecha | `→` o `D` |
| Saltar | `Espacio`, `W` o `↑` |
| Atravesar plataformas (drop-through) | `↓` o `S` (mantener) |
| Disparar | `K` |
| Pausar / Reanudar | `Esc` o `P` |
| Reiniciar nivel | `R` |
| Siguiente nivel (si completado) | `N` |
| Mostrar/Ocultar ayuda | `H` |

> **Tip**: En las pantallas de menú, usa las flechas `←` / `→` para navegar entre opciones y `Enter` para confirmar.

---

## 🚀 Cómo ejecutar el juego

El proyecto no tiene dependencias ni proceso de build. Solo necesitas un servidor local para evitar problemas de CORS con los archivos de audio.

### Opción 1: Extensión Live Server (VS Code)
1. Instala la extensión **Live Server** en Visual Studio Code.
2. Abre la carpeta `urbanAdventure-AJM`.
3. Clic derecho en `index.html` → **Open with Live Server**.

### Opción 2: Servidor Python
```bash
cd urbanAdventure-AJM
python -m http.server 8000
```
Luego abre `http://localhost:8000` en tu navegador.

### Opción 3: Servidor Node.js (npx)
```bash
cd urbanAdventure-AJM
npx serve .
```

> **Nota**: Abrir directamente el archivo `index.html` (protocolo `file://`) puede causar que los sonidos no carguen correctamente.

---

## 🏗️ Arquitectura técnica

El proyecto sigue una **arquitectura monolítica** típica de juegos Canvas pequeños, con todo el código en un único archivo `main.js` (~13.000 líneas).

### Estructura de archivos

```
urbanAdventure-AJM/
├── index.html       # Estructura HTML y canvas
├── styles.css       # Estilos del contenedor y UI
├── main.js          # Lógica completa del juego
├── prompts.md       # Documentación del proceso con IA
└── assets/
    └── music/       # Efectos de sonido y música
```

### Clases principales

| Clase | Responsabilidad |
|-------|-----------------|
| `Game` | Controlador principal. Gestiona estados, game loop, cámara y colisiones. |
| `Player` | Jugador con movimiento, disparo, sistema de vidas y power-ups activos. |
| `Enemy` | Enemigos con tipos (`basic`, `fast`, `tank`, `boss`) y comportamientos (patrulla, torreta). |
| `Platform` | Plataformas estáticas con soporte para drop-through. |
| `Projectile` | Proyectiles del jugador y enemigos. |
| `PowerUpBox` | Cajas sorpresa que otorgan mejoras. |
| `Collectible` | Chips de datos y master chips. |
| `Checkpoint` | Puntos de guardado para respawn. |
| `InputHandler` | Gestión centralizada del teclado. |
| `Particle` / `PowerUpRing` | Efectos visuales y feedback. |

### Sistema de estados del juego

```
mainMenu → characterSelect → introStart → playing ←→ paused
                                            ↓
                                   gameOver / gameCompleted
```

| Estado | Descripción |
|--------|-------------|
| `mainMenu` | Menú principal con opciones de Start y Controles. |
| `characterSelect` | Selección de personaje (KEVIN o BABA). |
| `introStart` | Introducción narrativa y selección de dificultad. |
| `playing` | Gameplay activo. |
| `paused` | Juego pausado con menú de opciones. |
| `gameOver` | Muerte sin checkpoints disponibles. |
| `gameCompleted` | Victoria final con estadísticas. |

### Características técnicas destacadas

- **Game Loop** basado en `requestAnimationFrame` con `deltaTime` normalizado para consistencia independiente del framerate.
- **Protecciones anti-freeze**: el loop nunca se detiene; siempre ejecuta `draw()` incluso si `update()` falla.
- **Sistema de cámara** con seguimiento suave del jugador y efecto shake en impactos.
- **Parallax scrolling** en múltiples capas (estrellas, luna, edificios de fondo).
- **Colisiones AABB** optimizadas para todas las entidades.
- **Sistema de partículas** para feedback visual (explosiones, recolección, daño).
- **Arte procedural en canvas**: personajes, enemigos, plataformas y escenarios dibujados con formas geométricas y gradientes.

---

## 🎓 Contexto del máster

Este proyecto forma parte del **ejercicio final de introducción** del máster **AI4Devs**.

### Metodología de desarrollo

- Todo el código ha sido **generado y refinado mediante prompts** con asistentes de inteligencia artificial.
- El proceso de iteración, correcciones y mejoras está documentado en el archivo [`prompts.md`](./prompts.md).
- Se ha priorizado un código limpio, bien comentado y con una arquitectura clara para facilitar la evaluación.

### Objetivos cumplidos

✅ Uso de **HTML5 Canvas** para renderizado 2D.  
✅ **JavaScript vanilla** sin frameworks ni librerías externas.  
✅ Implementación de un **game loop robusto** con deltaTime.  
✅ Sistema de **estados del juego** bien definido.  
✅ Mecánicas de plataformas: salto, gravedad, colisiones, drop-through.  
✅ Sistema de combate: arma, proyectiles, daño, vidas.  
✅ Enemigos con **comportamientos diferenciados**.  
✅ Power-ups con **efectos temporales**.  
✅ **Progresión de niveles** con aumento de dificultad.  
✅ **Boss final** con mecánicas únicas.  
✅ **Feedback visual** mediante partículas y efectos.  
✅ **HUD completo** con información relevante para el jugador.

---

## 🔮 Trabajo futuro / Posibles mejoras

- **Más niveles**: expandir la aventura con nuevos escenarios y mecánicas.
- **Nuevos power-ups**: velocidad de movimiento, doble salto, armas secundarias.
- **Sistema de puntuación**: combos por eliminar enemigos seguidos, bonus por tiempo.
- **Tabla de récords**: guardar mejores tiempos y puntuaciones en `localStorage`.
- **Sonido mejorado**: más efectos, música por nivel, ajuste de volumen.
- **Soporte móvil**: controles táctiles para jugar en dispositivos móviles.
- **Modo cooperativo local**: segundo jugador con teclado compartido.
- **Editor de niveles**: herramienta visual para crear niveles personalizados.

---

## 📄 Licencia

Proyecto desarrollado con fines educativos para el máster AI4Devs.

---

<p align="center">
  <strong>Urban Adventure – AI4Devs Master 2025</strong><br>
  <em>Desarrollado con 🤖 asistencia de IA y mucho ☕</em>
</p>

