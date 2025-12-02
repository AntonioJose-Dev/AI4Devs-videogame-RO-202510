'use strict';

// ============================================
// ARQUITECTURA ACTUAL - DOCUMENTACIÓN COMPLETA
// ============================================
// 
// RESUMEN DEL PROYECTO:
// - Juego 2D completo en JavaScript vanilla + canvas
// - 3 niveles progresivos (LEVEL_1, LEVEL_2, LEVEL_3)
// - Sistema de estados, HUD, sonidos, partículas, efectos
// - Estructura monolítica: todo el código en main.js
//
// ============================================
// CLASES PRINCIPALES
// ============================================
// - InputHandler (línea ~1649): Maneja entrada de teclado (una sola instancia, siempre activa)
// - Particle (línea ~1763): Partículas de efectos visuales
// - PowerUpRing (línea ~1816): Anillos expansivos de power-ups
// - Platform (línea ~1920): Plataformas del nivel
// - Projectile (línea ~2224): Proyectiles del jugador y enemigos
// - Collectible (línea ~2439): Chips coleccionables (el último es master chip)
// - BackgroundNpc (línea ~2659): NPCs decorativos de fondo
// - Enemy (línea ~2844): Enemigos del juego (basic, tank, fast, boss)
// - PowerUpBox (línea ~3723): Cajas de power-ups (health, fastShot, damageBoost, shield)
// - Player (línea ~3968): Jugador principal con sistema de vidas/salud
// - Checkpoint (línea ~5351): Puntos de control para respawn
// - Game (línea ~5518): Clase principal que gestiona el juego completo
//
// ============================================
// INICIALIZACIÓN Y GAME LOOP
// ============================================
// - initGame() (línea ~12804): Función de inicialización
//   - Crea instancia de Game (línea ~12813)
//   - Inicia gameLoop con requestAnimationFrame (línea ~12851-12854)
// - gameLoop() (línea ~12749): Bucle principal del juego
//   - CRÍTICO: SIEMPRE llama a requestAnimationFrame al final (nunca se detiene)
//   - Durante 'playing': SIEMPRE ejecuta update() y draw() (independientemente de running)
//   - Para otros estados: respeta el flag running
//   - Valida deltaTime y lo limita a máximo 100ms para evitar saltos
//
// ============================================
// ESTADOS DEL JUEGO (this.state)
// ============================================
// 
// STATE INFO 'mainMenu':
// - Qué hace update(): Navega menú (Start/Controles), actualiza murciélagos decorativos
// - Qué hace draw(): Dibuja menú principal con skyline de fondo
// - Cómo se entra: Al iniciar el juego o reinicio completo
// - Cómo se sale: Enter/Space en Start → 'characterSelect'
//
// STATE INFO 'characterSelect':
// - Qué hace update(): Navega entre KEVIN y BABA (←/→ o A/D), confirma con Enter/Espacio
// - Qué hace draw(): Dibuja pantalla de selección de personaje con previews
// - Cómo se entra: Desde 'mainMenu' al pulsar Start
// - Cómo se sale: Enter/Space confirma selección → 'introStart'
//
// STATE INFO 'introStart':
// - Qué hace update(): Navega páginas (historia → ficha técnica), selecciona dificultad (NORMAL/HARD)
// - Qué hace draw(): Dibuja pantalla de introducción con historia y ficha del personaje seleccionado
// - Cómo se entra: Desde 'characterSelect' al confirmar personaje
// - Cómo se sale: Space en última página → crea Player con personaje seleccionado → 'playing'
//
// STATE INFO 'playing':
// - Qué hace update(): 
//   - Actualiza jugador, enemigos, proyectiles, partículas, cámara
//   - Detecta colisiones, game over, nivel completado
//   - Procesa input para pausa (Esc/P), ayuda (H), reinicio (R)
// - Qué hace draw(): Dibuja todo el mundo del juego (fondo, plataformas, entidades, HUD)
// - Cómo se entra: Desde 'introStart' o al cargar/reiniciar nivel
// - Cómo se sale: 
//   - Esc/P → 'paused'
//   - Muerte sin checkpoint → 'gameOver'
//   - Completar nivel 3 → 'gameCompleted'
//   - Reinicio completo → 'mainMenu'
//
// STATE INFO 'paused':
// - Qué hace update(): Navega menú de pausa (Reanudar/Reiniciar nivel/Menú principal/Guía)
// - Qué hace draw(): Dibuja mundo congelado + menú de pausa encima
// - Cómo se entra: Desde 'playing' con Esc/P
// - Cómo se sale: 
//   - Reanudar → 'playing'
//   - Reiniciar nivel → 'playing' (mantiene personaje)
//   - Menú principal → 'mainMenu'
//
// STATE INFO 'gameOver':
// - Qué hace update(): Procesa input R/Esc/H para reiniciar o volver al menú
// - Qué hace draw(): Dibuja mundo congelado + overlay "GAME OVER"
// - Cómo se entra: Desde 'playing' cuando player muere sin checkpoint activo
// - Cómo se sale: 
//   - R → reset() → reinicia nivel (mantiene personaje)
//   - Esc/H → reset() → 'mainMenu'
//
// STATE INFO 'gameCompleted':
// - Qué hace update(): Procesa input R/Esc/H para reiniciar o volver al menú
// - Qué hace draw(): Dibuja pantalla de estadísticas finales
// - Cómo se entra: Desde 'playing' al completar el nivel 3 (allLevelsCompleted = true)
// - Cómo se sale: 
//   - R → reinicia desde nivel 1 (mantiene personaje) → 'playing'
//   - Esc/H → 'mainMenu'
//
// FLUJO DE ESTADOS COMPLETO:
// mainMenu -> characterSelect -> introStart -> playing -> [paused/gameOver/gameCompleted] -> mainMenu
// playing → paused (Esc/P) → playing (reanudar)
// playing → gameOver (muerte sin checkpoint) → mainMenu (Esc/H)
// playing → gameCompleted (nivel 3 completado) → playing (R) o mainMenu (Esc/H)
//
// ============================================
// GESTIÓN DE NIVELES
// ============================================
// - loadLevelByIndex(index) (línea ~5780): Carga nivel por índice (0-2)
//   - Resetea isGameOver, levelCompleted
//   - Establece state = 'playing' (excepto si está en introStart/gameCompleted)
//   - Llama a loadLevel() con datos del nivel
// - loadLevel(levelData) (línea ~6677): Carga datos específicos de nivel
//   - Crea plataformas, enemigos, powerUpBoxes, collectibles, checkpoints
//   - Resetea posición del jugador y flags del nivel
//   - Configura goalArea para detectar final de nivel
//
// TRANSICIÓN ENTRE NIVELES:
// - Al completar nivel (player colisiona con goalArea):
//   - Si currentLevelIndex < 2: levelCompleted = true, espera input N para siguiente nivel
//   - Si currentLevelIndex === 2: allLevelsCompleted = true, state = 'gameCompleted'
// - Cambio de nivel: loadLevelByIndex(nextIndex) → resetea flags → carga nuevo nivel
//
// ============================================
// GAME LOOP + RUNNING + FREEZES
// ============================================
// 
// POTENCIAL FREEZE 1: gameLoop con running = false durante playing
// - CAUSA: Si running es false durante 'playing', update() puede no ejecutarse
// - FIX APLICADO: En gameLoop, durante 'playing' SIEMPRE ejecuta update/draw y fuerza running = true
// - UBICACIÓN: gameLoop() línea ~12780-12784
//
// POTENCIAL FREEZE 2: Return temprano en update() durante playing
// - CAUSA: Return temprano en update() puede bloquear actualización del juego
// - FIX APLICADO: Durante 'playing', nunca retornar temprano que bloquee la actualización
// - UBICACIÓN: Game.update() línea ~8452-8460
//
// POTENCIAL FREEZE 3: showHelp bloqueando update durante playing
// - CAUSA: showHelp puede causar return temprano que bloquea toda la actualización
// - FIX APLICADO: showHelp nunca debe bloquear durante 'playing', se usa showIngameHelp
// - UBICACIÓN: Game.update() línea ~8806-8814
//
// POTENCIAL FREEZE 4: levelCompleted bloqueando actualización
// - CAUSA: Return temprano cuando levelCompleted está en true
// - FIX APLICADO: Durante 'playing', NO hacer return aunque levelCompleted esté en true
// - UBICACIÓN: Game.update() línea ~8858-8909
//
// CONDICIONES QUE DEBEN NUNCA BLOQUEAR UPDATE/DRAW DURANTE 'playing':
// - running === false → FIX: forzar running = true
// - levelCompleted === true → FIX: continuar actualización, solo bloquear input
// - showHelp === true → FIX: forzar showHelp = false durante playing
//
// ============================================
// INPUT Y CONTROLES
// ============================================
// 
// INPUT HANDLER:
// - Se crea UNA sola vez en Game.constructor() (línea ~5533)
// - Los event listeners se registran en InputHandler.setupListeners() (línea ~1609)
// - Los listeners PERMANECEN ACTIVOS durante toda la vida del juego
// - NO se eliminan ni sobrescriben al cambiar de estado o nivel
// - CRÍTICO: InputHandler es GLOBAL y siempre escucha eventos
//
// CONTROLES POR ESTADO:
// - mainMenu: Flechas/W/S (navegar), Enter/Space (seleccionar)
// - introStart: Flechas/W/S (dificultad), Space (siguiente página/iniciar)
// - playing: Flechas/A/D (movimiento), Space/W/↑ (salto), ↓/S (drop-through),
//            K (disparo), R (reiniciar nivel), N (siguiente nivel), H (ayuda), Esc/P (pausa)
// - paused: Flechas/W/S (navegar menú), Enter/Space (seleccionar), Esc (reanudar)
// - gameOver: R (reiniciar), Esc/H (menú principal)
// - gameCompleted: R (reiniciar nivel 1), Esc/H (menú principal)
//
// ============================================
// PLAN DE ESTABILIZACIÓN
// ============================================
// 
// OBJETIVO: Que TODO el juego (3 niveles) funcione sin freezes ni pantallas negras
//
// 1) GARANTIZAR UPDATE/DRAW SIEMPRE EN 'playing':
//    - Durante 'playing', SIEMPRE ejecutar update() y draw() sin excepciones
//    - Forzar running = true durante 'playing'
//    - Nunca hacer return temprano que bloquee la actualización del juego
//
// 2) SIMPLIFICAR ESTADOS:
//    - Asegurar que 'gameOver' se use correctamente (no solo isGameOver flag)
//    - Unificar lógica de reset/respawn
//    - Clarificar transiciones entre estados
//
// 3) UNIFICAR RESET DE NIVELES:
//    - loadLevelByIndex() siempre resetea flags críticos (isGameOver, levelCompleted)
//    - loadLevel() siempre resetea estado del nivel correctamente
//    - reset() maneja correctamente reinicio completo vs reinicio de nivel
//
// 4) ASEGURAR TRANSICIONES LIMPIAS:
//    - Al cambiar de nivel: resetear flags → cargar nivel → establecer state = 'playing'
//    - Al volver al menú: resetear todo → state = 'mainMenu'
//    - Al pausar/reanudar: mantener estado del juego, solo cambiar state
//
// 5) PREVENIR FREEZES:
//    - Validar deltaTime en gameLoop (máximo 100ms)
//    - Asegurar que requestAnimationFrame siempre se llame
//    - Durante 'playing', nunca bloquear update/draw con condiciones
//
// CONDICIONES FINALES QUE DEBE CUMPLIR:
// ✓ Entrar desde menú al Nivel 1
// ✓ Pasar de nivel 1 a 2 y de 2 a 3 correctamente
// ✓ Llegar al final/boss y ver pantalla de fin de juego
// ✓ Volver al menú desde pausa, game over y game completed
// ✓ NUNCA quedarse con imagen congelada mientras audio sigue
// ✓ NUNCA quedarse en pantalla negra sin HUD
//
// ============================================

/**
 * ============================================
 * CONSTANTES DEL JUEGO
 * ============================================
 */

const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 700;

/**
 * Constantes físicas del juego
 */
const GRAVITY = 0.5;
const GROUND_OFFSET = 50; // Distancia del suelo desde el fondo del canvas
const GROUND_Y = CANVAS_HEIGHT - GROUND_OFFSET;
const LEVEL_WIDTH = 3500; // Ancho virtual de cada nivel para scroll horizontal

// POLISH: constantes de efectos
const SHAKE_DURATION = 150;        // ms - Duración del temblor de pantalla
const SHAKE_MAX_INTENSITY = 3;     // píxeles - Intensidad máxima del shake
const FLOATING_TEXT_DURATION = 600;    // ms - Duración de los textos flotantes
const FLOATING_TEXT_SPEED = 0.03;      // píxeles por ms - Velocidad de movimiento vertical
const IDLE_START_TIME = 1000;      // ms - Tiempo antes de empezar la animación idle
const IDLE_CYCLE_DURATION = 2000;  // ms - Duración de un ciclo completo de animación idle
const IDLE_VERTICAL_AMPLITUDE = 1.5; // píxeles - Amplitud máxima del desplazamiento vertical

// Farolas decorativas de fondo para el nivel 1
const backgroundLampsLevel1 = [
    { x: 200, y: GROUND_Y },
    { x: 600, y: GROUND_Y },
    { x: 1000, y: GROUND_Y }
];

// Farolas decorativas de fondo para el nivel 2
const backgroundLampsLevel2 = [
    { x: 300, y: GROUND_Y },
    { x: 800, y: GROUND_Y },
    { x: 1300, y: GROUND_Y }
];

// Farolas decorativas de fondo para el nivel 3
const backgroundLampsLevel3 = [
    { x: 250, y: GROUND_Y },
    { x: 750, y: GROUND_Y },
    { x: 1250, y: GROUND_Y }
];

// NPCs decorativos de fondo por nivel
// Estructura de NPCs de fondo múltiples por nivel
// AJUSTE NPCs Y CARTELES
const backgroundNpcsByLevel = {
    1: [
        { x: 750, y: GROUND_Y - 30, variant: 0, patrolLeftX: 650, patrolRightX: 850, speed: 0.3 },
        { x: 1200, y: GROUND_Y - 30, variant: 1, patrolLeftX: 1100, patrolRightX: 1300, speed: 0.25 },
        { x: 1800, y: GROUND_Y - 30, variant: 0, patrolLeftX: 1700, patrolRightX: 1900, speed: 0.35 }
    ],
    2: [
        { x: 1150, y: GROUND_Y - 30, variant: 1, patrolLeftX: 1050, patrolRightX: 1250, speed: 0.3 },
        { x: 2000, y: GROUND_Y - 30, variant: 0, patrolLeftX: 1900, patrolRightX: 2100, speed: 0.28 },
        { x: 2800, y: GROUND_Y - 30, variant: 1, patrolLeftX: 2700, patrolRightX: 2900, speed: 0.32 }
    ],
    3: [
        { x: 500, y: GROUND_Y - 30, variant: 0, patrolLeftX: 400, patrolRightX: 600, speed: 0.3 },
        { x: 1500, y: GROUND_Y - 30, variant: 1, patrolLeftX: 1400, patrolRightX: 1600, speed: 0.25 },
        { x: 2500, y: GROUND_Y - 30, variant: 0, patrolLeftX: 2400, patrolRightX: 2600, speed: 0.35 },
        { x: 3200, y: GROUND_Y - 30, variant: 1, patrolLeftX: 3100, patrolRightX: 3300, speed: 0.28 }
    ]
};

// Mantener compatibilidad con código antiguo
// AJUSTE NPCs Y CARTELES
const backgroundNpcs = {
    1: { x: 750, y: GROUND_Y - 30 },
    2: { x: 1150, y: GROUND_Y - 30 },
    3: { x: 500, y: GROUND_Y - 30 }
};

// AJUSTE NPCs Y CARTELES: Estructura de carteles y señales decorativas por nivel
// Textos permitidos: solo 'AI4DEV' y 'AI DEVELOPER'
const SIGN_MESSAGES = ['AI4DEV', 'AI DEVELOPER'];

const BACKGROUND_SIGNS = {
    1: [
        // Cartel sobre edificio cercano en x: 200 (altura 200), centrado en x: 270
        { x: 270, y: GROUND_Y - 200, text: 'AI4DEV' },
        // Cartel sobre edificio cercano en x: 800 (altura 250), centrado en x: 840
        { x: 840, y: GROUND_Y - 250, text: 'AI DEVELOPER' },
        // Cartel sobre edificio cercano en x: 1800 (altura 220), centrado en x: 1860
        { x: 1860, y: GROUND_Y - 220, text: 'AI4DEV' }
    ],
    2: [
        // Cartel sobre edificio cercano en x: 200 (altura 200), centrado en x: 270
        { x: 270, y: GROUND_Y - 200, text: 'AI DEVELOPER' },
        // Cartel sobre edificio cercano en x: 1800 (altura 220), centrado en x: 1860
        { x: 1860, y: GROUND_Y - 220, text: 'AI4DEV' },
        // Cartel sobre edificio cercano en x: 3000 (altura 240), centrado en x: 3050
        { x: 3050, y: GROUND_Y - 240, text: 'AI DEVELOPER' }
    ],
    3: [
        // Cartel sobre edificio cercano en x: 800 (altura 250), centrado en x: 840
        { x: 840, y: GROUND_Y - 250, text: 'AI4DEV' },
        // Cartel sobre edificio cercano en x: 1800 (altura 220), centrado en x: 1860
        { x: 1860, y: GROUND_Y - 220, text: 'AI DEVELOPER' },
        // Cartel sobre edificio cercano en x: 3400 (altura 190), centrado en x: 3455
        { x: 3455, y: GROUND_Y - 190, text: 'AI4DEV' }
    ]
};

/**
 * Constantes del jugador
 */
const PLAYER_WIDTH = 40;
const PLAYER_HEIGHT = 60;
const PLAYER_SPEED = 5;
const PLAYER_JUMP_FORCE = -12;
const PLAYER_INITIAL_LIVES = 3;
const PLAYER_MAX_LIVES = 5;
const PLAYER_INVULNERABILITY_DURATION = 1000; // ms
const PLAYER_MAX_HEALTH = 100; // Sistema de vida con barra (0-100)
const PLAYER_HEALTH_DAMAGE = 20; // Daño por contacto con enemigos o proyectiles enemigos
const PLAYER_DROP_THROUGH_DELAY = 150; // ms que debe mantener abajo para atravesar plataforma

/**
 * Constantes de disparo
 */
const PROJECTILE_WIDTH = 8;
const PROJECTILE_HEIGHT = 8;
const PROJECTILE_SPEED = 10;
const BASE_FIRE_COOLDOWN = 300; // ms
const FAST_SHOT_COOLDOWN = 120; // ms
const FAST_SHOT_DURATION = 5000; // ms
const MUZZLE_FLASH_DURATION = 100; // ms

/**
 * Constantes de enemigos
 */
const ENEMY_WIDTH = 30;
const ENEMY_HEIGHT = 30;
const ENEMY_HIT_FLASH_DURATION = 150; // ms
const ENEMY_CHASE_SPEED = 3.5; // Velocidad de persecución (menor que PLAYER_SPEED)
const ENEMY_DETECTION_RANGE = 400; // Rango horizontal de detección del jugador (px)
const ENEMY_DETECTION_VERTICAL_TOLERANCE = 150; // Tolerancia vertical para detección (px)
const ENEMY_ATTACK_BOOST_DURATION = 200; // Duración del boost de velocidad al atacar (ms)
const ENEMY_ATTACK_BOOST_MULTIPLIER = 1.8; // Multiplicador de velocidad durante el ataque
const ENEMY_PROJECTILE_SPEED = 6; // Velocidad de proyectiles enemigos
const ENEMY_PROJECTILE_DAMAGE = PLAYER_HEALTH_DAMAGE; // Daño de proyectiles enemigos
const ENEMY_SHOOT_COOLDOWN = 2000; // ms entre disparos de enemigos
const ENEMY_SHOOT_RANGE = 400; // Rango horizontal para disparar (px)

/**
 * Constantes para tipos de enemigos
 */
const ENEMY_BASE_HEALTH = 2; // Vida base (2 golpes para basic - ajustado para mayor dificultad)
const ENEMY_TANK_HEALTH_MULTIPLIER = 3; // Tank tiene 3x vida
const ENEMY_FAST_HEALTH_MULTIPLIER = 0.5; // Fast tiene 0.5x vida (mínimo 1)
const ENEMY_TANK_SPEED_MULTIPLIER = 0.5; // Tank se mueve a la mitad de velocidad
const ENEMY_FAST_SPEED_MULTIPLIER = 1.8; // Fast se mueve 1.8x más rápido
const ENEMY_TANK_SHOOT_COOLDOWN_MULTIPLIER = 1.5; // Tank dispara menos a menudo
const ENEMY_TANK_PROJECTILE_DAMAGE_MULTIPLIER = 1.5; // Proyectiles de tank hacen más daño
// Constantes para el boss
const ENEMY_BOSS_HEALTH_MULTIPLIER = 8; // Boss tiene 8x vida (8-10 golpes según daño)
const ENEMY_BOSS_SPEED_MULTIPLIER = 0.4; // Boss se mueve más lento que tank
const ENEMY_BOSS_SHOOT_COOLDOWN_BASE = 2000; // Cooldown base de disparo del boss
const ENEMY_BOSS_SHOOT_COOLDOWN_PHASE2 = 1200; // Cooldown más rápido en fase 2 (<50% vida)
const ENEMY_BOSS_BURST_COUNT = 3; // Número de proyectiles en cada ráfaga
const ENEMY_BOSS_BURST_DELAY = 200; // Delay entre proyectiles en la ráfaga (ms)

/**
 * Constantes de power-ups
 */
const POWER_UP_BOX_WIDTH = 30;
const POWER_UP_BOX_HEIGHT = 30;
const POWER_UP_HEALTH_RESTORE = 30; // Cantidad de vida que restaura la caja de vida
const POWER_UP_DAMAGE_BOOST_DURATION = 6000; // ms de duración del boost de daño
const POWER_UP_DAMAGE_BOOST_MULTIPLIER = 2; // Multiplicador de daño del jugador
const POWER_UP_SHIELD_DURATION = 8000; // ms de duración del escudo

/**
 * Constantes de coleccionables y combo
 */
const COLLECTIBLE_WIDTH = 16;
const COLLECTIBLE_HEIGHT = 16;
const COMBO_RESET_TIME = 3000; // ms antes de que el combo se resetee
const COMBO_DISPLAY_DURATION = 2000; // ms que se muestra el texto del combo

/**
 * Configuración de dificultad
 * Define constantes que varían según la dificultad seleccionada
 */
const DIFFICULTY_CONFIG = {
    NORMAL: {
        playerMaxHealth: 100,
        playerHealthDamage: 20,
        enemyDamageMultiplier: 1.0,
        fastShotDuration: 5000,
        damageBoostDuration: 6000,
        shieldDuration: 8000,
        enemySpeedMultiplier: 1.0,
        enemyShootCooldownMultiplier: 1.0
    },
    HARD: {
        playerMaxHealth: 70,
        playerHealthDamage: 30, // 20 * 1.5
        enemyDamageMultiplier: 1.5,
        fastShotDuration: 3500, // 70% de 5000
        damageBoostDuration: 4200, // 70% de 6000
        shieldDuration: 5600, // 70% de 8000
        enemySpeedMultiplier: 1.15,
        enemyShootCooldownMultiplier: 0.85 // Disparan más rápido (cooldown menor)
    }
};

/**
 * Configuración de personajes
 * Define taglines y habilidades pasivas para cada personaje
 * 
 * KEVIN: Personaje fuerte y resistente (luz)
 *   - Recibe 20% menos daño (defenseMultiplier: 0.8)
 *   - +20 de vida máxima (maxHealthBonus: 20)
 *   - Disparo estándar (fireRateModifier: 1.0)
 *   - Sus proyectiles hacen 20% más daño (projectileDamageMultiplier: 1.2)
 * 
 */
// DATOS KEVIN Y BABA
const CHARACTER_PROFILES = {
    KEVIN: {
        name: 'KEVIN',
        tagline: 'Siempre adelante.',
        // Habilidad pasiva: Personaje fuerte y resistente - más defensa, vida y daño
        defenseMultiplier: 0.8, // Reduce el daño recibido al 80% (20% menos)
        maxHealthBonus: 20, // +20 de vida máxima adicional
        fireRateModifier: 1.0, // Sin modificación al cooldown de disparo (velocidad normal)
        projectileDamageMultiplier: 1.2, // Proyectiles hacen 20% más daño
        // Colores normales
        colors: {
            normal: {
                skin: '#f5e6d3',
                hair: '#00ccff',
                shirt: '#ffffff',
                shirtDark: '#e8e8e8',
                pants: '#d4c5a9',
                pantsDark: '#c4b599',
                shoes: '#ffffff',
                outline: '#2a2a2a'
            },
            // Colores con power-up
            powerUp: {
                skin: '#fff5e6',
                hair: '#00ffff',
                shirt: '#ffffcc',
                shirtDark: '#ffffaa',
                pants: '#e4d5b9',
                pantsDark: '#d4c5a9',
                shoes: '#ffffaa',
                outline: '#1a1a1a'
            },
            // Colores invulnerable
            invulnerable: {
                skin: '#ffe0dc',
                hair: '#66ccff',
                shirt: '#f5f5f5',
                shirtDark: '#e8e8e8',
                pants: '#e0d1b5',
                pantsDark: '#d0c1a5',
                shoes: '#ffffff',
                outline: '#2a2a2a'
            }
        }
    },
    // ============================================
    // BABA: Segundo personaje jugable
    // ============================================
    // Mismas stats que Kevin para igualdad de jugabilidad, diferente apariencia visual
    BABA: {
        name: 'BABA',
        tagline: 'El código es mi arma.',
        // Mismas stats que Kevin (igualdad de jugabilidad)
        defenseMultiplier: 0.8,
        maxHealthBonus: 20,
        fireRateModifier: 1.0,
        projectileDamageMultiplier: 1.2,
        // Colores distintos: sudadera oscura, detalle rojo, pantalones oscuros, pelo más claro
        colors: {
            normal: {
                skin: '#e8d5c4',      // Piel ligeramente más oscura
                hair: '#c9a86c',      // Pelo castaño claro/rubio oscuro
                shirt: '#2a2a3a',     // Sudadera oscura (gris azulado)
                shirtDark: '#1a1a2a', // Sombra de sudadera más oscura
                pants: '#1a1a1a',     // Pantalones negros/muy oscuros
                pantsDark: '#0a0a0a', // Sombra de pantalones
                shoes: '#333333',     // Zapatillas oscuras
                outline: '#1a1a1a',
                // Detalle especial de BABA: color del acento rojo en el pecho
                accent: '#cc3333'     // Rojo para el detalle del pecho
            },
            // Colores con power-up
            powerUp: {
                skin: '#f5e0d0',
                hair: '#ddc080',
                shirt: '#3a3a4a',
                shirtDark: '#2a2a3a',
                pants: '#2a2a2a',
                pantsDark: '#1a1a1a',
                shoes: '#444444',
                outline: '#1a1a1a',
                accent: '#ff5555'
            },
            // Colores invulnerable
            invulnerable: {
                skin: '#f0ddd0',
                hair: '#d5b878',
                shirt: '#3a3a4a',
                shirtDark: '#2a2a3a',
                pants: '#2a2a2a',
                pantsDark: '#1a1a1a',
                shoes: '#444444',
                outline: '#1a1a1a',
                accent: '#ff6666'
            }
        },
        // Flag para indicar que BABA tiene barba (se usa en Player.draw)
        hasBeard: true
    }
};

// Mantener compatibilidad con código antiguo
const CHARACTER_CONFIG = {
    KEVIN: CHARACTER_PROFILES.KEVIN,
    BABA: CHARACTER_PROFILES.BABA
};

/**
 * Constantes de colisiones
 */
const PLATFORM_COLLISION_TOLERANCE = 5; // px

// REFACTOR PASO 1: limpieza, helpers y constantes
// Constantes para asegurar spawn seguro del jugador
const PLAYER_SPAWN_MAX_ATTEMPTS = 20; // Máximo de intentos para encontrar posición segura
const PLAYER_SPAWN_STEP_SIZE = 20; // Píxeles a desplazar en cada intento al buscar spawn seguro
const PLAYER_SPAWN_VERTICAL_OFFSET = -10; // Desplazamiento vertical hacia arriba al buscar spawn seguro

// Constantes para efectos visuales
const DUST_PARTICLE_GRAVITY = 0.3; // Gravedad aplicada a partículas de polvo
const DUST_PARTICLE_ALPHA_MAX = 0.8; // Alpha máximo para partículas de polvo
const WINDOW_ANIMATION_MIN_TIME = 1000; // Tiempo mínimo entre cambios de ventana (ms)
const WINDOW_ANIMATION_MAX_TIME = 3000; // Tiempo máximo entre cambios de ventana (ms)
const WINDOW_ANIMATION_PAUSE_MIN = 3000; // Tiempo mínimo en pausa entre cambios de ventana (ms)
const WINDOW_ANIMATION_PAUSE_MAX = 8000; // Tiempo máximo en pausa entre cambios de ventana (ms)
const BOSS_MESSAGE_DISPLAY_TIME = 3000; // Tiempo que se muestra el mensaje del boss (ms)

// REFACTOR PASO 2: draw helpers, constantes y nombres
// Constantes para dibujado y UI
const DRAW_GROUND_LINE_WIDTH = 2; // Ancho de línea del suelo
const DRAW_BAT_WING_SIZE = 4; // Tamaño del ala de murciélago
const DRAW_BAT_BODY_SIZE = 2; // Tamaño del cuerpo de murciélago
const DRAW_BAT_WRAP_MARGIN = 20; // Margen para wrapping de murciélagos
const DRAW_FOG_HEIGHT = 80; // Altura de la neblina baja
const DRAW_FOG_GRADIENT_STOP_1 = 0.5; // Primer stop del gradiente de neblina (0-1)
const DRAW_FOG_GRADIENT_ALPHA_1 = 0.15; // Alpha del primer stop de neblina
const DRAW_FOG_GRADIENT_ALPHA_2 = 0.25; // Alpha del segundo stop de neblina
const DRAW_DAMAGE_FLASH_MAX_ALPHA = 0.3; // Alpha máximo del flash de daño (30%)
const DRAW_COMBO_FADE_DURATION = 500; // Duración del fade out del combo (ms)
const DRAW_COMBO_SCALE_FACTOR = 0.3; // Factor de escala del combo al desaparecer
const DRAW_COMBO_Y_OFFSET = -40; // Offset Y del texto de combo respecto al jugador
const DRAW_COMBO_SHADOW_OFFSET = 2; // Offset de la sombra del texto de combo
const DRAW_COMBO_SHADOW_ALPHA = 0.8; // Alpha de la sombra del combo
const DRAW_BOSS_MESSAGE_Y_OFFSET = -30; // Offset Y del mensaje del boss respecto al portal
const DRAW_BOSS_MESSAGE_FADE_DURATION = 500; // Duración del fade del mensaje del boss (ms)

// Constantes de fuentes y texto
const FONT_SIZE_FLOATING_TEXT = 16; // Tamaño de fuente de textos flotantes
const FONT_SIZE_COMBO = 24; // Tamaño de fuente del combo
const FONT_SIZE_BOSS_MESSAGE = 18; // Tamaño de fuente del mensaje del boss
const FONT_SIZE_LEVEL_COMPLETE_TITLE = 48; // Tamaño de fuente del título de nivel completado
const FONT_SIZE_LEVEL_COMPLETE_SUBTITLE = 24; // Tamaño de fuente del subtítulo de nivel completado
const FONT_SIZE_LEVEL_COMPLETE_HINT = 20; // Tamaño de fuente de las pistas
const FONT_SIZE_LEVEL_COMPLETE_HINT_SMALL = 18; // Tamaño de fuente de las pistas pequeñas
const FONT_FAMILY_DEFAULT = '"Courier New", monospace'; // Familia de fuente por defecto

// Constantes de colores (valores RGB)
const COLOR_BAT_CYAN_R = 0; // Componente R del color cian de murciélagos
const COLOR_BAT_CYAN_G = 255; // Componente G del color cian de murciélagos
const COLOR_BAT_CYAN_B = 255; // Componente B del color cian de murciélagos
const COLOR_BAT_CYAN_A = 0.4; // Alpha del color cian de murciélagos
const COLOR_MUZZLE_FLASH = '#00ffff'; // Color cian neón del destello de boca de arma
const COLOR_HIT_FLASH_STROKE = '#ffff00'; // Color amarillo del contorno del destello de impacto
const COLOR_HIT_FLASH_FILL = '#ffffff'; // Color blanco del relleno del destello de impacto
const COLOR_DAMAGE_FLASH_R = 255; // Componente R del flash de daño
const COLOR_DAMAGE_FLASH_G = 0; // Componente G del flash de daño
const COLOR_DAMAGE_FLASH_B = 0; // Componente B del flash de daño
const COLOR_COMBO_YELLOW = '#ffff00'; // Color amarillo para combo x2-x3
const COLOR_COMBO_ORANGE = '#ff8800'; // Color naranja para combo x4
const COLOR_COMBO_MAGENTA = '#ff00ff'; // Color magenta para combo x5+
const COLOR_BOSS_MESSAGE_R = 255; // Componente R del mensaje del boss
const COLOR_BOSS_MESSAGE_G = 0; // Componente G del mensaje del boss
const COLOR_BOSS_MESSAGE_B = 0; // Componente B del mensaje del boss
const DRAW_HIT_FLASH_LINE_WIDTH = 2; // Ancho de línea del destello de impacto

// Constantes de offsets y posicionamiento
const DRAW_COMBO_THRESHOLD = 2; // Combo mínimo para mostrar texto
const DRAW_COMBO_HIGH_THRESHOLD = 5; // Combo alto (magenta)
const DRAW_COMBO_MEDIUM_THRESHOLD = 4; // Combo medio (naranja)
const DRAW_LEVEL_COMPLETE_TITLE_Y_OFFSET_1 = -90; // Offset Y del primer título de nivel completado
const DRAW_LEVEL_COMPLETE_TITLE_Y_OFFSET_2 = -40; // Offset Y del segundo título de nivel completado
const DRAW_LEVEL_COMPLETE_TITLE_Y_OFFSET_3 = -60; // Offset Y del título alternativo
const DRAW_LEVEL_COMPLETE_SUBTITLE_Y_OFFSET = 10; // Offset Y del subtítulo
const DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_1 = 30; // Offset Y de la primera pista
const DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_2 = 50; // Offset Y de la segunda pista
const DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_100_1 = 40; // Offset Y de la primera pista (100%)
const DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_100_2 = 70; // Offset Y de la segunda pista (100%)
const DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_100_3 = 100; // Offset Y de la tercera pista (100%)
const DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_100_4 = 60; // Offset Y de la cuarta pista (100%)
const DRAW_GAME_OVER_TITLE_Y_OFFSET = -40; // Offset Y del título de game over
const DRAW_GAME_OVER_SUBTITLE_Y_OFFSET = 10; // Offset Y del subtítulo de game over
const DRAW_GAME_OVER_HINT_Y_OFFSET = 50; // Offset Y de la pista de game over

// Constantes de gradientes de flash
const DRAW_FLASH_GRADIENT_STOP_0 = 0; // Primer stop del gradiente de flash (centro)
const DRAW_FLASH_GRADIENT_STOP_1 = 0.5; // Segundo stop del gradiente de flash
const DRAW_FLASH_GRADIENT_STOP_2 = 1; // Tercer stop del gradiente de flash (borde)
const DRAW_FLASH_GRADIENT_ALPHA_0 = 0.8; // Alpha del centro del gradiente de flash
const DRAW_FLASH_GRADIENT_ALPHA_1 = 0.4; // Alpha del medio del gradiente de flash
const DRAW_FLASH_GRADIENT_ALPHA_2 = 0; // Alpha del borde del gradiente de flash

/**
 * Normalización de tiempo (60 FPS = 16.67ms por frame)
 */
const TARGET_FPS = 60;
const FRAME_TIME_MS = 1000 / TARGET_FPS;

/**
 * ============================================
 * CIELO Y PARALLAX
 * ============================================
 */
const STAR_COUNT = 60;
const STAR_SPEED = 0.05; // mas lento que el scroll de la ciudad
const MOON_SPEED = 0.02;
const SKY_PARALLAX_FACTOR = 0.15; // Factor de parallax para el cielo (muy suave)

const stars = [];
let moonX = 0;
let moonY = 120; // altura fija de la luna
let moonRadius = 28;

/**
 * ============================================
 * BATS DECORATIVOS
 * ============================================
 */
const BAT_COUNT = 6; // Número de murciélagos decorativos
const BAT_SPEED_MIN = 0.8;
const BAT_SPEED_MAX = 1.5;
const BAT_SINE_AMPLITUDE = 15; // Amplitud del movimiento vertical senoidal
const BAT_SINE_SPEED = 0.02; // Velocidad del movimiento senoidal

const bats = []; // Array de murciélagos decorativos

/**
 * ============================================
 * AUDIO - MÚSICA DE FONDO
 * ============================================
 */
// === Musica de fondo ===
// Archivo final de música: urbanAdventure-AJM/assets/music/main-theme.mp3
const bgMusic = new Audio('assets/music/main-theme.mp3');
bgMusic.loop = true;
bgMusic.volume = 0.45; // la musica debe ser lo principal
bgMusic.preload = 'auto';
// FIX BLOQUEO ESTADO: Manejar errores de carga silenciosamente
bgMusic.addEventListener('error', () => {}, { once: true });
bgMusic.addEventListener('canplaythrough', () => {}, { once: true });
let isMusicPlaying = false;

// === Efectos de sonido ===
// FIX BLOQUEO ESTADO: Inicialización segura de archivos de audio con manejo de errores
// sfxShoot: Se reproduce en Player.tryShoot() cuando se crea un proyectil del jugador (línea ~3528)
const sfxShoot = new Audio('assets/music/disparo.wav');
sfxShoot.volume = 0.25; // disparo por debajo de la musica
sfxShoot.preload = 'auto';
// Manejar errores de carga silenciosamente
sfxShoot.addEventListener('error', () => {}, { once: true });
sfxShoot.addEventListener('canplaythrough', () => {}, { once: true });

// sfxEnemyHit: Se reproduce en Enemy.takeDamage() cuando un enemigo muere (health <= 0) (línea ~2889)
const sfxEnemyHit = new Audio('assets/music/enemy-hit.mp3');
sfxEnemyHit.volume = 0.30; // golpe enemigo un poco mas suave
sfxEnemyHit.preload = 'auto';
// Manejar errores de carga silenciosamente
sfxEnemyHit.addEventListener('error', () => {}, { once: true });
sfxEnemyHit.addEventListener('canplaythrough', () => {}, { once: true });

// sfxNight: Se reproduce en Game.update() cuando state === 'playing' (línea ~7210)
// Se pausa cuando se vuelve a mainMenu o se reinicia el juego (líneas ~7321, ~7386, ~9717)
const sfxNight = new Audio('assets/music/night-ambienc.wav');
sfxNight.loop = true;
sfxNight.volume = 0.20; // ambiente nocturno mas suave
sfxNight.preload = 'auto';
// FIX BLOQUEO ESTADO: Manejar errores de carga silenciosamente
sfxNight.addEventListener('error', () => {}, { once: true });
sfxNight.addEventListener('canplaythrough', () => {}, { once: true });
let isNightPlaying = false;

// UI FX: rollback por pantalla negra

/**
 * ============================================
 * PALETA DE COLORES UNIFICADA
 * ============================================
 * Paleta de colores coherente para el estilo urbano nocturno
 * Todos los colores del juego deben usar estas constantes
 */


// ============================================
// PALETA PRINCIPAL DE COLORES
// ============================================
const COLORS = {
    // Fondos y entorno
    BACKGROUND: '#000000',
    GROUND_LINE: '#252f3f',  // Línea del suelo - Gris azulado medio-oscuro (más oscuro para contraste)
    HORIZON_GRADIENT: 'rgba(0, 0, 0, 0.2)',  // Gradiente de oscurecimiento cerca del horizonte
    
    // ============================================
    // PALETA URBANA NOCTURNA - Estilo Ciudad Nocturna Neón
    // ============================================
    
    // CIELO NOCTURNO por nivel
    SKY_TOP_L1: '#0a0f1a',        // Nivel 1: Azul muy oscuro con toque índigo (arriba)
    SKY_BOTTOM_L1: '#1a2332',     // Nivel 1: Azul oscuro con matiz gris azulado (abajo)
    SKY_TOP_L2: '#0f0f1a',        // Nivel 2: Ligeramente más violeta (arriba)
    SKY_BOTTOM_L2: '#1f1f32',     // Nivel 2: Ligeramente más violeta (abajo)
    SKY_TOP_L3: '#0f0a15',        // Nivel 3: Toque rojizo muy sutil (arriba)
    SKY_BOTTOM_L3: '#1f1a25',     // Nivel 3: Toque rojizo muy sutil (abajo)
    
    // EDIFICIOS por nivel y profundidad (más oscuros para mejor contraste con plataformas)
    BUILDING_FAR_L1: '#0a1018',   // Nivel 1: Edificios lejanos - Gris azulado muy oscuro (más oscuro)
    BUILDING_MID_L1: '#1a2330',   // Nivel 1: Edificios medios - Gris azulado oscuro (más oscuro)
    BUILDING_NEAR_L1: '#252f3f',  // Nivel 1: Edificios cercanos - Gris azulado medio (más oscuro)
    BUILDING_FAR_L2: '#121018',   // Nivel 2: Edificios lejanos - Toque violeta sutil (más oscuro)
    BUILDING_MID_L2: '#1f2330',   // Nivel 2: Edificios medios - Toque violeta sutil (más oscuro)
    BUILDING_NEAR_L2: '#2f323f',  // Nivel 2: Edificios cercanos - Toque violeta sutil (más oscuro)
    BUILDING_FAR_L3: '#151018',   // Nivel 3: Edificios lejanos - Toque rojizo muy sutil (más oscuro)
    BUILDING_MID_L3: '#252330',   // Nivel 3: Edificios medios - Toque rojizo muy sutil (más oscuro)
    BUILDING_NEAR_L3: '#32323f',  // Nivel 3: Edificios cercanos - Toque rojizo muy sutil (más oscuro)
    
    // VENTANAS ILUMINADAS
    WINDOW_ON_L1: '#66ccff',      // Nivel 1: Ventanas encendidas - Cian suave
    WINDOW_OFF: '#1a2a3a',        // Ventanas apagadas - Gris azulado muy oscuro
    WINDOW_ON_L2: '#77bbff',      // Nivel 2: Ventanas encendidas - Cian con toque violeta
    WINDOW_ON_L3: '#88ccff',      // Nivel 3: Ventanas encendidas - Cian con toque magenta
    
    // PLATAFORMAS por nivel
    PLATFORM_BASE_L1: '#3a4758',  // Nivel 1: Plataforma base - Gris azulado medio-oscuro
    PLATFORM_TOP_L1: '#4a5a6f',   // Nivel 1: Borde superior - Ligeramente más claro
    PLATFORM_BASE_L2: '#3f4758',  // Nivel 2: Plataforma base - Ligeramente más oscuro
    PLATFORM_TOP_L2: '#4f5a6f',   // Nivel 2: Borde superior
    PLATFORM_BASE_L3: '#3f4758',  // Nivel 3: Plataforma base con toque rojizo
    PLATFORM_TOP_L3: '#4f4758',   // Nivel 3: Borde superior con toque rojizo
    
    // VEGETACIÓN NOCTURNA
    VEGETATION_FOLIAGE: '#1a2e1a', // Copas/hojas - Verde muy oscuro con toque azulado
    VEGETATION_TRUNK: '#2d3a2d',   // Troncos - Verde muy oscuro con toque gris
    
    // DECORACIÓN URBANA
    STREETLIGHT_POST: '#2d3a4f',   // Poste de farola - Mismo que edificios cercanos
    STREETLIGHT_LIGHT: '#88ddff',   // Luz de farola - Cian claro con halo
    SIGN_BASE: '#3a4758',          // Base de señales - Mismo que plataformas
    RAILING_COLOR: '#2d3a4f',      // Barandillas - Gris azulado medio
    
    // Plataformas (mantener compatibilidad, pero usar nuevos colores)
    PLATFORM_FILL: '#444444',
    PLATFORM_STROKE: '#5a6a7f',  // Gris azulado más claro (borde de plataformas)
    
    // Plataformas por nivel (usando paleta urbana nocturna - MÁS CLARAS para mejor contraste)
    PLATFORM_LEVEL1_FILL: '#5a6a7f',  // Nivel 1: Base - Gris azulado más claro y luminoso
    PLATFORM_LEVEL1_TOP: '#6a7a8f',  // Nivel 1: Borde superior - Más claro para highlight
    PLATFORM_LEVEL1_BOTTOM: '#4a5a6f', // Nivel 1: Sombra inferior - Más oscuro para volumen
    PLATFORM_LEVEL1_SUPPORT: '#2d3a4f', // Nivel 1: Soportes - Mismo que edificios cercanos (oscuro)
    PLATFORM_LEVEL1_LIGHT: 'rgba(100, 200, 255, 0.4)', // Nivel 1: Línea de luz sutil cian
    PLATFORM_LEVEL2_FILL: '#5f6a7f',  // Nivel 2: Base - Gris azulado más claro
    PLATFORM_LEVEL2_TOP: '#6f7a8f',   // Nivel 2: Borde superior - Más claro
    PLATFORM_LEVEL2_BOTTOM: '#4f5a6f', // Nivel 2: Sombra inferior
    PLATFORM_LEVEL2_BEAM: '#353a4f',  // Nivel 2: Vigas - Mismo que edificios cercanos L2 (oscuro)
    PLATFORM_LEVEL2_LIGHT: 'rgba(100, 200, 255, 0.4)', // Nivel 2: Línea de luz sutil cian
    PLATFORM_LEVEL3_FILL: '#5f6a7f',  // Nivel 3: Base - Gris azulado más claro
    PLATFORM_LEVEL3_TOP: '#6f7a8f',   // Nivel 3: Borde superior - Más claro
    PLATFORM_LEVEL3_BOTTOM: '#4f5a6f', // Nivel 3: Sombra inferior
    PLATFORM_LEVEL3_DETAIL: '#3a3a4f', // Nivel 3: Detalles - Mismo que edificios cercanos L3 (oscuro)
    PLATFORM_LEVEL3_LIGHT: 'rgba(100, 200, 255, 0.4)', // Nivel 3: Línea de luz sutil cian
    
    // Jugador
    PLAYER_SKIN: '#fdbcb4',
    PLAYER_SKIN_POWERUP: '#ffd4cc',
    PLAYER_SKIN_INVULN: '#ffe0dc',
    PLAYER_HAIR: '#0099ff',
    PLAYER_HAIR_POWERUP: '#00ccff',
    PLAYER_HAIR_INVULN: '#66ccff',
    PLAYER_SHIRT: '#e8e8e8',
    PLAYER_SHIRT_POWERUP: '#ffffff',
    PLAYER_SHIRT_INVULN: '#f5f5f5',
    PLAYER_PANTS: '#d4c5a9',
    PLAYER_PANTS_POWERUP: '#e4d5b9',
    PLAYER_PANTS_INVULN: '#e0d1b5',
    PLAYER_SHOES: '#ffffff',
    PLAYER_SHOES_POWERUP: '#ffffaa',
    PLAYER_ARM_POWERUP: '#ffffff',
    PLAYER_GUN: '#333333',
    PLAYER_GUN_DETAIL: '#222222',
    PLAYER_BORDER: '#ffffff',
    PLAYER_POWERUP_GLOW: '#ffff00',
    
    // Enemigos
    ENEMY_BASIC_COLOR: '#ff0000',      // Enemigo básico - rojo
    ENEMY_TANK_COLOR: '#cc0000',      // Enemigo tanque - rojo oscuro
    ENEMY_FAST_COLOR: '#ff3333',      // Enemigo rápido - rojo claro
    ENEMY_BOSS_COLOR: '#660000',      // Boss fase 1 - rojo muy oscuro
    ENEMY_BOSS_COLOR_PHASE2: '#660000', // Boss fase 2 - rojo muy oscuro
    ENEMY_BOSS_STROKE: '#ff0000',     // Boss stroke - rojo brillante
    ENEMY_FILL: '#ff0000',            // Color base de enemigos (compatibilidad)
    ENEMY_FILL_HIT: '#ffff00',        // Color cuando recibe daño
    ENEMY_STROKE: '#ffffff',          // Borde de enemigos
    
    // Proyectiles
    PROJECTILE_FILL: '#00ffff',
    PROJECTILE_TAIL_LIGHT: 'rgba(0, 255, 255, 0.3)',
    PROJECTILE_TAIL_MID: 'rgba(0, 255, 255, 0.5)',
    PROJECTILE_STROKE: '#ffffff',
    PROJECTILE_CORE: '#ffffff',
    PROJECTILE_NUCLEUS: '#ffff00',
    MUZZLE_FLASH: '#ffff00',
    MUZZLE_FLASH_CORE: '#ffffff',
    MUZZLE_PARTICLE_YELLOW: '#ffff00',
    MUZZLE_PARTICLE_ORANGE: '#ff8800',
    
    // Proyectiles enemigos
    ENEMY_PROJECTILE_FILL: '#00ffff',
    ENEMY_PROJECTILE_STROKE: '#00cccc',
    ENEMY_PROJECTILE_CORE: '#88ffff',
    
    // Power-ups
    POWERUP_HEALTH_COLOR: '#7ac8ff',      // Power-up de vida - azul claro
    POWERUP_FASTSHOT_COLOR: '#ffffaa',   // Power-up de disparo rápido - amarillo claro
    POWERUP_DAMAGE_COLOR: '#ff7777',     // Power-up de daño - rojo claro
    POWERUP_SHIELD_COLOR: '#77ff77',     // Power-up de escudo - verde claro
    POWERUP_DOUBLESHOT_COLOR: '#aa44ff', // Power-up de doble disparo - púrpura
    POWERUP_PIERCING_COLOR: '#ff8844',   // Power-up de perforante - naranja
    POWER_UP_BOX_FILL: '#ffaa00',
    POWER_UP_BOX_STROKE: '#ffffff',
    POWER_UP_BOX_TEXT: '#000000',
    POWER_UP_FLASH_WHITE: '#ffffff',
    
    // Coleccionables y checkpoints
    COLLECTIBLE_COLOR: '#ffff00',        // Chips - amarillo neón
    CHECKPOINT_BASE: '#1a3a4a',         // Checkpoint base - azul/verde oscuro
    CHECKPOINT_BORDER: '#4a9bc4',       // Checkpoint borde - azul claro
    CHECKPOINT_SYMBOL: '#ffffff',       // Checkpoint símbolo - blanco
    
    // Meta
    GOAL_FILL: '#00ff00',
    GOAL_FILL_GOLDEN: '#ffd700',        // Meta dorada cuando todos los chips están recogidos
    GOAL_STROKE: '#ffffff',
    GOAL_STROKE_GOLDEN: '#ffaa00',      // Borde dorado cuando todos los chips están recogidos
    GOAL_TEXT: '#000000',
    GOAL_HALO_GOLDEN: 'rgba(255, 215, 0, 0.4)', // Halo dorado pulsante
    
    // HUD
    HUD_BACKGROUND_COLOR: 'rgba(0, 0, 0, 0.6)',
    HUD_TEXT_COLOR: '#ffffff',
    HUD_HIGHLIGHT_COLOR: '#00ffff',     // Neón cyan para destacados
    HUD_TEXT_PRIMARY: '#ffffff',
    HUD_TEXT_LEVEL: '#00ffff',
    HUD_TEXT_LIVES_LOW: '#ff0000',
    HUD_TEXT_LIVES_MED: '#ff8800',
    HUD_TEXT_POWERUP: '#ffff00',
    HUD_TEXT_POWERUP_NONE: '#888888',
    HUD_BACKGROUND: 'rgba(0, 0, 0, 0.6)',
    
    // Mensajes y overlays
    MSG_OVERLAY: 'rgba(0, 0, 0, 0.85)',
    MSG_OVERLAY_SEMI: 'rgba(0, 0, 0, 0.7)',
    MSG_GAME_OVER: '#ff0000',
    MSG_LEVEL_COMPLETE: '#00ff00',
    MSG_ALL_COMPLETE: '#ffff00',
    MSG_TEXT_PRIMARY: '#ffffff',
    MSG_TEXT_SECONDARY: '#00ffff',
    MSG_BOX_BACKGROUND: 'rgba(0, 30, 60, 0.9)',
    MSG_BOX_BORDER: '#00ffff',
    MSG_BOSS_WARNING: 'rgba(255, 0, 0, 1)',
    
    // Selección de personaje/dificultad
    SELECT_FRAME_SELECTED: 'rgba(0, 255, 255, 0.7)',
    SELECT_FRAME_BACKGROUND: 'rgba(0, 255, 255, 0.1)',
    SELECT_FRAME_NORMAL: '#666666',
    SELECT_TEXT_SELECTED: '#00ffff',
    SELECT_TEXT_NORMAL: '#aaaaaa',
    SELECT_DIFFICULTY_SELECTED: 'rgba(255, 200, 0, 0.7)',
    SELECT_DIFFICULTY_BG: 'rgba(255, 200, 0, 0.15)',
    SELECT_DIFFICULTY_TEXT: '#ffcc00',
    
    // Partículas y efectos
    PARTICLE_DUST: '#3a4758',           // Partículas de polvo - Gris azulado medio-oscuro
    PARTICLE_EXPLOSION: '#ff6600',      // Partículas de explosión
    
    // Estadísticas finales
    STATS_PANEL_BG: 'rgba(0, 50, 100, 0.6)',
    STATS_PANEL_BORDER: '#00ffff',
    STATS_TEXT_PRIMARY: '#ffffff',
    STATS_TEXT_HIGHLIGHT: '#00ffff',
    STATS_TEXT_DIFFICULTY_HARD: '#ff6600',
    STATS_TEXT_DIFFICULTY_NORMAL: '#88ff88',
    STATS_TEXT_DEATHS: '#ff6666',
    STATS_TEXT_ENEMIES: '#ffaa00',
    STATS_TEXT_CHIPS: '#ffff00',
    STATS_TEXT_COMBO: '#ff00ff',
    STATS_SEPARATOR: 'rgba(0, 170, 255, 0.3)',
    
};

/**
 * ============================================
 * SISTEMA DE NIVELES
 * ============================================
 */

/**
 * Estructura de datos para describir un nivel.
 * @typedef {Object} LevelData
 * @property {string} name - Nombre del nivel
 * @property {Object} playerStart - Posición inicial del jugador {x, y}
 * @property {Array} platforms - Array de plataformas {x, y, width, height}
 * @property {Array} enemies - Array de enemigos {x, y, width, height, speed, leftLimit, rightLimit}
 * @property {Array} powerUpBoxes - Array de cajas sorpresa {x, y, width, height, type}
 * @property {Object} goal - Zona de meta {x, y, width, height}
 */

/**
 * Estructura de datos para elementos decorativos de vegetación por nivel.
 * @typedef {Object} VegetationData
 * @property {Array} trees - Array de árboles {x, y, size}
 * @property {Array} bushes - Array de arbustos {x, y, width, height}
 */

/**
 * Nivel 1: Introducción - Diseño urbano con plataformas escalonadas hacia la derecha.
 * Enseña mecánicas básicas sin castigar en exceso.
 * Nivel expandido a 3500 píxeles de ancho.
 */
const LEVEL_1 = {
    name: 'Nivel 1',
    playerStart: {
        x: 30, // Movido más a la izquierda para evitar solapamiento con enemigo en x: 150
        y: GROUND_Y - PLAYER_HEIGHT - 40
    },
    platforms: [
        { x: 0, y: 600, width: 250, height: 20 },
        { x: 300, y: 520, width: 150, height: 20, canDropThrough: true },
        { x: 500, y: 450, width: 140, height: 20, canDropThrough: true },
        { x: 700, y: 380, width: 130, height: 20, canDropThrough: true },
        { x: 900, y: 600, width: 120, height: 20 },
        { x: 1100, y: 500, width: 150, height: 20, canDropThrough: true },
        { x: 1350, y: 420, width: 140, height: 20, canDropThrough: true },
        { x: 1600, y: 340, width: 130, height: 20, canDropThrough: true },
        { x: 1800, y: 600, width: 120, height: 20 },
        { x: 2000, y: 480, width: 150, height: 20, canDropThrough: true },
        { x: 2250, y: 400, width: 140, height: 20, canDropThrough: true },
        { x: 2500, y: 320, width: 130, height: 20, canDropThrough: true },
        { x: 2700, y: 600, width: 120, height: 20 },
        { x: 2900, y: 500, width: 150, height: 20, canDropThrough: true },
        { x: 3150, y: 420, width: 140, height: 20, canDropThrough: true },
        { x: 3350, y: 600, width: 150, height: 20 }
    ],
    enemies: [
        {
            x: 150,
            y: GROUND_Y - ENEMY_HEIGHT,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 1.8,
            leftLimit: 120, // Ajustado para evitar que patrulle demasiado cerca del spawn
            rightLimit: 220,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'static',
            enemyType: 'basic'
        },
        {
            x: 550,
            y: 420,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.3,
            leftLimit: 540,
            rightLimit: 620,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'turret',
            enemyType: 'basic'
        },
        {
            x: 950,
            y: GROUND_Y - ENEMY_HEIGHT,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.0,
            leftLimit: 940,
            rightLimit: 1020,
            behavior: 'patrol',
            patrolLeftX: 920, // Ajustado para evitar patrullar demasiado cerca de posibles respawns
            patrolRightX: 1100,
            patrolSpeed: 2.0,
            enemyType: 'fast' // Fast en patrulla para mostrar velocidad
        },
        {
            x: 1400,
            y: 390,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.2,
            leftLimit: 1390,
            rightLimit: 1470,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'turret',
            enemyType: 'tank' // Primer tank como torreta
        },
        {
            x: 1850,
            y: GROUND_Y - ENEMY_HEIGHT,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 1.9,
            leftLimit: 1840,
            rightLimit: 1920,
            behavior: 'patrol',
            patrolLeftX: 1800,
            patrolRightX: 2000,
            patrolSpeed: 1.9,
            enemyType: 'basic'
        },
        {
            x: 2300,
            y: 370,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.4,
            leftLimit: 2290,
            rightLimit: 2370,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'static',
            enemyType: 'basic'
        },
        {
            x: 2750,
            y: GROUND_Y - ENEMY_HEIGHT,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.1,
            leftLimit: 2740,
            rightLimit: 2820,
            behavior: 'patrol',
            patrolLeftX: 2700,
            patrolRightX: 2900,
            patrolSpeed: 2.1,
            enemyType: 'fast' // Otro fast para variedad
        },
        // LEVEL DESIGN: añadir enemigos al nivel 1
        {
            x: 400,
            y: 490, // Plataforma a y: 520, cerca del inicio (x: 300-450)
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.0,
            leftLimit: 390,
            rightLimit: 450,
            behavior: 'patrol',
            patrolLeftX: 300,
            patrolRightX: 450,
            patrolSpeed: 2.0,
            enemyType: 'basic' // Enemigo básico en patrulla cerca del inicio
        },
        {
            x: 800,
            y: 350, // Plataforma alta a y: 380 (x: 700-830), fomenta salto + disparo
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.2,
            leftLimit: 790,
            rightLimit: 830,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'turret',
            enemyType: 'basic' // Torreta en plataforma alta
        },
        {
            x: 1200,
            y: 470, // Plataforma media a y: 500 (x: 1100-1250)
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 1.9,
            leftLimit: 1190,
            rightLimit: 1250,
            behavior: 'patrol',
            patrolLeftX: 1100,
            patrolRightX: 1250,
            patrolSpeed: 1.9,
            enemyType: 'basic' // Patrulla en zona media
        },
        {
            x: 1700,
            y: 310, // Plataforma alta a y: 340 (x: 1600-1730), zona de salto
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.3,
            leftLimit: 1690,
            rightLimit: 1730,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'static',
            enemyType: 'basic' // Estático en plataforma alta
        },
        {
            x: 2600,
            y: 290, // Plataforma alta a y: 320 (x: 2500-2630), cerca del final
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.1,
            leftLimit: 2590,
            rightLimit: 2630,
            behavior: 'patrol',
            patrolLeftX: 2500,
            patrolRightX: 2630,
            patrolSpeed: 2.1,
            enemyType: 'fast' // Fast en patrulla cerca del final
        },
        {
            x: 3200,
            y: 390,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.3,
            leftLimit: 3190,
            rightLimit: 3270,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'turret',
            enemyType: 'tank' // Tank torreta cerca del final
        }
    ],
    powerUpBoxes: [
        {
            x: 50,
            y: GROUND_Y - POWER_UP_BOX_HEIGHT,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'health'
        },
        {
            x: 750,
            y: 350,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'fastShot'
        },
        {
            x: 1650,
            y: 310,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'damageBoost'
        },
        {
            x: 2600,
            y: 290,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'shield'
        },
        {
            x: 3200,
            y: 270,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'doubleShot'
        }
    ],
    collectibles: [
        { x: 350, y: 490, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 650, y: 420, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 950, y: 350, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 1200, y: 470, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 1500, y: 390, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 1900, y: 450, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 2400, y: 290, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 2800, y: 290, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT }
    ],
    goal: {
        x: 3400,
        y: 400,
        width: 50,
        height: 150
    },
    vegetation: {
        trees: [
            { x: 200, y: GROUND_Y, size: 1.0 },
            { x: 1200, y: GROUND_Y, size: 0.8 },
            { x: 2200, y: GROUND_Y, size: 1.1 },
            { x: 3000, y: GROUND_Y, size: 0.9 }
        ],
        bushes: [
            { x: 450, y: GROUND_Y, width: 40, height: 15 },
            { x: 850, y: GROUND_Y, width: 35, height: 12 },
            { x: 1500, y: GROUND_Y, width: 45, height: 16 },
            { x: 2400, y: GROUND_Y, width: 38, height: 14 },
            { x: 3200, y: GROUND_Y, width: 42, height: 15 }
        ]
    }
};

/**
 * Nivel 2: Mayor verticalidad y desafío.
 * Exige uso de disparo y movimiento con intención.
 * Nivel expandido a 3500 píxeles de ancho.
 */
const LEVEL_2 = {
    name: 'Nivel 2',
    playerStart: {
        x: 30, // Movido más a la izquierda para evitar solapamiento con enemigo en x: 120
        y: GROUND_Y - PLAYER_HEIGHT - 40
    },
    platforms: [
        { x: 0, y: 600, width: 200, height: 20 },
        { x: 250, y: 540, width: 120, height: 20, canDropThrough: true },
        { x: 400, y: 460, width: 110, height: 20, canDropThrough: true },
        { x: 550, y: 340, width: 130, height: 20, canDropThrough: true },
        { x: 750, y: 440, width: 120, height: 20, canDropThrough: true },
        { x: 900, y: 520, width: 110, height: 20, canDropThrough: true },
        { x: 1050, y: 380, width: 100, height: 20, canDropThrough: true },
        { x: 1250, y: 280, width: 130, height: 20, canDropThrough: true },
        { x: 1450, y: 480, width: 120, height: 20, canDropThrough: true },
        { x: 1650, y: 360, width: 110, height: 20, canDropThrough: true },
        { x: 1850, y: 600, width: 100, height: 20 },
        { x: 2050, y: 500, width: 120, height: 20, canDropThrough: true },
        { x: 2250, y: 400, width: 110, height: 20, canDropThrough: true },
        { x: 2450, y: 300, width: 130, height: 20, canDropThrough: true },
        { x: 2650, y: 480, width: 120, height: 20, canDropThrough: true },
        { x: 2850, y: 360, width: 110, height: 20, canDropThrough: true },
        { x: 3050, y: 260, width: 130, height: 20, canDropThrough: true },
        { x: 3250, y: 440, width: 120, height: 20, canDropThrough: true },
        { x: 3400, y: 600, width: 100, height: 20 }
    ],
    enemies: [
        {
            x: 120,
            y: GROUND_Y - ENEMY_HEIGHT,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.5,
            leftLimit: 100, // Ajustado para evitar que patrulle demasiado cerca del spawn
            rightLimit: 200,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'static',
            enemyType: 'basic'
        },
        {
            x: 280,
            y: 510,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.5,
            leftLimit: 270,
            rightLimit: 350,
            behavior: 'patrol',
            patrolLeftX: 260, // Ajustado para evitar patrullar demasiado cerca de posibles respawns
            patrolRightX: 400,
            patrolSpeed: 2.5,
            enemyType: 'fast' // Fast en patrulla
        },
        {
            x: 580,
            y: 310,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.0,
            leftLimit: 570,
            rightLimit: 650,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'turret',
            enemyType: 'tank' // Tank torreta
        },
        {
            x: 780,
            y: 410,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.5,
            leftLimit: 770,
            rightLimit: 850,
            behavior: 'patrol',
            patrolLeftX: 750,
            patrolRightX: 900,
            patrolSpeed: 2.5,
            enemyType: 'basic'
        },
        {
            x: 1100,
            y: 350,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.8,
            leftLimit: 1090,
            rightLimit: 1170,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'turret',
            enemyType: 'basic'
        },
        {
            x: 1300,
            y: 250,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.0,
            leftLimit: 1290,
            rightLimit: 1370,
            behavior: 'patrol',
            patrolLeftX: 1250,
            patrolRightX: 1450,
            patrolSpeed: 3.0,
            enemyType: 'fast' // Fast rápido
        },
        {
            x: 1700,
            y: 330,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.7,
            leftLimit: 1690,
            rightLimit: 1770,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'static',
            enemyType: 'tank' // Tank estático con persecución
        },
        {
            x: 2100,
            y: 470,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.6,
            leftLimit: 2090,
            rightLimit: 2170,
            behavior: 'patrol',
            patrolLeftX: 2050,
            patrolRightX: 2250,
            patrolSpeed: 2.6,
            enemyType: 'basic'
        },
        {
            x: 2500,
            y: 270,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.1,
            leftLimit: 2490,
            rightLimit: 2570,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'turret',
            enemyType: 'tank' // Tank torreta avanzado
        },
        {
            x: 2900,
            y: 330,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.9,
            leftLimit: 2890,
            rightLimit: 2970,
            behavior: 'patrol',
            patrolLeftX: 2850,
            patrolRightX: 3050,
            patrolSpeed: 2.9,
            enemyType: 'fast' // Fast cerca del final
        },
        {
            x: 3100,
            y: 230,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.2,
            leftLimit: 3090,
            rightLimit: 3170,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'turret',
            enemyType: 'basic'
        }
    ],
    powerUpBoxes: [
        {
            x: 420,
            y: 430,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'health'
        },
        {
            x: 560,
            y: 310,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'fastShot'
        },
        {
            x: 1270,
            y: 250,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'damageBoost'
        },
        {
            x: 2520,
            y: 270,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'shield'
        },
        {
            x: 1950,
            y: 340,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'piercing'
        },
        {
            x: 3120,
            y: 200,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'health'
        }
    ],
    collectibles: [
        { x: 320, y: 510, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 580, y: 330, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 820, y: 410, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 1150, y: 350, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 1350, y: 250, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 1700, y: 330, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 2200, y: 270, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 2600, y: 270, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 3000, y: 230, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT }
    ],
    goal: {
        x: 3400,
        y: 200,
        width: 50,
        height: 100
    },
    vegetation: {
        trees: [
            { x: 350, y: GROUND_Y, size: 0.9 },
            { x: 1100, y: GROUND_Y, size: 1.0 },
            { x: 2100, y: GROUND_Y, size: 0.85 },
            { x: 2800, y: GROUND_Y, size: 1.05 }
        ],
        bushes: [
            { x: 600, y: GROUND_Y, width: 36, height: 13 },
            { x: 1300, y: GROUND_Y, width: 40, height: 14 },
            { x: 2300, y: GROUND_Y, width: 38, height: 15 },
            { x: 3100, y: GROUND_Y, width: 42, height: 13 }
        ]
    }
};

/**
 * Nivel 3: Desafío final.
 * Plataformas más separadas, enemigos estratégicos, menos ayuda.
 * Nivel expandido a 3500 píxeles de ancho.
 */
const LEVEL_3 = {
    name: 'Nivel 3',
    playerStart: {
        x: 30, // Movido más a la izquierda para evitar solapamiento con enemigo en x: 100
        y: GROUND_Y - PLAYER_HEIGHT - 40
    },
    platforms: [
        { x: 0, y: 600, width: 180, height: 20 },
        { x: 280, y: 490, width: 110, height: 20, canDropThrough: true },
        { x: 450, y: 360, width: 100, height: 20, canDropThrough: true },
        { x: 600, y: 440, width: 110, height: 20, canDropThrough: true },
        { x: 750, y: 290, width: 100, height: 20, canDropThrough: true },
        { x: 900, y: 600, width: 90, height: 20 },
        { x: 1100, y: 480, width: 100, height: 20, canDropThrough: true },
        { x: 1300, y: 350, width: 110, height: 20, canDropThrough: true },
        { x: 1500, y: 240, width: 100, height: 20, canDropThrough: true },
        { x: 1700, y: 600, width: 90, height: 20 },
        { x: 1900, y: 460, width: 110, height: 20, canDropThrough: true },
        { x: 2100, y: 330, width: 100, height: 20, canDropThrough: true },
        { x: 2300, y: 220, width: 110, height: 20, canDropThrough: true },
        { x: 2500, y: 600, width: 90, height: 20 },
        { x: 2700, y: 440, width: 110, height: 20, canDropThrough: true },
        { x: 2900, y: 310, width: 100, height: 20, canDropThrough: true },
        { x: 3100, y: 200, width: 110, height: 20, canDropThrough: true },
        { x: 3300, y: 600, width: 100, height: 20 },
        { x: 3400, y: 480, width: 100, height: 20, canDropThrough: true }
    ],
    enemies: [
        {
            x: 100,
            y: GROUND_Y - ENEMY_HEIGHT,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.0,
            leftLimit: 80, // Ajustado para evitar que patrulle demasiado cerca del spawn
            rightLimit: 160,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'static',
            enemyType: 'basic'
        },
        {
            x: 310,
            y: 460,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.0,
            leftLimit: 300,
            rightLimit: 380,
            behavior: 'patrol',
            patrolLeftX: 290, // Ajustado para evitar patrullar demasiado cerca de posibles respawns
            patrolRightX: 450,
            patrolSpeed: 3.0,
            enemyType: 'fast' // Fast rápido desde el inicio
        },
        {
            x: 470,
            y: 330,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.5,
            leftLimit: 460,
            rightLimit: 530,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'turret',
            enemyType: 'tank' // Tank torreta temprano
        },
        {
            x: 630,
            y: 410,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.0,
            leftLimit: 620,
            rightLimit: 700,
            behavior: 'patrol',
            patrolLeftX: 600,
            patrolRightX: 750,
            patrolSpeed: 3.0,
            enemyType: 'basic'
        },
        {
            x: 780,
            y: 260,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.5,
            leftLimit: 770,
            rightLimit: 840,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'turret',
            enemyType: 'basic'
        },
        {
            x: 1150,
            y: 450,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.2,
            leftLimit: 1140,
            rightLimit: 1220,
            behavior: 'patrol',
            patrolLeftX: 1100,
            patrolRightX: 1300,
            patrolSpeed: 3.2,
            enemyType: 'fast' // Fast en zona media
        },
        {
            x: 1330,
            y: 320,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.3,
            leftLimit: 1320,
            rightLimit: 1400,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'turret',
            enemyType: 'tank' // Tank torreta
        },
        {
            x: 1520,
            y: 210,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.6,
            leftLimit: 1510,
            rightLimit: 1580,
            behavior: 'patrol',
            patrolLeftX: 1500,
            patrolRightX: 1700,
            patrolSpeed: 3.6,
            enemyType: 'fast' // Fast muy rápido
        },
        {
            x: 1950,
            y: 430,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.1,
            leftLimit: 1940,
            rightLimit: 2020,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'static',
            enemyType: 'tank' // Tank estático con persecución
        },
        {
            x: 2130,
            y: 300,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.4,
            leftLimit: 2120,
            rightLimit: 2200,
            behavior: 'patrol',
            patrolLeftX: 2100,
            patrolRightX: 2300,
            patrolSpeed: 3.4,
            enemyType: 'basic'
        },
        {
            x: 2330,
            y: 190,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.7,
            leftLimit: 2320,
            rightLimit: 2390,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'turret',
            enemyType: 'tank' // Tank torreta avanzado
        },
        {
            x: 2750,
            y: 410,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.2,
            leftLimit: 2740,
            rightLimit: 2820,
            behavior: 'patrol',
            patrolLeftX: 2700,
            patrolRightX: 2900,
            patrolSpeed: 3.2,
            enemyType: 'fast' // Fast cerca del final
        },
        {
            x: 2930,
            y: 280,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.5,
            leftLimit: 2920,
            rightLimit: 3000,
            canShoot: true,
            shootCooldown: 2000,
            shootRange: 400,
            behavior: 'turret',
            enemyType: 'tank' // Tank torreta final
        },
        {
            x: 3130,
            y: 170,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 3.8,
            leftLimit: 3120,
            rightLimit: 3190,
            behavior: 'patrol',
            patrolLeftX: 3100,
            patrolRightX: 3300,
            patrolSpeed: 3.8,
            enemyType: 'fast' // Fast final muy rápido
        },
        {
            x: 3200,
            y: GROUND_Y - ENEMY_HEIGHT - 20,
            width: ENEMY_WIDTH,
            height: ENEMY_HEIGHT,
            speed: 2.0,
            leftLimit: 3150,
            rightLimit: 3350,
            canShoot: true,
            shootCooldown: ENEMY_BOSS_SHOOT_COOLDOWN_BASE,
            shootRange: 500,
            behavior: 'patrol',
            patrolLeftX: 3150,
            patrolRightX: 3350,
            patrolSpeed: 2.0,
            enemyType: 'boss' // Mini-boss final
        }
    ],
    powerUpBoxes: [
        {
            x: 480,
            y: 300,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'health'
        },
        {
            x: 1540,
            y: 200,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'fastShot'
        },
        {
            x: 2360,
            y: 180,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'damageBoost'
        },
        {
            x: 3000,
            y: 150,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'shield'
        },
        {
            x: 1800,
            y: 220,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'doubleShot'
        },
        {
            x: 2800,
            y: 140,
            width: POWER_UP_BOX_WIDTH,
            height: POWER_UP_BOX_HEIGHT,
            type: 'piercing'
        }
    ],
    collectibles: [
        { x: 330, y: 460, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 500, y: 330, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 680, y: 410, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 820, y: 260, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 1200, y: 450, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 1400, y: 320, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 1600, y: 210, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 2000, y: 430, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 2400, y: 190, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 2800, y: 280, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT },
        { x: 3200, y: 170, width: COLLECTIBLE_WIDTH, height: COLLECTIBLE_HEIGHT }
    ],
    goal: {
        x: 3400,
        y: 100,
        width: 50,
        height: 100
    },
    vegetation: {
        trees: [
            { x: 500, y: GROUND_Y, size: 0.95 },
            { x: 1400, y: GROUND_Y, size: 0.9 },
            { x: 2600, y: GROUND_Y, size: 1.0 }
        ],
        bushes: [
            { x: 800, y: GROUND_Y, width: 35, height: 12 },
            { x: 1700, y: GROUND_Y, width: 40, height: 14 },
            { x: 2900, y: GROUND_Y, width: 37, height: 13 }
        ]
    }
};

/**
 * ============================================
 * CLASE INPUTHANDLER
 * ============================================
 * Gestiona la entrada del teclado.
 * Escucha eventos keydown y keyup para mantener un registro de teclas activas.
 */
class InputHandler {
    constructor() {
        this.keys = new Set();
        this.keysPressed = new Set(); // Para detectar flancos de pulsación
        this.setupListeners();
    }

    /**
     * Configura los event listeners para el teclado.
     */
    setupListeners() {
        // Teclas del juego que deben bloquear el comportamiento por defecto del navegador
        const keysToBlock = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyH'];

        window.addEventListener('keydown', (e) => {
            // DEBUG BLOQUEO: Log de teclas relevantes presionadas
            const relevantKeys = ['Enter', 'Space', 'Escape', 'KeyP', 'KeyR', 'KeyN', 'KeyH', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyK'];
            if (relevantKeys.includes(e.code)) {
            }
            
            // Bloquear el comportamiento por defecto del navegador para las teclas del juego
            if (keysToBlock.includes(e.code)) {
                e.preventDefault();
            }

            if (!this.keys.has(e.code)) {
                this.keysPressed.add(e.code);
            }
            this.keys.add(e.code);
        });

        window.addEventListener('keyup', (e) => {
            // Bloquear el comportamiento por defecto del navegador para las teclas del juego
            if (keysToBlock.includes(e.code)) {
                e.preventDefault();
            }

            this.keys.delete(e.code);
            this.keysPressed.delete(e.code);
        });
    }

    /**
     * Verifica si una tecla está siendo presionada.
     * @param {string} keyCode - Código de la tecla (ej: 'ArrowLeft', 'Space')
     * @returns {boolean} - true si la tecla está presionada
     */
    isKeyPressed(keyCode) {
        return this.keys.has(keyCode);
    }

    /**
     * Verifica si una tecla acaba de ser presionada (flanco de subida).
     * @param {string} keyCode - Código de la tecla
     * @returns {boolean} - true si la tecla acaba de ser presionada
     */
    isKeyJustPressed(keyCode) {
        return this.keysPressed.has(keyCode);
    }

    /**
     * Limpia el estado de teclas presionadas (debe llamarse después de procesar).
     */
    clearPressedKeys() {
        this.keysPressed.clear();
    }

    /**
     * Verifica si el jugador está moviéndose a la izquierda.
     * @returns {boolean}
     */
    isMovingLeft() {
        return this.isKeyPressed('ArrowLeft') || this.isKeyPressed('KeyA');
    }

    /**
     * Verifica si el jugador está moviéndose a la derecha.
     * @returns {boolean}
     */
    isMovingRight() {
        return this.isKeyPressed('ArrowRight') || this.isKeyPressed('KeyD');
    }

    /**
     * Verifica si el jugador quiere saltar.
     * @returns {boolean}
     */
    isJumping() {
        return this.isKeyPressed('Space') || this.isKeyPressed('ArrowUp') || this.isKeyPressed('KeyW');
    }

    /**
     * Verifica si el jugador quiere moverse hacia abajo (para drop-through).
     * @returns {boolean}
     */
    isMovingDown() {
        return this.isKeyPressed('ArrowDown') || this.isKeyPressed('KeyS');
    }

    /**
     * Verifica si el jugador quiere disparar.
     * @returns {boolean}
     */
    isShooting() {
        return this.isKeyJustPressed('KeyK') || this.isKeyJustPressed('ControlRight');
    }
}

/**
 * ============================================
 * CLASE PARTICLE
 * ============================================
 * Representa una partícula para efectos visuales.
 */
class Particle {
    constructor(x, y, vx, vy, color, lifetime) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.lifetime = lifetime;
        this.maxLifetime = lifetime;
        this.size = 2 + Math.random() * 3;
    }

    /**
     * Actualiza la partícula.
     * @param {number} deltaTime - Tiempo transcurrido desde el último frame (en ms)
     */
    update(deltaTime) {
        const normalizedDelta = deltaTime / FRAME_TIME_MS;
        this.x += this.vx * normalizedDelta;
        this.y += this.vy * normalizedDelta;
        this.vy += 0.2 * normalizedDelta; // Gravedad ligera
        this.lifetime -= deltaTime;
    }

    /**
     * Verifica si la partícula está activa.
     * @returns {boolean}
     */
    isActive() {
        return this.lifetime > 0;
    }

    /**
     * Dibuja la partícula en el canvas.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    draw(context) {
        const alpha = this.lifetime / this.maxLifetime;
        const r = parseInt(this.color.slice(1, 3), 16);
        const g = parseInt(this.color.slice(3, 5), 16);
        const b = parseInt(this.color.slice(5, 7), 16);
        
        context.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        context.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
    }
}

/**
 * ============================================
 * CLASE POWERUPRING
 * ============================================
 * Representa un anillo expansivo para efectos visuales de power-ups.
 */
class PowerUpRing {
    constructor(x, y, color, maxRadius = 60, duration = 400) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.maxRadius = maxRadius;
        this.duration = duration;
        this.lifetime = duration;
        this.radius = 0;
    }

    /**
     * Actualiza el anillo expansivo.
     * @param {number} deltaTime - Tiempo transcurrido desde el último frame (en ms)
     */
    update(deltaTime) {
        this.lifetime -= deltaTime;
        if (this.lifetime > 0) {
            // El radio aumenta rápidamente
            const progress = 1 - (this.lifetime / this.duration);
            this.radius = this.maxRadius * progress;
        }
    }

    /**
     * Verifica si el anillo está activo.
     * @returns {boolean}
     */
    isActive() {
        return this.lifetime > 0;
    }

    /**
     * Dibuja el anillo expansivo en el canvas.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    draw(context) {
        if (!this.isActive()) return;

        const alpha = this.lifetime / this.duration;
        const r = parseInt(this.color.slice(1, 3), 16);
        const g = parseInt(this.color.slice(3, 5), 16);
        const b = parseInt(this.color.slice(5, 7), 16);

        context.save();
        context.globalAlpha = alpha;
        context.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        context.lineWidth = 3;
        context.beginPath();
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        context.stroke();
        
        // Anillo interno más tenue
        context.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.5})`;
        context.lineWidth = 2;
        context.beginPath();
        context.arc(this.x, this.y, this.radius * 0.7, 0, Math.PI * 2);
        context.stroke();
        
        context.restore();
    }
}

/**
 * POLISH: color de plataformas por nivel
 * Devuelve los colores de plataforma según el nivel actual.
 * @param {number} level - Número del nivel (1, 2, 3)
 * @returns {Object} Objeto con colores para fill, top, bottom, support, light
 */
function getPlatformColorForLevel(level) {
    if (level === 1) {
        return {
            fill: '#3c4b57',      // Gris azulado suave
            top: '#4c5b67',
            bottom: '#2c3b47',
            support: '#2d3a4f',
            light: 'rgba(100, 200, 255, 0.4)'
        };
    } else if (level === 2) {
        return {
            fill: '#2d3740',      // Gris más oscuro/industrial
            top: '#3d4750',
            bottom: '#1d2730',
            support: '#2d3a4f',
            light: 'rgba(100, 200, 255, 0.4)'
        };
    } else {
        // Nivel 3 / boss: tono algo más cálido o con ligero tinte rojizo
        return {
            fill: '#40353b',      // Tono cálido con tinte rojizo
            top: '#504550',
            bottom: '#302530',
            support: '#2d3a4f',
            light: 'rgba(100, 200, 255, 0.4)'
        };
    }
}

/**
 * ============================================
 * CLASE PLATFORM
 * ============================================
 * Representa una plataforma estática en el juego.
 */
class Platform {
    constructor(x, y, width, height, canDropThrough = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.canDropThrough = canDropThrough; // Permite atravesar hacia abajo si es true
        // REFACTOR PASO 3: nombres estándar y limpieza final
        this.compressionTimer = 0;
    }
    
    /**
     * Activa la animación de compresión visual cuando el jugador aterriza.
     */
    triggerCompression() {
        this.compressionTimer = 200;
    }
    
    /**
     * Actualiza el timer de compresión.
     * @param {number} deltaTime - Tiempo transcurrido desde el último frame (en ms)
     */
    updateCompression(deltaTime) {
        if (this.compressionTimer > 0) {
            this.compressionTimer = Math.max(0, this.compressionTimer - deltaTime);
        }
    }

    /**
     * Dibuja la plataforma en el canvas con textura visual según el nivel.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} levelIndex - Índice del nivel actual (0, 1, 2)
     */
    draw(context, levelIndex = 0) {
        // REFACTOR PASO 3: nombres estándar y limpieza final
        // Calcular offset de compresión visual (1-2 píxeles hacia abajo y vuelta)
        const compressionOffset = this.compressionTimer > 0
            ? (() => {
                const compressionProgress = 1 - (this.compressionTimer / 200);
                const easeOut = 1 - Math.pow(1 - compressionProgress, 3);
                return Math.sin(easeOut * Math.PI) * 2;
            })()
            : 0;
        
        const drawY = this.y + compressionOffset;
        
        // Sombra elíptica mejorada bajo la plataforma (más realista)
        context.save();
        context.fillStyle = 'rgba(0, 0, 0, 0.4)';
        context.beginPath();
        context.ellipse(
            this.x + this.width / 2,
            drawY + this.height + 3,
            this.width / 2 + 6,
            4,
            0, 0, Math.PI * 2
        );
        context.fill();
        // Sombra secundaria más suave
        context.fillStyle = 'rgba(0, 0, 0, 0.2)';
        context.beginPath();
        context.ellipse(
            this.x + this.width / 2,
            drawY + this.height + 4,
            this.width / 2 + 8,
            3,
            0, 0, Math.PI * 2
        );
        context.fill();
        context.restore();
        
        // REFACTOR PASO 3: nombres estándar y limpieza final
        const platformColors = getPlatformColorForLevel(levelIndex + 1);
        
        if (levelIndex === 0) {
            // Nivel 1: Azotea de edificio
            // Fondo principal (más claro para mejor contraste)
            context.fillStyle = platformColors.fill;
            context.fillRect(this.x, drawY, this.width, this.height);
            
            // Sombra inferior (más oscura) para volumen
            context.fillStyle = platformColors.bottom;
            context.fillRect(this.x, drawY + this.height - 4, this.width, 4);
            
            // Borde superior claro (superficie de azotea) - highlight mejorado
            context.fillStyle = platformColors.top;
            context.fillRect(this.x, drawY, this.width, 4);
            
            // Línea de luz sutil en el borde superior (1-2px cian suave)
            context.fillStyle = platformColors.light;
            context.fillRect(this.x, drawY, this.width, 2);
            
            // Remaches en plataformas grandes (detalles tipo placas)
            if (this.width > 120) {
                const rivetCount = Math.floor(this.width / 60);
                const rivetSize = 2;
                const rivetSpacing = this.width / (rivetCount + 1);
                context.fillStyle = '#7a8a9f'; // Color más claro para remaches
                for (let i = 1; i <= rivetCount; i++) {
                    const rivetX = this.x + rivetSpacing * i - rivetSize / 2;
                    const rivetY = drawY + 2;
                    context.fillRect(rivetX, rivetY, rivetSize, rivetSize);
                }
            }
            
            // Patas/columnas de soporte debajo (solo en algunas plataformas)
            if (this.width > 100) {
                const supportCount = Math.floor(this.width / 80);
                const supportWidth = 4;
                const supportHeight = 15;
                const spacing = this.width / (supportCount + 1);
                
                for (let i = 1; i <= supportCount; i++) {
                    const supportX = this.x + spacing * i - supportWidth / 2;
                    context.fillStyle = platformColors.support;
                    context.fillRect(supportX, drawY + this.height, supportWidth, supportHeight);
                }
            }
            
            // Líneas horizontales decorativas (detalles adicionales)
            if (this.width > 80) {
                context.strokeStyle = COLORS.PLATFORM_LEVEL1_BOTTOM;
                context.lineWidth = 1;
                const lineCount = Math.floor(this.height / 8);
                for (let i = 1; i < lineCount; i++) {
                    const lineY = drawY + (this.height / lineCount) * i;
                    context.beginPath();
                    context.moveTo(this.x + 2, lineY);
                    context.lineTo(this.x + this.width - 2, lineY);
                    context.stroke();
                }
            }
            
            // Borde exterior con más contraste
            context.strokeStyle = COLORS.PLATFORM_STROKE;
            context.lineWidth = 2;
            context.strokeRect(this.x, drawY, this.width, this.height);
            // Borde interior más claro para más profundidad
            context.strokeStyle = platformColors.top;
            context.lineWidth = 1;
            context.strokeRect(this.x + 1, drawY + 1, this.width - 2, this.height - 2);
            
        } else if (levelIndex === 1) {
            // Nivel 2: Estilo industrial con vigas
            // Fondo principal (más claro para mejor contraste)
            context.fillStyle = platformColors.fill;
            context.fillRect(this.x, drawY, this.width, this.height);
            
            // Sombra inferior (más oscura) para volumen
            context.fillStyle = platformColors.bottom;
            context.fillRect(this.x, drawY + this.height - 4, this.width, 4);
            
            // Borde superior claro - highlight mejorado
            context.fillStyle = platformColors.top;
            context.fillRect(this.x, drawY, this.width, 4);
            
            // Línea de luz sutil en el borde superior (1-2px cian suave)
            context.fillStyle = platformColors.light;
            context.fillRect(this.x, drawY, this.width, 2);
            
            // Remaches en plataformas grandes
            if (this.width > 120) {
                const rivetCount = Math.floor(this.width / 60);
                const rivetSize = 2;
                const rivetSpacing = this.width / (rivetCount + 1);
                context.fillStyle = '#7f8a9f'; // Color más claro para remaches
                for (let i = 1; i <= rivetCount; i++) {
                    const rivetX = this.x + rivetSpacing * i - rivetSize / 2;
                    const rivetY = drawY + 2;
                    context.fillRect(rivetX, rivetY, rivetSize, rivetSize);
                }
            }
            
            // Vigas verticales
            context.strokeStyle = COLORS.PLATFORM_LEVEL2_BEAM;
            context.lineWidth = 2;
            const beamSpacing = 30;
            for (let i = this.x + beamSpacing; i < this.x + this.width; i += beamSpacing) {
                context.beginPath();
                context.moveTo(i, drawY);
                context.lineTo(i, drawY + this.height);
                context.stroke();
            }
            
            // Vigas horizontales (refuerzos)
            context.strokeStyle = COLORS.PLATFORM_LEVEL2_BEAM;
            context.lineWidth = 1;
            const horizontalBeamY = drawY + this.height / 2;
            context.beginPath();
            context.moveTo(this.x, horizontalBeamY);
            context.lineTo(this.x + this.width, horizontalBeamY);
            context.stroke();
            
            // Líneas horizontales decorativas (detalles adicionales)
            if (this.width > 80) {
                context.strokeStyle = COLORS.PLATFORM_LEVEL2_BOTTOM;
                context.lineWidth = 1;
                const lineCount = Math.floor(this.height / 8);
                for (let i = 1; i < lineCount; i++) {
                    const lineY = drawY + (this.height / lineCount) * i;
                    context.beginPath();
                    context.moveTo(this.x + 2, lineY);
                    context.lineTo(this.x + this.width - 2, lineY);
                    context.stroke();
                }
            }
            
            // Borde exterior con más contraste
            context.strokeStyle = COLORS.PLATFORM_STROKE;
            context.lineWidth = 2;
            context.strokeRect(this.x, drawY, this.width, this.height);
            // Borde interior más claro para más profundidad
            context.strokeStyle = platformColors.top;
            context.lineWidth = 1;
            context.strokeRect(this.x + 1, drawY + 1, this.width - 2, this.height - 2);
            
        } else {
            // Nivel 3: Plataformas pesadas con borde irregular
            // Fondo principal (más claro para mejor contraste)
            context.fillStyle = platformColors.fill;
            context.fillRect(this.x, drawY, this.width, this.height);
            
            // Sombra inferior (más oscura) para volumen
            context.fillStyle = platformColors.bottom;
            context.fillRect(this.x, drawY + this.height - 4, this.width, 4);
            
            // REFACTOR PASO 3: nombres estándar y limpieza final
            // Borde superior roto/irregular (escalones pequeños)
            context.fillStyle = platformColors.top;
            const stepWidth = 8;
            const stepHeight = 2;
            let currentX = this.x;
            let stepOffset = 0;
            while (currentX < this.x + this.width) {
                const stepSize = Math.min(stepWidth, this.x + this.width - currentX);
                context.fillRect(currentX, drawY + stepOffset, stepSize, stepHeight);
                currentX += stepSize;
                stepOffset = (stepOffset + 1) % 3;
            }
            
            // Línea de luz sutil en el borde superior (1-2px cian suave)
            context.fillStyle = platformColors.light;
            context.fillRect(this.x, drawY, this.width, 2);
            
            // Remaches en plataformas grandes
            if (this.width > 120) {
                const rivetCount = Math.floor(this.width / 60);
                const rivetSize = 2;
                const rivetSpacing = this.width / (rivetCount + 1);
                context.fillStyle = '#7f8a9f'; // Color más claro para remaches
                for (let i = 1; i <= rivetCount; i++) {
                    const rivetX = this.x + rivetSpacing * i - rivetSize / 2;
                    const rivetY = drawY + 2;
                    context.fillRect(rivetX, rivetY, rivetSize, rivetSize);
                }
            }
            
            // Detalles de textura (grietas/desgaste) - usando hash determinista
            context.strokeStyle = COLORS.PLATFORM_LEVEL3_DETAIL;
            context.lineWidth = 1;
            const detailCount = Math.floor(this.width / 40);
            for (let i = 0; i < detailCount; i++) {
                const detailX = this.x + (this.width / detailCount) * i;
                // Hash determinista basado en posición de la plataforma
                const hash = ((this.x * 17 + this.y * 23 + i * 31) % 100) / 100;
                const detailY = drawY + 5 + hash * (this.height - 10);
                context.beginPath();
                context.moveTo(detailX, detailY);
                context.lineTo(detailX + 3, detailY + 2);
                context.stroke();
            }
            
            // Líneas horizontales decorativas (detalles adicionales)
            if (this.width > 80) {
                context.strokeStyle = COLORS.PLATFORM_LEVEL3_BOTTOM;
                context.lineWidth = 1;
                const lineCount = Math.floor(this.height / 8);
                for (let i = 1; i < lineCount; i++) {
                    const lineY = drawY + (this.height / lineCount) * i;
                    context.beginPath();
                    context.moveTo(this.x + 2, lineY);
                    context.lineTo(this.x + this.width - 2, lineY);
                    context.stroke();
                }
            }
            
            // Borde exterior más grueso con más contraste
            context.strokeStyle = COLORS.PLATFORM_STROKE;
            context.lineWidth = 2;
            context.strokeRect(this.x, drawY, this.width, this.height);
            // Borde interior más claro para más profundidad
            context.strokeStyle = platformColors.top;
            context.lineWidth = 1;
            context.strokeRect(this.x + 1, drawY + 1, this.width - 2, this.height - 2);
        }
    }
}

/**
 * ============================================
 * CLASE PROJECTILE
 * ============================================
 * Representa un proyectil disparado por el jugador.
 */
class Projectile {
    constructor(x, y, direction, weaponType = 'basic', isEnemyProjectile = false) {
        this.x = x;
        this.y = y;
        this.width = PROJECTILE_WIDTH;
        this.height = PROJECTILE_HEIGHT;
        this.speedX = isEnemyProjectile ? ENEMY_PROJECTILE_SPEED : PROJECTILE_SPEED;
        this.direction = direction; // 1 para derecha, -1 para izquierda
        this.active = true;
        this.weaponType = weaponType; // 'basic', 'fastShot', 'damageBoost', 'doubleShot', 'piercing'
        this.isEnemyProjectile = isEnemyProjectile; // Indica si es un proyectil enemigo
        this.isTankProjectile = false; // Indica si es un proyectil de tank (más daño)
        this.vibrationOffset = 0; // Offset para vibración visual en power-up
        
        // REFACTOR PASO 3: nombres estándar y limpieza final
        // Soporte para balas perforantes
        this.piercing = (weaponType === 'piercing');
        this.pierceHits = 0;
        this.pierceCount = 0; // Compatibilidad con código existente
        this.maxPierceCount = 2;
        
        // Compatibilidad con código antiguo que usa isPowerUpShot
        this.isPowerUpShot = (weaponType === 'fastShot' || weaponType === 'damageBoost' || weaponType === 'doubleShot' || weaponType === 'piercing');
    }

    /**
     * Actualiza la posición del proyectil.
     * @param {number} deltaTime - Tiempo transcurrido desde el último frame (en ms)
     */
    update(deltaTime) {
        if (!this.active) return;

        const normalizedDelta = deltaTime / FRAME_TIME_MS;
        this.x += this.speedX * this.direction * normalizedDelta;

        // Los proyectiles se desactivan al salir del nivel, no solo del canvas visible
        if (this.x < -100 || this.x > LEVEL_WIDTH + 100) {
            this.active = false;
        }
    }

    /**
     * Dibuja el proyectil en el canvas.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    draw(context) {
        if (!this.active) return;

        // REFACTOR PASO 3: nombres estándar y limpieza final
        // Vibración sutil para power-up (solo visual)
        const hasVibration = this.weaponType === 'fastShot' || this.weaponType === 'damageBoost';
        this.vibrationOffset = hasVibration ? Math.sin(Date.now() * 0.02) * 0.5 : 0;

        const drawX = this.x + this.vibrationOffset;
        const tailLength = (this.weaponType === 'fastShot' || this.weaponType === 'damageBoost') ? 12 : 8;
        const tailOffset = this.direction === 1 ? -tailLength : this.width;

        // Dibujar proyectil enemigo (cian) - no cambia
        if (this.isEnemyProjectile) {
            // Estela cian
            context.fillStyle = 'rgba(0, 255, 255, 0.4)';
            context.fillRect(drawX + tailOffset, this.y + 1, tailLength, this.height - 2);
            
            // Cuerpo principal (cian)
            context.fillStyle = '#00ffff';
            context.fillRect(drawX, this.y, this.width, this.height);
            
            // Borde cian oscuro
            context.strokeStyle = '#00cccc';
            context.lineWidth = 1;
            context.strokeRect(drawX, this.y, this.width, this.height);
            
            // Núcleo claro
            context.fillStyle = '#88ffff';
            context.fillRect(drawX + 2, this.y + 2, 4, 4);
            return;
        }

        // Proyectiles del jugador según weaponType
        if (this.weaponType === 'fastShot') {
            // DISPARO RÁPIDO: Proyectil más largo/angosto, color cian/neón, doble estela
            const projectileWidth = this.width + 4; // Más largo
            const projectileHeight = this.height - 2; // Más angosto
            const projectileX = drawX - 2; // Ajustar posición
            const projectileY = this.y + 1;
            
            // Estela principal (más brillante)
            context.fillStyle = 'rgba(0, 255, 255, 0.6)';
            context.fillRect(drawX + tailOffset, projectileY, tailLength, projectileHeight);
            
            // Estela secundaria (más tenue, detrás)
            const secondaryTailOffset = this.direction === 1 ? -tailLength * 1.5 : projectileWidth + tailLength * 0.5;
            context.fillStyle = 'rgba(0, 200, 255, 0.3)';
            context.fillRect(drawX + secondaryTailOffset, projectileY + 1, tailLength * 0.7, projectileHeight - 2);
            
            // Cuerpo principal (cian brillante, más largo)
            context.fillStyle = '#00ffff';
            context.fillRect(projectileX, projectileY, projectileWidth, projectileHeight);
            
            // Borde neón
            context.strokeStyle = '#ffffff';
            context.lineWidth = 1.5;
            context.strokeRect(projectileX, projectileY, projectileWidth, projectileHeight);
            
            // Núcleo brillante
            context.fillStyle = '#ffffff';
            context.fillRect(projectileX + 2, projectileY + 2, 4, 2);
            
            // Centro súper brillante
            context.fillStyle = '#ffff00';
            context.fillRect(projectileX + 3, projectileY + 2, 2, 2);
        } else if (this.weaponType === 'damageBoost') {
            // DAÑO EXTRA: Proyectil más grande, amarillo/anaranjado con borde rojo, chispas
            const projectileSize = this.width + 2; // Un poco más grande
            const projectileX = drawX - 1;
            const projectileY = this.y - 1;
            
            // Estela amarilla/anaranjada
            context.fillStyle = 'rgba(255, 200, 0, 0.5)';
            context.fillRect(drawX + tailOffset, projectileY + 1, tailLength, projectileSize - 2);
            
            // Cuerpo principal (amarillo/anaranjado)
            context.fillStyle = '#ffaa00';
            context.fillRect(projectileX, projectileY, projectileSize, projectileSize);
            
            // Borde rojo
            context.strokeStyle = '#ff0000';
            context.lineWidth = 2;
            context.strokeRect(projectileX, projectileY, projectileSize, projectileSize);
            
            // Núcleo brillante
            context.fillStyle = '#ffff00';
            context.fillRect(projectileX + 2, projectileY + 2, 4, 4);
            
            // REFACTOR PASO 3: nombres estándar y limpieza final
            // Chispas alrededor (2-3 píxeles)
            context.fillStyle = '#ff6600';
            const sparkCenterX = projectileX + projectileSize / 2 - 1;
            const sparkCenterY = projectileY + projectileSize / 2 - 1;
            context.fillRect(sparkCenterX, projectileY - 2, 2, 2);
            context.fillRect(sparkCenterX, projectileY + projectileSize, 2, 2);
            context.fillRect(projectileX - 2, sparkCenterY, 2, 2);
            context.fillRect(projectileX + projectileSize, sparkCenterY, 2, 2);
        } else if (this.weaponType === 'doubleShot') {
            // REFACTOR PASO 3: nombres estándar y limpieza final
            // DISPARO DOBLE: Dos balas paralelas, color púrpura/violeta
            context.fillStyle = 'rgba(170, 68, 255, 0.4)';
            context.fillRect(drawX + tailOffset, this.y + 1, tailLength, this.height - 2);
            
            context.fillStyle = '#aa44ff';
            context.fillRect(drawX, this.y, this.width, this.height);
            
            context.strokeStyle = '#8844cc';
            context.lineWidth = 1;
            context.strokeRect(drawX, this.y, this.width, this.height);
            
            context.fillStyle = '#cc88ff';
            context.fillRect(drawX + 2, this.y + 2, 4, 4);
            
            context.fillStyle = '#ffffff';
            context.fillRect(drawX + 3, this.y + 3, 2, 2);
        } else if (this.weaponType === 'piercing') {
            // REFACTOR PASO 3: nombres estándar y limpieza final
            // DISPARO PERFORANTE: Color naranja/rojo, más grande, con núcleo brillante
            const piercingSize = this.width + 1;
            const piercingX = drawX - 0.5;
            const piercingY = this.y - 0.5;
            
            context.fillStyle = 'rgba(255, 136, 68, 0.5)';
            context.fillRect(drawX + tailOffset, piercingY + 1, tailLength, piercingSize - 2);
            
            context.fillStyle = '#ff8844';
            context.fillRect(piercingX, piercingY, piercingSize, piercingSize);
            
            context.strokeStyle = '#ff6600';
            context.lineWidth = 1.5;
            context.strokeRect(piercingX, piercingY, piercingSize, piercingSize);
            
            context.fillStyle = '#ffaa66';
            context.fillRect(piercingX + 2, piercingY + 2, 4, 4);
            
            context.fillStyle = '#ffffff';
            context.fillRect(piercingX + 3, piercingY + 3, 2, 2);
        } else {
            // DISPARO BÁSICO: Blanco/amarillo suave con estela simple
            context.fillStyle = COLORS.PROJECTILE_TAIL_LIGHT;
            context.fillRect(drawX + tailOffset, this.y + 1, tailLength, this.height - 2);
            
            context.fillStyle = COLORS.PROJECTILE_TAIL_MID;
            const midTailOffset = this.direction === 1 ? -tailLength / 2 : this.width + tailLength / 2;
            context.fillRect(drawX + midTailOffset, this.y + 1, tailLength / 2, this.height - 2);

            context.fillStyle = COLORS.PROJECTILE_FILL;
            context.fillRect(drawX, this.y, this.width, this.height);

            context.strokeStyle = COLORS.PROJECTILE_STROKE;
            context.lineWidth = 1;
            context.strokeRect(drawX, this.y, this.width, this.height);

            context.fillStyle = COLORS.PROJECTILE_CORE;
            context.fillRect(drawX + 2, this.y + 2, 4, 4);
            
            context.fillStyle = COLORS.PROJECTILE_NUCLEUS;
            context.fillRect(drawX + 3, this.y + 3, 2, 2);
        }
    }
}

/**
 * ============================================
 * CLASE COLLECTIBLE
 * ============================================
 * Representa un coleccionable opcional (chip de datos) que el jugador puede recoger.
 * Los master chips son especiales: deben desbloquearse antes de recogerse.
 */
class Collectible {
    constructor(x, y, width = COLLECTIBLE_WIDTH, height = COLLECTIBLE_HEIGHT, isMaster = false) {
        // IMPORTANTE: Las coordenadas x, y son ABSOLUTAS del mundo y NUNCA deben modificarse después de la creación
        // Solo se establecen una vez aquí desde los datos del nivel
        this.x = x;
        this.y = y;
        this.isMaster = isMaster;
        
        // Los master chips son más grandes (doble tamaño)
        if (isMaster) {
            this.width = width * 2;
            this.height = height * 2;
        } else {
            this.width = width;
            this.height = height;
        }
        
        // Estado para master chips: 'closed' | 'opened' | 'collected'
        // Los chips normales siempre están 'opened' (comportamiento original)
        if (isMaster) {
            this.state = 'closed'; // Empiezan cerrados
        } else {
            this.state = 'opened'; // Chips normales siempre abiertos
        }
        
        this.collected = false;
        this.floatOffset = Math.random() * Math.PI * 2; // Fase aleatoria para animación flotante
        this.floatSpeed = 0.003; // Velocidad de la animación flotante
    }

    /**
     * Actualiza la animación del coleccionable (flotación suave).
     * IMPORTANTE: Este método NUNCA modifica this.x o this.y.
     * Solo actualiza floatOffset para la animación visual de flotación.
     * @param {number} deltaTime - Tiempo transcurrido desde el último frame (en ms)
     */
    update(deltaTime) {
        // Animación de flotación suave (solo si no está recogido)
        // NUNCA modificar this.x o this.y aquí - las coordenadas son fijas en el mundo
        if (!this.collected && this.state !== 'collected') {
            this.floatOffset += this.floatSpeed * deltaTime;
        }
    }

    /**
     * Dibuja el coleccionable en el canvas.
     * IMPORTANTE: El contexto ya está trasladado por la cámara (context.translate(-cameraX, 0)),
     * por lo que debemos usar directamente las coordenadas de mundo (this.x, this.y).
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} cameraX - Posición X de la cámara solo para verificación de culling (opcional)
     */
    draw(context, cameraX = 0) {
        if (this.collected || this.state === 'collected') return;

        // IMPORTANTE: NO restar cameraX aquí porque el contexto ya está trasladado
        // Usar directamente las coordenadas de mundo
        const drawX = this.x;
        // Flotación mejorada con oscilación más suave (más píxeles)
        const floatAmount = this.isMaster ? 3 : 2; // Más flotación
        const drawY = this.y + Math.sin(this.floatOffset) * floatAmount;

        // Verificación de culling usando coordenadas de mundo con la cámara
        const screenX = drawX - cameraX;
        if (screenX + this.width < 0 || screenX > CANVAS_WIDTH || 
            drawY + this.height < 0 || drawY > CANVAS_HEIGHT) {
            return;
        }

        // ===== MASTER CHIPS: CUBO CERRADO O ABIERTO =====
        if (this.isMaster) {
            if (this.state === 'closed') {
                // ===== CUBO CERRADO (más grande, color distintivo) =====
                const CLOSED_BASE_COLOR = '#0d4a2a';        // Verde oscuro sólido
                const CLOSED_BORDER_COLOR = '#00ff88';     // Verde/cian brillante
                const CLOSED_BORDER_THICKNESS = 3;          // Borde grueso
                
                // Pulso más pronunciado para cajas cerradas
                const pulseIntensity = 0.5 + Math.sin(this.floatOffset * 0.8) * 0.3;
                
                // Cubo sólido (fondo)
                context.fillStyle = CLOSED_BASE_COLOR;
                context.fillRect(drawX, drawY, this.width, this.height);
                
                // Borde grueso con pulso
                const r = parseInt(CLOSED_BORDER_COLOR.slice(1, 3), 16);
                const g = parseInt(CLOSED_BORDER_COLOR.slice(3, 5), 16);
                const b = parseInt(CLOSED_BORDER_COLOR.slice(5, 7), 16);
                context.strokeStyle = `rgba(${r}, ${g}, ${b}, ${pulseIntensity})`;
                context.lineWidth = CLOSED_BORDER_THICKNESS;
                context.strokeRect(drawX, drawY, this.width, this.height);
                
                // Detalle: líneas que sugieren que es una caja cerrada
                context.strokeStyle = `rgba(${r}, ${g}, ${b}, ${pulseIntensity * 0.5})`;
                context.lineWidth = 1;
                // Línea horizontal central (sugiere tapa)
                context.beginPath();
                context.moveTo(drawX + this.width * 0.2, drawY + this.height * 0.3);
                context.lineTo(drawX + this.width * 0.8, drawY + this.height * 0.3);
                context.stroke();
                // Línea vertical (sugiere costura)
                context.beginPath();
                context.moveTo(drawX + this.width * 0.5, drawY + this.height * 0.1);
                context.lineTo(drawX + this.width * 0.5, drawY + this.height * 0.5);
                context.stroke();
            } else if (this.state === 'opened') {
                // ===== CUBO ABIERTO CON SÍMBOLO L GRANDE =====
                const OPENED_BASE_COLOR = '#1a3a4a';        // Azul/verde oscuro (fondo del cuadrado)
                const OPENED_BORDER_COLOR = '#4a9bc4';     // Azul claro (borde)
                const OPENED_INTERIOR_COLOR = '#2a5a6a';   // Interior más claro
                const SYMBOL_COLOR = '#ffffff';            // Blanco (símbolo L)
                
                // Pulso suave
                const pulseIntensity = 0.4 + Math.sin(this.floatOffset * 0.8) * 0.2;
                
                // Fondo del cubo
                context.fillStyle = OPENED_BASE_COLOR;
                context.fillRect(drawX, drawY, this.width, this.height);
                
                // Interior más claro (sugiere que está abierto)
                const interiorPadding = 4;
                context.fillStyle = OPENED_INTERIOR_COLOR;
                context.fillRect(
                    drawX + interiorPadding, 
                    drawY + interiorPadding, 
                    this.width - interiorPadding * 2, 
                    this.height - interiorPadding * 2
                );
                
                // Borde con pulso
                const r = parseInt(OPENED_BORDER_COLOR.slice(1, 3), 16);
                const g = parseInt(OPENED_BORDER_COLOR.slice(3, 5), 16);
                const b = parseInt(OPENED_BORDER_COLOR.slice(5, 7), 16);
                context.strokeStyle = `rgba(${r}, ${g}, ${b}, ${pulseIntensity})`;
                context.lineWidth = 2.5;
                context.strokeRect(drawX, drawY, this.width, this.height);
                
                // ===== SÍMBOLO L GRANDE Y CLARO =====
                const centerX = drawX + this.width / 2;
                const centerY = drawY + this.height / 2;
                const symbolThickness = Math.max(3, this.width * 0.12); // Grosor proporcional pero mínimo 3px
                const symbolSize = this.width * 0.6; // Símbolo más grande (60% del ancho)
                
                context.fillStyle = SYMBOL_COLOR;
                
                // Barra vertical (izquierda)
                const verticalBarX = centerX - symbolSize / 2;
                const verticalBarY = centerY - symbolSize / 2;
                context.fillRect(verticalBarX, verticalBarY, symbolThickness, symbolSize);
                
                // Barra horizontal (abajo)
                const horizontalBarX = centerX - symbolSize / 2;
                const horizontalBarY = centerY + symbolSize / 2 - symbolThickness;
                context.fillRect(horizontalBarX, horizontalBarY, symbolSize, symbolThickness);
            }
        } else {
            // ===== CHIPS NORMALES MEJORADOS =====
            const BASE_COLOR = '#1a3a4a';        // Azul/verde oscuro (fondo del cuadrado)
            const BORDER_COLOR = '#4a9bc4';      // Azul claro (borde)
            const SYMBOL_COLOR = '#ffffff';      // Blanco (símbolo interior)
            const GLOW_COLOR = '#ffff00';        // Amarillo neón para destello

            // ===== DESTELLO QUE SE ENCIENDE Y APAGA (alpha oscilante) =====
            const glowAlpha = (Math.sin(this.floatOffset * 1.2) + 1) * 0.5; // Entre 0 y 1
            const pulseIntensity = 0.5 + Math.sin(this.floatOffset * 0.8) * 0.3; // Entre 0.2 y 0.8
            const borderAlpha = pulseIntensity;

            // ===== HALO BRILLANTE EXTERIOR (destello) =====
            context.save();
            context.globalAlpha = glowAlpha * 0.4;
            context.fillStyle = GLOW_COLOR;
            const glowSize = 4;
            context.fillRect(drawX - glowSize, drawY - glowSize, this.width + glowSize * 2, this.height + glowSize * 2);
            context.restore();

            // ===== CUADRADO BASE (fondo oscuro) =====
            context.fillStyle = BASE_COLOR;
            context.fillRect(drawX, drawY, this.width, this.height);

            // ===== BORDE BRILLANTE CON PULSO =====
            const r = parseInt(BORDER_COLOR.slice(1, 3), 16);
            const g = parseInt(BORDER_COLOR.slice(3, 5), 16);
            const b = parseInt(BORDER_COLOR.slice(5, 7), 16);
            // Borde exterior brillante
            context.strokeStyle = `rgba(${r}, ${g}, ${b}, ${borderAlpha})`;
            context.lineWidth = 2;
            context.strokeRect(drawX, drawY, this.width, this.height);
            // Borde interior más brillante (destello)
            context.strokeStyle = `rgba(255, 255, 0, ${glowAlpha * 0.8})`;
            context.lineWidth = 1;
            context.strokeRect(drawX + 1, drawY + 1, this.width - 2, this.height - 2);

            // ===== SÍMBOLO INTERIOR ESTILIZADO (forma de "L" geométrica) =====
            const centerX = drawX + this.width / 2;
            const centerY = drawY + this.height / 2;
            const symbolThickness = 2;
            const symbolSize = this.width * 0.5;
            
            context.fillStyle = SYMBOL_COLOR;
            
            // Barra vertical (izquierda)
            const verticalBarX = centerX - symbolSize / 2;
            const verticalBarY = centerY - symbolSize / 2;
            context.fillRect(verticalBarX, verticalBarY, symbolThickness, symbolSize);
            
            // Barra horizontal (abajo)
            const horizontalBarX = centerX - symbolSize / 2;
            const horizontalBarY = centerY + symbolSize / 2 - symbolThickness;
            context.fillRect(horizontalBarX, horizontalBarY, symbolSize, symbolThickness);
        }
    }
}


/**
 * ============================================
 * CLASE BACKGROUNDNPC
 * ============================================
 * Representa un NPC decorativo de fondo que patrulla entre dos puntos.
 * No tiene colisión ni lógica de juego, es puramente visual.
 */
class BackgroundNpc {
    constructor(x, y, variant = 0, patrolLeftX, patrolRightX, speed = 0.3) {
        this.x = x;
        this.y = y;
        this.variant = variant; // Variante visual (0 o 1)
        this.patrolLeftX = patrolLeftX;
        this.patrolRightX = patrolRightX;
        this.speed = speed; // Velocidad de patrulla (muy baja, solo decoración)
        this.direction = 1; // 1 = derecha, -1 = izquierda
        this.animationFrame = 0; // Frame de animación (0 o 1)
        this.animationTimer = 0; // Timer para cambio de frame
    }

    /**
     * Actualiza la posición del NPC (patrulla ping-pong) y la animación.
     * @param {number} deltaTime - Tiempo transcurrido desde el último frame (en ms)
     */
    update(deltaTime) {
        // Movimiento de patrulla (ping-pong)
        this.x += this.direction * this.speed * (deltaTime / 16.67); // Normalizado a 60 FPS
        
        // Cambiar dirección al llegar a los límites
        if (this.x >= this.patrolRightX) {
            this.x = this.patrolRightX;
            this.direction = -1;
        } else if (this.x <= this.patrolLeftX) {
            this.x = this.patrolLeftX;
            this.direction = 1;
        }
        
        // Animación de frame (cambiar cada ~400ms)
        this.animationTimer += deltaTime;
        if (this.animationTimer >= 400) {
            this.animationTimer = 0;
            this.animationFrame = (this.animationFrame + 1) % 2;
        }
    }

    /**
     * MEJORA VISUAL NPC: Dibuja el NPC mejorado con detalles y animación idle
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} cameraOffsetX - Offset de la cámara para parallax
     * @param {number} playerX - Posición X del jugador (para mirar al jugador)
     */
    draw(context, cameraOffsetX, playerX = null) {
        // Aplicar parallax (factor 0.8)
        const npcParallaxX = cameraOffsetX * 0.8;
        const npcX = this.x - npcParallaxX;
        const npcY = this.y;
        
        // Solo dibujar si está en pantalla
        if (npcX > -50 && npcX < CANVAS_WIDTH + 50) {
            // DETALLE VISUAL: Si el jugador está cerca en X, usar variante del sprite como si "mirara" al jugador
            let facingDirection = this.direction; // Por defecto, dirección de movimiento
            const LOOK_DISTANCE = 150; // Distancia en X para activar el "mirar"
            if (playerX !== null && Math.abs(playerX - this.x) < LOOK_DISTANCE) {
                // Si el jugador está a la izquierda del NPC, mirar izquierda (-1)
                // Si el jugador está a la derecha del NPC, mirar derecha (1)
                facingDirection = playerX < this.x ? -1 : 1;
            }
            
            // MEJORA VISUAL NPC: Animación idle suave (balanceo cada ~500ms)
            const idlePhase = Math.floor(this.animationTimer / 500) % 2;
            const idleOffsetX = idlePhase === 0 ? 0 : 1; // Desplazamiento sutil de la cabeza
            const idleOffsetY = Math.sin(this.animationTimer * 0.01) * 0.5; // Balanceo vertical muy sutil
            
            // Sombra elíptica oscura en el suelo
            context.save();
            context.fillStyle = 'rgba(0, 0, 0, 0.4)';
            context.beginPath();
            const shadowY = GROUND_Y;
            context.ellipse(npcX + 10, shadowY, 10, 4, 0, 0, Math.PI * 2);
            context.fill();
            context.restore();
            
            // MEJORA VISUAL NPC: Cuerpo más detallado
            const bodyWidth = 18;
            const bodyHeight = 24;
            const bodyX = npcX + 1;
            const bodyY = npcY - bodyHeight + idleOffsetY;
            
            // Parte superior del cuerpo (camiseta)
            const shirtHeight = bodyHeight - 10;
            context.fillStyle = COLORS.PLAYER_SHIRT;
            context.fillRect(bodyX, bodyY, bodyWidth, shirtHeight);
            context.strokeStyle = COLORS.PLAYER_BORDER;
            context.lineWidth = 1;
            context.strokeRect(bodyX, bodyY, bodyWidth, shirtHeight);
            
            // Línea de separación camisa/pantalón
            context.strokeStyle = COLORS.PLAYER_BORDER;
            context.lineWidth = 1;
            context.beginPath();
            context.moveTo(bodyX, bodyY + shirtHeight);
            context.lineTo(bodyX + bodyWidth, bodyY + shirtHeight);
            context.stroke();
            
            // Pantalones
            const pantsHeight = 10;
            const pantsY = bodyY + shirtHeight;
            context.fillStyle = COLORS.PLAYER_PANTS;
            context.fillRect(bodyX, pantsY, bodyWidth, pantsHeight);
            context.strokeRect(bodyX, pantsY, bodyWidth, pantsHeight);
            
            // Detalle: bolsillo pequeño
            const pocketX = bodyX + bodyWidth - 6;
            const pocketY = pantsY + 2;
            context.fillStyle = COLORS.PLAYER_PANTS;
            context.fillRect(pocketX, pocketY, 4, 3);
            context.strokeStyle = '#888888';
            context.lineWidth = 0.5;
            context.strokeRect(pocketX, pocketY, 4, 3);
            
            // MEJORA VISUAL NPC: Cabeza mejorada con ojos y boca
            const headSize = 12;
            const headX = npcX + (20 - headSize) / 2 + idleOffsetX;
            const headY = bodyY - headSize;
            context.fillStyle = COLORS.PLAYER_SKIN;
            context.fillRect(headX, headY, headSize, headSize);
            context.strokeStyle = COLORS.PLAYER_BORDER;
            context.lineWidth = 1;
            context.strokeRect(headX, headY, headSize, headSize);
            
            // Ojos que miran al jugador
            const eyeY = headY + headSize * 0.4;
            const eyeOffset = facingDirection === 1 ? 2 : -2;
            // Ojo izquierdo
            context.fillStyle = '#000000';
            context.fillRect(headX + headSize / 2 - 3 + eyeOffset, eyeY, 2, 2);
            // Ojo derecho
            context.fillRect(headX + headSize / 2 + 1 + eyeOffset, eyeY, 2, 2);
            
            // MEJORA VISUAL NPC: Boca simple (1-2 píxeles)
            const mouthY = headY + headSize * 0.65;
            context.strokeStyle = '#000000';
            context.lineWidth = 1;
            context.beginPath();
            context.moveTo(headX + headSize / 2 - 2, mouthY);
            context.lineTo(headX + headSize / 2 + 2, mouthY);
            context.stroke();
            
            // MEJORA VISUAL NPC: Brazos con animación idle
            const armY = bodyY + 6;
            const armOffset = idlePhase === 0 ? 0 : 1; // Movimiento sutil de brazos
            const leftArmX = bodyX - 3 - armOffset;
            const rightArmX = bodyX + bodyWidth + armOffset;
            context.fillStyle = COLORS.PLAYER_SHIRT;
            // Brazo izquierdo
            context.fillRect(leftArmX, armY, 4, 8);
            context.strokeStyle = '#888888';
            context.lineWidth = 0.5;
            context.strokeRect(leftArmX, armY, 4, 8);
            // Brazo derecho
            context.fillRect(rightArmX, armY, 4, 8);
            context.strokeRect(rightArmX, armY, 4, 8);
            
            // MEJORA VISUAL NPC: Detalles según variante
            if (this.variant === 1) {
                // Gorra o pelo
                context.fillStyle = COLORS.PLAYER_HAIR;
                context.fillRect(headX + 1, headY - 3, headSize - 2, 4);
                context.strokeStyle = COLORS.PLAYER_BORDER;
                context.lineWidth = 1;
                context.strokeRect(headX + 1, headY - 3, headSize - 2, 4);
            } else {
                // Mochila pequeña
                const backpackX = bodyX + bodyWidth - 2;
                const backpackY = bodyY + 4;
                context.fillStyle = '#333333';
                context.fillRect(backpackX, backpackY, 3, 8);
                context.strokeStyle = '#222222';
                context.lineWidth = 0.5;
                context.strokeRect(backpackX, backpackY, 3, 8);
            }
        }
    }
}

/**
 * ============================================
 * CLASE ENEMY
 * ============================================
 * Representa un enemigo tipo patrulla que se mueve horizontalmente
 * entre dos puntos límite y puede dañar al jugador al contacto.
 */
class Enemy {
    constructor(x, y, width, height, speed, leftLimit, rightLimit, canShoot = false, shootRange = ENEMY_SHOOT_RANGE, shootCooldown = ENEMY_SHOOT_COOLDOWN, behavior = 'static', patrolLeftX = null, patrolRightX = null, patrolSpeed = null, enemyType = 'basic') {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        
        // Tipo de enemigo: 'basic' | 'tank' | 'fast' | 'boss' (por defecto 'basic')
        this.enemyType = enemyType || 'basic';
        
        // Sistema de vida según tipo
        let baseHealth = ENEMY_BASE_HEALTH;
        if (this.enemyType === 'tank') {
            baseHealth = Math.ceil(ENEMY_BASE_HEALTH * ENEMY_TANK_HEALTH_MULTIPLIER);
        } else if (this.enemyType === 'fast') {
            baseHealth = Math.max(1, Math.ceil(ENEMY_BASE_HEALTH * ENEMY_FAST_HEALTH_MULTIPLIER));
        } else if (this.enemyType === 'boss') {
            baseHealth = Math.ceil(ENEMY_BASE_HEALTH * ENEMY_BOSS_HEALTH_MULTIPLIER);
        }
        this.maxHealth = baseHealth;
        this.health = baseHealth;
        
        // Velocidad ajustada según tipo
        let adjustedSpeed = speed;
        if (this.enemyType === 'tank') {
            adjustedSpeed = speed * ENEMY_TANK_SPEED_MULTIPLIER;
        } else if (this.enemyType === 'fast') {
            adjustedSpeed = speed * ENEMY_FAST_SPEED_MULTIPLIER;
        } else if (this.enemyType === 'boss') {
            adjustedSpeed = speed * ENEMY_BOSS_SPEED_MULTIPLIER;
        }
        this.speed = adjustedSpeed;
        this.baseSpeed = speed; // Guardar velocidad base para referencia
        
        this.direction = 1; // 1 para derecha, -1 para izquierda
        this.leftLimit = leftLimit;
        this.rightLimit = rightLimit;
        this.active = true;
        this.hitFlashTimer = 0;
        this.idlePhase = Math.random() * Math.PI * 2; // Fase inicial aleatoria para variación entre enemigos
        this.state = 'patrol'; // 'patrol' o 'chase'
        this.attackBoostTimer = 0; // Timer para el boost de velocidad al atacar
        
        // Propiedades para enemigos que disparan
        // Fast nunca puede disparar
        if (this.enemyType === 'fast') {
            this.canShoot = false;
        } else {
            this.canShoot = canShoot;
        }
        
        // Boss siempre puede disparar si está configurado
        if (this.enemyType === 'boss') {
            this.canShoot = true;
        }
        
        // Cooldown de disparo ajustado según tipo
        let adjustedShootCooldown = shootCooldown;
        if (this.enemyType === 'tank' && this.canShoot) {
            adjustedShootCooldown = shootCooldown * ENEMY_TANK_SHOOT_COOLDOWN_MULTIPLIER;
        } else if (this.enemyType === 'boss' && this.canShoot) {
            adjustedShootCooldown = ENEMY_BOSS_SHOOT_COOLDOWN_BASE;
        }
        this.shootCooldown = adjustedShootCooldown;
        this.timeSinceLastShot = Math.random() * adjustedShootCooldown; // Iniciar con timer aleatorio para variación
        this.shootRange = shootRange;
        
        // Propiedades específicas del boss para ráfagas de disparo
        if (this.enemyType === 'boss') {
            this.burstCount = 0; // Contador de proyectiles en la ráfaga actual
            this.burstTimer = 0; // Timer entre proyectiles de la ráfaga
            this.isBursting = false; // Indica si está disparando una ráfaga
        }
        
        // Propiedades para diferentes comportamientos
        this.behavior = behavior || 'static'; // 'static', 'patrol', 'turret'
        this.patrolLeftX = patrolLeftX !== null ? patrolLeftX : leftLimit;
        this.patrolRightX = patrolRightX !== null ? patrolRightX : rightLimit;
        
        // Velocidad de patrulla ajustada según tipo
        let adjustedPatrolSpeed = patrolSpeed !== null ? patrolSpeed : speed;
        if (this.enemyType === 'tank' && patrolSpeed !== null) {
            adjustedPatrolSpeed = patrolSpeed * ENEMY_TANK_SPEED_MULTIPLIER;
        } else if (this.enemyType === 'fast' && patrolSpeed !== null) {
            adjustedPatrolSpeed = patrolSpeed * ENEMY_FAST_SPEED_MULTIPLIER;
        } else if (this.enemyType === 'boss' && patrolSpeed !== null) {
            adjustedPatrolSpeed = patrolSpeed * ENEMY_BOSS_SPEED_MULTIPLIER;
        } else if (patrolSpeed === null) {
            adjustedPatrolSpeed = adjustedSpeed;
        }
        this.patrolSpeed = adjustedPatrolSpeed;
    }

    /**
     * Actualiza la posición del enemigo según su patrulla o persecución.
     * @param {number} deltaTime - Tiempo transcurrido desde el último frame (en ms)
     * @param {Player} player - Referencia al jugador para detección y persecución
     * @param {Array<Projectile>} projectilesArray - Array de proyectiles donde añadir nuevos disparos
     */
    update(deltaTime, player, projectilesArray) {
        if (!this.active) return;

        // Actualizar fase de animación idle
        this.idlePhase += deltaTime * 0.004; // Velocidad de animación suave

        // Actualizar timers
        if (this.hitFlashTimer > 0) {
            this.hitFlashTimer -= deltaTime;
            if (this.hitFlashTimer < 0) {
                this.hitFlashTimer = 0;
            }
        }

        if (this.attackBoostTimer > 0) {
            this.attackBoostTimer -= deltaTime;
            if (this.attackBoostTimer < 0) {
                this.attackBoostTimer = 0;
            }
        }

        // REFACTOR PASO 3: nombres estándar y limpieza final
        // Lógica de disparo para enemigos tiradores
        if (this.canShoot && player && projectilesArray) {
            const deltaX = player.x - this.x;
            const deltaY = Math.abs(player.y - this.y);
            const horizontalDistance = Math.abs(deltaX);
            const isInVerticalRange = deltaY < ENEMY_DETECTION_VERTICAL_TOLERANCE;
            const isInHorizontalRange = horizontalDistance <= this.shootRange;
            const canShootNow = isInHorizontalRange && isInVerticalRange;

            if (canShootNow) {
                // Lógica especial para boss: disparo en ráfagas
                if (this.enemyType === 'boss') {
                    // REFACTOR PASO 3: nombres estándar y limpieza final
                    // Actualizar cooldown según fase (segunda fase si vida < 50%)
                    const healthPercent = this.health / this.maxHealth;
                    const isPhase2 = healthPercent < 0.5;
                    this.shootCooldown = isPhase2 
                        ? ENEMY_BOSS_SHOOT_COOLDOWN_PHASE2 
                        : ENEMY_BOSS_SHOOT_COOLDOWN_BASE;
                    
                    // Si está disparando una ráfaga, manejar el delay entre proyectiles
                    if (this.isBursting) {
                        this.burstTimer += deltaTime;
                        if (this.burstTimer >= ENEMY_BOSS_BURST_DELAY) {
                            // REFACTOR PASO 3: nombres estándar y limpieza final
                            // Disparar siguiente proyectil de la ráfaga
                            const direction = deltaX > 0 ? 1 : -1;
                            const projectileX = this.x + this.width / 2;
                            const projectileY = this.y + this.height / 2 - PROJECTILE_HEIGHT / 2;
                            const spreadOffset = (this.burstCount - 1) * 3 - 3;
                            const projectile = new Projectile(projectileX, projectileY + spreadOffset, direction, 'basic', true);
                            projectile.isTankProjectile = true;
                            projectilesArray.push(projectile);
                            
                            this.burstCount++;
                            this.burstTimer = 0;
                            
                            const isBurstComplete = this.burstCount >= ENEMY_BOSS_BURST_COUNT;
                            if (isBurstComplete) {
                                this.isBursting = false;
                                this.burstCount = 0;
                                this.timeSinceLastShot = 0;
                            }
                        }
                    } else {
                        this.timeSinceLastShot += deltaTime;
                        const canStartBurst = this.timeSinceLastShot >= this.shootCooldown;
                        
                        if (canStartBurst) {
                            this.isBursting = true;
                            this.burstCount = 0;
                            this.burstTimer = 0;
                            const direction = deltaX > 0 ? 1 : -1;
                            const projectileX = this.x + this.width / 2;
                            const projectileY = this.y + this.height / 2 - PROJECTILE_HEIGHT / 2;
                            const projectile = new Projectile(projectileX, projectileY, direction, 'basic', true);
                            projectile.isTankProjectile = true;
                            projectilesArray.push(projectile);
                            this.burstCount = 1;
                        }
                    }
                } else {
                    // REFACTOR PASO 3: nombres estándar y limpieza final
                    // Lógica normal para otros enemigos
                    this.timeSinceLastShot += deltaTime;
                    const canShoot = this.timeSinceLastShot >= this.shootCooldown;
                    
                    if (canShoot) {
                        const direction = deltaX > 0 ? 1 : -1;
                        const projectileX = this.x + this.width / 2;
                        const projectileY = this.y + this.height / 2 - PROJECTILE_HEIGHT / 2;
                        const projectile = new Projectile(projectileX, projectileY, direction, 'basic', true);
                        const isTankProjectile = this.enemyType === 'tank';
                        projectile.isTankProjectile = isTankProjectile;
                        projectilesArray.push(projectile);
                        // REFACTOR PASO 3: código de debug eliminado
                        this.timeSinceLastShot = 0;
                    }
                }
            }
        }

        const normalizedDelta = deltaTime / FRAME_TIME_MS;

        // ===== COMPORTAMIENTO SEGÚN TIPO =====
        if (this.behavior === 'turret') {
            // Torreta: no se mueve, solo dispara (ya manejado arriba)
            // No hacer nada más aquí
        } else if (this.behavior === 'patrol') {
            // Patrulla: movimiento entre límites específicos con velocidad de patrulla
            // Fast patrulla más rápido y con mayor rango visual
            this.x += this.patrolSpeed * this.direction * normalizedDelta;

            if (this.x <= this.patrolLeftX) {
                this.x = this.patrolLeftX;
                this.direction = 1;
            } else if (this.x + this.width >= this.patrolRightX) {
                this.x = this.patrolRightX - this.width;
                this.direction = -1;
            }
        } else {
            // REFACTOR PASO 3: nombres estándar y limpieza final
            // Comportamiento 'static' o por defecto: comportamiento original con detección y persecución
            if (player) {
                const deltaX = player.x - this.x;
                const deltaY = Math.abs(player.y - this.y);
                const horizontalDistance = Math.abs(deltaX);
                const isInDetectionRange = horizontalDistance < ENEMY_DETECTION_RANGE;
                const isInVerticalTolerance = deltaY < ENEMY_DETECTION_VERTICAL_TOLERANCE;
                this.state = (isInDetectionRange && isInVerticalTolerance) ? 'chase' : 'patrol';

                // REFACTOR PASO 3: nombres estándar y limpieza final
                // MOVIMIENTO SEGÚN ESTADO
                if (this.state === 'chase') {
                    const speedMultipliers = {
                        'tank': ENEMY_TANK_SPEED_MULTIPLIER,
                        'fast': ENEMY_FAST_SPEED_MULTIPLIER,
                        'boss': ENEMY_BOSS_SPEED_MULTIPLIER
                    };
                    const typeMultiplier = speedMultipliers[this.enemyType] || 1.0;
                    const difficultyMultiplier = this.difficultySpeedMultiplier || 1.0;
                    const hasAttackBoost = this.attackBoostTimer > 0;
                    const baseChaseSpeed = ENEMY_CHASE_SPEED * typeMultiplier * difficultyMultiplier;
                    const chaseSpeed = hasAttackBoost 
                        ? baseChaseSpeed * ENEMY_ATTACK_BOOST_MULTIPLIER 
                        : baseChaseSpeed;
                    
                    const isPlayerRight = deltaX > 0;
                    const isPlayerLeft = deltaX < 0;
                    if (isPlayerRight) {
                        this.direction = 1;
                        this.x += chaseSpeed * normalizedDelta;
                    } else if (isPlayerLeft) {
                        this.direction = -1;
                        this.x -= chaseSpeed * normalizedDelta;
                    }

                    const isOutOfLeftLimit = this.x < this.leftLimit;
                    const isOutOfRightLimit = this.x + this.width > this.rightLimit;
                    if (isOutOfLeftLimit) {
                        this.x = this.leftLimit;
                    } else if (isOutOfRightLimit) {
                        this.x = this.rightLimit - this.width;
                    }
                } else {
                    // REFACTOR PASO 3: nombres estándar y limpieza final
                    // Modo patrulla (comportamiento original)
                    this.x += this.speed * this.direction * normalizedDelta;
                    const hitLeftLimit = this.x <= this.leftLimit;
                    const hitRightLimit = this.x + this.width >= this.rightLimit;
                    
                    if (hitLeftLimit) {
                        this.x = this.leftLimit;
                        this.direction = 1;
                    } else if (hitRightLimit) {
                        this.x = this.rightLimit - this.width;
                        this.direction = -1;
                    }
                }
            } else {
                // REFACTOR PASO 3: nombres estándar y limpieza final
                // Fallback: comportamiento original si no hay jugador
                this.x += this.speed * this.direction * normalizedDelta;
                const hitLeftLimit = this.x <= this.leftLimit;
                const hitRightLimit = this.x + this.width >= this.rightLimit;
                
                if (hitLeftLimit) {
                    this.x = this.leftLimit;
                    this.direction = 1;
                } else if (hitRightLimit) {
                    this.x = this.rightLimit - this.width;
                    this.direction = -1;
                }
            }
        }
    }

    /**
     * Intenta disparar un proyectil si el enemigo puede disparar y el jugador está en rango.
     * @param {Player} player - Referencia al jugador
     * @returns {Projectile|null} - El proyectil creado o null si no se puede disparar
     */
    tryShoot(player) {
        if (!this.active || !this.canShoot || !player) {
            return null;
        }

        if (this.shootTimer > 0) {
            return null;
        }

        // REFACTOR PASO 3: nombres estándar y limpieza final
        const deltaX = player.x - this.x;
        const deltaY = Math.abs(player.y - this.y);
        const horizontalDistance = Math.abs(deltaX);
        const isInRange = horizontalDistance <= this.detectionRange && deltaY < ENEMY_DETECTION_VERTICAL_TOLERANCE;
        
        if (isInRange) {
            const direction = deltaX > 0 ? 1 : -1;
            
            // Posición de salida del proyectil (centro del enemigo)
            const projectileX = this.x + this.width / 2;
            const projectileY = this.y + this.height / 2 - PROJECTILE_HEIGHT / 2;
            
            const projectile = new Projectile(projectileX, projectileY, direction, 'basic', true);
            
            // Resetear timer de disparo
            this.shootTimer = this.shootCooldown;
            
            return projectile;
        }

        return null;
    }

    /**
     * Dibuja al enemigo en el canvas como un drone/robot urbano.
     * La apariencia varía según el tipo de enemigo.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    /**
     * Dibuja el enemigo con estilo neón brillante y alta visibilidad.
     * 
     * PALETA DE COLORES:
     * - Cuerpo principal: Naranja intenso (#FF8A00) o rojo (#FF3B30)
     * - Contorno: Cian brillante (#00FFFF) para recortar del fondo
     * - Núcleo/cara: Blanco/amarillo brillante con animación pulsante
     * - Shading: Parte superior más clara que la inferior
     * 
     * ESTRUCTURA GRÁFICA:
     * - Cuerpo rectangular con shading sencillo
     * - Dos "ojos" o visor central con núcleo animado
     * - Patas o base simple
     * - Flash de impacto (blanco/amarillo) al recibir daño
     */
    draw(context) {
        if (!this.active) return;

        // ===== OSCILACIÓN VERTICAL (idle animation) =====
        const offsetY = Math.sin(this.idlePhase) * 2;
        const visualY = this.y + offsetY;
        const centerX = this.x + this.width / 2;
        const centerY = visualY + this.height / 2;
        
        // Detectar si es torreta
        const isTurret = this.behavior === 'turret' || this.enemyType === 'turret';
        
        // Detectar segunda fase del boss
        const healthPercent = this.health / this.maxHealth;
        const isBossPhase2 = this.enemyType === 'boss' && healthPercent < 0.5;
        
        // ===== FLASH DE IMPACTO (mejorado) =====
        const isHitFlashing = this.hitFlashTimer > 0;
        
        // ===== TORRETA: Diseño neón con nueva paleta =====
        if (isTurret) {
            // Colores neón para torreta
            const baseBodyColor = isHitFlashing ? '#ffff00' : '#FF8A00'; // Naranja intenso o flash amarillo
            const baseColorDark = isHitFlashing ? '#ffaa00' : '#FF6A00'; // Variante oscura para shading
            const outlineColor = '#00FFFF'; // Cian brillante para contorno
            
            // Base del pedestal
            const baseHeight = Math.floor(this.height * 0.4);
            const baseWidth = this.width - 2;
            const baseX = this.x + 1;
            const baseY = visualY + this.height - baseHeight;
            
            // Shading: parte superior más clara
            context.fillStyle = baseBodyColor;
            context.fillRect(baseX, baseY, baseWidth, baseHeight * 0.5);
            context.fillStyle = baseColorDark;
            context.fillRect(baseX, baseY + baseHeight * 0.5, baseWidth, baseHeight * 0.5);
            
            // Contorno cian brillante
            context.strokeStyle = outlineColor;
            context.lineWidth = 2;
            context.strokeRect(baseX, baseY, baseWidth, baseHeight);
            
            // Cañón con colores neón
            const cannonWidth = 12;
            const cannonHeight = 4;
            const cannonX = this.direction === 1 ? this.x + this.width : this.x - cannonWidth;
            const cannonY = visualY + this.height * 0.3;
            
            context.fillStyle = baseBodyColor;
            context.fillRect(cannonX, cannonY, cannonWidth, cannonHeight);
            context.strokeStyle = outlineColor;
            context.lineWidth = 2;
            context.strokeRect(cannonX, cannonY, cannonWidth, cannonHeight);
            
            // Núcleo animado en el cañón (ojos)
            const pulsePhase = Math.sin(this.idlePhase * 3) * 0.5 + 0.5; // 0 a 1
            const eyeBlinkPhase = Math.sin(this.idlePhase * 0.8) * 0.5 + 0.5;
            const eyeVisible = eyeBlinkPhase > 0.2;
            const eyeSize = 5;
            const eyeX = cannonX + (this.direction === 1 ? cannonWidth - eyeSize - 1 : 1);
            const eyeY = cannonY + cannonHeight / 2 - eyeSize / 2;
            
            // Base del ojo (rojo/naranja)
            context.fillStyle = '#FF3B30';
            context.fillRect(eyeX, eyeY, eyeSize, eyeSize);
            
            // Núcleo brillante pulsante (blanco/amarillo)
            if (eyeVisible) {
                const coreSize = 2 + pulsePhase * 2;
                const coreOffset = (eyeSize - coreSize) / 2;
                context.fillStyle = '#ffff00'; // Amarillo brillante
                context.fillRect(eyeX + coreOffset, eyeY + coreOffset, coreSize, coreSize);
                context.fillStyle = '#ffffff';
                context.fillRect(eyeX + coreOffset + 0.5, eyeY + coreOffset + 0.5, coreSize - 1, coreSize - 1);
            }
            
            // Borde cian alrededor del ojo
            context.strokeStyle = outlineColor;
            context.lineWidth = 1.5;
            context.strokeRect(eyeX - 0.5, eyeY - 0.5, eyeSize + 1, eyeSize + 1);
            
            // Barra de vida si aplica
            if (this.maxHealth > 1 && this.health < this.maxHealth) {
                const barWidth = baseWidth;
                const barHeight = 2;
                const barX = baseX;
                const barY = baseY - 4;
                
                context.fillStyle = '#330000';
                context.fillRect(barX, barY, barWidth, barHeight);
                
                const healthPercent = this.health / this.maxHealth;
                const barFillColor = healthPercent > 0.5 ? '#00ff00' : (healthPercent > 0.25 ? '#ffaa00' : '#ff0000');
                context.fillStyle = barFillColor;
                context.fillRect(barX, barY, barWidth * healthPercent, barHeight);
                
                context.strokeStyle = '#000000';
                context.lineWidth = 1;
                context.strokeRect(barX, barY, barWidth, barHeight);
            }
            
            // Flash de impacto mejorado
            if (isHitFlashing) {
                const flashAlpha = Math.min(this.hitFlashTimer / ENEMY_HIT_FLASH_DURATION, 1);
                context.fillStyle = `rgba(255, 255, 255, ${flashAlpha * 0.7})`;
                context.fillRect(baseX - 1, baseY - 1, baseWidth + 2, baseHeight + 2);
                context.fillRect(cannonX - 1, cannonY - 1, cannonWidth + 2, cannonHeight + 2);
            }
            
            return;
        }
        
        // ===== VARIABLES VISUALES SEGÚN TIPO (nueva paleta neón) =====
        let bodyColor, bodyColorDark, outlineColor, legColor;
        let visualWidth, visualHeight, visualX, visualY_offset;
        
        // Contorno cian brillante común para todos
        outlineColor = '#00FFFF';
        
        if (this.enemyType === 'boss') {
            // BOSS: Rojo intenso, más grande
            visualWidth = this.width + 6;
            visualHeight = this.height + 6;
            visualX = this.x - 3;
            visualY_offset = visualY - 3;
            if (isBossPhase2) {
                bodyColor = isHitFlashing ? '#ffff00' : '#FF3B30'; // Rojo intenso
                bodyColorDark = isHitFlashing ? '#ffaa00' : '#CC0000'; // Rojo más oscuro
            } else {
                bodyColor = isHitFlashing ? '#ffff00' : '#FF8A00'; // Naranja intenso
                bodyColorDark = isHitFlashing ? '#ffaa00' : '#FF6A00'; // Naranja oscuro
            }
            legColor = bodyColorDark;
        } else if (this.enemyType === 'tank') {
            // TANK: Rojo oscuro/naranja, más ancho
            visualWidth = this.width + 2;
            visualHeight = this.height + 2;
            visualX = this.x - 1;
            visualY_offset = visualY - 1;
            bodyColor = isHitFlashing ? '#ffff00' : '#FF3B30'; // Rojo intenso
            bodyColorDark = isHitFlashing ? '#ffaa00' : '#CC0000'; // Rojo oscuro
            legColor = bodyColorDark;
        } else if (this.enemyType === 'fast') {
            // FAST: Naranja muy brillante, más alto
            visualWidth = this.width - 2;
            visualHeight = this.height + 2;
            visualX = this.x + 1;
            visualY_offset = visualY - 1;
            bodyColor = isHitFlashing ? '#ffff00' : '#FF8A00'; // Naranja intenso
            bodyColorDark = isHitFlashing ? '#ffaa00' : '#FF6A00';
            legColor = bodyColorDark;
        } else {
            // BASIC: Naranja intenso, forma estándar
            const isSmallEnemy = this.width < 20 || this.height < 20;
            if (isSmallEnemy) {
                visualWidth = this.width + 2;
                visualHeight = this.height + 2;
                visualX = this.x - 1;
                visualY_offset = visualY - 1;
            } else {
                visualWidth = this.width;
                visualHeight = this.height;
                visualX = this.x;
                visualY_offset = visualY;
            }
            bodyColor = isHitFlashing ? '#ffff00' : '#FF8A00'; // Naranja intenso
            bodyColorDark = isHitFlashing ? '#ffaa00' : '#FF6A00';
            legColor = bodyColorDark;
        }
        
        // ===== PATAS/SOPORTE según tipo =====
        let legCount, legWidth, legHeight, legSpacing;
        
        if (this.enemyType === 'tank') {
            legCount = 2;
            legWidth = Math.floor(visualWidth * 0.35);
            legHeight = 5;
            legSpacing = (visualWidth - legWidth * legCount) / (legCount + 1);
        } else if (this.enemyType === 'fast') {
            legCount = 2;
            legWidth = 2;
            legHeight = 8;
            legSpacing = (visualWidth - 4) / (legCount + 1);
        } else if (this.enemyType === 'boss') {
            legCount = 3;
            legWidth = 3;
            legHeight = 6;
            legSpacing = (visualWidth - 4) / (legCount + 1);
        } else {
            const isSmallEnemy = this.width < 20 || this.height < 20;
            legCount = 2;
            legWidth = isSmallEnemy ? 3 : 2;
            legHeight = isSmallEnemy ? 4 : 3;
            legSpacing = (visualWidth - 4) / (legCount + 1);
        }
        
        const legY = visualY_offset + visualHeight - legHeight;
        context.fillStyle = legColor;
        
        for (let i = 0; i < legCount; i++) {
            const legX = visualX + 2 + legSpacing * (i + 1) - legWidth / 2;
            context.fillRect(legX, legY, legWidth, legHeight);
            // Contorno cian en las patas
            context.strokeStyle = outlineColor;
            context.lineWidth = 1;
            context.strokeRect(legX, legY, legWidth, legHeight);
        }
        
        // ===== CUERPO PRINCIPAL CON SHADING =====
        const bodyY = visualY_offset + 2;
        const bodyHeight = visualHeight - legHeight - 2;
        const bodyWidth = visualWidth - 4;
        const bodyX = visualX + 2;
        
        // Shading: parte superior más clara, inferior más oscura
        const shadingSplit = bodyHeight * 0.5;
        
        // Parte superior (más clara)
        context.fillStyle = bodyColor;
        context.fillRect(bodyX, bodyY, bodyWidth, shadingSplit);
        
        // Parte inferior (más oscura)
        context.fillStyle = bodyColorDark;
        context.fillRect(bodyX, bodyY + shadingSplit, bodyWidth, bodyHeight - shadingSplit);
        
        // Contorno cian brillante (exterior)
        context.strokeStyle = outlineColor;
        context.lineWidth = 2;
        context.strokeRect(bodyX, bodyY, bodyWidth, bodyHeight);
        
        // Borde interior más tenue
        context.strokeStyle = outlineColor;
        context.lineWidth = 1;
        context.strokeRect(bodyX + 2, bodyY + 2, bodyWidth - 4, bodyHeight - 4);
        
        // Línea divisoria horizontal (shading)
        const midLineY = bodyY + shadingSplit;
        context.strokeStyle = outlineColor;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(bodyX + 3, midLineY);
        context.lineTo(bodyX + bodyWidth - 3, midLineY);
        context.stroke();
        
        // Detalles de blindaje para TANK
        if (this.enemyType === 'tank') {
            const armorLine1Y = bodyY + bodyHeight * 0.25;
            const armorLine2Y = bodyY + bodyHeight * 0.75;
            context.strokeStyle = outlineColor;
            context.lineWidth = 1;
            context.beginPath();
            context.moveTo(bodyX + 3, armorLine1Y);
            context.lineTo(bodyX + bodyWidth - 3, armorLine1Y);
            context.moveTo(bodyX + 3, armorLine2Y);
            context.lineTo(bodyX + bodyWidth - 3, armorLine2Y);
            context.stroke();
        }
        
        // ===== CABEZA/MÓDULO SUPERIOR =====
        let headHeight, headWidth, headX, headY;
        
        if (this.enemyType === 'boss') {
            headHeight = 10;
            headWidth = bodyWidth - 2;
            headX = bodyX + 1;
            headY = bodyY - headHeight + 2;
        } else if (this.enemyType === 'tank') {
            headHeight = 7;
            headWidth = bodyWidth * 0.6;
            headX = bodyX + (bodyWidth - headWidth) / 2;
            headY = bodyY - headHeight + 2;
        } else if (this.enemyType === 'fast') {
            headHeight = 5;
            headWidth = bodyWidth - 2;
            headX = bodyX + 1 + (this.direction === 1 ? 1 : -1);
            headY = bodyY - headHeight + 2;
        } else {
            headHeight = 6;
            headWidth = bodyWidth - 2;
            headX = bodyX + 1;
            headY = bodyY - headHeight + 2;
        }
        
        // Cabeza con shading
        const headShadingSplit = headHeight * 0.5;
        context.fillStyle = bodyColor;
        context.fillRect(headX, headY, headWidth, headShadingSplit);
        context.fillStyle = bodyColorDark;
        context.fillRect(headX, headY + headShadingSplit, headWidth, headHeight - headShadingSplit);
        
        // Contorno cian brillante
        context.strokeStyle = outlineColor;
        context.lineWidth = 2;
        context.strokeRect(headX, headY, headWidth, headHeight);
        
        // BOSS: Corona superior
        if (this.enemyType === 'boss') {
            const crownHeight = 4;
            const crownWidth = headWidth * 0.7;
            const crownX = headX + (headWidth - crownWidth) / 2;
            const crownY = headY - crownHeight + 1;
            context.fillStyle = bodyColor;
            context.fillRect(crownX, crownY, crownWidth, crownHeight);
            context.strokeStyle = outlineColor;
            context.lineWidth = 2;
            context.strokeRect(crownX, crownY, crownWidth, crownHeight);
        }
        
        // ===== NÚCLEO/OJOS ANIMADOS =====
        // Animación de pulso del núcleo
        const pulsePhase = Math.sin(this.idlePhase * 3) * 0.5 + 0.5; // 0 a 1, más rápido
        const eyeBlinkPhase = Math.sin(this.idlePhase * 0.8) * 0.5 + 0.5; // Parpadeo suave
        const eyeVisible = eyeBlinkPhase > 0.2; // Se cierra brevemente
        
        if (this.enemyType === 'boss') {
            // BOSS: Tres ojos horizontales
            const eyeSize = 6;
            const eyeSpacing = 7;
            const eyeStartX = headX + headWidth / 2 - (eyeSpacing * 1);
            const eyeY = headY + headHeight / 2 - eyeSize / 2;
            
            for (let i = 0; i < 3; i++) {
                const eyeX = eyeStartX + i * eyeSpacing;
                
                // Base del ojo (rojo/naranja)
                context.fillStyle = '#FF3B30';
                context.fillRect(eyeX, eyeY, eyeSize, eyeSize);
                
                // Núcleo brillante pulsante (blanco/amarillo)
                if (eyeVisible) {
                    const coreSize = 3 + pulsePhase * 2.5; // Pulso más amplio
                    const coreOffset = (eyeSize - coreSize) / 2;
                    
                    // Capa exterior amarilla
                    context.fillStyle = '#ffff00';
                    context.fillRect(eyeX + coreOffset, eyeY + coreOffset, coreSize, coreSize);
                    
                    // Núcleo blanco interno
                    context.fillStyle = '#ffffff';
                    const innerSize = coreSize * 0.6;
                    const innerOffset = (eyeSize - innerSize) / 2;
                    context.fillRect(eyeX + innerOffset, eyeY + innerOffset, innerSize, innerSize);
                }
                
                // Borde cian brillante
                context.strokeStyle = outlineColor;
                context.lineWidth = 1.5;
                context.strokeRect(eyeX - 0.5, eyeY - 0.5, eyeSize + 1, eyeSize + 1);
            }
        } else {
            // Otros tipos: Un ojo central grande
            const eyeSize = this.enemyType === 'fast' ? 6 : 7;
            const eyeX = headX + headWidth / 2 - eyeSize / 2;
            const eyeY = headY + headHeight / 2 - eyeSize / 2;
            
            // Base del ojo (rojo/naranja)
            context.fillStyle = '#FF3B30';
            context.fillRect(eyeX, eyeY, eyeSize, eyeSize);
            
            // Núcleo brillante pulsante (blanco/amarillo)
            if (eyeVisible) {
                const coreSize = 3.5 + pulsePhase * 3; // Pulso muy visible
                const coreOffset = (eyeSize - coreSize) / 2;
                
                // Capa exterior amarilla brillante
                context.fillStyle = '#ffff00';
                context.fillRect(eyeX + coreOffset, eyeY + coreOffset, coreSize, coreSize);
                
                // Núcleo blanco interno pulsante
                context.fillStyle = '#ffffff';
                const innerSize = Math.max(1.5, coreSize * 0.65);
                const innerOffset = (eyeSize - innerSize) / 2;
                context.fillRect(eyeX + innerOffset, eyeY + innerOffset, innerSize, innerSize);
            }
            
            // Borde cian brillante (más grueso para destacar)
            context.strokeStyle = outlineColor;
            context.lineWidth = 2;
            context.strokeRect(eyeX - 0.5, eyeY - 0.5, eyeSize + 1, eyeSize + 1);
        }
        
        // ===== ANTENAS/SALIENTES según tipo (con contorno cian) =====
        if (this.enemyType === 'boss') {
            // BOSS: Antenas grandes
            const antennaOffset = -4;
            context.strokeStyle = outlineColor;
            context.lineWidth = 2;
            context.beginPath();
            context.moveTo(headX, headY + headHeight / 2);
            context.lineTo(headX + antennaOffset, headY + antennaOffset);
            context.stroke();
            context.beginPath();
            context.moveTo(headX + headWidth, headY + headHeight / 2);
            context.lineTo(headX + headWidth - antennaOffset, headY + antennaOffset);
            context.stroke();
            
            context.fillStyle = bodyColor;
            context.fillRect(headX + antennaOffset - 1, headY + antennaOffset - 1, 2, 2);
            context.fillRect(headX + headWidth - antennaOffset - 1, headY + antennaOffset - 1, 2, 2);
        } else if (this.enemyType === 'fast') {
            // FAST: Antenas pequeñas
            const antennaOffset = -1;
            context.strokeStyle = outlineColor;
            context.lineWidth = 1;
            context.beginPath();
            context.moveTo(headX, headY + headHeight / 2);
            context.lineTo(headX + antennaOffset, headY + antennaOffset);
            context.stroke();
            context.beginPath();
            context.moveTo(headX + headWidth, headY + headHeight / 2);
            context.lineTo(headX + headWidth - antennaOffset, headY + antennaOffset);
            context.stroke();
        }
        
        // Sensores laterales para el boss (con contorno cian)
        if (this.enemyType === 'boss') {
            const sensorY = bodyY + bodyHeight / 3;
            context.fillStyle = bodyColor;
            const sensorWidth = 3;
            const sensorHeight = 5;
            context.fillRect(bodyX - sensorWidth, sensorY, sensorWidth, sensorHeight);
            context.fillRect(bodyX + bodyWidth, sensorY, sensorWidth, sensorHeight);
            context.strokeStyle = outlineColor;
            context.lineWidth = 1;
            context.strokeRect(bodyX - sensorWidth, sensorY, sensorWidth, sensorHeight);
            context.strokeRect(bodyX + bodyWidth, sensorY, sensorWidth, sensorHeight);
        }
        
        // Luces rojas pulsantes adicionales para el boss
        if (this.enemyType === 'boss') {
            const lightSize = 2;
            const lightY1 = bodyY + bodyHeight * 0.2;
            const lightY2 = bodyY + bodyHeight * 0.8;
            const lightPulse = Math.sin(this.idlePhase * 3) * 0.5 + 0.5;
            
            context.fillStyle = `rgba(255, 59, 48, ${lightPulse * 0.9})`;
            context.fillRect(bodyX - 4, lightY1, lightSize, lightSize);
            context.fillRect(bodyX - 4, lightY2, lightSize, lightSize);
            context.fillRect(bodyX + bodyWidth + 2, lightY1, lightSize, lightSize);
            context.fillRect(bodyX + bodyWidth + 2, lightY2, lightSize, lightSize);
        }
        
        // ===== BARRA DE VIDA (para tanks y boss) =====
        if ((this.enemyType === 'tank' || this.enemyType === 'boss') && this.maxHealth > 1 && this.health < this.maxHealth) {
            const barWidth = bodyWidth;
            const barHeight = this.enemyType === 'boss' ? 3 : 2;
            const barX = bodyX;
            const barY = bodyY - (this.enemyType === 'boss' ? 6 : 4);
            
            context.fillStyle = this.enemyType === 'boss' ? '#440000' : '#330000';
            context.fillRect(barX, barY, barWidth, barHeight);
            
            const healthPercent = this.health / this.maxHealth;
            let barFillColor;
            if (this.enemyType === 'boss') {
                barFillColor = healthPercent > 0.5 ? '#00ff00' : (healthPercent > 0.25 ? '#ff8800' : '#ff0000');
            } else {
                barFillColor = healthPercent > 0.5 ? '#00ff00' : (healthPercent > 0.25 ? '#ffaa00' : '#ff0000');
            }
            context.fillStyle = barFillColor;
            context.fillRect(barX, barY, barWidth * healthPercent, barHeight);
            
            context.strokeStyle = this.enemyType === 'boss' ? '#ff0000' : '#000000';
            context.lineWidth = this.enemyType === 'boss' ? 2 : 1;
            context.strokeRect(barX, barY, barWidth, barHeight);
            
            if (this.enemyType === 'boss' && isBossPhase2) {
                const pulse = Math.sin(this.idlePhase * 2) * 0.3 + 0.7;
                context.strokeStyle = `rgba(255, 0, 0, ${pulse * 0.6})`;
                context.lineWidth = 3;
                context.strokeRect(barX - 1, barY - 1, barWidth + 2, barHeight + 2);
            }
        }
        
        // ===== FLASH DE IMPACTO MEJORADO =====
        if (isHitFlashing) {
            const flashAlpha = Math.min(this.hitFlashTimer / ENEMY_HIT_FLASH_DURATION, 1);
            
            // Flash blanco/amarillo sobre todo el enemigo (2-3 frames de duración visual)
            context.fillStyle = `rgba(255, 255, 255, ${flashAlpha * 0.8})`;
            context.fillRect(bodyX - 2, bodyY - 2, bodyWidth + 4, bodyHeight + 4);
            if (headY < bodyY) {
                context.fillRect(headX - 2, headY - 2, headWidth + 4, headHeight + 4);
            }
            
            // Borde amarillo brillante
            context.strokeStyle = `rgba(255, 255, 0, ${flashAlpha})`;
            context.lineWidth = 3;
            context.strokeRect(visualX - 2, visualY_offset - 2, visualWidth + 4, visualHeight + 4);
        }
    }
    
    /**
     * Aplica daño al enemigo.
     * @param {number} damage - Cantidad de daño a aplicar (por defecto 1)
     * @returns {boolean} - true si el enemigo fue eliminado
     */
    takeDamage(damage = 1) {
        this.health -= damage;
        this.hitFlashTimer = ENEMY_HIT_FLASH_DURATION;
        
        if (this.health <= 0) {
            this.health = 0;
            // === REPRODUCCIÓN DE SONIDO: sfxEnemyHit ===
            // Se reproduce cuando un enemigo pasa de vivo a destruido (health <= 0)
            if (sfxEnemyHit) {
                sfxEnemyHit.currentTime = 0;
                sfxEnemyHit.play().catch(() => {});
            }
            this.active = false;
            return true;
        }
        return false;
    }
}

/**
 * ============================================
 * CLASE POWERUPBOX
 * ============================================
 * Representa una caja sorpresa que otorga power-ups al jugador.
 */
class PowerUpBox {
    constructor(x, y, width, height, type) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type; // 'extraLife', 'fastShot', etc.
        this.active = true;
        this.baseY = y; // Posición base para el efecto bobbing
        this.idleTime = Math.random() * Math.PI * 2; // Offset aleatorio para animación
        this.flashTimer = 0; // Timer para efecto flash al activarse
    }

    /**
     * Dibuja la caja sorpresa en el canvas con efectos visuales mejorados.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} gameTime - Tiempo del juego en milisegundos para animaciones
     */
    draw(context, gameTime = 0) {
        // Dibujar flash de activación incluso si está inactiva
        if (this.flashTimer > 0) {
            const flashAlpha = Math.min(this.flashTimer / 150, 1);
            const flashSize = 15;
            
            let flashColor = COLORS.POWER_UP_FLASH_WHITE;
            if (this.type === 'extraLife' || this.type === 'health') {
                flashColor = COLORS.POWERUP_HEALTH_COLOR;
            } else if (this.type === 'fastShot') {
                flashColor = COLORS.POWERUP_FASTSHOT_COLOR;
            } else if (this.type === 'damageBoost') {
                flashColor = COLORS.POWERUP_DAMAGE_COLOR;
            } else if (this.type === 'shield') {
                flashColor = COLORS.POWERUP_SHIELD_COLOR;
            } else if (this.type === 'doubleShot') {
                flashColor = COLORS.POWERUP_DOUBLESHOT_COLOR || '#aa44ff';
            } else if (this.type === 'piercing') {
                flashColor = COLORS.POWERUP_PIERCING_COLOR || '#ff8844';
            }
            
            context.save();
            context.globalAlpha = flashAlpha * 0.6;
            context.fillStyle = flashColor;
            context.fillRect(
                this.x - flashSize / 2,
                this.baseY - flashSize / 2,
                this.width + flashSize,
                this.height + flashSize
            );
            context.restore();
            
            // El flash se actualiza desde Game.update()
        }
        
        if (!this.active) return;

        // ===== EFECTO IDLE: BOBBING VERTICAL MEJORADO =====
        const bobSpeed = 0.004; // Velocidad de oscilación (ligeramente más rápido)
        const bobAmount = 2; // Amplitud en píxeles (más visible)
        const bobOffset = Math.sin((gameTime * bobSpeed) + this.idleTime) * bobAmount;
        const currentY = this.baseY + bobOffset;

        // ===== HALO PULSANTE (opcional, muy sutil) =====
        const haloPulse = (Math.sin((gameTime * 0.002) + this.idleTime) + 1) * 0.5; // Entre 0 y 1
        const haloAlpha = 0.15 + (haloPulse * 0.1); // Entre 0.15 y 0.25
        const haloSize = 4; // Píxeles adicionales alrededor

        // ===== COLORES DIFERENCIADOS POR TIPO =====
        let boxFillColor, boxFillColorLight, boxStrokeColorDark, boxStrokeColorLight, iconColor, haloColor;
        
        if (this.type === 'extraLife' || this.type === 'health') {
            // Verde/azul para vida extra
            boxFillColor = '#3a8eef'; // Azul medio
            boxFillColorLight = '#5ab0ff'; // Azul claro para degradado
            boxStrokeColorDark = '#1a5fbb'; // Borde exterior oscuro
            boxStrokeColorLight = '#7ac8ff'; // Borde interior claro
            iconColor = '#ffffff';
            haloColor = '#4a9eff';
        } else if (this.type === 'fastShot') {
            // Naranja/amarillo para disparo rápido
            boxFillColor = '#ee9933'; // Naranja medio
            boxFillColorLight = '#ffbb55'; // Naranja claro para degradado
            boxStrokeColorDark = '#bb6600'; // Borde exterior oscuro
            boxStrokeColorLight = '#ffcc77'; // Borde interior claro
            iconColor = '#ffffff';
            haloColor = '#ffaa44';
        } else if (this.type === 'damageBoost') {
            // Rojo para boost de daño
            boxFillColor = '#cc3333'; // Rojo medio
            boxFillColorLight = '#ff5555'; // Rojo claro para degradado
            boxStrokeColorDark = '#991111'; // Borde exterior oscuro
            boxStrokeColorLight = '#ff7777'; // Borde interior claro
            iconColor = '#ffffff';
            haloColor = '#ff4444';
        } else if (this.type === 'shield') {
            // Verde para escudo
            boxFillColor = '#33cc33'; // Verde medio
            boxFillColorLight = '#55ff55'; // Verde claro para degradado
            boxStrokeColorDark = '#119911'; // Borde exterior oscuro
            boxStrokeColorLight = '#77ff77'; // Borde interior claro
            iconColor = '#ffffff';
            haloColor = '#44ff44';
        } else {
            // Color por defecto
            boxFillColor = COLORS.POWER_UP_BOX_FILL;
            boxFillColorLight = '#ffcc88';
            boxStrokeColorDark = '#cc8800';
            boxStrokeColorLight = '#ffdd99';
            iconColor = COLORS.POWER_UP_BOX_TEXT;
            haloColor = '#ffaa44';
        }

        // ===== HALO PULSANTE ALREDEDOR DE LA CAJA =====
        context.save();
        context.globalAlpha = haloAlpha;
        context.fillStyle = haloColor;
        context.fillRect(
            this.x - haloSize, 
            currentY - haloSize, 
            this.width + (haloSize * 2), 
            this.height + (haloSize * 2)
        );
        context.restore();

        // ===== SOMBRA MEJORADA BAJO LA CAJA =====
        context.save();
        context.globalAlpha = 0.4;
        context.fillStyle = '#000000';
        const shadowOffset = 3;
        context.fillRect(
            this.x + shadowOffset, 
            currentY + this.height, 
            this.width, 
            shadowOffset
        );
        context.restore();

        // ===== BORDE EXTERIOR OSCURO (marco exterior) =====
        context.strokeStyle = boxStrokeColorDark;
        context.lineWidth = 3;
        context.strokeRect(this.x, currentY, this.width, this.height);

        // ===== CARA FRONTAL CON DEGRADADO SIMULADO =====
        // Parte superior más clara (simulando luz desde arriba)
        context.fillStyle = boxFillColorLight;
        context.fillRect(this.x + 1, currentY + 1, this.width - 2, (this.height - 2) * 0.4);
        
        // Parte inferior más oscura
        context.fillStyle = boxFillColor;
        context.fillRect(
            this.x + 1, 
            currentY + 1 + (this.height - 2) * 0.4, 
            this.width - 2, 
            (this.height - 2) * 0.6
        );

        // ===== BORDE INTERIOR CLARO (highlight) =====
        context.strokeStyle = boxStrokeColorLight;
        context.lineWidth = 1.5;
        context.strokeRect(this.x + 2, currentY + 2, this.width - 4, this.height - 4);

        // ===== ICONOS MEJORADOS =====
        context.fillStyle = iconColor;
        context.font = 'bold 18px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        const centerX = this.x + this.width / 2;
        const centerY = currentY + this.height / 2;
        
        if (this.type === 'extraLife' || this.type === 'health') {
            // Icono de corazón pixelado más claro y grande
            context.fillStyle = '#ff4444';
            // Parte superior izquierda del corazón
            context.fillRect(centerX - 5, centerY - 4, 3, 3);
            context.fillRect(centerX - 4, centerY - 5, 2, 2);
            // Parte superior derecha del corazón
            context.fillRect(centerX + 2, centerY - 4, 3, 3);
            context.fillRect(centerX + 2, centerY - 5, 2, 2);
            // Parte inferior del corazón (triángulo)
            context.beginPath();
            context.moveTo(centerX, centerY + 3);
            context.lineTo(centerX - 5, centerY - 1);
            context.lineTo(centerX + 5, centerY - 1);
            context.closePath();
            context.fill();
            // Borde blanco para destacar
            context.strokeStyle = '#ffffff';
            context.lineWidth = 1;
            context.stroke();
        } else if (this.type === 'fastShot') {
            // Rayo pixelado más claro y definido
            context.fillStyle = '#ffff00';
            // Parte superior del rayo
            context.fillRect(centerX - 4, centerY - 5, 3, 2);
            context.fillRect(centerX - 1, centerY - 5, 4, 2);
            // Parte media (zigzag)
            context.fillRect(centerX - 2, centerY - 2, 2, 2);
            context.fillRect(centerX + 1, centerY - 1, 3, 2);
            // Parte inferior del rayo
            context.fillRect(centerX - 1, centerY + 2, 2, 2);
            context.fillRect(centerX - 4, centerY + 3, 3, 2);
            // Brillo central
            context.fillStyle = '#ffffff';
            context.fillRect(centerX - 1, centerY - 2, 2, 4);
        } else if (this.type === 'damageBoost') {
            // Icono "x2" pixelado más claro
            context.fillStyle = '#ffffff';
            context.font = 'bold 14px "Courier New", monospace';
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.fillText('x2', centerX, centerY);
            // Borde rojo para destacar
            context.strokeStyle = '#ff0000';
            context.lineWidth = 1;
            context.strokeText('x2', centerX, centerY);
        } else if (this.type === 'shield') {
            // Icono de escudo pixelado más claro
            context.fillStyle = '#00ff00';
            // Escudo (forma de U con parte superior redondeada)
            context.beginPath();
            context.moveTo(centerX - 4, centerY + 3);
            context.lineTo(centerX - 4, centerY - 1);
            context.quadraticCurveTo(centerX - 4, centerY - 4, centerX, centerY - 4);
            context.quadraticCurveTo(centerX + 4, centerY - 4, centerX + 4, centerY - 1);
            context.lineTo(centerX + 4, centerY + 3);
            context.closePath();
            context.fill();
            // Borde blanco para destacar
            context.strokeStyle = '#ffffff';
            context.lineWidth = 1;
            context.stroke();
        } else {
            // Símbolo por defecto
            context.fillText('?', centerX, centerY);
        }
    }
}

/**
 * ============================================
 * CLASE PLAYER
 * ============================================
 * Representa al jugador en el juego.
 * Gestiona movimiento, salto y gravedad.
 */
class Player {
    constructor(x, y, width, height, difficulty = 'NORMAL', game = null, characterProfile = null) {
        this.difficulty = difficulty; // 'NORMAL' | 'HARD'
        this.game = game; // Referencia al objeto Game
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.vx = 0;
        this.vy = 0;
        this.speed = PLAYER_SPEED;
        this.jumpForce = PLAYER_JUMP_FORCE;
        this.onGround = false;
        
        this.maxLives = PLAYER_MAX_LIVES;
        this.lives = PLAYER_INITIAL_LIVES;
        this.isInvulnerable = false;
        this.invulnerableTimer = 0;

        // ============================================
        // CONFIGURACIÓN DE PERSONAJE
        // ============================================
        // Usa el profile pasado o Kevin por defecto (compatibilidad)
        const profile = characterProfile || CHARACTER_PROFILES.KEVIN;
        this.characterProfile = profile;
        this.tagline = profile.tagline;
        
        // Aplicar stats del personaje
        this.defenseMultiplier = profile.defenseMultiplier;
        this.fireRateModifier = profile.fireRateModifier;
        this.projectileDamageMultiplier = profile.projectileDamageMultiplier;

        // ============================================
        // INICIALIZACIÓN DE VIDA MÁXIMA
        // ============================================
        // Aplica maxHealthBonus del personaje
        const difficultyConfig = DIFFICULTY_CONFIG[this.difficulty];
        const maxHealthBonus = profile.maxHealthBonus || 0;
        this.maxHealth = difficultyConfig.playerMaxHealth + maxHealthBonus;
        this.health = this.maxHealth;
        
        // Drop-through de plataformas
        this.dropThroughTimer = 0;
        this.dropThroughPlatform = null; // Plataforma que está siendo atravesada

        // ============================================
        // COOLDOWN DE DISPARO
        // ============================================
        // Aplica fireRateModifier al cooldown base
        // KEVIN: BASE_FIRE_COOLDOWN * 1.0 = 300ms (velocidad normal - personaje fuerte)
        this.baseFireCooldown = BASE_FIRE_COOLDOWN * this.fireRateModifier;
        this.fireCooldown = this.baseFireCooldown;
        this.fireTimer = 0;
        this.facingDirection = 1;

        // ============================================
        // REFACTOR PASO 3: nombres estándar y limpieza final
        // Sistema de armas y power-ups
        this.weaponMode = 'basic';
        this.baseBulletDamage = 1;
        this.activePowerUp = null;
        this.powerUpTimer = 0;
        this.powerUpJustEnded = false;
        this.muzzleFlashTimer = 0;
        this.hasFastShot = false;
        this.fastShotTimer = 0;
        this.hasDamageBoost = false;
        this.damageBoostTimer = 0;
        this.hasShield = false;
        this.shieldTimer = 0;
        this.hasDoubleShot = false;
        this.doubleShotTimer = 0;
        this.hasPiercing = false;
        this.piercingTimer = 0;
        
        // Compatibilidad con código existente
        this.damageBoost = false;
        this.shield = false;

        // Animación de idle (bobbing suave)
        this.idlePhase = 0;
        
        // REFACTOR PASO 3: nombres estándar y limpieza final
        // Propiedades para animación idle
        this.idleTime = 0;
        this.idleOffset = 0;
        this.isIdle = false;
        this.idleAnimTime = 0;

        // Animación de caminar (fase para movimiento de piernas)
        this.walkPhase = 0;

        // Estela de salto (ghosts)
        this.jumpTrails = [];
        
        // Para detectar inicio de salto
        this.lastVy = 0;
        
        // Para detectar aterrizaje (polvo al aterrizar)
        this.prevOnGround = false;
        this.prevVy = 0;
        
        // Fase para animación del aura de escudo
        this.shieldAuraPhase = 0;
    }

    /**
     * Actualiza la posición y velocidad del jugador.
     * @param {number} deltaTime - Tiempo transcurrido desde el último frame (en ms)
     * @param {InputHandler} input - Instancia del manejador de entrada
     * @param {number} gravity - Valor de gravedad a aplicar
     * @param {number} groundY - Altura del suelo en el canvas
     */
    update(deltaTime, input, gravity, groundY) {
        if (this.isInvulnerable) {
            this.invulnerableTimer -= deltaTime;
            if (this.invulnerableTimer <= 0) {
                this.invulnerableTimer = 0;
                this.isInvulnerable = false;
            }
        }

        // Actualizar timer de fastShot
        if (this.fastShotTimer > 0) {
            this.fastShotTimer -= deltaTime;
            if (this.fastShotTimer <= 0) {
                this.fastShotTimer = 0;
                this.hasFastShot = false;
                this.fireCooldown = this.baseFireCooldown;
                // Si fastShot era el activePowerUp, limpiarlo
                if (this.activePowerUp === 'fastShot') {
                    this.activePowerUp = null;
                    this.powerUpTimer = 0;
                    this.powerUpJustEnded = true;
                }
            }
        }

        // Actualizar timer de damageBoost
        if (this.damageBoostTimer > 0) {
            this.damageBoostTimer -= deltaTime;
            if (this.damageBoostTimer <= 0) {
                this.damageBoostTimer = 0;
                this.hasDamageBoost = false;
                this.damageBoost = false;
                // Si damageBoost era el activePowerUp, limpiarlo
                if (this.activePowerUp === 'damageBoost') {
                    this.activePowerUp = null;
                    this.powerUpTimer = 0;
                }
            }
        }

        // Actualizar timer de shield
        if (this.shieldTimer > 0) {
            this.shieldTimer -= deltaTime;
            // Actualizar fase del aura de escudo para animación pulsante
            this.shieldAuraPhase += deltaTime * 0.005; // Incremento suave
            if (this.shieldTimer <= 0) {
                this.shieldTimer = 0;
                this.hasShield = false;
                this.shield = false;
                this.shieldAuraPhase = 0;
                // Si shield era el activePowerUp, limpiarlo
                if (this.activePowerUp === 'shield') {
                    this.activePowerUp = null;
                    this.powerUpTimer = 0;
                }
            }
        } else {
            this.shieldAuraPhase = 0;
        }

        // Actualizar timer de doubleShot
        if (this.doubleShotTimer > 0) {
            this.doubleShotTimer -= deltaTime;
            if (this.doubleShotTimer <= 0) {
                this.doubleShotTimer = 0;
                this.hasDoubleShot = false;
                // Si doubleShot era el activePowerUp, limpiarlo
                if (this.activePowerUp === 'doubleShot') {
                    this.activePowerUp = null;
                    this.powerUpTimer = 0;
                    this.powerUpJustEnded = true;
                }
            }
        }

        // Actualizar timer de piercing
        if (this.piercingTimer > 0) {
            this.piercingTimer -= deltaTime;
            if (this.piercingTimer <= 0) {
                this.piercingTimer = 0;
                this.hasPiercing = false;
                // Si piercing era el activePowerUp, limpiarlo
                if (this.activePowerUp === 'piercing') {
                    this.activePowerUp = null;
                    this.powerUpTimer = 0;
                    this.powerUpJustEnded = true;
                }
            }
        }

        // Mantener compatibilidad con powerUpTimer antiguo
        if (this.powerUpTimer > 0) {
            this.powerUpTimer -= deltaTime;
            if (this.powerUpTimer <= 0) {
                this.powerUpTimer = 0;
                if (this.activePowerUp === 'fastShot') {
                    this.hasFastShot = false;
                    this.fireCooldown = this.baseFireCooldown;
                }
                this.activePowerUp = null;
                this.powerUpJustEnded = true;
            }
        } else {
            this.powerUpJustEnded = false;
        }

        // El timer de drop-through se maneja en resolvePlatformCollisions()

        if (this.fireTimer > 0) {
            this.fireTimer -= deltaTime;
            if (this.fireTimer < 0) {
                this.fireTimer = 0;
            }
        }

        if (this.muzzleFlashTimer > 0) {
            this.muzzleFlashTimer -= deltaTime;
            if (this.muzzleFlashTimer < 0) {
                this.muzzleFlashTimer = 0;
            }
        }

        const normalizedDelta = deltaTime / FRAME_TIME_MS;

        // Detectar inicio de salto para crear estela
        const isJumping = this.onGround && input.isJumping();
        if (isJumping) {
            // Añadir 1-2 ghosts cuando inicia el salto
            for (let i = 0; i < 2; i++) {
                this.jumpTrails.push({
                    x: this.x,
                    y: this.y,
                    width: this.width,
                    height: this.height,
                    opacity: 0.4 - (i * 0.15) // Primer ghost más opaco
                });
            }
        }

        this.vx = 0;
        if (input.isMovingLeft()) {
            this.vx = -this.speed;
            this.facingDirection = -1;
        }
        if (input.isMovingRight()) {
            this.vx = this.speed;
            this.facingDirection = 1;
        }

        this.x += this.vx * normalizedDelta;

        // Limitar movimiento dentro del nivel (no solo del canvas visible)
        if (this.x < 0) {
            this.x = 0;
        }
        if (this.x + this.width > LEVEL_WIDTH) {
            this.x = LEVEL_WIDTH - this.width;
        }

        if (isJumping) {
            this.vy = this.jumpForce;
            this.onGround = false;
        }

        if (!this.onGround) {
            this.vy += gravity * normalizedDelta;
        }

        this.y += this.vy * normalizedDelta;

        if (this.y + this.height > groundY) {
            this.y = groundY - this.height;
            this.vy = 0;
            this.onGround = true;
        }

        // REFACTOR PASO 3: nombres estándar y limpieza final
        // IDLE ANIMATION: determinar si Kevin está quieto
        const isMoving = Math.abs(this.vx) > 0.1;
        const isJumpingOrFalling = !this.onGround || Math.abs(this.vy) > 0.1;
        const isShooting = this.fireTimer > 0 || this.muzzleFlashTimer > 0;
        const isIdle = !isMoving && !isJumpingOrFalling && !isShooting && this.onGround;
        
        if (isIdle) {
            this.isIdle = true;
            this.idleTime += deltaTime;
            const shouldStartIdleAnimation = this.idleTime > IDLE_START_TIME;
            this.idleAnimTime = shouldStartIdleAnimation ? this.idleAnimTime + deltaTime : 0;
        } else {
            this.isIdle = false;
            this.idleTime = 0;
            this.idleAnimTime = 0;
            this.idleOffset = 0;
        }
        
        // Mantener compatibilidad con idlePhase para otras animaciones
        if (this.isIdle) {
            this.idlePhase += deltaTime * 0.005;
        } else {
            this.idlePhase *= 0.95;
        }

        // Actualizar animación de caminar
        const isWalking = this.onGround && Math.abs(this.vx) > 0.1;
        if (isWalking) {
            // Incrementar fase cuando está caminando en el suelo
            this.walkPhase += deltaTime * 0.02;
        } else {
            // Suavizar hacia 0 cuando no se mueve o está en el aire
            this.walkPhase *= 0.9;
        }

        // Actualizar estela de salto (ghosts)
        for (let i = this.jumpTrails.length - 1; i >= 0; i--) {
            const trail = this.jumpTrails[i];
            trail.opacity -= deltaTime * 0.003; // Reducir opacidad gradualmente
            if (trail.opacity <= 0) {
                this.jumpTrails.splice(i, 1);
            }
        }

        this.lastVy = this.vy;
        
        // Guardar estado anterior para detectar aterrizaje
        this.prevOnGround = this.onGround;
        this.prevVy = this.vy;
    }

    /**
     * Aplica daño al jugador y activa invulnerabilidad temporal.
     * @param {number} knockbackX - Fuerza de knockback horizontal
     * @param {number} knockbackY - Fuerza de knockback vertical
     * @param {number} damage - Cantidad de daño (por defecto PLAYER_HEALTH_DAMAGE)
     * @returns {boolean} - true si el escudo bloqueó el daño, false en caso contrario
     */
    takeDamage(knockbackX, knockbackY, damage = null) {
        // Si no se especifica daño, usar el daño según dificultad
        if (damage === null) {
            const difficultyConfig = DIFFICULTY_CONFIG[this.difficulty];
            damage = difficultyConfig.playerHealthDamage;
        }
        if (this.isInvulnerable) {
            return false;
        }

        // REFACTOR PASO 3: nombres estándar y limpieza final
        // Si tiene escudo activo, reducir o anular el daño
        const hasActiveShield = (this.hasShield || this.shield) && this.shieldTimer > 0;
        if (hasActiveShield) {
            damage = 0;
        }

        // ============================================
        // APLICACIÓN DE DEFENSE MULTIPLIER
        // ============================================
        // Aplica la habilidad pasiva de defensa del personaje
        // KEVIN: defenseMultiplier = 0.8 → reduce el daño recibido en 20% (personaje fuerte/resistente)
        damage = damage * this.defenseMultiplier;

        // Aplicar daño al sistema de vida
        this.health -= damage;
        if (this.health < 0) {
            this.health = 0;
        }

        // Convertir a vidas para compatibilidad (1 vida = 33.33 de salud)
        this.lives = Math.ceil(this.health / (PLAYER_MAX_HEALTH / PLAYER_INITIAL_LIVES));
        if (this.lives < 0) {
            this.lives = 0;
        }

        const normalizedDelta = 1;
        this.x += knockbackX * normalizedDelta;
        this.y += knockbackY * normalizedDelta;
        this.vx = knockbackX;
        this.vy = knockbackY;

        this.isInvulnerable = true;
        this.invulnerableTimer = PLAYER_INVULNERABILITY_DURATION;
        
        // FIX BUG CRÍTICO: shieldBlocked no estaba declarado, usar hasActiveShield
        return hasActiveShield;
    }

    /**
     * Intenta disparar un proyectil si el cooldown lo permite.
     * @returns {Projectile|Array<Projectile>|null} - El proyectil(es) creado(s) o null si no se puede disparar
     */
    tryShoot() {
        if (this.fireTimer > 0) {
            return null;
        }

        const baseProjectileX = this.facingDirection === 1 
            ? this.x + this.width 
            : this.x - PROJECTILE_WIDTH;
        const baseProjectileY = this.y + this.height / 2 - PROJECTILE_HEIGHT / 2;

        // Obtener el tipo de arma actual
        const weaponType = this.getCurrentWeaponType();
        
        // REFACTOR PASO 3: nombres estándar y limpieza final
        // doubleShot dispara dos balas paralelas
        if (weaponType === 'doubleShot') {
            const projectiles = [];
            // Crear dos balas con offset vertical pequeño (y-3 y y+3)
            const offsetY = 3; // Offset vertical entre las dos balas
            const projectile1 = new Projectile(baseProjectileX, baseProjectileY - offsetY, this.facingDirection, weaponType);
            const projectile2 = new Projectile(baseProjectileX, baseProjectileY + offsetY, this.facingDirection, weaponType);
            projectiles.push(projectile1, projectile2);
            
            // === REPRODUCCIÓN DE SONIDO: sfxShoot ===
            // FIX BLOQUEO ESTADO: Manejo silencioso de errores de audio
            if (sfxShoot && sfxShoot.readyState >= 2) { // HAVE_CURRENT_DATA o superior
                try {
                    sfxShoot.currentTime = 0;
                    sfxShoot.play().catch(() => {}); // Silenciar errores de reproducción
                } catch (e) {
                    // Silenciar errores de audio
                }
            }

            this.fireTimer = this.fireCooldown;
            this.muzzleFlashTimer = MUZZLE_FLASH_DURATION;

            return projectiles;
        } else {
            // REFACTOR PASO 3: nombres estándar y limpieza final
            // Disparo normal (una bala) - incluye basic, fastShot, damageBoost, piercing
            const projectile = new Projectile(baseProjectileX, baseProjectileY, this.facingDirection, weaponType);

            // === REPRODUCCIÓN DE SONIDO: sfxShoot ===
            // FIX BLOQUEO ESTADO: Manejo silencioso de errores de audio
            if (sfxShoot && sfxShoot.readyState >= 2) { // HAVE_CURRENT_DATA o superior
                try {
                    sfxShoot.currentTime = 0;
                    sfxShoot.play().catch(() => {}); // Silenciar errores de reproducción
                } catch (e) {
                    // Silenciar errores de audio
                }
            }

            this.fireTimer = this.fireCooldown;
            this.muzzleFlashTimer = MUZZLE_FLASH_DURATION;

            return projectile;
        }
    }

    /**
     * Aplica un power-up al jugador.
     * @param {string} type - Tipo de power-up ('health', 'fastShot', 'damageBoost', 'shield', 'doubleShot', 'piercing', etc.)
     */
    applyPowerUp(type) {
        const difficultyConfig = DIFFICULTY_CONFIG[this.difficulty];
        
        if (type === 'extraLife' || type === 'health') {
            // Restaurar vida (compatibilidad con 'extraLife' y nuevo 'health')
            const healthBefore = this.health;
            this.health += POWER_UP_HEALTH_RESTORE;
            if (this.health > this.maxHealth) {
                this.health = this.maxHealth;
            }
            const actualHeal = this.health - healthBefore;
            
            // POLISH: constantes de efectos
            // FX: feedback de daño HUD - Crear texto flotante de curación
            if (this.game && actualHeal > 0) {
                this.game.floatingTexts.push({
                    x: this.x + this.width / 2,
                    y: this.y, // encima del personaje
                    value: +Math.round(actualHeal), // número positivo
                    color: 'lime',
                    life: FLOATING_TEXT_DURATION, // ms
                    maxLife: FLOATING_TEXT_DURATION
                });
            }
            
            // Actualizar vidas para compatibilidad (usar maxHealth actual en lugar de constante)
            this.lives = Math.ceil(this.health / (this.maxHealth / PLAYER_INITIAL_LIVES));
            if (this.lives > this.maxLives) {
                this.lives = this.maxLives;
            }
        } else if (type === 'fastShot') {
            this.setWeaponMode('fastShot');
        } else if (type === 'damageBoost') {
            this.setWeaponMode('damageBoost');
        } else if (type === 'shield') {
            this.hasShield = true;
            this.shieldTimer = difficultyConfig.shieldDuration;
            this.shield = true; // Compatibilidad
            this.activePowerUp = 'shield';
            this.powerUpTimer = difficultyConfig.shieldDuration;
        // SISTEMA DE ARMAS: inicio cambio
        } else if (type === 'doubleShot') {
            this.setWeaponMode('doubleShot');
        } else if (type === 'piercing') {
            this.setWeaponMode('piercing');
        // SISTEMA DE ARMAS: fin cambio
        }
    }

    /**
     * SISTEMA DE ARMAS: Configura el modo de arma del jugador.
     * @param {string} mode - Modo de arma: 'basic', 'fastShot', 'damageBoost', 'doubleShot', 'piercing'
     */
    setWeaponMode(mode) {
        // HUD ARMA: FLASH CAMBIO MODO - activar flash si el modo cambió
        if (this.weaponMode !== mode && this.game) {
            this.game.weaponHudFlashTime = this.game.WEAPON_HUD_FLASH_DURATION;
        }
        this.weaponMode = mode;
        const difficultyConfig = DIFFICULTY_CONFIG[this.difficulty];
        
        switch (mode) {
            case 'basic':
                this.fireCooldown = this.baseFireCooldown;
                this.baseBulletDamage = 1;
                break;
            case 'fastShot':
                this.hasFastShot = true;
                this.fastShotTimer = difficultyConfig.fastShotDuration;
                this.fireCooldown = FAST_SHOT_COOLDOWN * this.fireRateModifier;
                this.baseBulletDamage = 1;
                this.activePowerUp = 'fastShot';
                this.powerUpTimer = difficultyConfig.fastShotDuration;
                break;
            case 'damageBoost':
                this.hasDamageBoost = true;
                this.damageBoostTimer = difficultyConfig.damageBoostDuration;
                this.damageBoost = true; // Compatibilidad
                this.fireCooldown = this.baseFireCooldown;
                this.baseBulletDamage = 1; // El daño se calcula en el proyectil según weaponType
                this.activePowerUp = 'damageBoost';
                this.powerUpTimer = difficultyConfig.damageBoostDuration;
                break;
            // SISTEMA DE ARMAS: inicio cambio
            case 'doubleShot':
                this.hasDoubleShot = true;
                this.doubleShotTimer = difficultyConfig.fastShotDuration; // Usar misma duración que fastShot
                this.fireCooldown = this.baseFireCooldown;
                this.baseBulletDamage = 1;
                this.activePowerUp = 'doubleShot';
                this.powerUpTimer = difficultyConfig.fastShotDuration;
                break;
            case 'piercing':
                this.hasPiercing = true;
                this.piercingTimer = difficultyConfig.damageBoostDuration; // Usar misma duración que damageBoost
                this.fireCooldown = this.baseFireCooldown;
                this.baseBulletDamage = 1.2; // Ligeramente más daño
                this.activePowerUp = 'piercing';
                this.powerUpTimer = difficultyConfig.damageBoostDuration;
                break;
            // SISTEMA DE ARMAS: fin cambio
        }
    }

    /**
     * Obtiene el tipo de arma actual del jugador.
     * @returns {string} - 'basic', 'fastShot', 'damageBoost', 'doubleShot', 'piercing'
     */
    getCurrentWeaponType() {
        // Prioridad: fastShot > damageBoost > doubleShot > piercing > basic
        if (this.hasFastShot && this.fastShotTimer > 0) {
            return 'fastShot';
        }
        if (this.hasDamageBoost && this.damageBoostTimer > 0) {
            return 'damageBoost';
        }
        if (this.hasDoubleShot && this.doubleShotTimer > 0) {
            return 'doubleShot';
        }
        if (this.hasPiercing && this.piercingTimer > 0) {
            return 'piercing';
        }
        // Compatibilidad con código antiguo
        if (this.activePowerUp === 'fastShot' && this.powerUpTimer > 0) {
            return 'fastShot';
        }
        if (this.activePowerUp === 'damageBoost' && this.powerUpTimer > 0) {
            return 'damageBoost';
        }
        if (this.activePowerUp === 'doubleShot' && this.powerUpTimer > 0) {
            return 'doubleShot';
        }
        if (this.activePowerUp === 'piercing' && this.powerUpTimer > 0) {
            return 'piercing';
        }
        return 'basic';
    }

    /**
     * Obtiene información del power-up activo para el HUD.
     * @returns {Object|null} - Objeto con tipo y tiempo restante, o null si no hay power-up activo
     */
    getActivePowerUpInfo() {
        // Prioridad: fastShot > damageBoost > doubleShot > piercing > shield
        // Verificar fastShot
        if (this.hasFastShot && this.fastShotTimer > 0) {
            return {
                type: 'fastShot',
                timeRemaining: this.fastShotTimer
            };
        }
        // Verificar damageBoost
        if (this.hasDamageBoost && this.damageBoostTimer > 0) {
            return {
                type: 'damageBoost',
                timeRemaining: this.damageBoostTimer
            };
        }
        // Verificar doubleShot
        if (this.hasDoubleShot && this.doubleShotTimer > 0) {
            return {
                type: 'doubleShot',
                timeRemaining: this.doubleShotTimer
            };
        }
        // Verificar piercing
        if (this.hasPiercing && this.piercingTimer > 0) {
            return {
                type: 'piercing',
                timeRemaining: this.piercingTimer
            };
        }
        // Verificar shield
        if (this.hasShield && this.shieldTimer > 0) {
            return {
                type: 'shield',
                timeRemaining: this.shieldTimer
            };
        }
        // Compatibilidad con código antiguo
        if (this.activePowerUp && this.powerUpTimer > 0) {
            return {
                type: this.activePowerUp,
                timeRemaining: this.powerUpTimer
            };
        }
        return null;
    }

    /**
     * Dibuja al jugador en el canvas.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    draw(context) {
        // Sombra elíptica bajo el jugador
        context.save();
        context.fillStyle = 'rgba(0, 0, 0, 0.35)';
        context.beginPath();
        context.ellipse(
            this.x + this.width / 2,
            this.y + this.height + 2,
            this.width / 2 + 2,
            3,
            0, 0, Math.PI * 2
        );
        context.fill();
        context.restore();
        
        // Dibujar estela de salto (ghosts) primero
        for (const trail of this.jumpTrails) {
            context.save();
            context.globalAlpha = trail.opacity;
            
            // Dibujar ghost ligeramente desplazado hacia abajo
            const ghostY = trail.y + 2;
            const ghostX = trail.x;
            
            // Usar colores claros para el ghost
            context.fillStyle = '#ffffff';
            context.fillRect(ghostX, ghostY, trail.width, trail.height);
            
            context.strokeStyle = '#cccccc';
            context.lineWidth = 1;
            context.strokeRect(ghostX, ghostY, trail.width, trail.height);
            
            context.restore();
        }

        // Verificar si debe dibujarse (parpadeo de invulnerabilidad)
        const invulnerabilityFlash = this.isInvulnerable && Math.floor(this.invulnerableTimer / 50) % 2 === 0;
        const shouldDraw = !this.isInvulnerable || invulnerabilityFlash;
        
        // Dibujar aura de escudo si está activo (antes del personaje)
        if ((this.hasShield && this.shieldTimer > 0) || (this.shield && this.shieldTimer > 0)) {
            this.drawShieldAura(context);
        }
        
        if (!shouldDraw) {
            return;
        }

        // Dibujar al jugador (Kevin)
        this.drawPlayer(context);
    }

    /**
     * Dibuja el aura de escudo alrededor del jugador.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawShieldAura(context) {
        context.save();
        
        // Calcular pulso basado en la fase (sin usar gameTime directamente)
        const pulse = Math.sin(this.shieldAuraPhase) * 0.3 + 0.7; // Entre 0.4 y 1.0
        const alpha = 0.3 + pulse * 0.2; // Alpha entre 0.3 y 0.5
        const borderWidth = 2 + pulse * 1.5; // Grosor del borde entre 2 y 3.5
        
        // Tamaño del aura (un poco más grande que el jugador)
        const padding = 4 + pulse * 2; // Padding entre 4 y 6
        const auraX = this.x - padding;
        const auraY = this.y - padding;
        const auraWidth = this.width + padding * 2;
        const auraHeight = this.height + padding * 2;
        const cornerRadius = 3 + pulse; // Radio de esquinas redondeadas
        
        // Dibujar rectángulo redondeado con borde verde/azul cian
        context.strokeStyle = `rgba(0, 255, 136, ${alpha})`; // Verde cian brillante
        context.lineWidth = borderWidth;
        context.shadowBlur = 8;
        context.shadowColor = 'rgba(0, 255, 255, 0.6)';
        
        // Dibujar rectángulo redondeado usando path (compatible con navegadores sin roundRect)
        const drawRoundedRect = (x, y, w, h, radius) => {
            context.beginPath();
            context.moveTo(x + radius, y);
            context.lineTo(x + w - radius, y);
            context.quadraticCurveTo(x + w, y, x + w, y + radius);
            context.lineTo(x + w, y + h - radius);
            context.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
            context.lineTo(x + radius, y + h);
            context.quadraticCurveTo(x, y + h, x, y + h - radius);
            context.lineTo(x, y + radius);
            context.quadraticCurveTo(x, y, x + radius, y);
            context.closePath();
        };
        
        drawRoundedRect(auraX, auraY, auraWidth, auraHeight, cornerRadius);
        context.stroke();
        
        // Capa adicional más tenue para efecto de brillo
        context.strokeStyle = `rgba(0, 255, 255, ${alpha * 0.5})`;
        context.lineWidth = borderWidth * 0.5;
        context.shadowBlur = 4;
        drawRoundedRect(auraX + 1, auraY + 1, auraWidth - 2, auraHeight - 2, cornerRadius);
        context.stroke();
        
        context.shadowBlur = 0;
        context.restore();
    }

    /**
     * Dibuja al jugador (Kevin) en el canvas.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawPlayer(context) {
        context.save();

        const hasPowerUp = (this.hasFastShot && this.fastShotTimer > 0) || 
                           (this.activePowerUp === 'fastShot' && this.powerUpTimer > 0);
        const isInvuln = this.isInvulnerable;
        
        // ===== FEEDBACK DE DAÑO: Tint rojo suave =====
        const damageFeedback = this.isInvulnerable && this.invulnerableTimer > PLAYER_INVULNERABILITY_DURATION - 200;
        if (damageFeedback) {
            const damageAlpha = (PLAYER_INVULNERABILITY_DURATION - this.invulnerableTimer) / 200;
            context.globalCompositeOperation = 'multiply';
            context.fillStyle = `rgba(255, 100, 100, ${damageAlpha * 0.4})`;
            context.fillRect(this.x - 2, this.y - 2, this.width + 4, this.height + 4);
            context.globalCompositeOperation = 'source-over';
        }
        
        // POLISH: constantes de efectos
        // IDLE ANIMATION: calcular offset vertical y parpadeo cuando está idle
        let idleOffsetY = 0;
        let eyeClosed = false;
        
        if (this.isIdle && this.idleTime > IDLE_START_TIME) {
            const cycle = IDLE_CYCLE_DURATION; // Duración del ciclo de animación
            const t = this.idleAnimTime % cycle;
            
            // Parpadeo rápido entre 0 y 150 ms del ciclo
            if (t < 150) {
                eyeClosed = true;
            }
            
            // Ligera subida/bajada muy suave (oscilación sinusoidal)
            idleOffsetY = Math.sin((t / cycle) * Math.PI * 2) * IDLE_VERTICAL_AMPLITUDE;
        }
        
        // ANIMACIÓN IDLE JUGADOR: aplicar offset de respiración suave (solo visual, no afecta colisiones)
        // Aplicar transformación para el idle bobbing (solo afecta al dibujo)
        context.translate(0, idleOffsetY);
        
        // ===== SOMBRA BAJO EL JUGADOR =====
        const shadowY = this.y + this.height; // Posición del suelo
        const shadowWidth = this.width * 1.4; // Ancho de la sombra (más ancho que el jugador)
        const shadowHeight = 6; // Altura de la sombra (baja y ancha)
        const shadowX = this.x + (this.width - shadowWidth) / 2; // Centrada bajo el jugador
        
        // Dibujar sombra como óvalo (rectángulo redondeado)
        context.save();
        context.globalAlpha = 0.3; // Opacidad baja
        context.fillStyle = '#000000';
        context.beginPath();
        context.ellipse(
            this.x + this.width / 2,
            shadowY,
            shadowWidth / 2,
            shadowHeight / 2,
            0,
            0,
            Math.PI * 2
        );
        context.fill();
        context.restore();
        
        // Colores del personaje desde el profile
        const profile = this.characterProfile || CHARACTER_PROFILES.KEVIN;
        let colorSet;
        
        // Guardar profile para uso en otras partes del método
        const characterProfile = profile;
        
        if (hasPowerUp) {
            colorSet = profile.colors.powerUp;
        } else if (isInvuln) {
            // Alternar entre color normal y más claro para feedback visual
            const flashIntensity = Math.floor(this.invulnerableTimer / 50) % 2;
            if (flashIntensity === 0) {
                colorSet = profile.colors.invulnerable;
            } else {
                // Flash blanco completo
                colorSet = {
                    skin: '#ffffff',
                    hair: '#ffffff',
                    shirt: '#ffffff',
                    shirtDark: '#f0f0f0',
                    pants: '#ffffff',
                    pantsDark: '#f0f0f0',
                    shoes: '#ffffff',
                    outline: '#2a2a2a'
                };
            }
        } else {
            colorSet = profile.colors.normal;
        }
        
        const skinColor = colorSet.skin;
        const hairColor = colorSet.hair;
        const shirtColor = colorSet.shirt;
        const shirtColorDark = colorSet.shirtDark;
        const pantsColor = colorSet.pants;
        const pantsColorDark = colorSet.pantsDark;
        const shoesColor = colorSet.shoes;
        const outlineColor = colorSet.outline;

        const centerX = this.x + this.width / 2;
        
        // ===== PROPORCIONES UNIFICADAS: Cabeza 40% de altura total =====
        // Cabeza ocupa 40% de la altura total del jugador
        const headHeight = Math.floor(this.height * 0.4);
        const headY = this.y;
        const headWidth = this.width - 2;
        const headX = this.x + 1;
        
        // Cuerpo y piernas ocupan el resto (60% de altura total)
        const bodyY = this.y + headHeight;
        const bodyHeight = this.height - headHeight;
        
        // Piernas: aproximadamente 50% del cuerpo (30% de altura total)
        const pantsHeight = Math.floor(bodyHeight * 0.5);
        const pantsY = bodyY + bodyHeight - pantsHeight;
        
        // Zapatillas: 2-3 píxeles en la parte inferior
        const shoesHeight = 3;
        const shoesY = bodyY + bodyHeight - shoesHeight;
        
        // Torso: el resto del cuerpo (30% de altura total)
        const shirtHeight = bodyHeight - pantsHeight - shoesHeight;
        const shirtY = bodyY;

        // ===== ANIMACIÓN DE PIERNAS AL CAMINAR =====
        // Calcular desplazamiento de piernas basado en walkPhase (solo visual)
        const isWalking = this.onGround && Math.abs(this.vx) > 0.1;
        // Movimiento de "bobbing" muy sutil (máximo 1 píxel)
        const legOffsetY = isWalking ? Math.sin(this.walkPhase) * 1 : 0;
        
        // Pierna izquierda con ligero desfase para efecto de caminar sutil
        const leftLegOffsetY = legOffsetY;
        
        // Pierna derecha con desfase opuesto (muy sutil)
        const rightLegOffsetY = -legOffsetY * 0.5; // Movimiento más suave y opuesto

        // ===== PIERNAS SEPARADAS CON ANIMACIÓN =====
        const legWidth = Math.max(3, (this.width - 4) / 2 - 1); // Dos piernas con espacio entre ellas
        const legGap = 1; // Espacio mínimo entre las piernas (1-2 píxeles)
        const legsBaseX = this.x + (this.width - (legWidth * 2 + legGap)) / 2;
        
        // ===== PIERNAS CON SHADING (dos tonos) =====
        const leftLegX = legsBaseX;
        const leftLegY = pantsY + leftLegOffsetY;
        
        // Parte superior de la pierna (más clara)
        context.fillStyle = pantsColor;
        context.fillRect(leftLegX, leftLegY, legWidth, Math.floor(pantsHeight * 0.6));
        // Parte inferior (más oscura - shading)
        context.fillStyle = pantsColorDark;
        context.fillRect(leftLegX, leftLegY + Math.floor(pantsHeight * 0.6), legWidth, pantsHeight - Math.floor(pantsHeight * 0.6));
        
        const rightLegX = legsBaseX + legWidth + legGap;
        const rightLegY = pantsY + rightLegOffsetY;
        
        // Parte superior de la pierna derecha (más clara)
        context.fillStyle = pantsColor;
        context.fillRect(rightLegX, rightLegY, legWidth, Math.floor(pantsHeight * 0.6));
        // Parte inferior (más oscura - shading)
        context.fillStyle = pantsColorDark;
        context.fillRect(rightLegX, rightLegY + Math.floor(pantsHeight * 0.6), legWidth, pantsHeight - Math.floor(pantsHeight * 0.6));
        
        // Zapatillas separadas con animación
        const shoeColorDark = hasPowerUp ? '#ffffcc' : '#2a2a2a';
        const shoeColorLight = hasPowerUp ? '#ffffaa' : '#ffffff';
        
        // Zapatilla izquierda (2-3 píxeles de altura)
        context.fillStyle = shoeColorDark;
        context.fillRect(leftLegX, shoesY + leftLegOffsetY, legWidth, shoesHeight);
        // Detalle de zapatilla (punta más clara)
        context.fillStyle = shoeColorLight;
        context.fillRect(leftLegX + legWidth - 2, shoesY + leftLegOffsetY, 2, shoesHeight - 1);
        
        // Zapatilla derecha
        context.fillStyle = shoeColorDark;
        context.fillRect(rightLegX, shoesY + rightLegOffsetY, legWidth, shoesHeight);
        // Detalle de zapatilla (punta más clara)
        context.fillStyle = shoeColorLight;
        context.fillRect(rightLegX + legWidth - 2, shoesY + rightLegOffsetY, 2, shoesHeight - 1);
        
        // Suelas de zapatillas
        context.fillStyle = '#1a1a1a';
        context.fillRect(leftLegX, shoesY + shoesHeight - 1 + leftLegOffsetY, legWidth, 1);
        context.fillRect(rightLegX, shoesY + shoesHeight - 1 + rightLegOffsetY, legWidth, 1);
        
        // Bordes de piernas y zapatillas
        context.strokeStyle = '#666666';
        context.lineWidth = 1;
        context.strokeRect(leftLegX, leftLegY, legWidth, pantsHeight);
        context.strokeRect(rightLegX, rightLegY, legWidth, pantsHeight);
        context.strokeRect(leftLegX, shoesY + leftLegOffsetY, legWidth, shoesHeight);
        context.strokeRect(rightLegX, shoesY + rightLegOffsetY, legWidth, shoesHeight);

        // ===== TORSO CON SHADING MEJORADO (dos tonos) =====
        const torsoTopWidth = Math.min(this.width - 1, legWidth * 2 + legGap + 2);
        const torsoBottomWidth = legWidth * 2 + legGap;
        const torsoTopX = this.x + (this.width - torsoTopWidth) / 2;
        const torsoBottomX = this.x + (this.width - torsoBottomWidth) / 2;
        
        const torsoTopHeight = Math.floor(shirtHeight * 0.6);
        
        // Parte superior del torso (más clara - efecto de luz desde arriba)
        context.fillStyle = shirtColor;
        context.fillRect(torsoTopX, shirtY, torsoTopWidth, torsoTopHeight);
        
        // Parte inferior del torso (más oscura - shading)
        const torsoBottomHeight = shirtHeight - torsoTopHeight;
        const waistTransition = Math.floor(torsoBottomHeight * 0.5);
        const waistTopWidth = torsoTopWidth - 1;
        const waistTopX = this.x + (this.width - waistTopWidth) / 2;
        
        // Transición de cintura con shading
        context.fillStyle = shirtColorDark;
        context.fillRect(waistTopX, shirtY + torsoTopHeight, waistTopWidth, waistTransition);
        context.fillRect(torsoBottomX, shirtY + torsoTopHeight + waistTransition, torsoBottomWidth, torsoBottomHeight - waistTransition);
        
        // PLAYER SPRITE: sombreado vertical en el lado izquierdo del torso
        const torsoShadowWidth = 2; // Ancho de la sombra (1-2 píxeles)
        const torsoShadowX = torsoTopX; // Lado izquierdo del torso
        context.fillStyle = shirtColorDark; // Usar el color más oscuro ya existente
        context.fillRect(torsoShadowX, shirtY, torsoShadowWidth, shirtHeight);
        
        // PLAYER SPRITE: línea de separación entre camiseta y pantalón
        const waistLineY = bodyY + bodyHeight - pantsHeight; // Línea donde termina la camiseta y empieza el pantalón
        context.strokeStyle = outlineColor;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(torsoBottomX, waistLineY);
        context.lineTo(torsoBottomX + torsoBottomWidth, waistLineY);
        context.stroke();
        
        // Banda luminosa en el pecho (símbolo distintivo del personaje)
        const bandY = shirtY + 3;
        const bandHeight = 3;
        const bandWidth = torsoTopWidth - 4;
        const bandX = torsoTopX + 2;
        // Color de la banda: cian para Kevin, rojo para BABA (usa accent del profile)
        let bandColor, bandGlow;
        if (characterProfile.name === 'KEVIN') {
            bandColor = hasPowerUp ? '#00ffff' : '#00ccff';
            bandGlow = '#88ffff';
        } else if (characterProfile.name === 'BABA') {
            // BABA: detalle rojo distintivo en el pecho
            const accentColor = colorSet.accent || '#cc3333';
            bandColor = hasPowerUp ? '#ff5555' : accentColor;
            bandGlow = '#ff8888';
        } else {
            // Fallback para otros personajes
            bandColor = hasPowerUp ? '#bb88ff' : '#9966ff';
            bandGlow = '#cc99ff';
        }
        context.fillStyle = bandColor;
        context.fillRect(bandX, bandY, bandWidth, bandHeight);
        // Brillo interior de la banda
        context.fillStyle = bandGlow;
        context.fillRect(bandX + 1, bandY + 1, bandWidth - 2, 1);
        
        // Detalle de bolsillo pequeño
        const pocketX = torsoTopX + torsoTopWidth - 8;
        const pocketY = shirtY + 6;
        const pocketWidth = 5;
        const pocketHeight = 4;
        context.fillStyle = shirtColorDark;
        context.fillRect(pocketX, pocketY, pocketWidth, pocketHeight);
        context.strokeStyle = outlineColor;
        context.lineWidth = 1;
        context.strokeRect(pocketX, pocketY, pocketWidth, pocketHeight);

        // ===== CABEZA MEJORADA: 40% de altura total =====
        // Cabeza con color de piel
        context.fillStyle = skinColor;
        context.fillRect(headX, headY, headWidth, headHeight);

        // Pelo claramente separado (encima de la cabeza)
        context.fillStyle = hairColor;
        const hairHeight = Math.max(4, Math.floor(headHeight * 0.25));
        const hairY = headY - hairHeight + 2;
        const hairWidth = headWidth + 1;
        const hairX = headX - 0.5;
        
        // Capa base del pelo (más ancha que la cabeza)
        context.fillRect(hairX, hairY, hairWidth, hairHeight);
        
        // Mechón frontal con degradado (color según personaje)
        let lighterHair;
        if (characterProfile.name === 'KEVIN') {
            lighterHair = hasPowerUp ? '#33ddff' : '#33ccff';
        } else if (characterProfile.name === 'BABA') {
            // BABA: mechones más claros (castaño claro/rubio)
            lighterHair = hasPowerUp ? '#e5c080' : '#d9b070';
        } else {
            lighterHair = hasPowerUp ? '#cc99ff' : '#aa88ff';
        }
        context.fillStyle = lighterHair;
        const mechonWidth = Math.max(5, Math.floor(headWidth * 0.3));
        context.fillRect(hairX + 2, hairY - 1, mechonWidth, Math.floor(hairHeight * 0.8));
        
        // Mechón lateral derecho
        context.fillRect(hairX + hairWidth - mechonWidth - 1, hairY, Math.floor(mechonWidth * 0.7), Math.floor(hairHeight * 0.6));
        
        // Mechón lateral izquierdo para más volumen
        context.fillRect(hairX - 1, hairY + 1, 3, Math.floor(hairHeight * 0.5));

        // ===== CARA SENCILLA: Ojos y boca que miran hacia facingDirection =====
        // PLAYER SPRITE: cara y sombras refinadas
        const eyeY = headY + Math.floor(headHeight * 0.4) - 1; // Ojos subidos 1 píxel para mejor centrado
        const eyeWidth = 2;
        const eyeHeight = 2;
        
        // Ajustar posición de ojos según dirección (más hacia el lado que mira)
        const eyeHorizontalOffset = 4.5; // Ojos separados 1-2 píxeles más para mejor expresión
        const eyeDirectionOffset = this.facingDirection * 1.5; // Desplaza ojos hacia la dirección
        
        // IDLE ANIMATION: usar eyeClosed calculado anteriormente para el parpadeo
        // (eyeClosed se calcula en la sección IDLE ANIMATION al inicio del método)
        
        // PLAYER SPRITE: cejas inclinadas según dirección de mirada
        const eyebrowY = eyeY - 2; // 2 píxeles encima de los ojos
        const eyebrowHeight = 1; // 1 píxel de alto
        const eyebrowWidth = 3; // Ancho de la ceja
        const eyebrowInclination = this.facingDirection * 0.3; // Inclinación según dirección
        
        // Cejas (solo si no está parpadeando)
        if (!eyeClosed) {
            // Ceja izquierda
            const leftEyebrowX = centerX - eyeHorizontalOffset - 1 + eyeDirectionOffset - 0.5;
            context.fillStyle = '#2a2a2a'; // Color oscuro para las cejas
            context.save();
            context.translate(leftEyebrowX + eyebrowWidth / 2, eyebrowY);
            context.rotate(eyebrowInclination);
            context.fillRect(-eyebrowWidth / 2, 0, eyebrowWidth, eyebrowHeight);
            context.restore();
            
            // Ceja derecha
            const rightEyebrowX = centerX + eyeHorizontalOffset - 1 + eyeDirectionOffset - 0.5;
            context.save();
            context.translate(rightEyebrowX + eyebrowWidth / 2, eyebrowY);
            context.rotate(eyebrowInclination);
            context.fillRect(-eyebrowWidth / 2, 0, eyebrowWidth, eyebrowHeight);
            context.restore();
        }
        
        // IDLE ANIMATION: dibujar ojos abiertos o cerrados según eyeClosed
        if (!eyeClosed) {
            // Ojo izquierdo (ajustado según dirección)
            const leftEyeX = centerX - eyeHorizontalOffset - 1 + eyeDirectionOffset;
            context.fillStyle = '#000000';
            context.fillRect(leftEyeX, eyeY, eyeWidth, eyeHeight);
            // Reflejo brillante en el ojo izquierdo (color según personaje)
            let eyeReflectionColor;
            if (characterProfile.name === 'KEVIN') {
                eyeReflectionColor = hasPowerUp ? '#00ffff' : '#00ccff';
            } else if (characterProfile.name === 'BABA') {
                // BABA: reflejo ámbar/dorado para coincidir con su pelo
                eyeReflectionColor = hasPowerUp ? '#ffcc66' : '#cc9933';
            } else {
                eyeReflectionColor = hasPowerUp ? '#bb88ff' : '#9966ff';
            }
            context.fillStyle = eyeReflectionColor;
            context.fillRect(leftEyeX + 0.5, eyeY + 0.5, 1, 1);
            
            // Ojo derecho (ajustado según dirección)
            const rightEyeX = centerX + eyeHorizontalOffset - 1 + eyeDirectionOffset;
            context.fillStyle = '#000000';
            context.fillRect(rightEyeX, eyeY, eyeWidth, eyeHeight);
            // Reflejo brillante en el ojo derecho (color según personaje)
            context.fillStyle = eyeReflectionColor;
            context.fillRect(rightEyeX + 0.5, eyeY + 0.5, 1, 1);
        } else {
            // IDLE ANIMATION: ojos cerrados (línea horizontal)
            const leftEyeX = centerX - eyeHorizontalOffset - 1 + eyeDirectionOffset;
            const rightEyeX = centerX + eyeHorizontalOffset - 1 + eyeDirectionOffset;
            context.strokeStyle = '#000000';
            context.lineWidth = 1;
            context.beginPath();
            context.moveTo(leftEyeX, eyeY + 1);
            context.lineTo(leftEyeX + eyeWidth, eyeY + 1);
            context.moveTo(rightEyeX, eyeY + 1);
            context.lineTo(rightEyeX + eyeWidth, eyeY + 1);
            context.stroke();
        }
        
        // Boca sencilla (1-2 px) centrada, ajustada según dirección
        const mouthY = eyeY + 4;
        const mouthWidth = 4;
        const mouthX = centerX - mouthWidth / 2 + eyeDirectionOffset * 0.5;
        context.fillStyle = '#2a2a2a'; // Tono oscuro para la boca
        context.fillRect(mouthX, mouthY, mouthWidth, 1);
        
        // Mejillas ligeras (muy sutiles)
        if (!hasPowerUp && !isInvuln) {
            context.fillStyle = 'rgba(255, 200, 200, 0.3)';
            const leftCheekX = centerX - eyeHorizontalOffset - 3 + eyeDirectionOffset;
            const rightCheekX = centerX + eyeHorizontalOffset + 1 + eyeDirectionOffset;
            context.fillRect(leftCheekX, eyeY + 2, 2, 2);
            context.fillRect(rightCheekX, eyeY + 2, 2, 2);
        }
        
        // Barba de BABA (línea sutil en la mandíbula)
        if (characterProfile.hasBeard) {
            const beardY = mouthY + 3;
            const beardWidth = headWidth * 0.6;
            const beardX = centerX - beardWidth / 2 + eyeDirectionOffset * 0.3;
            // Sombra de barba (línea oscura sutil)
            context.fillStyle = hasPowerUp ? '#9a8465' : '#8b7355';
            context.fillRect(beardX, beardY, beardWidth, 2);
            // Detalle de barba en las mejillas (muy sutil)
            context.fillRect(centerX - headWidth / 2 + 2 + eyeDirectionOffset * 0.3, mouthY + 1, 2, 3);
            context.fillRect(centerX + headWidth / 2 - 4 + eyeDirectionOffset * 0.3, mouthY + 1, 2, 3);
        }

        // ===== OUTLINE MEJORADO (alto contraste con todos los fondos) =====
        context.strokeStyle = outlineColor;
        context.lineWidth = 2; // Outline más grueso para mejor visibilidad
        
        // Borde del torso (superior e inferior)
        context.strokeRect(torsoTopX, shirtY, torsoTopWidth, torsoTopHeight);
        context.strokeRect(waistTopX, shirtY + torsoTopHeight, waistTopWidth, waistTransition);
        context.strokeRect(torsoBottomX, shirtY + torsoTopHeight + waistTransition, torsoBottomWidth, torsoBottomHeight - waistTransition);
        
        // Borde de las piernas (con animación aplicada visualmente)
        context.strokeRect(leftLegX, leftLegY, legWidth, pantsHeight);
        context.strokeRect(rightLegX, rightLegY, legWidth, pantsHeight);
        
        // Borde de la cabeza (40% de altura)
        context.strokeRect(headX, headY, headWidth, headHeight);
        
        // Borde del pelo
        context.strokeStyle = hasPowerUp ? '#0099ff' : '#0066cc';
        context.lineWidth = 1.5;
        context.strokeRect(hairX, hairY, hairWidth, hairHeight);

        // Aura de power-up con parpadeo suave
        if (hasPowerUp) {
            const time = Date.now() * 0.005; // Tiempo global para animación
            const pulseIntensity = (Math.sin(time) + 1) / 2; // Entre 0 y 1
            const auraAlpha = 0.3 + pulseIntensity * 0.3; // Entre 0.3 y 0.6
            
            context.save();
            context.globalAlpha = auraAlpha;
            // Alternar entre amarillo y cian según el pulso
            const hueShift = Math.sin(time * 0.5) * 0.5 + 0.5; // Entre 0 y 1
            const auraColor = hueShift > 0.5 ? '#ffff00' : '#00ffff'; // Amarillo o cian
            context.strokeStyle = auraColor;
            context.lineWidth = 2 + pulseIntensity * 1; // Grosor variable
            context.shadowBlur = 8 + pulseIntensity * 4;
            context.shadowColor = auraColor;
            
            // Dibujar halo alrededor del personaje
            const auraPadding = 3 + pulseIntensity * 2;
            context.strokeRect(
                this.x - auraPadding, 
                this.y - auraPadding, 
                this.width + auraPadding * 2, 
                this.height + auraPadding * 2
            );
            
            context.shadowBlur = 0;
            context.restore();
            
            // Borde adicional más sutil
            context.strokeStyle = COLORS.PLAYER_POWERUP_GLOW;
            context.lineWidth = 2;
            context.strokeRect(this.x - 2, this.y - 2, this.width + 4, this.height + 4);
        }

        // ===== BRAZOS MEJORADOS: Claramente separados del cuerpo =====
        const armY = shirtY + Math.floor(shirtHeight * 0.4); // Brazo bien centrado verticalmente
        const armLength = 12; // Brazo con longitud adecuada
        const armWidth = 4; // Grosor suficiente del brazo
        const gunLength = 10;
        const gunHeight = 3;

        // Color del brazo: piel para el brazo que sujeta el arma (más visible)
        const armSkinColor = skinColor; // Color de piel para el brazo
        const armMangaColor = hasPowerUp ? COLORS.PLAYER_ARM_POWERUP : shirtColorDark; // Manga más oscura para contraste
        
        if (this.facingDirection === 1) {
            // Brazo que sostiene el arma (derecho, visible) - BRAZO PRINCIPAL
            // Ángulo ligeramente hacia arriba (no completamente horizontal)
            const armStartX = torsoTopX + torsoTopWidth;
            const armStartY = armY;
            const armAngle = -0.15; // Ángulo ligero hacia arriba (en radianes)
            const armEndX = armStartX + Math.cos(armAngle) * armLength;
            const armEndY = armStartY + Math.sin(armAngle) * armLength;
            
            // Dibujar brazo con rotación - BRAZO CLARAMENTE SEPARADO
            context.save();
            context.translate(armStartX, armStartY);
            context.rotate(armAngle);
            
            // Parte superior del brazo (manga) - más oscura para contraste
            const mangaLength = Math.floor(armLength * 0.6);
            context.fillStyle = armMangaColor;
            context.fillRect(0, -armWidth / 2, mangaLength, armWidth);
            
            // Mano/antebrazo con color de piel - MÁS VISIBLE
            const handSize = armLength - mangaLength;
            context.fillStyle = armSkinColor;
            context.fillRect(mangaLength, -armWidth / 2, handSize, armWidth);
            
            // Borde del brazo para separarlo claramente del cuerpo
            context.strokeStyle = outlineColor;
            context.lineWidth = 1.5;
            context.strokeRect(0, -armWidth / 2, armLength, armWidth);
            
            // Separación visual: línea entre manga y mano
            context.strokeStyle = '#888888';
            context.lineWidth = 1;
            context.beginPath();
            context.moveTo(mangaLength, -armWidth / 2);
            context.lineTo(mangaLength, armWidth / 2);
            context.stroke();
            
            context.restore();
            
            // Pistola alineada con el brazo (origen del disparo correcto)
            const gunAngle = armAngle;
            context.save();
            context.translate(armEndX, armEndY);
            context.rotate(gunAngle);
            context.fillStyle = COLORS.PLAYER_GUN;
            context.fillRect(0, -gunHeight / 2, gunLength, gunHeight);
            context.fillStyle = COLORS.PLAYER_GUN_DETAIL;
            context.fillRect(gunLength - 2, -gunHeight / 2, 2, gunHeight);
            context.restore();
            
            // Brazo trasero (izquierdo, insinuado) más oscuro y corto
            const backArmX = torsoTopX - armLength * 0.5;
            const backArmY = shirtY + Math.floor(shirtHeight * 0.35);
            const backArmColor = hasPowerUp ? armMangaColor : '#888888';
            context.fillStyle = backArmColor;
            context.fillRect(backArmX, backArmY, armLength * 0.5, armWidth - 1);
            // Borde del brazo trasero
            context.strokeStyle = '#707070';
            context.lineWidth = 1;
            context.strokeRect(backArmX, backArmY, armLength * 0.5, armWidth - 1);
            
            // ===== FEEDBACK DE DISPARO: Destello mejorado =====
            if (this.muzzleFlashTimer > 0) {
                const flashSize = 8; // Más grande
                const flashX = armEndX + Math.cos(gunAngle) * gunLength;
                const flashY = armEndY + Math.sin(gunAngle) * gunLength;
                
                // Halo exterior cian (KEVIN)
                context.save();
                context.globalAlpha = 0.6;
                context.fillStyle = '#00ffff';
                context.fillRect(flashX - flashSize / 2, flashY - flashSize / 2, flashSize, flashSize);
                context.restore();
                
                // Núcleo brillante
                context.fillStyle = '#ffffff';
                context.fillRect(flashX - flashSize / 2 + 1, flashY - flashSize / 2 + 1, flashSize - 2, flashSize - 2);
            }
        } else {
            // Brazo que sostiene el arma (izquierdo, visible) - BRAZO PRINCIPAL
            // Ángulo ligeramente hacia arriba (no completamente horizontal)
            const armStartX = torsoTopX;
            const armStartY = armY;
            const armAngle = Math.PI - 0.15; // Ángulo hacia la izquierda con ligera inclinación hacia arriba
            const armEndX = armStartX + Math.cos(armAngle) * armLength;
            const armEndY = armStartY + Math.sin(armAngle) * armLength;
            
            // Dibujar brazo con rotación - BRAZO CLARAMENTE SEPARADO
            context.save();
            context.translate(armStartX, armStartY);
            context.rotate(armAngle);
            
            // Parte superior del brazo (manga) - más oscura para contraste
            const mangaLength = Math.floor(armLength * 0.6);
            context.fillStyle = armMangaColor;
            context.fillRect(-armLength, -armWidth / 2, mangaLength, armWidth);
            
            // Mano/antebrazo con color de piel - MÁS VISIBLE
            const handSize = armLength - mangaLength;
            context.fillStyle = armSkinColor;
            context.fillRect(-armLength, -armWidth / 2, handSize, armWidth);
            
            // Borde del brazo para separarlo claramente del cuerpo
            context.strokeStyle = outlineColor;
            context.lineWidth = 1.5;
            context.strokeRect(-armLength, -armWidth / 2, armLength, armWidth);
            
            // Separación visual: línea entre manga y mano
            context.strokeStyle = '#888888';
            context.lineWidth = 1;
            context.beginPath();
            context.moveTo(-armLength + mangaLength, -armWidth / 2);
            context.lineTo(-armLength + mangaLength, armWidth / 2);
            context.stroke();
            
            context.restore();
            
            // Pistola alineada con el brazo (origen del disparo correcto)
            const gunAngle = armAngle;
            context.save();
            context.translate(armEndX, armEndY);
            context.rotate(gunAngle);
            context.fillStyle = COLORS.PLAYER_GUN;
            context.fillRect(-gunLength, -gunHeight / 2, gunLength, gunHeight);
            context.fillStyle = COLORS.PLAYER_GUN_DETAIL;
            context.fillRect(-gunLength, -gunHeight / 2, 2, gunHeight);
            context.restore();
            
            // Brazo trasero (derecho, insinuado) más oscuro y corto
            const backArmX = torsoTopX + torsoTopWidth;
            const backArmY = shirtY + Math.floor(shirtHeight * 0.35);
            const backArmColor = hasPowerUp ? armMangaColor : '#888888';
            context.fillStyle = backArmColor;
            context.fillRect(backArmX, backArmY, armLength * 0.5, armWidth - 1);
            // Borde del brazo trasero
            context.strokeStyle = '#707070';
            context.lineWidth = 1;
            context.strokeRect(backArmX, backArmY, armLength * 0.5, armWidth - 1);
            
            // ===== FEEDBACK DE DISPARO: Destello mejorado =====
            if (this.muzzleFlashTimer > 0) {
                const flashSize = 8; // Más grande
                const flashX = armEndX + Math.cos(gunAngle) * (-gunLength);
                const flashY = armEndY + Math.sin(gunAngle) * (-gunLength);
                
                // Halo exterior cian (KEVIN)
                context.save();
                context.globalAlpha = 0.6;
                context.fillStyle = '#00ffff';
                context.fillRect(flashX - flashSize / 2, flashY - flashSize / 2, flashSize, flashSize);
                context.restore();
                
                // Núcleo brillante
                context.fillStyle = '#ffffff';
                context.fillRect(flashX - flashSize / 2 + 1, flashY - flashSize / 2 + 1, flashSize - 2, flashSize - 2);
            }
        }

        context.restore();
    }

}

/**
 * ============================================
 * CLASE CHECKPOINT
 * ============================================
 * Representa un checkpoint donde el jugador reaparece tras morir.
 */
class Checkpoint {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 50;
        this.activated = false;
        this.activationTime = 0; // Para efectos visuales temporales
    }

    /**
     * Dibuja el checkpoint en el canvas.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} cameraX - Posición X de la cámara para culling
     */
    draw(context, cameraX) {
        // Culling: solo dibujar si está en la pantalla
        if (this.x + this.width < cameraX || this.x > cameraX + CANVAS_WIDTH) {
            return;
        }

        const drawX = this.x - cameraX;
        const drawY = this.y;

        // Color según estado - colores neón más brillantes cuando está activado
        const baseColor = this.activated ? '#00ff88' : '#888888';
        const lightColor = this.activated ? '#88ffcc' : '#aaaaaa';
        const darkColor = this.activated ? '#00cc66' : '#555555';
        const neonColor = this.activated ? '#00ffff' : '#999999'; // Color neón cian para resaltar

        // Efecto de pulso más pronunciado si está activado
        const pulse = this.activated ? Math.sin(this.activationTime * 0.015) * 0.3 + 0.7 : 1.0;
        const alpha = this.activated ? 1.0 : 0.6;

        context.save();
        context.globalAlpha = alpha;

        // Halo exterior más grande y visible si está activado (se dibuja primero, debajo de todo)
        if (this.activated) {
            const haloOuterSize = 25;
            const haloPulse = (Math.sin(this.activationTime * 0.01) + 1) * 0.2 + 0.3; // Entre 0.3 y 0.5
            const haloGradientOuter = context.createRadialGradient(
                drawX + this.width / 2,
                drawY + this.height / 2,
                0,
                drawX + this.width / 2,
                drawY + this.height / 2,
                haloOuterSize
            );
            haloGradientOuter.addColorStop(0, `rgba(0, 255, 255, ${haloPulse * 0.4})`);
            haloGradientOuter.addColorStop(0.5, `rgba(0, 255, 200, ${haloPulse * 0.2})`);
            haloGradientOuter.addColorStop(1, 'rgba(0, 255, 255, 0)');
            context.fillStyle = haloGradientOuter;
            context.fillRect(
                drawX + this.width / 2 - haloOuterSize,
                drawY + this.height / 2 - haloOuterSize,
                haloOuterSize * 2,
                haloOuterSize * 2
            );
        }

        // Sombra
        context.fillStyle = 'rgba(0, 0, 0, 0.3)';
        context.fillRect(drawX + 2, drawY + this.height, this.width, 4);

        // Poste principal (pilar)
        const poleWidth = 8;
        const poleX = drawX + (this.width - poleWidth) / 2;
        
        // Gradiente del poste
        const gradient = context.createLinearGradient(poleX, drawY, poleX + poleWidth, drawY);
        gradient.addColorStop(0, darkColor);
        gradient.addColorStop(0.5, baseColor);
        gradient.addColorStop(1, darkColor);
        context.fillStyle = gradient;
        context.fillRect(poleX, drawY, poleWidth, this.height);

        // Borde del poste - más brillante si está activado
        context.strokeStyle = this.activated ? neonColor : darkColor;
        context.lineWidth = this.activated ? 3 : 2;
        context.strokeRect(poleX, drawY, poleWidth, this.height);
        
        // Resplandor adicional en el borde si está activado
        if (this.activated) {
            const glowPulse = (Math.sin(this.activationTime * 0.01) + 1) * 0.3 + 0.5;
            context.strokeStyle = `rgba(0, 255, 255, ${glowPulse * 0.6})`;
            context.lineWidth = 5;
            context.strokeRect(poleX - 1, drawY - 1, poleWidth + 2, this.height + 2);
        }

        // Bandera en la parte superior
        const flagHeight = 20;
        const flagWidth = 18;
        const flagX = poleX + poleWidth;
        const flagY = drawY + 5;

        // Bandera con efecto de viento
        const windOffset = this.activated ? Math.sin(this.activationTime * 0.015) * 2 : 0;
        
        // Bandera con color neón más brillante si está activado
        const flagColor = this.activated ? '#00ffff' : '#cccccc';
        context.fillStyle = flagColor;
        context.beginPath();
        context.moveTo(flagX, flagY);
        context.lineTo(flagX + flagWidth + windOffset, flagY + flagHeight / 3);
        context.lineTo(flagX + flagWidth + windOffset, flagY + flagHeight * 2 / 3);
        context.lineTo(flagX, flagY + flagHeight);
        context.closePath();
        context.fill();

        // Borde de la bandera - más brillante si está activado
        context.strokeStyle = this.activated ? neonColor : '#999999';
        context.lineWidth = this.activated ? 2 : 1.5;
        context.stroke();
        
        // Resplandor en la bandera si está activado
        if (this.activated) {
            const flagGlowPulse = (Math.sin(this.activationTime * 0.02) + 1) * 0.2 + 0.4;
            context.strokeStyle = `rgba(0, 255, 255, ${flagGlowPulse * 0.7})`;
            context.lineWidth = 4;
            context.stroke();
        }

        // Halo luminoso interior más intenso si está activado
        if (this.activated) {
            const haloSize = 18;
            const haloAlpha = (Math.sin(this.activationTime * 0.01) + 1) * 0.25 + 0.2; // Entre 0.2 y 0.45
            const haloGradient = context.createRadialGradient(
                drawX + this.width / 2,
                drawY + this.height / 2,
                0,
                drawX + this.width / 2,
                drawY + this.height / 2,
                haloSize
            );
            haloGradient.addColorStop(0, `rgba(0, 255, 255, ${haloAlpha})`);
            haloGradient.addColorStop(0.5, `rgba(0, 255, 200, ${haloAlpha * 0.6})`);
            haloGradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
            context.fillStyle = haloGradient;
            context.fillRect(
                drawX + this.width / 2 - haloSize,
                drawY + this.height / 2 - haloSize,
                haloSize * 2,
                haloSize * 2
            );
        }

        context.restore();
    }

    /**
     * Actualiza el checkpoint (para animaciones).
     * @param {number} deltaTime - Tiempo transcurrido desde el último frame en ms
     */
    update(deltaTime) {
        if (this.activated) {
            this.activationTime += deltaTime;
        }
    }
}

/**
 * ============================================
 * CLASE GAME
 * ============================================
 * Clase principal que gestiona el estado y el bucle del juego.
 */
class Game {
    constructor(context, width, height) {
        this.width = width;
        this.height = height;
        this.context = context;
        this.lastTime = 0;
        this.deltaTime = 0;
        this.running = true;

        this.gravity = GRAVITY;
        this.groundY = GROUND_Y;

        // INPUT HANDLER: Se crea UNA sola vez en el constructor y permanece activo durante toda la vida del juego
        // CRÍTICO FREEZE FIX: InputHandler NO se elimina ni sobrescribe al cambiar de estado o nivel
        // Los event listeners se registran en setupListeners() y permanecen activos siempre
        this.input = new InputHandler();

        this.levels = [LEVEL_1, LEVEL_2, LEVEL_3];
        this.currentLevelIndex = 0;
        this.currentLevelData = null;
        this.goalArea = null;
        this.levelCompleted = false;
        this.levelCompleted100Percent = false; // Indica si se completó con todos los chips
        this.allLevelsCompleted = false;
        this.bossDefeated = false; // Indica si el boss del nivel 3 ha sido derrotado
        this.bossEnemy = null; // Referencia al enemigo boss actual
        this.bossMessageTimer = 0; // Timer para mostrar mensaje sobre el boss
        
        // MEJORA VISUAL PORTAL Y TRANSICIÓN: Variables para transición de nivel
        this.levelTransitionActive = false; // Indica si la transición está activa
        this.levelTransitionTimer = 0; // Timer de la transición (0-3000ms)
        this.levelTransitionPhase = 0; // Fase de la transición: 0=fade-out, 1=texto, 2=fade-in
        this.nextLevelName = ''; // Nombre del siguiente nivel para mostrar en la transición
        
        // FIX: Flags para detectar teclas N/R solo en flanco de subida
        this._lastNPressed = false;
        this._lastRPressed = false;

        // LEVEL INTRO: código eliminado (revertido)

        // Player se creará después de seleccionar personaje
        this.player = null;

        this.platforms = [];
        this.enemies = [];
        this.projectiles = [];
        this.powerUpBoxes = [];
        this.collectibles = []; // Coleccionables del nivel actual
        this.particles = [];
        this.pickupParticles = []; // Partículas para efectos de power-ups
        this.powerUpRings = []; // Anillos expansivos de power-ups
        this.powerUpParticles = []; // Partículas especiales de power-ups (arco hacia arriba)
        this.dustParticles = []; // Partículas de polvo al aterrizar
        this.shieldHitParticles = []; // Partículas de impacto de escudo
        this.chipParticles = []; // Partículas al recoger chips
        this.chipFlashEffects = []; // Efectos flash al recoger chips
        // FX: mini destellos de disparo
        this.shotEffects = []; // Array de efectos visuales de disparo e impacto
        // DETALLE VISUAL: Valor visible animado de la barra de vida (se anima hacia el valor real)
        this.displayedHealth = 100; // Valor inicial (se actualizará cuando se cargue el nivel o se cree el jugador)
        this.powerUpFlashEffects = []; // Efectos flash al activar power-ups
        this.gameTime = 0; // Tiempo acumulado del juego en ms
        
        // Sistema de props decorativos
        this.decorProps = []; // Array de props decorativos (farolas, bancos, NPCs, etc.)
        
        // Sistema de NPCs de fondo decorativos
        this.backgroundNpcs = []; // Array de BackgroundNpc del nivel actual
        
        // Sistema de feedback visual
        this.damageFlashTimer = 0; // Timer para flash rojo al recibir daño
        this.damageFlashDuration = 200; // Duración del flash en ms
        
        // FX: feedback de daño HUD - Barra de vida reactiva
        this.damageFlashTime = 0; // Timer para flash de la barra de vida al recibir daño
        const DAMAGE_FLASH_DURATION = 200; // ms aprox.
        this.DAMAGE_FLASH_DURATION = DAMAGE_FLASH_DURATION;
        
        // FX: feedback de daño HUD - Textos flotantes de daño/curación
        this.floatingTexts = []; // Array de textos flotantes { x, y, value, color, life, maxLife }
        
        // HUD ARMA: FLASH CAMBIO MODO - propiedades para flash al cambiar de arma
        this.weaponHudFlashTime = 0;
        this.WEAPON_HUD_FLASH_DURATION = 400; // ms

        // Sistema de coleccionables y combo
        this.collectedCount = 0; // Contador de coleccionables recogidos en el nivel actual
        this.totalCollectibles = 0; // Total de coleccionables en el nivel actual
        this.totalChipsLevel = 0; // Total de chips del nivel (alias de totalCollectibles para claridad)
        this.comboCount = 0; // Contador de combo actual
        this.comboTimer = 0; // Timer para resetear el combo
        this.comboDisplayTimer = 0; // Timer para mostrar el texto del combo

        // Sistema de checkpoints
        this.checkpoints = []; // Array de checkpoints del nivel
        this.activeCheckpoint = null; // Checkpoint activado actualmente
        this.checkpointMessageTimer = 0; // Timer para mostrar mensaje de checkpoint activado

        // Sistema de cámara
        this.cameraX = 0;
        this.cameraY = 0;
        
        // Sistema de shake de cámara
        this.cameraShakeX = 0;
        this.cameraShakeY = 0;
        this.cameraShakeTimer = 0;
        this.cameraShakeIntensity = 0;

        // POLISH: constantes de efectos
        // FX: micro temblor de pantalla
        this.shakeTime = 0;
        this.shakeIntensity = 0;
        this.MAX_SHAKE_INTENSITY = SHAKE_MAX_INTENSITY;
        this.SHAKE_DURATION = SHAKE_DURATION;

        this.playerHitByEnemy = false;
        this.isGameOver = false;

        // Sistema de ventanas parpadeantes
        this.windowAnimations = [];
        this.initWindowAnimations();

        // Inicializar cielo (estrellas y luna)
        this.initBackground();

        // Sistema de ayuda overlay
        this.showHelp = false;
        
        // UI: ayuda in‑game con H
        this.showIngameHelp = false;

        // Sistema de estados del juego
        // FLUJO: mainMenu -> characterSelect -> introStart -> playing
        this.state = 'mainMenu'; // 'mainMenu' | 'characterSelect' | 'introStart' | 'playing' | 'paused' | 'gameOver' | 'gameCompleted'
        this.introShown = false; // Controla si ya se mostró la pantalla de entrada (solo una vez por sesión)
        // INTRO START: páginas historia + ficha
        this.introPage = 0; // 0 = historia, 1 = ficha técnica
        
        // Sistema de selección de personaje (KEVIN o BABA)
        this.selectedCharacter = 'KEVIN'; // 'KEVIN' | 'BABA'
        this.characterSelectIndex = 0; // 0 = KEVIN, 1 = BABA (para la pantalla de selección)
        
        // Sistema de selección de dificultad
        this.difficulty = 'NORMAL'; // 'NORMAL' | 'HARD'
        this.difficultySelectIndex = 0; // 0 = NORMAL, 1 = HARD
        
        // Sistema de menú principal
        this.mainMenuIndex = 0; // 0 = Start, 1 = Controles
        this.showControls = false; // Flag para mostrar pantalla de controles
        
        // Sistema de menú de pausa
        this.pauseMenuIndex = 0; // 0 = Reanudar, 1 = Reiniciar nivel, 2 = Volver al menú principal, 3 = Guía del juego
        // UI: subpágina Guía dentro de pausa
        this.pauseView = 'menu'; // 'menu' | 'guide' - Vista actual dentro del estado de pausa

        // Estadísticas globales de la partida
        this.totalDeaths = 0;
        this.totalEnemiesDefeated = 0;
        this.totalChipsCollected = 0;
        this.maxComboAchieved = 0;

        // Sistema de cronómetro por nivel
        this.levelTime = 0; // Tiempo del nivel actual en ms
        this.levelTimes = []; // Array para guardar tiempos de cada nivel completado

        // NOTA PARA FUTURO: Si se quiere implementar un modo invencible o trucos similares:
        // - Añadir la propiedad aquí (ej: this.isInvincible = false)
        // - Añadir el listener de eventos DESPUÉS de que el juego esté completamente inicializado
        // - NO añadir listeners en el constructor que puedan interferir con el flujo de estados
        // - Verificar el modo invencible en Player.takeDamage() si es necesario
        // - Asegurarse de que NO afecte las transiciones de estado (mainMenu -> intro -> playing)

        // No cargar nivel todavía, esperar selección de personaje
        // this.loadLevelByIndex(0);
    }

    /**
     * Inicializa el sistema de ventanas parpadeantes.
     * Crea una lista de ventanas animadas con timers aleatorios.
     */
    initWindowAnimations() {
        this.windowAnimations = [];
        // Crear ventanas animadas para la capa cercana (edificios principales)
        const buildingCount = 5; // Número de edificios en la capa cercana (actualizado)
        const windowsPerBuilding = 1; // Solo 1 columna animada por edificio
        
        for (let b = 0; b < buildingCount; b++) {
            for (let w = 0; w < windowsPerBuilding; w++) {
                this.windowAnimations.push({
                    buildingIndex: b,
                    windowColumn: w,
                    timer: Math.random() * 5000 + 3000, // Entre 3 y 8 segundos
                    isOn: Math.random() > 0.5, // Estado inicial aleatorio
                    nextToggleTime: Math.random() * 5000 + 3000 // Entre 3 y 8 segundos
                });
            }
        }
    }

    /**
     * Inicializa el cielo nocturno (estrellas y luna).
     */
    initBackground() {
        // Inicializar estrellas (distribuidas a lo largo del ancho del nivel)
        stars.length = 0; // Limpiar array si ya existe
        for (let i = 0; i < STAR_COUNT; i++) {
            stars.push({
                x: Math.random() * LEVEL_WIDTH,
                y: Math.random() * 220, // solo parte superior
                radius: Math.random() * 2 + 1
            });
        }
        
        // Inicializar posición de la luna
        moonX = LEVEL_WIDTH * 0.2;
        
        // === Bats decorativos ===
        // Inicializar murciélagos decorativos
        bats.length = 0;
        for (let i = 0; i < BAT_COUNT; i++) {
            bats.push({
                x: Math.random() * LEVEL_WIDTH,
                baseY: 80 + Math.random() * 100, // Entre 80 y 180 (parte alta del nivel)
                sinePhase: Math.random() * Math.PI * 2, // Fase aleatoria para el movimiento senoidal
                speed: (Math.random() * (BAT_SPEED_MAX - BAT_SPEED_MIN) + BAT_SPEED_MIN) * (Math.random() > 0.5 ? 1 : -1), // Dirección aleatoria
                direction: Math.random() > 0.5 ? 1 : -1 // 1 = derecha, -1 = izquierda
            });
        }
    }


    /**
     * UI CLEANUP: visibilidad panel controles menú
     * Actualiza la visibilidad del panel de controles HTML según el estado del juego.
     */
    updateControlsPanelVisibility() {
        const controlsPanel = document.getElementById('controls-panel');
        if (controlsPanel) {
            if (this.state === 'mainMenu') {
                // En el menú, mantener el estado actual (no forzar visibilidad)
                // El panel se controla mediante toggleControlsPanel()
            } else {
                // UI: toggle panel de controles (click/teclado)
                // Ocultar en introStart, playing, etc.
                controlsPanel.style.display = 'none';
            }
        }
    }

    /**
     * UI: toggle panel de controles (click/teclado)
     * Alterna la visibilidad del panel de controles HTML.
     */
    toggleControlsPanel() {
        const controlsPanel = document.getElementById('controls-panel');
        if (!controlsPanel) return;
        if (controlsPanel.style.display === 'none' || controlsPanel.style.display === '') {
            controlsPanel.style.display = 'block';
        } else {
            controlsPanel.style.display = 'none';
        }
    }

    /**
     * Carga un nivel por su índice en el array de niveles.
     * FREEZE FIX: Este método ahora es más robusto y limpia todos los estados necesarios.
     * @param {number} index - Índice del nivel a cargar
     */
    loadLevelByIndex(index) {
        console.log('[LEVEL] loadLevelByIndex llamado con index:', index, 'estado actual:', this.state);
        
        // FREEZE FIX: Validar índice antes de cargar
        if (index < 0 || index >= this.levels.length) {
            console.error('[LEVEL] Índice de nivel inválido:', index, '- niveles disponibles:', this.levels.length);
            return;
        }
        
        // Guardar tiempo del nivel anterior si existe
        if (this.levelTime > 0 && this.currentLevelIndex >= 0 && this.currentLevelIndex < this.levels.length) {
            this.levelTimes[this.currentLevelIndex] = this.levelTime;
            console.log('[LEVEL] Tiempo guardado para nivel', this.currentLevelIndex, ':', this.levelTime);
        }
        
        // Resetear tiempo para el nuevo nivel
        this.levelTime = 0;
        this.currentLevelIndex = index;
        
        // ============================================
        // FREEZE FIX: Resetear TODOS los flags de estado al cargar nivel
        // ============================================
        this.isGameOver = false;
        this.levelCompleted = false;
        this.levelCompleted100Percent = false;
        this.allLevelsCompleted = false;
        
        // FREEZE FIX: Resetear flags de transición
        this.levelTransitionActive = false;
        this.levelTransitionTimer = 0;
        this.levelTransitionPhase = 0;
        this.nextLevelName = '';
        
        // FREEZE FIX: Resetear flags de input para evitar teclas "pegadas"
        this._lastNPressed = false;
        this._lastRPressed = false;
        
        // FREEZE FIX: Limpiar proyectiles y efectos del nivel anterior
        this.projectiles = [];
        this.floatingTexts = [];
        
        // FREEZE FIX: Resetear boss si cambiamos de nivel
        if (index !== 2) {
            this.bossEnemy = null;
            this.bossDefeated = false;
        }
        this.bossMessageTimer = 0;
        
        // FREEZE FIX: Resetear ayuda
        this.showHelp = false;
        this.showIngameHelp = false;
        
        // FIX BLOQUEO ESTADO: Restaurar estado a 'playing' si estamos cambiando de nivel durante el juego
        // No cambiar el estado si estamos en introStart o gameCompleted
        // Pero sí cambiar si estamos en gameOver o paused
        if (this.state !== 'introStart' && this.state !== 'gameCompleted') {
            this.state = 'playing';
        }
        
        // CRÍTICO FREEZE FIX: SIEMPRE asegurar que running esté en true al cargar nivel
        this.running = true;
        
        console.log('[LEVEL] Cargando nivel', index, '- estado:', this.state, 'running:', this.running);
        this.loadLevel(this.levels[index]);
        console.log('[LEVEL] Nivel', index, 'cargado exitosamente');
    }


    /**
     * Dibuja la pantalla de selección de personaje.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawCharacterSelect(context) {
        // Fondo oscurecido (skyline nocturno)
        this.drawUrbanBackground(context);
        
        // Dibujar murciélagos decorativos en el fondo
        context.fillStyle = 'rgba(0, 255, 255, 0.4)';
        for (const bat of bats) {
            const batScreenX = bat.x - (this.cameraX || 0) * SKY_PARALLAX_FACTOR;
            let adjustedBatX = batScreenX;
            while (adjustedBatX < -20) adjustedBatX += LEVEL_WIDTH;
            while (adjustedBatX > this.width + 20) adjustedBatX -= LEVEL_WIDTH;
            
            const batY = bat.baseY + Math.sin(bat.sinePhase) * BAT_SINE_AMPLITUDE;
            
            if (adjustedBatX >= -20 && adjustedBatX <= this.width + 20 && batY >= 0 && batY <= this.height) {
                const wingSize = 4;
                const bodySize = 2;
                context.fillRect(adjustedBatX - bodySize / 2, batY - bodySize / 2, bodySize, bodySize);
                context.beginPath();
                context.moveTo(adjustedBatX, batY);
                context.lineTo(adjustedBatX - wingSize, batY - wingSize);
                context.lineTo(adjustedBatX - wingSize * 0.7, batY);
                context.closePath();
                context.fill();
                context.beginPath();
                context.moveTo(adjustedBatX, batY);
                context.lineTo(adjustedBatX + wingSize, batY - wingSize);
                context.lineTo(adjustedBatX + wingSize * 0.7, batY);
                context.closePath();
                context.fill();
            }
        }
        
        // Overlay oscuro semi-transparente
        context.fillStyle = COLORS.MSG_OVERLAY_SEMI;
        context.fillRect(0, 0, this.width, this.height);
        
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        
        // Título "SELECCIONA TU PERSONAJE"
        context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
        context.font = 'bold 42px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'top';
        context.shadowBlur = 15;
        context.shadowColor = COLORS.HUD_HIGHLIGHT_COLOR;
        context.fillText('SELECCIONA TU PERSONAJE', centerX, 60);
        context.shadowBlur = 0;
        
        // Dimensiones de las previews
        const previewWidth = 180;
        const previewHeight = 300;
        const previewSpacing = 100;
        
        // Posiciones de las dos zonas de preview
        const leftPreviewX = centerX - previewWidth - previewSpacing / 2;
        const rightPreviewX = centerX + previewSpacing / 2;
        const previewY = 140;
        
        // ============================================
        // PREVIEW DE KEVIN (izquierda)
        // ============================================
        const kevinSelected = this.characterSelectIndex === 0;
        this.drawCharacterPreview(context, leftPreviewX, previewY, previewWidth, previewHeight, 'KEVIN', kevinSelected);
        
        // ============================================
        // PREVIEW DE BABA (derecha)
        // ============================================
        const babaSelected = this.characterSelectIndex === 1;
        this.drawCharacterPreview(context, rightPreviewX, previewY, previewWidth, previewHeight, 'BABA', babaSelected);
        
        // Indicadores de navegación (flechas)
        context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
        context.font = 'bold 48px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        // Flecha izquierda
        const arrowY = previewY + previewHeight / 2;
        context.globalAlpha = kevinSelected ? 1.0 : 0.4;
        context.fillText('◄', leftPreviewX - 50, arrowY);
        
        // Flecha derecha
        context.globalAlpha = babaSelected ? 1.0 : 0.4;
        context.fillText('►', rightPreviewX + previewWidth + 50, arrowY);
        context.globalAlpha = 1.0;
        
        // Instrucciones
        context.fillStyle = COLORS.HUD_TEXT_COLOR;
        context.font = '20px "Courier New", monospace';
        context.textAlign = 'center';
        context.fillText('← / → o A / D: Elegir personaje', centerX, this.height - 90);
        context.fillText('Enter o Espacio: Confirmar', centerX, this.height - 60);
        
        // Indicador del personaje actualmente seleccionado
        const selectedName = this.characterSelectIndex === 0 ? 'KEVIN' : 'BABA';
        context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
        context.font = 'bold 24px "Courier New", monospace';
        context.shadowBlur = 8;
        context.shadowColor = COLORS.HUD_HIGHLIGHT_COLOR;
        context.fillText(`[ ${selectedName} ]`, centerX, this.height - 130);
        context.shadowBlur = 0;
    }
    
    /**
     * Dibuja la preview de un personaje en la pantalla de selección.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X de la preview
     * @param {number} y - Posición Y de la preview
     * @param {number} width - Ancho de la preview
     * @param {number} height - Alto de la preview
     * @param {string} characterType - Tipo de personaje ('KEVIN' o 'BABA')
     * @param {boolean} isSelected - Si está seleccionado actualmente
     */
    drawCharacterPreview(context, x, y, width, height, characterType, isSelected) {
        const profile = CHARACTER_PROFILES[characterType];
        if (!profile) return;
        
        // Marco de la preview
        context.save();
        
        // Fondo del marco
        context.fillStyle = 'rgba(0, 20, 40, 0.8)';
        context.fillRect(x, y, width, height);
        
        // Borde del marco (neón si está seleccionado)
        if (isSelected) {
            context.strokeStyle = COLORS.HUD_HIGHLIGHT_COLOR;
            context.lineWidth = 4;
            context.shadowBlur = 15;
            context.shadowColor = COLORS.HUD_HIGHLIGHT_COLOR;
        } else {
            context.strokeStyle = 'rgba(100, 100, 100, 0.6)';
            context.lineWidth = 2;
            context.shadowBlur = 0;
        }
        context.strokeRect(x, y, width, height);
        context.shadowBlur = 0;
        
        // Nombre del personaje
        context.fillStyle = isSelected ? COLORS.HUD_HIGHLIGHT_COLOR : '#888888';
        context.font = `bold 24px "Courier New", monospace`;
        context.textAlign = 'center';
        context.textBaseline = 'top';
        context.fillText(profile.name, x + width / 2, y + 15);
        
        // Dibujar el personaje en el centro del marco
        const characterScale = 2.5; // Escalar el personaje para que sea más visible
        const scaledWidth = PLAYER_WIDTH * characterScale;
        const scaledHeight = PLAYER_HEIGHT * characterScale;
        const characterX = x + (width - scaledWidth) / 2;
        const characterY = y + 60;
        
        // Crear un Player temporal para dibujar la preview
        const previewPlayer = new Player(
            characterX, 
            characterY, 
            scaledWidth, 
            scaledHeight, 
            'NORMAL', 
            null,
            profile
        );
        previewPlayer.facingDirection = 1;
        previewPlayer.onGround = true;
        
        // Dibujar el personaje
        previewPlayer.draw(context);
        
        // Tagline del personaje
        context.fillStyle = isSelected ? 'rgba(150, 220, 255, 0.9)' : 'rgba(150, 150, 150, 0.7)';
        context.font = `italic 14px "Courier New", monospace`;
        context.textAlign = 'center';
        context.fillText(`"${profile.tagline}"`, x + width / 2, y + height - 50);
        
        // Indicador "SELECCIONADO" si está seleccionado
        if (isSelected) {
            context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
            context.font = `bold 16px "Courier New", monospace`;
            context.fillText('★ SELECCIONADO ★', x + width / 2, y + height - 25);
        }
        
        context.restore();
    }

    /**
     * Dibuja el menú principal del juego.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawMainMenu(context) {
        // Fondo oscurecido (skyline)
        this.drawUrbanBackground(context);
        
        // POLISH: murciélagos de fondo más visibles
        // Dibujar murciélagos decorativos en el menú
        context.fillStyle = 'rgba(0, 255, 255, 0.4)'; // Color cian tenue para los murciélagos
        for (const bat of bats) {
            const batScreenX = bat.x - (this.cameraX || 0) * SKY_PARALLAX_FACTOR; // Parallax similar al cielo
            // Wrapping para el dibujo
            let adjustedBatX = batScreenX;
            while (adjustedBatX < -20) adjustedBatX += LEVEL_WIDTH;
            while (adjustedBatX > this.width + 20) adjustedBatX -= LEVEL_WIDTH;
            
            // Calcular posición Y con movimiento senoidal
            const batY = bat.baseY + Math.sin(bat.sinePhase) * BAT_SINE_AMPLITUDE;
            
            // Solo dibujar si está visible en pantalla
            if (adjustedBatX >= -20 && adjustedBatX <= this.width + 20 && batY >= 0 && batY <= this.height) {
                // Dibujar murciélago simple (forma de V con dos alas)
                const wingSize = 4;
                const bodySize = 2;
                
                // Cuerpo pequeño
                context.fillRect(adjustedBatX - bodySize / 2, batY - bodySize / 2, bodySize, bodySize);
                
                // Ala izquierda (V)
                context.beginPath();
                context.moveTo(adjustedBatX, batY);
                context.lineTo(adjustedBatX - wingSize, batY - wingSize);
                context.lineTo(adjustedBatX - wingSize * 0.7, batY);
                context.closePath();
                context.fill();
                
                // Ala derecha (V)
                context.beginPath();
                context.moveTo(adjustedBatX, batY);
                context.lineTo(adjustedBatX + wingSize, batY - wingSize);
                context.lineTo(adjustedBatX + wingSize * 0.7, batY);
                context.closePath();
                context.fill();
            }
        }
        
        // Overlay oscuro semi-transparente
        context.fillStyle = COLORS.MSG_OVERLAY_SEMI;
        context.fillRect(0, 0, this.width, this.height);
        
        // Calcular posiciones centradas verticalmente
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        
        // Espaciado entre elementos
        const spacingTitulo = 50; // Espacio entre título y subtítulo
        const spacingSubtitulo = 60; // Espacio entre subtítulo y separador
        const spacingBotones = 80; // Espacio entre botones
        
        // Alturas aproximadas de los elementos
        const titleHeight = 56; // Título grande
        const subtitleHeight = 24; // Subtítulo
        
        // Calcular posición inicial del título para centrar todo el bloque
        const totalHeight = titleHeight + spacingTitulo + subtitleHeight + spacingSubtitulo + spacingBotones;
        const titleY = centerY - totalHeight / 2;
        
        // Título del juego
        context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
        context.font = 'bold 56px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'top';
        context.shadowBlur = 15;
        context.shadowColor = COLORS.HUD_HIGHLIGHT_COLOR;
        context.fillText('URBAN ADVENTURE', centerX, titleY);
        context.shadowBlur = 0;
        
        // Subtítulo
        const subtitleY = titleY + spacingTitulo;
        context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
        context.font = '24px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'top';
        context.shadowBlur = 8;
        context.shadowColor = COLORS.HUD_HIGHLIGHT_COLOR;
        context.fillText('Los misterios de AI4Devs', centerX, subtitleY);
        context.shadowBlur = 0;
        
        // Separador discreto bajo el subtítulo
        const separatorY = subtitleY + subtitleHeight + 20;
        context.strokeStyle = COLORS.HUD_HIGHLIGHT_COLOR;
        context.lineWidth = 1;
        context.globalAlpha = 0.5;
        const separatorWidth = 200;
        context.beginPath();
        context.moveTo(centerX - separatorWidth / 2, separatorY);
        context.lineTo(centerX + separatorWidth / 2, separatorY);
        context.stroke();
        context.globalAlpha = 1.0;
        
        // Opciones del menú - centradas verticalmente
        const startY = separatorY + spacingSubtitulo;
        const controlsY = startY + spacingBotones;
        
        // UI: highlight y toggle desde menú canvas
        // Opción "Start" - highlight basado en mainMenuIndex
        const startSelected = this.mainMenuIndex === 0;
        this.drawMenuOption(context, centerX, startY, 'START', startSelected);
        
        // Opción "Controles" - highlight basado en mainMenuIndex
        const controlsSelected = this.mainMenuIndex === 1;
        this.drawMenuOption(context, centerX, controlsY, 'CONTROLES', controlsSelected);
        
        // Instrucciones
        context.fillStyle = COLORS.HUD_TEXT_COLOR;
        context.font = '18px "Courier New", monospace';
        context.fillText('↑ ↓ / W S: Navegar', centerX, this.height - 100);
        context.fillText('Enter / Espacio: Seleccionar', centerX, this.height - 70);
    }
    
    /**
     * Dibuja el logo del menú principal (chip tecnológico).
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} centerX - Posición X central del logo
     * @param {number} centerY - Posición Y central del logo
     */
    drawMainMenuLogo(context, centerX, centerY) {
        const chipSize = 60; // Tamaño del chip principal
        const chipHalf = chipSize / 2;
        const pinLength = 12; // Longitud de las patillas
        const pinWidth = 3; // Grosor de las patillas
        const innerSize = 20; // Tamaño del rectángulo interior
        
        // Sombra del chip
        context.shadowBlur = 15;
        context.shadowColor = COLORS.HUD_HIGHLIGHT_COLOR;
        
        // Cuadrado principal del chip con borde cian
        context.strokeStyle = COLORS.HUD_HIGHLIGHT_COLOR;
        context.lineWidth = 3;
        context.strokeRect(centerX - chipHalf, centerY - chipHalf, chipSize, chipSize);
        
        // Fondo del chip (azul oscuro semi-transparente)
        context.fillStyle = 'rgba(0, 30, 60, 0.6)';
        context.fillRect(centerX - chipHalf, centerY - chipHalf, chipSize, chipSize);
        
        // Patillas superiores (4 patillas)
        const topPins = 4;
        const topPinSpacing = chipSize / (topPins + 1);
        for (let i = 1; i <= topPins; i++) {
            const pinX = centerX - chipHalf + topPinSpacing * i;
            context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
            context.fillRect(pinX - pinWidth / 2, centerY - chipHalf - pinLength, pinWidth, pinLength);
        }
        
        // Patillas inferiores (4 patillas)
        for (let i = 1; i <= topPins; i++) {
            const pinX = centerX - chipHalf + topPinSpacing * i;
            context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
            context.fillRect(pinX - pinWidth / 2, centerY + chipHalf, pinWidth, pinLength);
        }
        
        // Patillas izquierdas (2 patillas)
        const leftPins = 2;
        const leftPinSpacing = chipSize / (leftPins + 1);
        for (let i = 1; i <= leftPins; i++) {
            const pinY = centerY - chipHalf + leftPinSpacing * i;
            context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
            context.fillRect(centerX - chipHalf - pinLength, pinY - pinWidth / 2, pinLength, pinWidth);
        }
        
        // Patillas derechas (2 patillas)
        for (let i = 1; i <= leftPins; i++) {
            const pinY = centerY - chipHalf + leftPinSpacing * i;
            context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
            context.fillRect(centerX + chipHalf, pinY - pinWidth / 2, pinLength, pinWidth);
        }
        
        // Rectángulo interior brillante (centro del chip)
        const innerHalf = innerSize / 2;
        context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
        context.shadowBlur = 10;
        context.shadowColor = COLORS.HUD_HIGHLIGHT_COLOR;
        context.fillRect(centerX - innerHalf, centerY - innerHalf, innerSize, innerSize);
        
        // Punto central más brillante
        context.fillStyle = '#ffffff';
        context.shadowBlur = 8;
        context.beginPath();
        context.arc(centerX, centerY, 4, 0, Math.PI * 2);
        context.fill();
        
        // Resetear sombra
        context.shadowBlur = 0;
    }
    
    /**
     * Dibuja una opción del menú principal.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X central
     * @param {number} y - Posición Y central
     * @param {string} text - Texto de la opción
     * @param {boolean} selected - Si está seleccionada
     */
    drawMenuOption(context, x, y, text, selected) {
        const framePadding = 20;
        const frameWidth = 300;
        const frameHeight = 60;
        
        // UI: highlight y toggle desde menú canvas
        // UI: highlight opción seleccionada en menú
        if (selected) {
            // Parpadeo de alpha entre 0.6 y 1.0
            const time = Date.now();
            const blinkSpeed = 0.003; // Velocidad del parpadeo
            const alpha = 0.6 + (Math.sin(time * blinkSpeed) + 1) * 0.2; // Oscila entre 0.6 y 1.0
            
            // Marco resaltado con color neón y parpadeo
            context.strokeStyle = COLORS.HUD_HIGHLIGHT_COLOR;
            context.globalAlpha = alpha;
            context.lineWidth = 3;
            context.strokeRect(x - frameWidth / 2, y - frameHeight / 2, frameWidth, frameHeight);
            context.globalAlpha = 1.0;
        } else {
            // Marco normal - opción no seleccionada
            context.strokeStyle = COLORS.SELECT_FRAME_NORMAL;
            context.lineWidth = 2;
            context.strokeRect(x - frameWidth / 2, y - frameHeight / 2, frameWidth, frameHeight);
        }
        
        // Texto de la opción
        // UI: highlight y toggle desde menú canvas
        if (selected) {
            // UI: highlight opción seleccionada en menú - color neón con parpadeo
            const time = Date.now();
            const blinkSpeed = 0.003;
            const alpha = 0.6 + (Math.sin(time * blinkSpeed) + 1) * 0.2;
            context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
            context.globalAlpha = alpha;
            context.font = 'bold 28px "Courier New", monospace';
            context.shadowBlur = 8;
            context.shadowColor = COLORS.HUD_HIGHLIGHT_COLOR;
        } else {
            // Opción no seleccionada - color blanco/gris sin parpadeo
            context.fillStyle = COLORS.SELECT_TEXT_NORMAL;
            context.font = '24px "Courier New", monospace';
            context.shadowBlur = 0;
        }
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(text, x, y);
        context.shadowBlur = 0;
        context.globalAlpha = 1.0;
    }
    
    /**
     * Dibuja la pantalla de controles.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawControlsScreen(context) {
        // Fondo oscurecido (skyline)
        this.drawUrbanBackground(context);
        
        // Overlay oscuro semi-transparente
        context.fillStyle = COLORS.MSG_OVERLAY;
        context.fillRect(0, 0, this.width, this.height);
        
        // Panel de controles - cálculos centrados y proporcionales
        const panelWidth = this.width * 0.6;
        const panelHeight = this.height * 0.55;
        const panelX = (this.width - panelWidth) / 2;
        const panelY = (this.height - panelHeight) / 2 - this.height * 0.08;
        
        // Padding interno consistente
        const padding = 40;
        
        // Fondo del panel
        context.fillStyle = COLORS.MSG_BOX_BACKGROUND;
        context.fillRect(panelX, panelY, panelWidth, panelHeight);
        
        // Borde del panel
        context.strokeStyle = COLORS.MSG_BOX_BORDER;
        context.lineWidth = 3;
        context.strokeRect(panelX, panelY, panelWidth, panelHeight);
        
        // Título dentro del panel con padding
        context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
        context.font = 'bold 42px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'top';
        context.shadowBlur = 10;
        context.shadowColor = COLORS.HUD_HIGHLIGHT_COLOR;
        context.fillText('CONTROLES', panelX + panelWidth / 2, panelY + padding);
        context.shadowBlur = 0;
        
        // Lista de controles
        const controls = [
            ['Flechas / A/D', 'Movimiento'],
            ['Espacio / W / ↑', 'Salto'],
            ['↓ / S', 'Atravesar plataformas'],
            ['K', 'Disparo'],
            ['R', 'Reiniciar nivel'],
            ['N', 'Siguiente nivel'],
            ['H', 'Mostrar/Ocultar ayuda']
        ];
        
        context.fillStyle = COLORS.MSG_TEXT_PRIMARY;
        context.font = '20px "Courier New", monospace';
        context.textAlign = 'left';
        context.textBaseline = 'top';
        
        const lineHeight = 35;
        const startX = panelX + padding;
        const startY = panelY + padding + 60; // Espacio después del título
        
        controls.forEach((control, index) => {
            const y = startY + index * lineHeight;
            // Tecla
            context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
            context.fillText(control[0], startX, y);
            // Descripción
            context.fillStyle = COLORS.MSG_TEXT_PRIMARY;
            context.fillText(':', startX + 150, y);
            context.fillText(control[1], startX + 170, y);
        });
        
        // Instrucción para volver con padding desde abajo
        context.fillStyle = COLORS.MSG_TEXT_SECONDARY;
        context.font = '18px "Courier New", monospace';
        context.textAlign = 'center';
        context.fillText('Pulsa Esc o H para volver al menú', panelX + panelWidth / 2, panelY + panelHeight - padding);
    }


    /**
     * Dibuja una opción de dificultad en la pantalla de selección.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X central
     * @param {number} y - Posición Y central
     * @param {string} difficultyName - Nombre de la dificultad ('NORMAL' o 'HARD')
     * @param {boolean} selected - Si está seleccionada
     */
    drawDifficultyOption(context, x, y, difficultyName, selected) {
        const framePadding = 15;
        const frameWidth = 120;
        const frameHeight = 50;
        
        if (selected) {
            // Marco resaltado para el seleccionado
            const pulse = Math.sin(this.gameTime * 0.01) * 0.3 + 0.7;
            // Convertir hex a rgba para el color amarillo
            const yellowR = 255, yellowG = 200, yellowB = 0;
            context.strokeStyle = `rgba(${yellowR}, ${yellowG}, ${yellowB}, ${pulse})`;
            context.lineWidth = 3;
            context.shadowBlur = 10;
            context.shadowColor = COLORS.SELECT_DIFFICULTY_TEXT;
            context.strokeRect(x - frameWidth / 2, y - frameHeight / 2, frameWidth, frameHeight);
            context.shadowBlur = 0;
            
            // Fondo semi-transparente
            context.fillStyle = COLORS.SELECT_DIFFICULTY_BG;
            context.fillRect(x - frameWidth / 2, y - frameHeight / 2, frameWidth, frameHeight);
        } else {
            // Marco normal
            context.strokeStyle = COLORS.SELECT_FRAME_NORMAL;
            context.lineWidth = 2;
            context.strokeRect(x - frameWidth / 2, y - frameHeight / 2, frameWidth, frameHeight);
        }
        
        // Nombre de la dificultad
        context.fillStyle = selected ? COLORS.SELECT_DIFFICULTY_TEXT : COLORS.SELECT_TEXT_NORMAL;
        context.font = selected ? 'bold 22px "Courier New", monospace' : '18px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        if (selected) {
            context.shadowBlur = 6;
            context.shadowColor = COLORS.SELECT_DIFFICULTY_TEXT;
        }
        context.fillText(difficultyName, x, y);
        context.shadowBlur = 0;
    }

    /**
     * Dibuja la pantalla de introducción narrativa según el personaje seleccionado.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawIntro(context) {
        // Fondo oscurecido (skyline)
        this.drawUrbanBackground(context);
        
        // Overlay oscuro semi-transparente
        context.fillStyle = COLORS.MSG_OVERLAY;
        context.fillRect(0, 0, this.width, this.height);
        
        // Recuadro central para el texto (mejorado para mejor centrado)
        const boxWidth = 900;
        const boxHeight = 350;
        const boxX = (this.width - boxWidth) / 2;
        const boxY = (this.height - boxHeight) / 2;
        
        // Fondo del recuadro con sombra
        context.shadowBlur = 20;
        context.shadowColor = 'rgba(0, 0, 0, 0.8)';
        context.fillStyle = COLORS.MSG_BOX_BACKGROUND;
        context.fillRect(boxX, boxY, boxWidth, boxHeight);
        context.shadowBlur = 0;
        
        // Borde del recuadro con efecto resaltado
        context.strokeStyle = COLORS.MSG_BOX_BORDER;
        context.lineWidth = 3;
        context.strokeRect(boxX, boxY, boxWidth, boxHeight);
        
        // Borde interior más claro para profundidad
        context.strokeStyle = 'rgba(0, 170, 255, 0.3)';
        context.lineWidth = 1;
        context.strokeRect(boxX + 2, boxY + 2, boxWidth - 4, boxHeight - 4);
        
        // Título del personaje
        context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
        context.font = 'bold 32px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'top';
        context.shadowBlur = 8;
        context.shadowColor = COLORS.HUD_HIGHLIGHT_COLOR;
        const titleY = boxY + 30;
        context.fillText('KEVIN', this.width / 2, titleY);
        context.shadowBlur = 0;
        
        // Texto de Kevin
        context.fillStyle = COLORS.MSG_TEXT_PRIMARY;
        context.font = '22px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'top';
        
        const introText = 'KEVIN, un héroe urbano, debe cruzar la ciudad para entregar unos datos críticos al máster AI4Devs antes de que sea demasiado tarde.';
        
        // Dividir el texto en líneas con mejor manejo de palabras (máximo ~65 caracteres por línea)
        const words = introText.split(' ');
        const lines = [];
        let currentLine = '';
        const maxCharsPerLine = 65;
        
        for (const word of words) {
            const testLine = currentLine ? `${currentLine} ${word}` : word;
            // Medir el ancho del texto para mejor ajuste
            context.font = '22px "Courier New", monospace';
            const textWidth = context.measureText(testLine).width;
            const maxWidth = boxWidth - 80; // Margen de 40px a cada lado
            
            if (textWidth <= maxWidth && testLine.length <= maxCharsPerLine) {
                currentLine = testLine;
            } else {
                if (currentLine) lines.push(currentLine);
                currentLine = word;
            }
        }
        if (currentLine) lines.push(currentLine);
        
        // Dibujar líneas de texto centradas verticalmente con mejor espaciado
        const lineHeight = 32;
        const textStartY = titleY + 60;
        const totalTextHeight = lines.length * lineHeight;
        const availableHeight = boxHeight - (textStartY - boxY) - 80; // Espacio para instrucción
        const startY = textStartY + Math.max(0, (availableHeight - totalTextHeight) / 2);
        
        for (let i = 0; i < lines.length; i++) {
            context.fillText(lines[i], this.width / 2, startY + i * lineHeight);
        }
        
        // Instrucción para continuar (mejor posicionada)
        context.fillStyle = COLORS.MSG_TEXT_SECONDARY;
        context.font = '20px "Courier New", monospace';
        const instructionY = boxY + boxHeight - 50;
        context.fillText('Pulsa Espacio o Enter para comenzar', this.width / 2, instructionY);
    }

    /**
     * Función auxiliar para dibujar texto multilínea con auto-wrap en Canvas.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {string} text - Texto a dibujar
     * @param {number} x - Posición X (centro si textAlign es 'center')
     * @param {number} y - Posición Y inicial
     * @param {number} maxWidth - Ancho máximo por línea
     * @param {number} lineHeight - Altura entre líneas
     */
    // INTRO START: KEVIN historia + ficha
    drawWrappedText(context, text, x, y, maxWidth, lineHeight) {
        // Primero dividir por saltos de línea explícitos (\n)
        const paragraphs = text.split('\n');
        const lines = [];
        
        // Para cada párrafo, hacer wrap automático
        for (const paragraph of paragraphs) {
            if (paragraph.trim() === '') {
                // Si es un párrafo vacío (doble \n), agregar línea vacía
                lines.push('');
                continue;
            }
            
            // Dividir el párrafo por palabras
            const words = paragraph.split(' ');
            let currentLine = '';
            
            // Construir líneas que no superen maxWidth
            for (const word of words) {
                const testLine = currentLine ? `${currentLine} ${word}` : word;
                const textWidth = context.measureText(testLine).width;
                
                if (textWidth <= maxWidth) {
                    currentLine = testLine;
                } else {
                    // Si la línea actual no está vacía, guardarla y empezar nueva
                    if (currentLine) {
                        lines.push(currentLine);
                        currentLine = word;
                    } else {
                        // Si incluso una sola palabra es demasiado ancha, forzarla
                        currentLine = word;
                    }
                }
            }
            // Agregar la última línea del párrafo si existe
            if (currentLine) {
                lines.push(currentLine);
            }
        }
        
        // Dibujar cada línea con fillText en y + i*lineHeight
        // context.textAlign ya debe estar en 'center' cuando se llama
        for (let i = 0; i < lines.length; i++) {
            context.fillText(lines[i], x, y + i * lineHeight);
        }
    }

    /**
     * Dibuja la pantalla de entrada sencilla al empezar la partida (solo una vez por sesión).
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawIntroStart(context) {
        // Fondo oscurecido (skyline)
        this.drawUrbanBackground(context);
        
        // Overlay oscuro semi-transparente
        context.fillStyle = COLORS.MSG_OVERLAY;
        context.fillRect(0, 0, this.width, this.height);
        
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        
        // INTRO START: pantalla de introducción
        // Título del juego
        context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
        context.font = 'bold 48px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'top';
        context.shadowBlur = 15;
        context.shadowColor = COLORS.HUD_HIGHLIGHT_COLOR;
        const titleY = 100;
        context.fillText('URBAN ADVENTURE', centerX, titleY);
        context.shadowBlur = 0;
        
        // INTRO START: Dibujar el sprite grande del personaje seleccionado
        // Dibujar el personaje (versión grande) en el centro
        const characterY = centerY - 50;
        const characterScale = 2.5; // Hacer el personaje más grande
        const scaledWidth = PLAYER_WIDTH * characterScale;
        const scaledHeight = PLAYER_HEIGHT * characterScale;
        
        // Obtener el perfil del personaje seleccionado
        const characterProfile = CHARACTER_PROFILES[this.selectedCharacter] || CHARACTER_PROFILES.KEVIN;
        const previewPlayer = new Player(
            centerX - scaledWidth / 2, 
            characterY - scaledHeight / 2, 
            scaledWidth, 
            scaledHeight, 
            'NORMAL', 
            null,
            characterProfile
        );
        previewPlayer.facingDirection = 1;
        previewPlayer.onGround = true;
        
        // Dibujar el personaje seleccionado
        previewPlayer.draw(context);
        
        // Perfil con historia y stats según el personaje seleccionado
        let profile;
        if (this.selectedCharacter === 'BABA') {
            profile = {
                story: "BABA, desarrollador veterano y hacker ético, debe infiltrarse en la ciudad nocturna para asegurar la entrega de datos críticos al máster AI4Devs.",
                statsText: "Vida: 120.\nArma: estándar, precisa.\nEstilo: equilibrado, con experiencia de combate."
            };
        } else {
            // KEVIN por defecto
            profile = {
                story: "KEVIN, un héroe urbano, debe cruzar la ciudad para entregar unos datos críticos al máster AI4Devs antes de que sea demasiado tarde.",
                statsText: "Vida: 120.\nArma: básica, fiable.\nEstilo: equilibrado, ideal para aprender los controles."
            };
        }
        
        // Texto de contexto según la página actual
        context.fillStyle = COLORS.MSG_TEXT_PRIMARY;
        context.font = '22px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'top';
        
        // INTRO START: Seleccionar el texto según introPage (0 = historia, 1 = ficha)
        // introPage y la navegación con Espacio NO han cambiado:
        // - introPage 0: muestra profile.story (historia del personaje)
        // - introPage 1: muestra profile.statsText (estadísticas del personaje)
        let textToShow = '';
        if (this.introPage === 0) {
            textToShow = profile.story;
        } else {
            textToShow = profile.statsText;
        }
        
        // Dibujar el texto con auto-wrap debajo del personaje
        const textY = characterY + scaledHeight / 2 + 40;
        const maxWidth = this.width * 0.7; // 70% del ancho del canvas
        const lineHeight = 30; // Espaciado entre líneas
        this.drawWrappedText(context, textToShow, centerX, textY, maxWidth, lineHeight);
        
        // INTRO START: Mensajes inferiores (NO han cambiado)
        // - Página 0: "Pulsa Espacio para ver habilidades"
        // - Página 1: "Pulsa Espacio para empezar"
        context.fillStyle = COLORS.MSG_TEXT_SECONDARY;
        context.font = '20px "Courier New", monospace';
        const instructionY = this.height - 100;
        if (this.introPage === 0) {
            context.fillText('Pulsa Espacio para ver habilidades', centerX, instructionY);
        } else {
            context.fillText('Pulsa Espacio para empezar', centerX, instructionY);
        }
    }

    /**
     * Dibuja la pantalla de estadísticas finales cuando el juego se completa.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawGameCompleted(context) {
        // Fondo oscurecido (skyline)
        this.drawUrbanBackground(context);
        
        // Overlay oscuro semi-transparente
        context.fillStyle = 'rgba(0, 0, 0, 0.85)';
        context.fillRect(0, 0, this.width, this.height);
        
        // Calcular total de chips posibles (suma de los 3 niveles)
        const totalChipsPossible = (LEVEL_1.collectibles?.length || 0) + 
                                   (LEVEL_2.collectibles?.length || 0) + 
                                   (LEVEL_3.collectibles?.length || 0);
        
        // Título principal
        context.fillStyle = '#00ffff';
        context.font = 'bold 42px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'top';
        context.shadowBlur = 10;
        context.shadowColor = '#00ffff';
        context.fillText('Urban Adventure', this.width / 2, 60);
        context.shadowBlur = 0;
        
        // Subtítulo
        context.fillStyle = '#ffffff';
        context.font = 'bold 32px "Courier New", monospace';
        context.fillText('Estadísticas de la misión', this.width / 2, 120);
        
        // Panel de estadísticas
        const panelY = 200;
        const panelPadding = 20;
        const lineHeight = 35;
        let currentY = panelY + panelPadding;
        
        // Fondo del panel semi-transparente
        context.fillStyle = 'rgba(0, 50, 100, 0.6)';
        context.fillRect(50, panelY, this.width - 100, 400);
        
        // Borde del panel
        context.strokeStyle = '#00ffff';
        context.lineWidth = 2;
        context.strokeRect(50, panelY, this.width - 100, 400);
        
        // Estadísticas
        context.fillStyle = '#ffffff';
        context.font = '20px "Courier New", monospace';
        context.textAlign = 'left';
        
        // Personaje usado
        context.fillText('Personaje usado:', 70, currentY);
        context.fillStyle = '#00ffff';
        context.textAlign = 'right';
        context.fillText('KEVIN', this.width - 70, currentY);
        currentY += lineHeight;
        
        // Dificultad
        context.fillStyle = '#ffffff';
        context.textAlign = 'left';
        context.fillText('Dificultad:', 70, currentY);
        context.fillStyle = this.difficulty === 'HARD' ? '#ff6600' : '#88ff88';
        context.textAlign = 'right';
        context.fillText(this.difficulty === 'HARD' ? 'Difícil' : 'Normal', this.width - 70, currentY);
        currentY += lineHeight;
        
        // Total de muertes
        context.fillStyle = '#ffffff';
        context.textAlign = 'left';
        context.fillText('Total de muertes:', 70, currentY);
        context.fillStyle = '#ff6666';
        context.textAlign = 'right';
        context.fillText(this.totalDeaths.toString(), this.width - 70, currentY);
        currentY += lineHeight;
        
        // Enemigos derrotados
        context.fillStyle = '#ffffff';
        context.textAlign = 'left';
        context.fillText('Enemigos derrotados:', 70, currentY);
        context.fillStyle = '#ffaa00';
        context.textAlign = 'right';
        context.fillText(this.totalEnemiesDefeated.toString(), this.width - 70, currentY);
        currentY += lineHeight;
        
        // Chips recogidos
        context.fillStyle = '#ffffff';
        context.textAlign = 'left';
        context.fillText('Chips recogidos:', 70, currentY);
        context.fillStyle = '#ffff00';
        context.textAlign = 'right';
        context.fillText(`${this.totalChipsCollected} / ${totalChipsPossible}`, this.width - 70, currentY);
        currentY += lineHeight;
        
        // Combo máximo
        context.fillStyle = '#ffffff';
        context.textAlign = 'left';
        context.fillText('Combo máximo:', 70, currentY);
        context.fillStyle = '#ff00ff';
        context.textAlign = 'right';
        context.fillText(this.maxComboAchieved.toString(), this.width - 70, currentY);
        currentY += lineHeight + 10;
        
        // Separador para tiempos
        context.strokeStyle = 'rgba(0, 170, 255, 0.3)';
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(70, currentY);
        context.lineTo(this.width - 70, currentY);
        context.stroke();
        currentY += lineHeight;
        
        // Tiempos por nivel
        context.fillStyle = '#ffffff';
        context.font = 'bold 22px "Courier New", monospace';
        context.textAlign = 'left';
        context.fillText('Tiempos por nivel:', 70, currentY);
        currentY += lineHeight;
        
        context.font = '20px "Courier New", monospace';
        let totalTimeMs = 0;
        for (let i = 0; i < this.levels.length; i++) {
            const levelTimeMs = this.levelTimes[i] || 0;
            totalTimeMs += levelTimeMs;
            const levelSeconds = Math.floor(levelTimeMs / 1000);
            const levelMinutes = Math.floor(levelSeconds / 60);
            const levelSecondsDisplay = levelSeconds % 60;
            const levelTimeText = `${levelMinutes.toString().padStart(2, '0')}:${levelSecondsDisplay.toString().padStart(2, '0')}`;
            
            context.fillStyle = '#ffffff';
            context.textAlign = 'left';
            context.fillText(`Nivel ${i + 1}:`, 90, currentY);
            context.fillStyle = '#00ffff';
            context.textAlign = 'right';
            context.fillText(levelTimeText, this.width - 70, currentY);
            currentY += lineHeight - 5;
        }
        
        // Tiempo total
        currentY += 5;
        const totalSeconds = Math.floor(totalTimeMs / 1000);
        const totalMinutes = Math.floor(totalSeconds / 60);
        const totalSecondsDisplay = totalSeconds % 60;
        const totalTimeText = `${totalMinutes.toString().padStart(2, '0')}:${totalSecondsDisplay.toString().padStart(2, '0')}`;
        
        context.font = 'bold 20px "Courier New", monospace';
        context.fillStyle = '#ffffff';
        context.textAlign = 'left';
        context.fillText('Tiempo total:', 70, currentY);
        context.fillStyle = '#00ff88';
        context.textAlign = 'right';
        context.fillText(totalTimeText, this.width - 70, currentY);
        currentY += lineHeight + 10;
        
        // Mensajes especiales
        context.textAlign = 'center';
        context.font = 'bold 18px "Courier New", monospace';
        
        // Mensaje si todos los chips fueron recogidos
        if (this.totalChipsCollected === totalChipsPossible && totalChipsPossible > 0) {
            context.fillStyle = '#ffd700';
            context.shadowBlur = 8;
            context.shadowColor = '#ffd700';
            context.fillText('¡Colección completa! Recogiste todos los chips.', this.width / 2, currentY);
            context.shadowBlur = 0;
            currentY += lineHeight;
        }
        
        // Mensaje si cero muertes
        if (this.totalDeaths === 0) {
            context.fillStyle = '#00ff00';
            context.shadowBlur = 8;
            context.shadowColor = '#00ff00';
            context.fillText('¡Run perfecta! Completaste sin morir.', this.width / 2, currentY);
            context.shadowBlur = 0;
            currentY += lineHeight;
        }
        
        // Frases narrativas finales según personaje y rendimiento
        currentY += 15; // Espacio adicional antes del texto narrativo
        context.font = 'bold 20px "Courier New", monospace';
        context.textAlign = 'center';
        
        // Calcular porcentaje de chips recogidos
        const chipsPercentage = totalChipsPossible > 0 ? (this.totalChipsCollected / totalChipsPossible) : 0;
        const allChipsCollected = this.totalChipsCollected === totalChipsPossible && totalChipsPossible > 0;
        const fewDeaths = this.totalDeaths <= 3;
        const manyDeaths = this.totalDeaths > 10;
        
        let narrativeText = '';
        
        if (allChipsCollected && fewDeaths) {
            narrativeText = 'KEVIN consiguió entregar todos los datos al máster AI4Devs. La ciudad está a salvo… por ahora.';
        } else if (chipsPercentage >= 0.8 && !manyDeaths) {
            narrativeText = 'KEVIN llegó al máster AI4Devs con la mayoría de los datos intactos. La misión fue un éxito.';
        } else {
            narrativeText = 'KEVIN llegó al máster AI4Devs con parte de los datos dañados. Quizá la próxima misión sea aún más dura.';
        }
        
        if (narrativeText) {
            // Dividir el texto en líneas si es necesario
            const words = narrativeText.split(' ');
            const narrativeLines = [];
            let currentLine = '';
            
            for (const word of words) {
                const testLine = currentLine ? `${currentLine} ${word}` : word;
                if (testLine.length <= 70) {
                    currentLine = testLine;
                } else {
                    if (currentLine) narrativeLines.push(currentLine);
                    currentLine = word;
                }
            }
            if (currentLine) narrativeLines.push(currentLine);
            
            // Dibujar líneas narrativas
            context.fillStyle = '#00ffff';
            context.shadowBlur = 6;
            context.shadowColor = '#00ffff';
            for (let i = 0; i < narrativeLines.length; i++) {
                context.fillText(narrativeLines[i], this.width / 2, currentY + i * (lineHeight - 5));
            }
            context.shadowBlur = 0;
            currentY += narrativeLines.length * (lineHeight - 5) + 10;
        }
        
        // Instrucciones
        currentY = panelY + 400 - 80;
        context.fillStyle = '#aaaaaa';
        context.font = '18px "Courier New", monospace';
        context.textAlign = 'center';
        context.fillText('R – Volver a jugar desde nivel 1', this.width / 2, currentY);
        currentY += 30;
        context.fillText('H o Esc – Volver al selector de personaje', this.width / 2, currentY);
    }

    /**
     * Carga un nivel desde datos estructurados.
     * Resetea y construye todas las entidades del nivel.
     * @param {LevelData} levelData - Datos del nivel a cargar
     */
    loadLevel(levelData) {
        this.currentLevelData = levelData;
        this.levelCompleted = false;
        this.levelCompleted100Percent = false;
        this.isGameOver = false;
        this.allLevelsCompleted = false;
        // MEJORA VISUAL PORTAL Y TRANSICIÓN: Resetear transición al cargar nivel
        this.levelTransitionActive = false;
        this.levelTransitionTimer = 0;
        this.levelTransitionPhase = 0;
        this.nextLevelName = '';
        // Resetear tiempo del nivel (ya se guardó en loadLevelByIndex si era necesario)
        // Solo resetear si no venimos de un cambio de nivel (para evitar resetear dos veces)
        if (this.levelTime > 0 && this.levelTimes[this.currentLevelIndex] === undefined) {
            // Si el tiempo no se guardó aún, guardarlo ahora antes de resetear
            this.levelTimes[this.currentLevelIndex] = this.levelTime;
        }
        this.levelTime = 0;

        // Solo actualizar posición si el jugador ya existe
        if (this.player) {
            // LEVEL INTRO: código eliminado (revertido)
            this.player.x = levelData.playerStart.x;
            this.player.y = levelData.playerStart.y;
        
            // Aplicar configuración de dificultad
            const difficultyConfig = DIFFICULTY_CONFIG[this.difficulty];
            this.player.lives = PLAYER_INITIAL_LIVES;
            this.player.maxHealth = difficultyConfig.playerMaxHealth;
            this.player.health = difficultyConfig.playerMaxHealth;
            // DETALLE VISUAL: Inicializar el valor visible de la barra de vida
            this.displayedHealth = this.player.health;
        this.player.isInvulnerable = false;
        this.player.invulnerableTimer = 0;
        this.player.activePowerUp = null;
        this.player.powerUpTimer = 0;
        this.player.fireCooldown = this.player.baseFireCooldown;
        this.player.muzzleFlashTimer = 0;
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.onGround = false;
        this.player.idlePhase = 0;
        this.player.jumpTrails = [];
        this.player.lastVy = 0;
        this.player.prevOnGround = false;
        this.player.prevVy = 0;
        this.player.dropThroughTimer = 0;
        this.player.dropThroughPlatform = null;
        this.player.hasFastShot = false;
        this.player.fastShotTimer = 0;
        this.player.hasDamageBoost = false;
        this.player.damageBoostTimer = 0;
        this.player.hasShield = false;
        this.player.shieldTimer = 0;
            // Compatibilidad
            this.player.damageBoost = false;
            this.player.shield = false;
            
            // LEVEL INTRO: código eliminado (revertido)
        }
        
        // Cerrar ayuda si estaba abierta
        this.showHelp = false;

        this.platforms = [];
        levelData.platforms.forEach(platformData => {
            this.platforms.push(new Platform(
                platformData.x,
                platformData.y,
                platformData.width,
                platformData.height,
                platformData.canDropThrough || false
            ));
        });

        this.enemies = [];
        const difficultyConfig = DIFFICULTY_CONFIG[this.difficulty];
        // FIX: spawn enemigos nivel 1 - Asegurar que levelData.enemies existe y tiene elementos
        if (levelData.enemies && Array.isArray(levelData.enemies) && levelData.enemies.length > 0) {
            levelData.enemies.forEach(enemyData => {
                // Aplicar multiplicadores de dificultad a velocidad y cooldown de disparo
                const adjustedSpeed = enemyData.speed * difficultyConfig.enemySpeedMultiplier;
                const adjustedShootCooldown = (enemyData.shootCooldown || ENEMY_SHOOT_COOLDOWN) * difficultyConfig.enemyShootCooldownMultiplier;
                
                const enemy = new Enemy(
                    enemyData.x,
                    enemyData.y,
                    enemyData.width,
                    enemyData.height,
                    adjustedSpeed,
                    enemyData.leftLimit,
                    enemyData.rightLimit,
                    enemyData.canShoot || false,
                    enemyData.shootRange || ENEMY_SHOOT_RANGE,
                    adjustedShootCooldown,
                    enemyData.behavior || 'static',
                    enemyData.patrolLeftX !== undefined ? enemyData.patrolLeftX : null,
                    enemyData.patrolRightX !== undefined ? enemyData.patrolRightX : null,
                    enemyData.patrolSpeed !== undefined ? enemyData.patrolSpeed * difficultyConfig.enemySpeedMultiplier : null,
                    enemyData.enemyType || 'basic' // Tipo de enemigo: 'basic', 'tank', 'fast', 'boss'
                );
                // Guardar multiplicador de dificultad para aplicar también a ENEMY_CHASE_SPEED
                enemy.difficultySpeedMultiplier = difficultyConfig.enemySpeedMultiplier;
                this.enemies.push(enemy);
                
                // Guardar referencia al boss si es del nivel 3
                if (enemy.enemyType === 'boss' && this.currentLevelIndex === 2) {
                    this.bossEnemy = enemy;
                }
            });
        }

        // Ajustar límites y posiciones de enemigos basándose en plataformas
        this.adjustEnemyPositionsToPlatforms();

        // Asegurar que el jugador no aparezca solapado con ningún enemigo
        this.ensurePlayerSpawnSafety();

        this.powerUpBoxes = [];
        levelData.powerUpBoxes.forEach(boxData => {
            this.powerUpBoxes.push(new PowerUpBox(
                boxData.x,
                boxData.y,
                boxData.width,
                boxData.height,
                boxData.type
            ));
        });

        // Cargar coleccionables del nivel
        this.collectibles = [];
        this.collectedCount = 0;
        if (levelData.collectibles && levelData.collectibles.length > 0) {
            levelData.collectibles.forEach((collectibleData, index) => {
                // El último collectible de cada nivel es un master chip (más grande y debe desbloquearse)
                const isMaster = index === levelData.collectibles.length - 1;
                this.collectibles.push(new Collectible(
                    collectibleData.x,
                    collectibleData.y,
                    collectibleData.width,
                    collectibleData.height,
                    isMaster
                ));
            });
            this.totalCollectibles = levelData.collectibles.length;
            this.totalChipsLevel = levelData.collectibles.length; // Alias para claridad
        } else {
            this.totalCollectibles = 0;
            this.totalChipsLevel = 0;
        }

        // Cargar NPCs de fondo decorativos del nivel
        this.backgroundNpcs = [];
        const currentLevel = this.currentLevelIndex + 1; // Convertir índice (0-2) a número de nivel (1-3)
        if (backgroundNpcsByLevel[currentLevel]) {
            backgroundNpcsByLevel[currentLevel].forEach(npcData => {
                this.backgroundNpcs.push(new BackgroundNpc(
                    npcData.x,
                    npcData.y,
                    npcData.variant || 0,
                    npcData.patrolLeftX,
                    npcData.patrolRightX,
                    npcData.speed || 0.3
                ));
            });
        }

        // Cargar checkpoints del nivel
        this.checkpoints = [];
        this.activeCheckpoint = null;
        this.checkpointMessageTimer = 0;
        if (levelData.checkpoints && levelData.checkpoints.length > 0) {
            levelData.checkpoints.forEach(checkpointData => {
                this.checkpoints.push(new Checkpoint(
                    checkpointData.x,
                    checkpointData.y
                ));
            });
        }

        // Resetear sistema de combo al cargar nivel
        this.comboCount = 0;
        this.comboTimer = 0;
        this.comboDisplayTimer = 0;
        
        // Resetear partículas de polvo y shake de cámara
        this.dustParticles = [];
        this.cameraShakeX = 0;
        this.cameraShakeY = 0;
        this.cameraShakeTimer = 0;
        this.cameraShakeIntensity = 0;
        this.damageFlashTimer = 0; // Resetear flash rojo al cargar nivel
        
        // Resetear estado del boss
        this.bossDefeated = false;
        this.bossEnemy = null;
        this.bossMessageTimer = 0;

        this.goalArea = {
            x: levelData.goal.x,
            y: levelData.goal.y,
            width: levelData.goal.width,
            height: levelData.goal.height
        };

        this.projectiles = [];
        this.particles = [];
        this.pickupParticles = []; // Limpiar partículas de power-ups
        this.powerUpRings = []; // Limpiar anillos de power-ups
        this.powerUpParticles = []; // Limpiar partículas especiales de power-ups
        this.shieldHitParticles = []; // Limpiar partículas de impacto de escudo
        this.chipParticles = []; // Limpiar partículas de chips
        this.cameraX = 0;
        
        // Reinicializar ventanas animadas al cargar nivel
        this.initWindowAnimations();
        
        // Crear props decorativos para el nivel
        this.createDecorPropsForLevel(this.currentLevelIndex);
    }

    /**
     * Ajusta los límites y posiciones de los enemigos basándose en las plataformas.
     * Para enemigos que patrullan, calcula límites usando las plataformas con un margen.
     * Para enemigos estáticos, asegura que estén exactamente sobre la plataforma.
     */
    adjustEnemyPositionsToPlatforms() {
        const MARGEN = 5; // Margen de seguridad para evitar que los enemigos se salgan de las plataformas
        
        this.enemies.forEach(enemy => {
            // Encontrar la plataforma sobre la que está el enemigo
            let platform = null;
            
            // Si el enemigo está en el suelo (GROUND_Y), usar el suelo como plataforma virtual
            const enemyBottom = enemy.y + enemy.height;
            const isOnGround = Math.abs(enemyBottom - GROUND_Y) < 5; // Tolerancia de 5px
            
            if (isOnGround) {
                // Enemigo en el suelo: usar el suelo como plataforma virtual (ancho completo del nivel)
                platform = {
                    x: 0,
                    y: GROUND_Y,
                    width: LEVEL_WIDTH,
                    height: 0
                };
            } else {
                // Buscar plataforma sobre la que está el enemigo
                // Un enemigo está sobre una plataforma si:
                // - Su parte inferior está cerca de la parte superior de la plataforma
                // - Está horizontalmente alineado con la plataforma (al menos parcialmente)
                for (const p of this.platforms) {
                    // Verificar alineación horizontal: el enemigo debe estar al menos parcialmente sobre la plataforma
                    const horizontallyAligned = enemy.x < p.x + p.width && enemy.x + enemy.width > p.x;
                    // Verificar alineación vertical: la parte inferior del enemigo debe estar cerca de la parte superior de la plataforma
                    const verticallyAligned = Math.abs(enemyBottom - p.y) < 15; // Tolerancia de 15px
                    
                    if (horizontallyAligned && verticallyAligned) {
                        platform = p;
                        break;
                    }
                }
            }
            
            if (!platform) {
                // Si no se encuentra plataforma, no ajustar (puede ser un enemigo volador o especial)
                return;
            }
            
            // Para enemigos que patrullan sobre una plataforma
            if (enemy.behavior === 'patrol') {
                // Calcular límites de patrulla usando la plataforma con margen
                const leftLimit = platform.x + MARGEN;
                const rightLimit = platform.x + platform.width - enemy.width - MARGEN;
                
                // Asegurar que los límites sean válidos
                if (rightLimit > leftLimit) {
                    enemy.leftLimit = leftLimit;
                    enemy.rightLimit = rightLimit;
                    
                    // Ajustar la posición inicial del enemigo para que esté dentro de los límites
                    if (enemy.x < leftLimit) {
                        enemy.x = leftLimit;
                    } else if (enemy.x > rightLimit) {
                        enemy.x = rightLimit;
                    }
                    
                    // Ajustar también los límites de patrulla (patrolLeftX y patrolRightX)
                    // si están fuera de los límites de la plataforma
                    if (enemy.patrolLeftX !== null && enemy.patrolLeftX !== undefined) {
                        if (enemy.patrolLeftX < leftLimit) {
                            enemy.patrolLeftX = leftLimit;
                        }
                        if (enemy.patrolLeftX > rightLimit) {
                            enemy.patrolLeftX = leftLimit; // Asegurar que no exceda el límite derecho
                        }
                    }
                    if (enemy.patrolRightX !== null && enemy.patrolRightX !== undefined) {
                        if (enemy.patrolRightX > rightLimit) {
                            enemy.patrolRightX = rightLimit;
                        }
                        if (enemy.patrolRightX < leftLimit) {
                            enemy.patrolRightX = rightLimit; // Asegurar que no sea menor que el límite izquierdo
                        }
                    }
                    // Asegurar que patrolLeftX <= patrolRightX
                    if (enemy.patrolLeftX !== null && enemy.patrolRightX !== null && 
                        enemy.patrolLeftX > enemy.patrolRightX) {
                        // Si están invertidos, ajustar al centro de la plataforma
                        const centerX = (leftLimit + rightLimit) / 2;
                        enemy.patrolLeftX = Math.max(leftLimit, centerX - (rightLimit - leftLimit) / 2);
                        enemy.patrolRightX = Math.min(rightLimit, centerX + (rightLimit - leftLimit) / 2);
                    }
                }
            }
            
            // Para enemigos estáticos sobre plataforma
            if (enemy.behavior === 'static' || enemy.behavior === 'turret') {
                // Asegurar que enemy.y se coloca exactamente sobre la parte superior de la plataforma
                enemy.y = platform.y - enemy.height;
                
                // También ajustar límites para enemigos estáticos que puedan moverse durante persecución
                const leftLimit = platform.x + MARGEN;
                const rightLimit = platform.x + platform.width - enemy.width - MARGEN;
                
                if (rightLimit > leftLimit) {
                    enemy.leftLimit = Math.max(enemy.leftLimit, leftLimit);
                    enemy.rightLimit = Math.min(enemy.rightLimit, rightLimit);
                    
                    // Asegurar que la posición inicial esté dentro de los límites
                    if (enemy.x < enemy.leftLimit) {
                        enemy.x = enemy.leftLimit;
                    } else if (enemy.x > enemy.rightLimit) {
                        enemy.x = enemy.rightLimit;
                    }
                }
            }
        });
    }

    /**
     * Asegura que el jugador no aparezca solapado con ningún enemigo al spawnear.
     * Si detecta solapamiento, ajusta la posición del jugador hasta encontrar una posición segura.
     */
    // REFACTOR PASO 1: limpieza, helpers y constantes
    /**
     * Asegura que el jugador no spawnee encima de un enemigo.
     * Intenta desplazar al jugador a una posición segura si hay solapamiento.
     */
    ensurePlayerSpawnSafety() {
        if (!this.player || this.enemies.length === 0) return;

        let attempts = 0;
        let originalX = this.player.x;
        let originalY = this.player.y;
        
        // Helper: verificar solapamiento usando checkAABBCollision
        const checkOverlap = (playerX, playerY) => {
            const tempPlayerRect = {
                x: playerX,
                y: playerY,
                width: this.player.width,
                height: this.player.height
            };
            
            for (const enemy of this.enemies) {
                if (this.checkAABBCollision(tempPlayerRect, enemy)) {
                    return true;
                }
            }
            return false;
        };
        
        // Si ya no hay solapamiento, no hacer nada
        if (!checkOverlap(this.player.x, this.player.y)) {
            return;
        }
        
        // Intentar desplazar hacia la derecha primero
        let offset = PLAYER_SPAWN_STEP_SIZE;
        while (attempts < PLAYER_SPAWN_MAX_ATTEMPTS) {
            const newX = originalX + offset;
            if (!checkOverlap(newX, originalY)) {
                this.player.x = newX;
                return;
            }
            attempts++;
            offset += PLAYER_SPAWN_STEP_SIZE;
        }
        
        // Si no funcionó hacia la derecha, intentar hacia la izquierda
        attempts = 0;
        offset = -PLAYER_SPAWN_STEP_SIZE;
        while (attempts < PLAYER_SPAWN_MAX_ATTEMPTS) {
            const newX = originalX + offset;
            if (newX >= 0 && !checkOverlap(newX, originalY)) {
                this.player.x = newX;
                return;
            }
            attempts++;
            offset -= PLAYER_SPAWN_STEP_SIZE;
        }
        
        // Si aún no funciona, intentar desplazar verticalmente (un poco hacia arriba)
        attempts = 0;
        offset = PLAYER_SPAWN_VERTICAL_OFFSET;
        while (attempts < PLAYER_SPAWN_MAX_ATTEMPTS) {
            const newY = originalY + offset;
            if (newY >= 0 && !checkOverlap(originalX, newY)) {
                this.player.y = newY;
                return;
            }
            attempts++;
            offset += PLAYER_SPAWN_VERTICAL_OFFSET;
        }
        
        // Si todo falla, desplazar un poco a la derecha como último recurso
        this.player.x = originalX + PLAYER_SPAWN_STEP_SIZE * 2;
    }

    /**
     * Crea partículas de disparo desde la posición del arma.
     * @param {number} x - Posición X del arma
     * @param {number} y - Posición Y del arma
     * @param {number} direction - Dirección del disparo (1 o -1)
     */
    createMuzzleParticles(x, y, direction) {
        for (let i = 0; i < 3; i++) {
            const angle = Math.PI + (Math.random() - 0.5) * 0.5; // Hacia atrás con variación
            const speed = 2 + Math.random() * 2;
            const vx = Math.cos(angle) * speed * direction;
            const vy = Math.sin(angle) * speed - 1;
            const color = Math.random() > 0.5 ? '#ffff00' : '#ff8800';
            this.particles.push(new Particle(x, y, vx, vy, color, 200 + Math.random() * 100));
        }
    }

    /**
     * Crea partículas de explosión cuando un enemigo es impactado.
     * @param {number} x - Posición X del impacto
     * @param {number} y - Posición Y del impacto
     */
    createImpactParticles(x, y) {
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.3;
            const speed = 2 + Math.random() * 3;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const colors = ['#ffff00', '#ff8800', '#ff0000'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            this.particles.push(new Particle(x, y, vx, vy, color, 250 + Math.random() * 150));
        }
    }

    /**
     * Crea partículas cian al recoger un chip.
     * @param {number} x - Posición X del centro del jugador
     * @param {number} y - Posición Y del centro del jugador
     */
    createChipParticles(x, y) {
        // Crear más partículas cian que salen del jugador (aumentado de 6-8 a 10-14)
        const particleCount = 10 + Math.floor(Math.random() * 5); // 10-14 partículas
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.8;
            const speed = 1.5 + Math.random() * 2.5; // Velocidad entre 1.5 y 4
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed - 0.5; // Ligeramente hacia arriba
            // Usar color de la paleta COLORS.COLLECTIBLE_COLOR (amarillo neón)
            const color = COLORS.COLLECTIBLE_COLOR; // Amarillo neón de la paleta
            const lifetime = 300 + Math.random() * 200; // Vida entre 300-500ms
            this.chipParticles.push(new Particle(x, y, vx, vy, color, lifetime));
        }
    }

    /**
     * Crea partículas de efecto visual cuando el escudo bloquea un golpe.
     * @param {number} x - Posición X del impacto (centro del jugador)
     * @param {number} y - Posición Y del impacto (centro del jugador)
     */
    triggerShieldHitEffect(x, y) {
        // Crear 8-10 partículas que salen radialmente desde el jugador
        const particleCount = 8 + Math.floor(Math.random() * 3); // 8-10 partículas
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.5;
            const speed = 2.5 + Math.random() * 2.5; // Velocidad entre 2.5 y 5
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            // Colores del escudo: verde/azul cian
            const colors = ['#00ff88', '#00ffff', '#44ff44', '#77ff77'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            const lifetime = 200 + Math.random() * 200; // Vida entre 200-400ms
            this.shieldHitParticles.push(new Particle(x, y, vx, vy, color, lifetime));
        }
    }

    /**
     * ============================================
     * SISTEMA DE COLISIONES
     * ============================================
     */

    /**
     * Detecta colisión AABB simple entre dos rectángulos.
     * @param {Object} rect1 - Primer rectángulo con x, y, width, height
     * @param {Object} rect2 - Segundo rectángulo con x, y, width, height
     * @returns {boolean} - true si hay colisión
     */
    checkAABBCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    /**
     * Detecta colisión AABB simple entre el jugador y un enemigo.
     * @param {Player} player - Instancia del jugador
     * @param {Enemy} enemy - Instancia del enemigo
     * @returns {boolean} - true si hay colisión
     */
    checkPlayerEnemyCollision(player, enemy) {
        if (!enemy.active) return false;
        return this.checkAABBCollision(player, enemy);
    }

    /**
     * Detecta colisión AABB simple entre un proyectil y un enemigo.
     * @param {Projectile} projectile - Instancia del proyectil
     * @param {Enemy} enemy - Instancia del enemigo
     * @returns {boolean} - true si hay colisión
     */
    checkProjectileEnemyCollision(projectile, enemy) {
        if (!projectile.active || !enemy.active) return false;
        return this.checkAABBCollision(projectile, enemy);
    }

    /**
     * Detecta colisión entre el jugador y la meta del nivel.
     * @returns {boolean} - true si hay colisión
     */
    checkPlayerGoalCollision() {
        if (!this.player || !this.goalArea || this.levelCompleted) return false;
        return this.checkAABBCollision(this.player, this.goalArea);
    }

    /**
     * Detecta colisión entre el jugador y un checkpoint.
     * @param {Checkpoint} checkpoint - Instancia del checkpoint
     * @returns {boolean} - true si hay colisión
     */
    checkPlayerCheckpointCollision(checkpoint) {
        return this.checkAABBCollision(this.player, checkpoint);
    }

    /**
     * Gestiona las colisiones entre el jugador y los checkpoints.
     * Activa los checkpoints cuando el jugador los toca.
     */
    handlePlayerCheckpointCollisions() {
        if (!this.player) return;
        
        for (const checkpoint of this.checkpoints) {
            if (!checkpoint.activated && this.checkPlayerCheckpointCollision(checkpoint)) {
                checkpoint.activated = true;
                checkpoint.activationTime = 0;
                this.activeCheckpoint = checkpoint;
                this.checkpointMessageTimer = 2000; // Mostrar mensaje por 2 segundos
                
                // Efecto visual: partículas
                for (let i = 0; i < 8; i++) {
                    const angle = (Math.PI * 2 * i) / 8;
                    const speed = 2 + Math.random() * 2;
                    const vx = Math.cos(angle) * speed;
                    const vy = Math.sin(angle) * speed;
                    this.particles.push(new Particle(
                        checkpoint.x + checkpoint.width / 2,
                        checkpoint.y + checkpoint.height / 2,
                        vx,
                        vy,
                        '#00ff00',
                        300 + Math.random() * 200
                    ));
                }
            }
        }
    }

    /**
     * Gestiona las colisiones entre proyectiles del jugador y enemigos.
     * Elimina proyectiles y enemigos que colisionan.
     */
    handleProjectileEnemyCollisions() {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const projectile = this.projectiles[i];
            
            if (!projectile.active) {
                this.projectiles.splice(i, 1);
                continue;
            }

            // Solo procesar proyectiles del jugador (no enemigos)
            if (projectile.isEnemyProjectile) {
                continue;
            }

            for (let j = this.enemies.length - 1; j >= 0; j--) {
                const enemy = this.enemies[j];
                
                if (!enemy.active) {
                    this.enemies.splice(j, 1);
                    continue;
                }

                if (this.checkProjectileEnemyCollision(projectile, enemy)) {
                    // Crear partículas de explosión
                    const impactX = enemy.x + enemy.width / 2;
                    const impactY = enemy.y + enemy.height / 2;
                    this.createImpactParticles(impactX, impactY);
                    
                    // FX: mini destellos de disparo - añadir efecto visual de impacto
                    this.shotEffects.push({
                        x: impactX,
                        y: impactY,
                        radius: 8,
                        life: 120,
                        maxLife: 120,
                        type: 'hit'
                    });
                    
                    // ============================================
                    // APLICACIÓN DE PROJECTILE DAMAGE MULTIPLIER
                    // ============================================
                    // Aplica el multiplicador de daño del personaje a los proyectiles
                    // KEVIN: projectileDamageMultiplier = 1.2 → 20% más daño (1.2 puntos, redondeado a 2 - personaje fuerte)
                    let baseDamage = 1;
                    // BULLET: soporte para balas perforantes - daño ligeramente mayor
                    if (projectile.weaponType === 'piercing') {
                        baseDamage = Math.ceil(this.player.baseBulletDamage || 1.2);
                    }
                    const damageMultiplier = this.player.projectileDamageMultiplier || 1.0;
                    const finalDamage = Math.ceil(baseDamage * damageMultiplier); // Redondear hacia arriba para asegurar al menos 1 de daño
                    const wasKilled = enemy.takeDamage(finalDamage);
                    
                    // REFACTOR PASO 1: limpieza, helpers y constantes
                    // FX: micro temblor de pantalla - Hook opcional para destrucción de objetos importantes
                    // Nota: Si se desea agregar shake al destruir enemigos importantes (boss, etc.):
                    // if (wasKilled && enemy.isBoss) { this.startShake(); }
                    
                    // SISTEMA DE ARMAS: inicio cambio
                    // BULLET: soporte para balas perforantes
                    // Si la bala es perforante, incrementar contador y solo destruir si supera el máximo
                    if (projectile.piercing) {
                        projectile.pierceHits = (projectile.pierceHits || 0) + 1;
                        // Mantener compatibilidad con código existente
                        projectile.pierceCount = projectile.pierceHits;
                        // Desactivar después de atravesar 2 enemigos (pierceHits >= 2)
                        if (projectile.pierceHits >= 2) {
                            projectile.active = false;
                        }
                    } else {
                        // Balas normales se destruyen al primer impacto
                        projectile.active = false;
                    }
                    // SISTEMA DE ARMAS: fin cambio
                    
                    // Si el enemigo fue eliminado, incrementar combo y eliminar del array
                    if (wasKilled) {
                        // Incrementar contador de enemigos derrotados
                        this.totalEnemiesDefeated++;
                        
                        // Verificar si era el boss
                        const wasBoss = enemy.enemyType === 'boss';
                        
                        // Incrementar combo cuando el jugador elimina un enemigo
                        this.comboCount++;
                        this.comboTimer = COMBO_RESET_TIME;
                        if (this.comboCount >= 2) {
                            this.comboDisplayTimer = COMBO_DISPLAY_DURATION;
                        }
                        
                        // Actualizar combo máximo si es necesario
                        if (this.comboCount > this.maxComboAchieved) {
                            this.maxComboAchieved = this.comboCount;
                        }
                        
                        // Efectos especiales si era el boss
                        if (wasBoss) {
                            this.bossDefeated = true;
                            this.bossEnemy = null;
                            // Shake de cámara más fuerte para el boss
                            this.triggerCameraShake(8, 300);
                            // Crear muchas partículas de explosión
                            const bossX = enemy.x + enemy.width / 2;
                            const bossY = enemy.y + enemy.height / 2;
                            for (let i = 0; i < 30; i++) {
                                const angle = (Math.PI * 2 * i) / 30;
                                const speed = 3 + Math.random() * 4;
                                const vx = Math.cos(angle) * speed;
                                const vy = Math.sin(angle) * speed;
                                const color = ['#ff0000', '#ff6600', '#ffff00', '#ffffff'][Math.floor(Math.random() * 4)];
                                this.particles.push(new Particle(bossX, bossY, vx, vy, color, 500 + Math.random() * 300));
                            }
                        } else {
                            // Crear partículas de muerte para enemigos normales (5-8 partículas cuadradas)
                            const enemyX = enemy.x + enemy.width / 2;
                            const enemyY = enemy.y + enemy.height / 2;
                            const particleCount = 5 + Math.floor(Math.random() * 4); // 5-8 partículas
                            
                            // Colores según tipo de enemigo
                            let particleColors;
                            if (enemy.enemyType === 'tank') {
                                particleColors = ['#FF3B30', '#CC0000', '#FF8A00', '#FFAA00', '#ffff00'];
                            } else if (enemy.enemyType === 'fast') {
                                particleColors = ['#FF8A00', '#FFAA00', '#ffff00', '#ffffff'];
                            } else {
                                particleColors = ['#FF8A00', '#FFAA00', '#ffff00', '#ffffff', '#00FFFF'];
                            }
                            
                            for (let k = 0; k < particleCount; k++) {
                                const angle = (Math.PI * 2 * k) / particleCount + (Math.random() - 0.5) * 0.5;
                                const speed = 2 + Math.random() * 3;
                                const vx = Math.cos(angle) * speed;
                                const vy = Math.sin(angle) * speed;
                                const color = particleColors[Math.floor(Math.random() * particleColors.length)];
                                const lifetime = 250 + Math.random() * 200;
                                this.particles.push(new Particle(enemyX, enemyY, vx, vy, color, lifetime));
                            }
                            
                            // Shake de cámara al matar enemigo con combo alto
                            if (this.comboCount >= 3) {
                                this.triggerCameraShake(3, 100); // Shake pequeño para feedback positivo
                            }
                        }
                        
                        // Si era el boss, limpiar referencia
                        if (enemy === this.bossEnemy) {
                            this.bossEnemy = null;
                        }
                        
                        this.enemies.splice(j, 1);
                    }
                    
                    // BULLET: solo romper el bucle de enemigos si la bala está inactiva
                    // Las balas perforantes pueden seguir activas y impactar más enemigos
                    if (!projectile.active) {
                        break; // Romper bucle de enemigos si la bala se destruyó
                    }
                    // Si la bala perforante sigue activa, continuar buscando más enemigos en el mismo frame
                }
            }
            
            // BULLET: eliminar del array solo si la bala está inactiva (después de procesar todos los enemigos)
            if (!projectile.active) {
                this.projectiles.splice(i, 1);
            }
        }
    }

    /**
     * Gestiona las colisiones entre proyectiles del jugador y collectibles master cerrados.
     * Abre los master chips cuando son impactados por un disparo.
     */
    handleProjectileCollectibleCollisions() {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const projectile = this.projectiles[i];
            
            if (!projectile.active) {
                this.projectiles.splice(i, 1);
                continue;
            }

            // Solo procesar proyectiles del jugador (no enemigos)
            if (projectile.isEnemyProjectile) {
                continue;
            }

            // Buscar collectibles master cerrados
            for (const collectible of this.collectibles) {
                // Solo procesar master chips cerrados
                if (!collectible.isMaster || collectible.state !== 'closed') {
                    continue;
                }

                // Verificar colisión AABB
                if (this.checkAABBCollision(projectile, collectible)) {
                    // Abrir el master chip
                    collectible.state = 'opened';
                    
                    // Crear efecto visual: partículas de apertura
                    const centerX = collectible.x + collectible.width / 2;
                    const centerY = collectible.y + collectible.height / 2;
                    const particleCount = 6 + Math.floor(Math.random() * 3); // 6-8 partículas
                    const particleColors = ['#00ff88', '#00cc66', '#44ffaa', '#88ffcc']; // Verde/cian
                    
                    for (let j = 0; j < particleCount; j++) {
                        const angle = (Math.PI * 2 * j) / particleCount + (Math.random() - 0.5) * 0.3;
                        const speed = 2 + Math.random() * 2;
                        const vx = Math.cos(angle) * speed;
                        const vy = Math.sin(angle) * speed;
                        const color = particleColors[Math.floor(Math.random() * particleColors.length)];
                        const lifetime = 300 + Math.random() * 200;
                        this.particles.push(new Particle(centerX, centerY, vx, vy, color, lifetime));
                    }
                    
                    // Desactivar el proyectil (no lo elimina completamente, solo lo marca como inactivo)
                    projectile.active = false;
                    this.projectiles.splice(i, 1);
                    break; // Solo un collectible por proyectil
                }
            }
        }
    }

    /**
     * Gestiona las colisiones entre proyectiles enemigos y el jugador.
     * Aplica daño al jugador cuando es golpeado por un proyectil enemigo.
     */
    handleEnemyProjectilePlayerCollisions() {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const projectile = this.projectiles[i];
            
            if (!projectile.active) {
                this.projectiles.splice(i, 1);
                continue;
            }

            // Solo procesar proyectiles enemigos
            if (!projectile.isEnemyProjectile) {
                continue;
            }

            // Verificar colisión con el jugador
            if (this.checkAABBCollision(projectile, this.player)) {
                // Aplicar daño al jugador
                const knockbackX = projectile.direction * 2; // Pequeño knockback en dirección del proyectil
                const knockbackY = -3; // Pequeño knockback hacia arriba
                const healthBefore = this.player.health;
                // Calcular daño según tipo de proyectil (tank hace más daño) y dificultad
                const difficultyConfig = DIFFICULTY_CONFIG[this.difficulty];
                let projectileDamage = ENEMY_PROJECTILE_DAMAGE * difficultyConfig.enemyDamageMultiplier;
                if (projectile.isTankProjectile) {
                    projectileDamage = ENEMY_PROJECTILE_DAMAGE * ENEMY_TANK_PROJECTILE_DAMAGE_MULTIPLIER * difficultyConfig.enemyDamageMultiplier;
                }
                const shieldBlocked = this.player.takeDamage(knockbackX, knockbackY, projectileDamage);
                
                // Si el escudo bloqueó el daño, crear efecto visual de escudo
                if (shieldBlocked) {
                    const playerCenterX = this.player.x + this.player.width / 2;
                    const playerCenterY = this.player.y + this.player.height / 2;
                    this.triggerShieldHitEffect(playerCenterX, playerCenterY);
                } else {
                    // Shake de cámara al recibir daño (solo si realmente recibió daño)
                    if (this.player.health < healthBefore) {
                        const actualDamage = healthBefore - this.player.health;
                        this.triggerCameraShake(4, 150); // Shake pequeño al recibir daño
                        // FX: micro temblor de pantalla - Activar shake al recibir daño
                        this.startShake();
                        // Activar flash rojo de daño
                        this.damageFlashTimer = this.damageFlashDuration;
                        
                        // FX: feedback de daño HUD - Activar flash de barra de vida
                        this.damageFlashTime = this.DAMAGE_FLASH_DURATION;
                        
                        // POLISH: constantes de efectos
                        // FX: feedback de daño HUD - Crear texto flotante de daño
                        this.floatingTexts.push({
                            x: this.player.x + this.player.width / 2,
                            y: this.player.y, // encima del personaje
                            value: -Math.round(actualDamage), // número negativo
                            color: 'red',
                            life: FLOATING_TEXT_DURATION, // ms
                            maxLife: FLOATING_TEXT_DURATION
                        });
                    }
                    
                    // Resetear combo cuando el jugador recibe daño
                    this.comboCount = 0;
                    this.comboTimer = 0;
                    this.comboDisplayTimer = 0;
                    
                    // Crear partículas de impacto
                    const impactX = projectile.x + projectile.width / 2;
                    const impactY = projectile.y + projectile.height / 2;
                    this.createImpactParticles(impactX, impactY);
                }
                
                // Desactivar el proyectil
                projectile.active = false;
                this.projectiles.splice(i, 1);
            }
        }
    }

    /**
     * Gestiona las colisiones entre el jugador y los coleccionables.
     * Marca los coleccionables como recogidos cuando el jugador los toca.
     */
    handlePlayerCollectibleCollisions() {
        if (!this.player) return;
        
        // Crear una lista de collectibles a eliminar para evitar modificar el array mientras iteramos
        const collectedItems = [];
        
        for (const collectible of this.collectibles) {
            // Saltar collectibles ya recogidos (por si acaso)
            if (collectible.collected || collectible.state === 'collected') {
                collectedItems.push(collectible);
                continue;
            }

            // Master chips cerrados no se pueden recoger (deben abrirse primero con disparo)
            if (collectible.isMaster && collectible.state === 'closed') {
                continue;
            }

            // Usar coordenadas del mundo REALES (this.x, this.y) para la colisión
            // La flotación visual (Math.sin) es solo para el dibujo, no afecta la colisión
            // Verificar colisión AABB usando las propiedades reales del jugador y collectible
            const playerLeft = this.player.x;
            const playerRight = this.player.x + this.player.width;
            const playerTop = this.player.y;
            const playerBottom = this.player.y + this.player.height;
            
            const collectibleLeft = collectible.x;
            const collectibleRight = collectible.x + collectible.width;
            const collectibleTop = collectible.y;
            const collectibleBottom = collectible.y + collectible.height;
            
            // Colisión AABB: verificar que los rectángulos se solapan
            const isColliding = playerLeft < collectibleRight &&
                               playerRight > collectibleLeft &&
                               playerTop < collectibleBottom &&
                               playerBottom > collectibleTop;
            
            if (isColliding) {
                // Marcar como recogido
                collectible.collected = true;
                if (collectible.isMaster) {
                    collectible.state = 'collected'; // Actualizar estado para master chips
                }
                
                this.collectedCount++;
                this.totalChipsCollected++; // Incrementar contador global de chips
                collectedItems.push(collectible);
                
                // DETALLE VISUAL: Si es el último chip necesario, crear destello extra en la meta
                const isLastChip = (this.collectedCount === this.totalChipsLevel && this.totalChipsLevel > 0);
                if (isLastChip && this.goalArea) {
                    const goalCenterX = this.goalArea.x + this.goalArea.width / 2;
                    const goalCenterY = this.goalArea.y + this.goalArea.height / 2;
                    // Crear anillo expansivo tipo PowerUpRing con color dorado
                    const goldenColor = '#ffd700'; // Color dorado
                    this.powerUpRings.push(new PowerUpRing(goalCenterX, goalCenterY, goldenColor, 100, 600));
                }
                
                // Crear partículas cian al recoger chip
                const playerCenterX = this.player.x + this.player.width / 2;
                const playerCenterY = this.player.y + this.player.height / 2;
                this.createChipParticles(playerCenterX, playerCenterY);
                
                // Añadir efecto flash (círculo que se expande y se desvanece)
                const chipX = collectible.x + collectible.width / 2;
                const chipY = collectible.y + collectible.height / 2;
                this.chipFlashEffects = this.chipFlashEffects || [];
                this.chipFlashEffects.push({
                    x: chipX,
                    y: chipY,
                    radius: 0,
                    maxRadius: 40,
                    alpha: 1.0,
                    lifetime: 300,
                    maxLifetime: 300,
                    color: COLORS.COLLECTIBLE_COLOR || '#00ffff'
                });
                
                // REFACTOR PASO 3: código de debug eliminado
            }
        }
        
        // REFACTOR PASO 3: nombres estándar y limpieza final
        // Filtrar collectibles recogidos para evitar procesarlos innecesariamente
        if (collectedItems.length > 0) {
            this.collectibles = this.collectibles.filter(c => !c.collected && c.state !== 'collected');
        }
    }

    /**
     * Gestiona las colisiones entre el jugador y los enemigos.
     * Aplica daño al jugador mediante el método takeDamage.
     */
    handlePlayerEnemyCollisions() {
        this.playerHitByEnemy = false;
        
        if (!this.player) return;

        for (const enemy of this.enemies) {
            if (this.checkPlayerEnemyCollision(this.player, enemy)) {
                this.playerHitByEnemy = true;

                // Activar efectos visuales y de movimiento del enemigo al golpear
                enemy.hitFlashTimer = ENEMY_HIT_FLASH_DURATION;
                enemy.attackBoostTimer = ENEMY_ATTACK_BOOST_DURATION;

                const knockbackX = enemy.direction * 3;
                const knockbackY = -5;

                const healthBefore = this.player.health;
                const shieldBlocked = this.player.takeDamage(knockbackX, knockbackY);
                
                // Si el escudo bloqueó el daño, crear efecto visual de escudo
                if (shieldBlocked) {
                    const playerCenterX = this.player.x + this.player.width / 2;
                    const playerCenterY = this.player.y + this.player.height / 2;
                    this.triggerShieldHitEffect(playerCenterX, playerCenterY);
                } else {
                    // Shake de cámara al recibir daño (solo si realmente recibió daño)
                    if (this.player.health < healthBefore) {
                        const actualDamage = healthBefore - this.player.health;
                        this.triggerCameraShake(4, 150); // Shake pequeño al recibir daño
                        // FX: micro temblor de pantalla - Activar shake al recibir daño
                        this.startShake();
                        // Activar flash rojo de daño
                        this.damageFlashTimer = this.damageFlashDuration;
                        
                        // FX: feedback de daño HUD - Activar flash de barra de vida
                        this.damageFlashTime = this.DAMAGE_FLASH_DURATION;
                        
                        // POLISH: constantes de efectos
                        // FX: feedback de daño HUD - Crear texto flotante de daño
                        this.floatingTexts.push({
                            x: this.player.x + this.player.width / 2,
                            y: this.player.y, // encima del personaje
                            value: -Math.round(actualDamage), // número negativo
                            color: 'red',
                            life: FLOATING_TEXT_DURATION, // ms
                            maxLife: FLOATING_TEXT_DURATION
                        });
                    }

                    // Resetear combo cuando el jugador recibe daño
                    this.comboCount = 0;
                    this.comboTimer = 0;
                    this.comboDisplayTimer = 0;
                }

                if (this.player.x < 0) {
                    this.player.x = 0;
                }
                if (this.player.x + this.player.width > LEVEL_WIDTH) {
                    this.player.x = LEVEL_WIDTH - this.player.width;
                }
            }
        }
    }

    /**
     * Detecta colisión AABB simple entre el jugador y una caja sorpresa.
     * @param {Player} player - Instancia del jugador
     * @param {PowerUpBox} box - Instancia de la caja sorpresa
     * @returns {boolean} - true si hay colisión
     */
    checkPlayerPowerUpBoxCollision(player, box) {
        if (!box.active) return false;
        return this.checkAABBCollision(player, box);
    }

    /**
     * Crea partículas de efecto visual cuando se recoge un power-up.
     * @param {number} x - Posición X del centro de la caja
     * @param {number} y - Posición Y del centro de la caja
     * @param {string} type - Tipo de power-up ('extraLife', 'fastShot', etc.)
     */
    createPickupParticles(x, y, type) {
        // Determinar colores según el tipo usando la paleta COLORS
        let particleColors = [];
        if (type === 'extraLife' || type === 'health') {
            particleColors = [COLORS.POWERUP_HEALTH_COLOR || '#4a9eff', '#5ab0ff', '#7ac8ff', '#ffffff'];
        } else if (type === 'fastShot') {
            particleColors = [COLORS.POWERUP_FASTSHOT_COLOR || '#ffaa44', '#ffbb55', '#ffcc77', '#ffffaa'];
        } else if (type === 'damageBoost') {
            particleColors = [COLORS.POWERUP_DAMAGE_COLOR || '#ff4444', '#ff6666', '#ff8888', '#ffaaaa'];
        } else if (type === 'shield') {
            particleColors = [COLORS.POWERUP_SHIELD_COLOR || '#44ff44', '#66ff66', '#88ff88', '#aaffaa'];
        } else if (type === 'doubleShot') {
            particleColors = [COLORS.POWERUP_DOUBLESHOT_COLOR || '#aa44ff', '#bb66ff', '#cc88ff', '#ddaaff', '#ff00ff'];
        } else if (type === 'piercing') {
            particleColors = [COLORS.POWERUP_PIERCING_COLOR || '#ff8844', '#ffaa66', '#ffcc88', '#ffddaa', '#ff6600'];
        } else {
            particleColors = ['#ffaa44', '#ffcc88', '#ffffff'];
        }

        // Crear más partículas (aumentado de 6-10 a 10-16)
        const particleCount = 10 + Math.floor(Math.random() * 7);
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount + (Math.random() * 0.5 - 0.25);
            const speed = 2 + Math.random() * 3;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const color = particleColors[Math.floor(Math.random() * particleColors.length)];
            const lifetime = 300 + Math.random() * 200; // Entre 300 y 500ms
            
            this.pickupParticles.push(new Particle(x, y, vx, vy, color, lifetime));
        }
    }

    /**
     * Crea partículas especiales en arco hacia arriba cuando se recoge un power-up.
     * @param {number} x - Posición X del centro (jugador)
     * @param {number} y - Posición Y del centro (jugador)
     * @param {string} type - Tipo de power-up ('extraLife', 'fastShot', etc.)
     */
    createPowerUpParticles(x, y, type) {
        // Determinar colores según el tipo usando la paleta COLORS
        let particleColors = [];
        let ringColor = '';
        if (type === 'extraLife' || type === 'health') {
            particleColors = [COLORS.POWERUP_HEALTH_COLOR || '#4a9eff', '#5ab0ff', '#7ac8ff', '#ffffff'];
            ringColor = COLORS.POWERUP_HEALTH_COLOR || '#4a9eff';
        } else if (type === 'fastShot') {
            particleColors = [COLORS.POWERUP_FASTSHOT_COLOR || '#ffaa44', '#ffbb55', '#ffcc77', '#ffffaa', '#ffff00'];
            ringColor = COLORS.POWERUP_FASTSHOT_COLOR || '#ffaa44';
        } else if (type === 'damageBoost') {
            particleColors = [COLORS.POWERUP_DAMAGE_COLOR || '#ff4444', '#ff6666', '#ff8888', '#ffaaaa', '#ff0000'];
            ringColor = COLORS.POWERUP_DAMAGE_COLOR || '#ff4444';
        } else if (type === 'shield') {
            particleColors = [COLORS.POWERUP_SHIELD_COLOR || '#44ff44', '#66ff66', '#88ff88', '#aaffaa', '#00ff00'];
            ringColor = COLORS.POWERUP_SHIELD_COLOR || '#44ff44';
        } else if (type === 'doubleShot') {
            particleColors = [COLORS.POWERUP_DOUBLESHOT_COLOR || '#aa44ff', '#bb66ff', '#cc88ff', '#ddaaff', '#ff00ff'];
            ringColor = COLORS.POWERUP_DOUBLESHOT_COLOR || '#aa44ff';
        } else if (type === 'piercing') {
            particleColors = [COLORS.POWERUP_PIERCING_COLOR || '#ff8844', '#ffaa66', '#ffcc88', '#ffddaa', '#ff6600'];
            ringColor = COLORS.POWERUP_PIERCING_COLOR || '#ff8844';
        } else {
            particleColors = ['#ffaa44', '#ffcc88', '#ffffff'];
            ringColor = '#ffaa44';
        }

        // Crear más partículas (aumentado de 6-10 a 10-16)
        const particleCount = 10 + Math.floor(Math.random() * 7);
        for (let i = 0; i < particleCount; i++) {
            // Ángulo en arco hacia arriba (de -60° a 60° desde la vertical)
            const arcSpread = Math.PI / 3; // 60 grados a cada lado
            const angle = -Math.PI / 2 + (arcSpread * i / (particleCount - 1)) - arcSpread / 2;
            const angleVariation = (Math.random() - 0.5) * 0.3; // Variación pequeña
            const finalAngle = angle + angleVariation;
            
            // Velocidad con componente vertical negativa (suben, porque Y aumenta hacia abajo)
            const speed = 2.5 + Math.random() * 2.5;
            const vx = Math.cos(finalAngle) * speed;
            const vy = Math.sin(finalAngle) * speed; // Negativo = hacia arriba en canvas
            
            const color = particleColors[Math.floor(Math.random() * particleColors.length)];
            const lifetime = 300 + Math.random() * 300; // Entre 300 y 600ms
            
            this.powerUpParticles.push(new Particle(x, y, vx, vy, color, lifetime));
        }

        // Crear anillo expansivo
        this.powerUpRings.push(new PowerUpRing(x, y, ringColor, 80, 400));
    }

    /**
     * Crea efecto visual cuando el power-up se termina (anillo que se contrae o partículas que caen).
     * @param {number} x - Posición X del centro (jugador)
     * @param {number} y - Posición Y del centro (jugador)
     */
    createPowerUpEndEffect(x, y) {
        // Crear partículas pequeñas que caen hacia abajo (como chispas que se apagan)
        const particleCount = 4 + Math.floor(Math.random() * 4); // 4-7 partículas
        for (let i = 0; i < particleCount; i++) {
            const angle = Math.PI / 2 + (Math.random() - 0.5) * 0.5; // Hacia abajo con variación
            const speed = 1.5 + Math.random() * 1.5;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const color = ['#888888', '#aaaaaa', '#cccccc', '#ffffff'][Math.floor(Math.random() * 4)];
            const lifetime = 200 + Math.random() * 200; // Entre 200 y 400ms
            
            this.powerUpParticles.push(new Particle(x, y, vx, vy, color, lifetime));
        }

        // Crear un anillo pequeño que se contrae rápidamente
        this.powerUpRings.push(new PowerUpRing(x, y, '#888888', 30, 250));
    }

    /**
     * Gestiona las colisiones entre el jugador y las cajas sorpresa.
     * Activa la caja y aplica el power-up correspondiente.
     */
    handlePlayerPowerUpBoxCollisions() {
        if (!this.player) return;
        
        for (const box of this.powerUpBoxes) {
            if (!box.active) continue;

            if (this.checkPlayerPowerUpBoxCollision(this.player, box)) {
                // Crear efectos visuales antes de desactivar la caja
                const centerX = box.x + box.width / 2;
                const centerY = box.y + box.height / 2;
                
                // Crear partículas de efecto en la caja
                this.createPickupParticles(centerX, centerY, box.type);
                
                // Crear efecto visual centrado en el jugador (anillo + partículas en arco)
                const playerCenterX = this.player.x + this.player.width / 2;
                const playerCenterY = this.player.y + this.player.height / 2;
                this.createPowerUpParticles(playerCenterX, playerCenterY, box.type);
                
                // SISTEMA DE ARMAS: inicio cambio
                // Añadir efecto flash (círculo que se expande y se desvanece) en la posición de la caja
                this.powerUpFlashEffects = this.powerUpFlashEffects || [];
                let flashColor = COLORS.POWERUP_HEALTH_COLOR || '#4a9eff';
                if (box.type === 'fastShot') flashColor = COLORS.POWERUP_FASTSHOT_COLOR || '#ffaa44';
                else if (box.type === 'damageBoost') flashColor = COLORS.POWERUP_DAMAGE_COLOR || '#ff4444';
                else if (box.type === 'shield') flashColor = COLORS.POWERUP_SHIELD_COLOR || '#44ff44';
                else if (box.type === 'doubleShot') flashColor = COLORS.POWERUP_DOUBLESHOT_COLOR || '#aa44ff';
                else if (box.type === 'piercing') flashColor = COLORS.POWERUP_PIERCING_COLOR || '#ff8844';
                // SISTEMA DE ARMAS: fin cambio
                
                this.powerUpFlashEffects.push({
                    x: centerX,
                    y: centerY,
                    radius: 0,
                    maxRadius: 50,
                    alpha: 1.0,
                    lifetime: 300,
                    maxLifetime: 300,
                    color: flashColor
                });
                
                // Crear efecto flash (se dibujará en el siguiente frame)
                box.flashTimer = 150; // 150ms de flash
                
                // Aplicar el power-up
                this.applyPowerUp(box.type);
                
                // Marcar como inactiva después de crear los efectos
                box.active = false;
            }
        }
    }

    /**
     * Aplica un power-up al jugador.
     * @param {string} type - Tipo de power-up ('extraLife', 'fastShot', etc.)
     */
    applyPowerUp(type) {
        this.player.applyPowerUp(type);
    }

    /**
     * Dispara un efecto de shake de cámara.
     * @param {number} intensity - Intensidad del shake en píxeles
     * @param {number} duration - Duración del shake en milisegundos
     */
    triggerCameraShake(intensity, duration) {
        this.cameraShakeTimer = duration;
        this.cameraShakeIntensity = intensity;
    }

    // POLISH: constantes de efectos
    // FX: micro temblor de pantalla - Activa el efecto de screen shake
    startShake() {
        this.shakeTime = SHAKE_DURATION;
        this.shakeIntensity = SHAKE_MAX_INTENSITY;
    }

    /**
     * Crea partículas de polvo al aterrizar.
     * @param {number} x - Posición X donde crear el polvo
     * @param {number} y - Posición Y donde crear el polvo (altura del suelo)
     * @param {number} landingSpeed - Velocidad vertical al aterrizar (para determinar cantidad)
     */
    createLandingDust(x, y, landingSpeed) {
        // Solo crear polvo si la velocidad de aterrizaje es suficientemente alta
        const minLandingSpeed = 5; // Velocidad mínima para crear polvo
        if (Math.abs(landingSpeed) < minLandingSpeed) {
            return;
        }
        
        // Calcular cantidad de partículas según la velocidad
        const particleCount = Math.min(8, Math.floor(Math.abs(landingSpeed) / 2));
        
        for (let i = 0; i < particleCount; i++) {
            this.dustParticles.push({
                x: x + (Math.random() - 0.5) * 20, // Dispersión horizontal
                y: y,
                vx: (Math.random() - 0.5) * 2, // Velocidad horizontal aleatoria
                vy: -Math.random() * 1.5 - 0.5, // Velocidad vertical hacia arriba
                life: 200 + Math.random() * 200, // Vida entre 200-400ms
                maxLife: 200 + Math.random() * 200,
                size: 2 + Math.random() * 3, // Tamaño entre 2-5px
                color: '#888888', // Color gris para polvo
                alpha: 0.6 + Math.random() * 0.4 // Opacidad inicial entre 0.6-1.0
            });
        }
    }

    /**
     * Resuelve las colisiones entre el jugador y las plataformas.
     * Detecta cuando el jugador cae sobre una plataforma desde arriba y mantiene
     * el estado onGround cuando está apoyado sobre una plataforma.
     * Soporta plataformas drop-through (atravesables hacia abajo).
     */
    resolvePlatformCollisions() {
        if (!this.player) return;
        
        const player = this.player;
        const playerBottom = player.y + player.height;
        const normalizedDelta = this.deltaTime / FRAME_TIME_MS;
        const playerPrevBottom = playerBottom - player.vy * normalizedDelta;

        player.onGround = false;

        // Detectar si el jugador quiere atravesar una plataforma drop-through
        const wantsToDropThrough = this.input.isMovingDown();
        let currentDropThroughPlatform = null;

        let onPlatform = false;
        for (const platform of this.platforms) {
            const horizontallyAligned = player.x < platform.x + platform.width &&
                                      player.x + player.width > platform.x;
            
            if (!horizontallyAligned) continue;

            const feetY = player.y + player.height;
            const platformTop = platform.y;
            const isOnTopOfPlatform = feetY >= platformTop - PLATFORM_COLLISION_TOLERANCE &&
                                     feetY <= platformTop + PLATFORM_COLLISION_TOLERANCE &&
                                     player.y <= platformTop;

            // Si es una plataforma drop-through y el jugador quiere atravesarla
            if (platform.canDropThrough && wantsToDropThrough && isOnTopOfPlatform) {
                // Incrementar timer de drop-through
                if (player.dropThroughPlatform === platform) {
                    player.dropThroughTimer += this.deltaTime;
                } else {
                    player.dropThroughPlatform = platform;
                    player.dropThroughTimer = 0;
                }
                
                // Si ha mantenido la tecla el tiempo suficiente, ignorar esta plataforma
                if (player.dropThroughTimer >= PLAYER_DROP_THROUGH_DELAY) {
                    continue; // Saltar esta plataforma, permitir caída
                }
            } else if (platform.canDropThrough && player.dropThroughPlatform === platform && 
                      (!isOnTopOfPlatform || !wantsToDropThrough)) {
                // Si ya no está sobre esta plataforma o no quiere atravesarla, resetear
                player.dropThroughPlatform = null;
                player.dropThroughTimer = 0;
            }

            // Colisión normal desde arriba
            if (player.y < platform.y + platform.height &&
                feetY > platformTop &&
                playerPrevBottom <= platformTop &&
                player.vy >= 0 &&
                !(platform.canDropThrough && player.dropThroughTimer >= PLAYER_DROP_THROUGH_DELAY)) {
                player.y = platformTop - player.height;
                player.vy = 0;
                player.onGround = true;
                onPlatform = true;
                // DETALLE VISUAL: Activar animación de compresión visual al aterrizar
                platform.triggerCompression();
                // Resetear drop-through si aterriza en una plataforma diferente
                if (player.dropThroughPlatform !== platform) {
                    player.dropThroughPlatform = null;
                    player.dropThroughTimer = 0;
                }
                break;
            }
            
            // Colisión cuando está justo encima de la plataforma
            if (feetY >= platformTop - PLATFORM_COLLISION_TOLERANCE &&
                feetY <= platformTop + PLATFORM_COLLISION_TOLERANCE &&
                player.y < platformTop &&
                player.vy <= 1 &&
                !(platform.canDropThrough && player.dropThroughTimer >= PLAYER_DROP_THROUGH_DELAY)) {
                player.onGround = true;
                onPlatform = true;
                if (feetY > platformTop) {
                    player.y = platformTop - player.height;
                    player.vy = 0;
                }
                // Resetear drop-through si aterriza en una plataforma diferente
                if (player.dropThroughPlatform !== platform) {
                    player.dropThroughPlatform = null;
                    player.dropThroughTimer = 0;
                }
                break;
            }
        }

        // Si no está sobre ninguna plataforma, resetear drop-through
        if (!onPlatform) {
            player.dropThroughPlatform = null;
            player.dropThroughTimer = 0;
        }

        if (!onPlatform && playerBottom >= this.groundY) {
            player.y = this.groundY - player.height;
            player.vy = 0;
            player.onGround = true;
            // Resetear drop-through al tocar el suelo base
            player.dropThroughPlatform = null;
            player.dropThroughTimer = 0;
        }
    }

    /**
     * Hace reaparecer al jugador en el checkpoint activo.
     * Restaura parte de la vida del jugador.
     * FREEZE FIX: Este método ahora asegura que todos los estados estén correctos después del respawn.
     */
    respawnAtCheckpoint() {
        console.log('[STATE] respawnAtCheckpoint llamado');
        
        if (!this.activeCheckpoint || !this.player) {
            console.warn('[STATE] respawnAtCheckpoint: checkpoint o player no válido');
            return;
        }

        // FIX BLOQUEO ESTADO: Asegurar que isGameOver y levelCompleted estén en false al respawnear
        this.isGameOver = false;
        this.levelCompleted = false;

        // Incrementar contador de muertes
        this.totalDeaths++;

        // Reposicionar jugador en el checkpoint
        this.player.x = this.activeCheckpoint.x + (this.activeCheckpoint.width - this.player.width) / 2;
        this.player.y = this.activeCheckpoint.y - this.player.height; // Justo encima del checkpoint
        
        // Asegurar que el jugador no aparezca solapado con ningún enemigo al respawnear
        this.ensurePlayerSpawnSafety();
        
        // Restaurar vida parcial (50% de la vida máxima) usando configuración de dificultad
        const difficultyConfig = DIFFICULTY_CONFIG[this.difficulty];
        this.player.health = Math.max(this.player.maxHealth * 0.5, 20); // Mínimo 20 de vida
        
        // Actualizar vidas basado en salud
        this.player.lives = Math.ceil(this.player.health / (this.player.maxHealth / PLAYER_INITIAL_LIVES));
        if (this.player.lives < 1) {
            this.player.lives = 1; // Al menos 1 vida
        }
        
        // Resetear velocidades
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.onGround = false;
        
        // Activar invulnerabilidad temporal tras respawn
        this.player.isInvulnerable = true;
        this.player.invulnerableTimer = PLAYER_INVULNERABILITY_DURATION;
        
        // Resetear combo
        this.comboCount = 0;
        this.comboTimer = 0;
        this.comboDisplayTimer = 0;
        
        // Limpiar proyectiles enemigos
        this.projectiles = this.projectiles.filter(p => !p.isEnemyProjectile);
        
        // Efecto visual: partículas de respawn
        for (let i = 0; i < 12; i++) {
            const angle = (Math.PI * 2 * i) / 12;
            const speed = 3 + Math.random() * 2;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            this.particles.push(new Particle(
                this.player.x + this.player.width / 2,
                this.player.y + this.player.height / 2,
                vx,
                vy,
                '#00ffff',
                400 + Math.random() * 200
            ));
        }
    }

    /**
     * Inicia la música de fondo si no se ha iniciado ya.
     */

    // REFACTOR PASO 1: limpieza, helpers y constantes
    /**
     * Actualiza todas las partículas del juego.
     * @private
     */
    updateParticles(deltaTime) {
        // Actualizar partículas
        this.particles.forEach(particle => particle.update(deltaTime));
        this.particles = this.particles.filter(p => p.isActive());
        
        // Actualizar partículas de power-ups
        this.pickupParticles.forEach(particle => particle.update(deltaTime));
        this.pickupParticles = this.pickupParticles.filter(p => p.isActive());
        
        // Actualizar anillos expansivos de power-ups
        this.powerUpRings.forEach(ring => ring.update(deltaTime));
        this.powerUpRings = this.powerUpRings.filter(r => r.isActive());
        
        // Actualizar partículas especiales de power-ups
        this.powerUpParticles.forEach(particle => particle.update(deltaTime));
        this.powerUpParticles = this.powerUpParticles.filter(p => p.isActive());
        
        // Actualizar partículas de impacto de escudo
        this.shieldHitParticles.forEach(particle => particle.update(deltaTime));
        this.shieldHitParticles = this.shieldHitParticles.filter(p => p.isActive());
        
        // Actualizar partículas de chips
        this.chipParticles.forEach(particle => particle.update(deltaTime));
        this.chipParticles = this.chipParticles.filter(p => p.isActive());
    }

    /**
     * Actualiza los efectos visuales del juego (flash, timers, etc.).
     * @private
     */
    updateVisualEffects(deltaTime) {
        // Actualizar efectos flash de chips
        if (this.chipFlashEffects) {
            this.chipFlashEffects.forEach(flash => {
                flash.lifetime -= deltaTime;
                flash.radius += (flash.maxRadius / flash.maxLifetime) * deltaTime;
                flash.alpha = flash.lifetime / flash.maxLifetime;
            });
            this.chipFlashEffects = this.chipFlashEffects.filter(f => f.lifetime > 0);
        }
        
        // FX: mini destellos de disparo - actualizar efectos
        for (let i = this.shotEffects.length - 1; i >= 0; i--) {
            const effect = this.shotEffects[i];
            effect.life -= deltaTime;
            if (effect.life <= 0) {
                this.shotEffects.splice(i, 1);
            }
        }
        
        // HUD ARMA: FLASH CAMBIO MODO - actualizar timer del flash
        if (this.weaponHudFlashTime > 0) {
            this.weaponHudFlashTime -= deltaTime;
            if (this.weaponHudFlashTime < 0) {
                this.weaponHudFlashTime = 0;
            }
        }
        
        // Actualizar efectos flash de power-ups
        if (this.powerUpFlashEffects) {
            this.powerUpFlashEffects.forEach(flash => {
                flash.lifetime -= deltaTime;
                flash.radius += (flash.maxRadius / flash.maxLifetime) * deltaTime;
                flash.alpha = flash.lifetime / flash.maxLifetime;
            });
            this.powerUpFlashEffects = this.powerUpFlashEffects.filter(f => f.lifetime > 0);
        }
        
        // Actualizar timer de flash rojo de daño
        if (this.damageFlashTimer > 0) {
            this.damageFlashTimer -= deltaTime;
            if (this.damageFlashTimer < 0) {
                this.damageFlashTimer = 0;
            }
        }
        
        // FX: feedback de daño HUD - Actualizar flash de barra de vida
        if (this.damageFlashTime > 0) {
            this.damageFlashTime -= deltaTime;
            if (this.damageFlashTime < 0) {
                this.damageFlashTime = 0;
            }
        }
        
        // FX: feedback de daño HUD - Actualizar textos flotantes
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const text = this.floatingTexts[i];
            text.life -= deltaTime;
            // Mover ligeramente hacia arriba
            text.y -= (deltaTime * FLOATING_TEXT_SPEED);
            if (text.life <= 0) {
                this.floatingTexts.splice(i, 1);
            }
        }
        
        // Actualizar partículas de polvo
        for (let i = this.dustParticles.length - 1; i >= 0; i--) {
            const dust = this.dustParticles[i];
            dust.life -= deltaTime;
            
            if (dust.life <= 0) {
                this.dustParticles.splice(i, 1);
                continue;
            }
            
            // Actualizar posición
            dust.x += dust.vx * (deltaTime / FRAME_TIME_MS);
            dust.y += dust.vy * (deltaTime / FRAME_TIME_MS);
            
            // Aplicar gravedad suave
            dust.vy += DUST_PARTICLE_GRAVITY * (deltaTime / FRAME_TIME_MS);
            
            // Actualizar alpha (desvanecimiento)
            dust.alpha = (dust.life / dust.maxLife) * DUST_PARTICLE_ALPHA_MAX;
        }
        
        // Actualizar shake de cámara
        if (this.cameraShakeTimer > 0) {
            this.cameraShakeTimer -= deltaTime;
            
            if (this.cameraShakeTimer > 0) {
                // Calcular offset aleatorio con decaimiento
                const decay = this.cameraShakeTimer / (this.cameraShakeTimer + deltaTime);
                this.cameraShakeX = (Math.random() - 0.5) * this.cameraShakeIntensity * decay;
                this.cameraShakeY = (Math.random() - 0.5) * this.cameraShakeIntensity * decay;
            } else {
                this.cameraShakeTimer = 0;
                this.cameraShakeX = 0;
                this.cameraShakeY = 0;
            }
        }
        
        // FX: micro temblor de pantalla - Actualizar el shake
        if (this.shakeTime > 0) {
            this.shakeTime -= deltaTime;
            if (this.shakeTime < 0) {
                this.shakeTime = 0;
            }
            // Hacer que la intensidad decaiga suavemente
            const t = this.shakeTime / SHAKE_DURATION;
            this.shakeIntensity = SHAKE_MAX_INTENSITY * t;
        } else {
            this.shakeIntensity = 0;
        }
    }

    /**
     * Actualiza las entidades del juego (coleccionables, checkpoints, NPCs, etc.).
     * @private
     */
    updateEntities(deltaTime) {
        // Actualizar coleccionables
        this.collectibles.forEach(collectible => collectible.update(deltaTime));
        
        // Actualizar checkpoints
        this.checkpoints.forEach(checkpoint => checkpoint.update(deltaTime));
        
        // Actualizar NPCs de fondo decorativos
        this.backgroundNpcs.forEach(npc => npc.update(deltaTime));
        
        // Actualizar timer del mensaje de checkpoint
        if (this.checkpointMessageTimer > 0) {
            this.checkpointMessageTimer -= deltaTime;
            if (this.checkpointMessageTimer < 0) {
                this.checkpointMessageTimer = 0;
            }
        }
        
        // Actualizar sistema de ventanas parpadeantes
        this.windowAnimations.forEach(windowAnim => {
            windowAnim.timer += deltaTime;
            if (windowAnim.timer >= windowAnim.nextToggleTime) {
                windowAnim.isOn = !windowAnim.isOn;
                windowAnim.timer = 0;
                windowAnim.nextToggleTime = Math.random() * (WINDOW_ANIMATION_MAX_TIME - WINDOW_ANIMATION_MIN_TIME) + WINDOW_ANIMATION_MIN_TIME;
            }
        });
        
        // Actualizar sistema de combo
        if (this.comboCount > 0) {
            this.comboTimer -= deltaTime;
            if (this.comboTimer <= 0) {
                this.comboCount = 0;
                this.comboTimer = 0;
                this.comboDisplayTimer = 0;
            } else if (this.comboCount >= 2) {
                // Mostrar el combo durante un tiempo después de cada eliminación
                this.comboDisplayTimer = COMBO_DISPLAY_DURATION;
            }
        }
        
        // Reducir timer de visualización del combo
        if (this.comboDisplayTimer > 0) {
            this.comboDisplayTimer -= deltaTime;
            if (this.comboDisplayTimer < 0) {
                this.comboDisplayTimer = 0;
            }
        }
        
        // Detectar cuando el power-up se termina y crear efecto visual
        if (this.player && this.player.powerUpJustEnded) {
            const playerCenterX = this.player.x + this.player.width / 2;
            const playerCenterY = this.player.y + this.player.height / 2;
            this.createPowerUpEndEffect(playerCenterX, playerCenterY);
            this.player.powerUpJustEnded = false; // Resetear el flag
        }
        
        // Actualizar flash timers de las cajas
        this.powerUpBoxes.forEach(box => {
            if (box.flashTimer > 0) {
                box.flashTimer -= deltaTime;
                if (box.flashTimer < 0) box.flashTimer = 0;
            }
        });

        // Actualizar ventanas parpadeantes (segunda instancia, posible duplicado)
        this.windowAnimations.forEach(windowAnim => {
            windowAnim.timer -= deltaTime;
            if (windowAnim.timer <= 0) {
                windowAnim.isOn = !windowAnim.isOn;
                windowAnim.timer = windowAnim.nextToggleTime;
                windowAnim.nextToggleTime = Math.random() * (WINDOW_ANIMATION_PAUSE_MAX - WINDOW_ANIMATION_PAUSE_MIN) + WINDOW_ANIMATION_PAUSE_MIN;
            }
        });
    }

    /**
     * Actualiza la lógica del juego.
     * @param {number} deltaTime - Tiempo transcurrido desde el último frame (en ms)
     * 
     * FIX FREEZE NIVEL 1 - RESUMEN DE CAMBIOS:
     * 1. Durante estado 'playing', NUNCA retornar temprano sin actualizar el juego
     * 2. Durante estado 'playing', running SIEMPRE debe estar en true
     * 3. La verificación de running solo bloquea update para estados NO-playing
     * 4. showHelp nunca debe bloquear la actualización durante playing
     * 5. InputHandler permanece activo durante toda la vida del juego
     */
    update(deltaTime) {
        // DEBUG: Log de entrada a update
        if (!window._updateCount) window._updateCount = 0;
        window._updateCount++;
        if (window._updateCount % 60 === 0) { // Log cada ~1 segundo
            console.log('[UPDATE]', window._updateCount, 'state:', this.state, 'player:', !!this.player, 'enemies:', this.enemies?.length, 'projectiles:', this.projectiles?.length);
        }
        
        // ============================================
        // DIAGNÓSTICO FREEZE NIVEL 1 - ESTADO Y UPDATE
        // ============================================
        // Lista de estados posibles:
        // - 'mainMenu': Menú principal, navegación con flechas, Enter/Space para iniciar
        // - 'introStart': Pantalla de introducción/dificultad, Space para empezar
        // - 'playing': Juego activo, actualiza jugador/enemigos/proyectiles
        // - 'paused': Juego en pausa, navegación menú pausa
        // - 'gameOver': Game Over, input R/Esc/H para reiniciar/volver menú
        // - 'gameCompleted': Todos los niveles completados, input R/Esc/H
        //
        // Estados que se usan en Nivel 1:
        // - 'playing': Estado principal durante el juego
        //
        // Estados que NO tienen lógica de update/draw clara:
        // - Ninguno (todos tienen lógica definida)
        //
        // Ramas de código que pueden dejar el juego sin actualizar aunque el loop siga vivo:
        // 1. Línea ~8412-8416: return si !running && state !== 'playing' (CORRECTO - no afecta playing)
        // 2. Línea ~8809-8851: return si levelCompleted/allLevelsCompleted durante 'playing' (PROBLEMA CRÍTICO)
        //    - Si levelCompleted se pone en true pero levelTransitionActive es false, el juego se congela
        //    - El return ocurre ANTES de actualizar jugador/enemigos/proyectiles
        // 3. Línea ~8801-8804: return si isGameOver && state === 'playing' (CORRECTO - cambia estado)
        // 4. Línea ~8766-8769: return si showHelp && state !== 'playing' (CORRECTO - no afecta playing)
        //
        // CAUSA RAÍZ DEL FREEZE:
        // - El bloque de levelCompleted/allLevelsCompleted (línea 8809-8851) hace return ANTES de actualizar
        // - Si levelCompleted se activa pero levelTransitionActive es false, el juego se congela
        // - Durante la transición visual, el juego debe seguir actualizándose para mantener animaciones
        //
        // FIX APLICADO:
        // - Permitir actualización durante 'playing' incluso si levelCompleted está en true
        // - Solo bloquear actualización si levelTransitionActive está en true Y estamos esperando input
        // - Asegurar que los flags se reseteen correctamente al iniciar nivel
        // ============================================
        
        // STATE DIAG (resumen):
        // - 'mainMenu': update maneja navegación menú, draw dibuja menú principal, se sale con Enter/Space → introStart
        // - 'introStart': update maneja navegación intro/dificultad, draw dibuja pantalla intro, se sale con Space → playing
        // - 'playing': update actualiza jugador/enemigos/proyectiles, draw dibuja mundo completo, se sale con Esc/P → paused, muerte → gameOver
        //   CRÍTICO FREEZE FIX: Durante 'playing', update() NUNCA debe retornar temprano sin actualizar el juego
        //   CRÍTICO FREEZE FIX: Durante 'playing', running DEBE estar en true y el juego DEBE actualizarse siempre
        // - 'paused': update maneja navegación menú pausa, draw dibuja mundo congelado + menú pausa, se sale con Esc/Enter → playing
        // - 'gameOver': update maneja input R/Esc/H, draw dibuja mundo congelado + overlay gameOver, se sale con R/Esc/H → mainMenu
        // - 'gameCompleted': update maneja input R/Esc/H, draw dibuja pantalla estadísticas, se sale con R → playing, Esc/H → mainMenu
        
        // DEBUG LOGS (comentados - activar solo para diagnóstico):
        // console.log('[DEBUG] update state =', this.state, 'running =', this.running, 'showHelp =', this.showHelp, 'levelCompleted =', this.levelCompleted, 'levelTransitionActive =', this.levelTransitionActive);
        // console.log('[DEBUG] loop state =', game.state, 'running =', game.running);
        
        // ============================================
        // FREEZE FIX MAESTRO: Nunca hacer return temprano que bloquee la actualización
        // ============================================
        // ANTES: if (!this.running && this.state !== 'playing') return;
        // PROBLEMA: Esto podía causar que otros estados no se actualizaran correctamente
        // 
        // AHORA: TODOS los estados deben actualizarse siempre, running es solo una sugerencia
        // El gameLoop ya garantiza que siempre se llama a update() y draw()
        // 
        // CRÍTICO: Durante playing, SIEMPRE forzar running = true
        if (this.state === 'playing') {
            this.running = true;
        }
        
        // FREEZE FIX: Si running es false pero no estamos en un estado que lo permita, forzar a true
        // Solo ciertos estados deberían poder tener running = false (paused)
        if (!this.running && this.state !== 'paused') {
            console.warn('[UPDATE] running=false en estado', this.state, '- forzando a true');
            this.running = true;
        }

        this.deltaTime = deltaTime;
        this.gameTime += deltaTime; // Incrementar tiempo del juego
        
        // ============================================
        // FREEZE FIX: Actualizar timer de transición con timeout de seguridad
        // ============================================
        if (this.levelTransitionActive) {
            this.levelTransitionTimer += deltaTime;
            
            // Fase 0: Fade-out (0-1000ms)
            if (this.levelTransitionPhase === 0 && this.levelTransitionTimer >= 1000) {
                this.levelTransitionPhase = 1;
            }
            // Fase 1: Texto (1000-2500ms)
            else if (this.levelTransitionPhase === 1 && this.levelTransitionTimer >= 2500) {
                this.levelTransitionPhase = 2;
            }
            // Fase 2: Fade-in (2500-3000ms) - Terminar transición y mostrar mensaje
            else if (this.levelTransitionPhase === 2 && this.levelTransitionTimer >= 3000) {
                console.log('[LEVEL] Transición completada - esperando input del jugador');
                this.levelTransitionActive = false;
                this.levelTransitionTimer = 0;
                this.levelTransitionPhase = 0;
                // El juego queda en levelCompleted = true esperando que el jugador pulse N
            }
            
            // FREEZE FIX: Timeout de seguridad - si la transición dura más de 10 segundos, forzar finalización
            if (this.levelTransitionTimer > 10000) {
                console.warn('[LEVEL] Transición timeout (10s) - forzando finalización');
                this.levelTransitionActive = false;
                this.levelTransitionTimer = 0;
                this.levelTransitionPhase = 0;
            }
        }
        
        // FIX BLOQUEO ESTADO: Actualizar tiempo del nivel si estamos jugando
        // Verificar que no estemos en transición de nivel para evitar bloqueos
        // FIX BLOQUEO CONGELAMIENTO: Solo actualizar tiempo si realmente estamos jugando (con jugador válido)
        if (this.state === 'playing' && !this.isGameOver && !this.levelCompleted && !this.allLevelsCompleted && !this.showHelp && !this.levelTransitionActive && this.player) {
            this.levelTime += deltaTime;
            
            // === REPRODUCCIÓN DE SONIDO: sfxNight ===
            // Se reproduce cuando el juego entra en estado de partida (state === 'playing')
            if (!isNightPlaying && sfxNight) {
                sfxNight.play().then(() => { isNightPlaying = true; }).catch(() => {});
            }
        }

        // UI CLEANUP: visibilidad panel controles menú
        this.updateControlsPanelVisibility();
        
        // ============================================
        // ESTADO: SELECCIÓN DE PERSONAJE
        // ============================================
        if (this.state === 'characterSelect') {
            // Actualizar murciélagos decorativos de fondo
            const dtFactor = deltaTime / 16.67;
            for (const bat of bats) {
                bat.x += bat.speed * dtFactor;
                if (bat.x < 0) {
                    bat.x = LEVEL_WIDTH;
                    bat.baseY = 80 + Math.random() * 100;
                } else if (bat.x > LEVEL_WIDTH) {
                    bat.x = 0;
                    bat.baseY = 80 + Math.random() * 100;
                }
                bat.sinePhase += BAT_SINE_SPEED * dtFactor;
                if (bat.sinePhase > Math.PI * 2) {
                    bat.sinePhase -= Math.PI * 2;
                }
            }
            
            // Navegación entre personajes con flechas izquierda/derecha o A/D
            if (this.input.isKeyJustPressed('ArrowLeft') || this.input.isKeyJustPressed('KeyA')) {
                this.characterSelectIndex = (this.characterSelectIndex - 1 + 2) % 2;
            }
            if (this.input.isKeyJustPressed('ArrowRight') || this.input.isKeyJustPressed('KeyD')) {
                this.characterSelectIndex = (this.characterSelectIndex + 1) % 2;
            }
            
            // Confirmar selección con Enter o Espacio
            // characterSelect -> introStart (tras elegir personaje)
            if (this.input.isKeyJustPressed('Enter') || this.input.isKeyJustPressed('Space')) {
                // Fijar el personaje seleccionado según el índice
                this.selectedCharacter = this.characterSelectIndex === 0 ? 'KEVIN' : 'BABA';
                console.log('[STATE] characterSelect → introStart | Personaje:', this.selectedCharacter);
                // Ocultar panel de controles al salir de la selección
                const controlsPanel = document.getElementById('controls-panel');
                if (controlsPanel) controlsPanel.style.display = 'none';
                // characterSelect -> introStart/playing (continúa el flujo normal)
                this.introPage = 0;
                this.state = 'introStart';
            }
            
            this.input.clearPressedKeys();
            // FREEZE FIX: NO hacer return - el draw() debe ejecutarse
        }
        
        // Manejar estado de menú principal
        if (this.state === 'mainMenu') {
            // POLISH: murciélagos de fondo más visibles - actualizar murciélagos en el menú
            // FIX MURCIÉLAGOS PILLADOS: Escalar velocidad con deltaTime
            const dtFactor = deltaTime / 16.67;
            for (const bat of bats) {
                // Movimiento horizontal con deltaTime
                bat.x += bat.speed * dtFactor;
                
                // Wrapping: si sale por un lado, reaparece por el otro con nueva altura
                if (bat.x < 0) {
                    bat.x = LEVEL_WIDTH;
                    bat.baseY = 80 + Math.random() * 100;
                } else if (bat.x > LEVEL_WIDTH) {
                    bat.x = 0;
                    bat.baseY = 80 + Math.random() * 100;
                }
                
                // Actualizar fase del movimiento senoidal con deltaTime
                bat.sinePhase += BAT_SINE_SPEED * dtFactor;
                if (bat.sinePhase > Math.PI * 2) {
                    bat.sinePhase -= Math.PI * 2;
                }
            }
            
            if (this.showControls) {
                // En pantalla de controles, esperar Esc o H para volver
                if (this.input.isKeyJustPressed('Escape') || this.input.isKeyJustPressed('KeyH')) {
                    this.showControls = false;
                }
            } else {
                // Navegación en el menú principal
                if (this.input.isKeyJustPressed('ArrowUp') || this.input.isKeyJustPressed('KeyW')) {
                    this.mainMenuIndex = (this.mainMenuIndex - 1 + 2) % 2;
                }
                if (this.input.isKeyJustPressed('ArrowDown') || this.input.isKeyJustPressed('KeyS')) {
                    this.mainMenuIndex = (this.mainMenuIndex + 1) % 2;
                }
                
                // Confirmar selección con Enter o Espacio
                // UI: highlight y toggle desde menú canvas
                if (this.input.isKeyJustPressed('Enter') || this.input.isKeyJustPressed('Space')) {
                    if (this.mainMenuIndex === 0) {
                        // mainMenu -> characterSelect (al pulsar START)
                        // UI: toggle panel de controles (click/teclado)
                        // Ocultar panel al salir del menú
                        const controlsPanel = document.getElementById('controls-panel');
                        if (controlsPanel) controlsPanel.style.display = 'none';
                        console.log('[STATE] mainMenu → characterSelect');
                        this.characterSelectIndex = 0; // Resetear selección al entrar
                        this.state = 'characterSelect';
                    } else if (this.mainMenuIndex === 1) {
                        // UI: highlight y toggle desde menú canvas
                        // UI: toggle panel de controles (click/teclado)
                        // Controles: toggle panel HTML de controles desde menú canvas
                        this.toggleControlsPanel();
                    }
                }
                
                // La tecla M se maneja directamente en el listener de keydown (ver initGame)
            }
            
            this.input.clearPressedKeys();
            // FREEZE FIX: NO hacer return - el draw() debe ejecutarse para mostrar mainMenu
        }

        // INTRO START: Manejar estado de introducción (pantalla de entrada)
        if (this.state === 'introStart') {
            // Navegación de dificultad con flechas arriba/abajo o W/S
            if (this.input.isKeyJustPressed('ArrowUp') || this.input.isKeyJustPressed('KeyW')) {
                this.difficultySelectIndex = (this.difficultySelectIndex - 1 + 2) % 2;
            }
            if (this.input.isKeyJustPressed('ArrowDown') || this.input.isKeyJustPressed('KeyS')) {
                this.difficultySelectIndex = (this.difficultySelectIndex + 1) % 2;
            }
            
            // Guardar dificultad seleccionada
            this.difficulty = this.difficultySelectIndex === 0 ? 'NORMAL' : 'HARD';
            
            // Esperar a que el jugador pulse Espacio para navegar
            if (this.input.isKeyJustPressed('Space')) {
                if (this.introPage === 0) {
                    // Pasar de historia a ficha técnica
                    this.introPage = 1;
                } else {
                    // Si ya está en la última página (1), empezar el juego
                    this.introShown = true;
                    // Crear el jugador con el personaje seleccionado y la dificultad
                    // El personaje ya fue seleccionado en characterSelect, NO sobrescribir
                    const characterProfile = CHARACTER_PROFILES[this.selectedCharacter] || CHARACTER_PROFILES.KEVIN;
                    console.log('[PLAYER] Creando jugador:', this.selectedCharacter);
                    this.player = new Player(0, 0, PLAYER_WIDTH, PLAYER_HEIGHT, this.difficulty, this, characterProfile);
                    // FIX BLOQUEO CONGELAMIENTO: Asegurar que todos los flags estén correctamente inicializados antes de cambiar estado
                    this.isGameOver = false;
                    this.levelCompleted = false;
                    this.allLevelsCompleted = false;
                    this.levelTransitionActive = false;
                    this.levelTransitionTimer = 0;
                    this.levelTransitionPhase = 0;
                    this.showHelp = false;
                    this.showIngameHelp = false;
                    // FIX FREEZE NIVEL 1: Asegurar que running esté en true al empezar a jugar
                    this.running = true;
                    this.loadLevelByIndex(0);
                    this.state = 'playing';
                    console.log('[STATE] introStart → playing');
                }
            }
            
            this.input.clearPressedKeys();
            // FREEZE FIX: NO hacer return - el draw() debe ejecutarse para mostrar introStart
        }

        // ============================================
        // FREEZE FIX: Manejar estado de juego completado
        // ============================================
        if (this.state === 'gameCompleted') {
            // R - Reiniciar desde nivel 1 manteniendo personaje
            if (this.input.isKeyJustPressed('KeyR')) {
                console.log('[STATE] gameCompleted → Reiniciando desde nivel 1 (tecla R)');
                // Resetear contadores
                this.totalDeaths = 0;
                this.totalEnemiesDefeated = 0;
                this.totalChipsCollected = 0;
                this.maxComboAchieved = 0;
                // Mantener characterUsed
                // Reiniciar juego desde nivel 1
                this.currentLevelIndex = 0;
                this.levelCompleted = false;
                this.levelCompleted100Percent = false;
                this.allLevelsCompleted = false;
                this.bossDefeated = false;
                this.isGameOver = false;
                this.running = true; // FREEZE FIX
                this.state = 'playing';
                this.loadLevelByIndex(0);
                this.input.clearPressedKeys();
                // FREEZE FIX: NO hacer return - dejar que el frame termine normalmente
            }
            // H o Esc - Volver a selección de personaje (reset completo)
            else if (this.input.isKeyJustPressed('KeyH') || this.input.isKeyJustPressed('Escape')) {
                console.log('[STATE] gameCompleted → characterSelect (tecla H/Esc)');
                // Resetear contadores
                this.totalDeaths = 0;
                this.totalEnemiesDefeated = 0;
                this.totalChipsCollected = 0;
                this.maxComboAchieved = 0;
                // Volver al menú principal
                // === PAUSA DE SONIDO: sfxNight ===
                // Se pausa cuando se vuelve al menú principal desde el menú de pausa
                if (isNightPlaying && sfxNight) {
                    sfxNight.pause();
                    sfxNight.currentTime = 0;
                    isNightPlaying = false;
                }
                // Reinicio completo: volver al menú principal
                this.state = 'mainMenu';
                this.running = true; // FREEZE FIX
                this.mainMenuIndex = 0;
                this.characterSelectIndex = 0; // Resetear selección de personaje
                this.showControls = false;
                this.difficultySelectIndex = 0;
                this.difficulty = 'NORMAL';
                this.introShown = false;
                this.player = null;
                this.currentLevelIndex = 0;
                this.levelCompleted = false;
                this.levelCompleted100Percent = false;
                this.allLevelsCompleted = false;
                this.bossDefeated = false;
                this.isGameOver = false;
                this.input.clearPressedKeys();
                // FREEZE FIX: NO hacer return - dejar que el frame termine normalmente
            }
            
            this.input.clearPressedKeys();
            // FREEZE FIX: NO hacer return - el draw() debe ejecutarse para mostrar gameCompleted
        }

        // FIX BLOQUEO ESTADO: Detección de muerte del jugador y transición a gameOver
        // ============================================
        // FREEZE FIX: Detección de muerte del jugador y transición a gameOver
        // ============================================
        // Solo procesar muerte si estamos en estado playing (evitar procesar múltiples veces)
        if (this.state === 'playing' && this.player && (this.player.health <= 0 || this.player.lives <= 0)) {
            console.log('[STATE] Muerte detectada - health:', this.player.health, 'lives:', this.player.lives, 'checkpoint:', !!this.activeCheckpoint);
            
            // Si hay checkpoint activo, respawn ahí en lugar de game over
            if (this.activeCheckpoint) {
                console.log('[STATE] Respawn en checkpoint');
                this.respawnAtCheckpoint();
                // FIX BLOQUEO ESTADO: Asegurar que isGameOver esté en false después del respawn
                this.isGameOver = false;
                // Asegurar que el estado siga siendo 'playing' después del respawn
                this.state = 'playing';
                this.running = true; // FREEZE FIX: Asegurar running después de respawn
            } else {
                // FIX BLOQUEO ESTADO: Cambiar estado a 'gameOver' cuando no hay checkpoint
                console.log('[STATE] No hay checkpoint → GAME OVER');
                this.totalDeaths++; // Incrementar contador de muertes
                this.isGameOver = true;
                this.state = 'gameOver'; // Cambiar estado explícitamente
                this.running = true; // FREEZE FIX: Asegurar running para que se muestre gameOver
            }
        }

        // FIX BLOQUEO ESTADO: Manejar tecla Esc o P para entrar en pausa (solo durante playing)
        // Verificar que no estemos en gameOver ni en transición de nivel
        if (this.state === 'playing' && !this.isGameOver && !this.levelCompleted && !this.allLevelsCompleted && !this.showHelp && !this.levelTransitionActive) {
            if (this.input.isKeyJustPressed('Escape') || this.input.isKeyJustPressed('KeyP')) {
                this.state = 'paused';
                this.pauseMenuIndex = 0; // Resetear al primer elemento del menú
                // UI: subpágina Guía dentro de pausa
                this.pauseView = 'menu'; // Resetear a la vista de menú al entrar en pausa
                this.running = true; // FREEZE FIX: Asegurar running para que el menú de pausa se dibuje
                console.log('[STATE] playing → paused');
                this.input.clearPressedKeys();
                // FREEZE FIX: NO hacer return - dejar que se dibuje el estado paused en este frame
            }
        }

        // Manejar estado de pausa
        if (this.state === 'paused') {
            // UI: subpágina Guía dentro de pausa
            if (this.pauseView === 'menu') {
                // Vista de menú: navegación y selección de opciones
                // Navegación con flechas arriba/abajo o W/S
                if (this.input.isKeyJustPressed('ArrowUp') || this.input.isKeyJustPressed('KeyW')) {
                    this.pauseMenuIndex = (this.pauseMenuIndex - 1 + 4) % 4;
                }
                if (this.input.isKeyJustPressed('ArrowDown') || this.input.isKeyJustPressed('KeyS')) {
                    this.pauseMenuIndex = (this.pauseMenuIndex + 1) % 4;
                }
                
                // Confirmar selección con Enter o Espacio
                if (this.input.isKeyJustPressed('Enter') || this.input.isKeyJustPressed('Space')) {
                    if (this.pauseMenuIndex === 0) {
                        // Reanudar: volver a playing
                        // UI: subpágina Guía dentro de pausa
                        this.pauseView = 'menu'; // Resetear a la vista de menú al salir de pausa
                        this.state = 'playing';
                    } else if (this.pauseMenuIndex === 1) {
                        // Reiniciar nivel: recargar el nivel actual (igual que la tecla R)
                        // UI: subpágina Guía dentro de pausa
                        this.pauseView = 'menu'; // Resetear a la vista de menú al reiniciar
                        this.loadLevelByIndex(this.currentLevelIndex);
                        this.state = 'playing';
                    } else if (this.pauseMenuIndex === 2) {
                        // Volver al menú principal: resetear todo
                        // === PAUSA DE SONIDO: sfxNight ===
                        // Se pausa cuando se vuelve al menú principal desde el menú de pausa
                        if (isNightPlaying && sfxNight) {
                            sfxNight.pause();
                            sfxNight.currentTime = 0;
                            isNightPlaying = false;
                        }
                        // UI: subpágina Guía dentro de pausa
                        this.pauseView = 'menu'; // Resetear a la vista de menú al volver al menú principal
                        this.totalDeaths = 0;
                        this.totalEnemiesDefeated = 0;
                        this.totalChipsCollected = 0;
                        this.maxComboAchieved = 0;
                        // Reinicio completo: volver al menú principal
                        this.state = 'mainMenu';
                        this.mainMenuIndex = 0;
                        this.characterSelectIndex = 0; // Resetear selección de personaje
                        this.showControls = false;
                        this.difficultySelectIndex = 0;
                        this.difficulty = 'NORMAL';
                        this.introShown = false; // Resetear para que se muestre la entrada de nuevo
                        this.player = null;
                        this.currentLevelIndex = 0;
                        this.levelCompleted = false;
                        this.levelCompleted100Percent = false;
                        this.allLevelsCompleted = false;
                        this.bossDefeated = false;
                    } else if (this.pauseMenuIndex === 3) {
                        // UI: subpágina Guía dentro de pausa
                        // Guía del juego: cambiar a la vista de guía
                        this.pauseView = 'guide';
                    }
                }
                
                // También permitir Esc para reanudar desde el menú de pausa
                if (this.input.isKeyJustPressed('Escape')) {
                    this.pauseView = 'menu'; // Resetear a la vista de menú al salir de pausa
                    this.state = 'playing';
                }
            } else if (this.pauseView === 'guide') {
                // Vista de guía: solo permitir volver al menú o salir de pausa
                // Esc: salir completamente de pausa (volver al juego)
                if (this.input.isKeyJustPressed('Escape')) {
                    this.pauseView = 'menu'; // Resetear a la vista de menú
                    this.state = 'playing';
                }
                // Backspace o B: volver al menú de pausa sin salir de pausa
                if (this.input.isKeyJustPressed('Backspace') || this.input.isKeyJustPressed('KeyB')) {
                    // UI: subpágina Guía dentro de pausa
                    this.pauseView = 'menu'; // Volver al menú de pausa
                }
            }
            
            this.input.clearPressedKeys();
            // FREEZE FIX: Para paused, es correcto no actualizar entidades, pero asegurar running = true
            // para que draw() se ejecute y muestre el menú de pausa
            this.running = true;
            // NOTA: El return aquí es correcto porque no queremos actualizar entidades durante pausa
            // El gameLoop llama a draw() después de update(), así que el menú de pausa se dibujará
            return;
        }

        // UI: ayuda in‑game con H
        // Manejar tecla H para mostrar/ocultar ayuda in-game (solo en estado playing)
        if (this.state === 'playing' && !this.isGameOver && !this.levelCompleted && !this.allLevelsCompleted) {
            if (this.input.isKeyJustPressed('KeyH')) {
                this.showIngameHelp = !this.showIngameHelp;
            }
        } else {
            // Manejar tecla H para mostrar/ocultar ayuda overlay (solo si no está en playing, game over o nivel completado)
            if (!this.isGameOver && !this.levelCompleted && !this.allLevelsCompleted) {
                if (this.input.isKeyJustPressed('KeyH')) {
                    this.showHelp = !this.showHelp;
                }
            }
        }

        // Si el overlay de ayuda está activo, pausar la actualización del juego
        // FIX BLOQUEO CONGELAMIENTO: Solo pausar si NO estamos en estado playing (para evitar bloqueos)
        // Durante playing, el overlay de ayuda in-game se maneja diferente (showIngameHelp)
        // BUG FOUND: showHelp puede causar return temprano que bloquea toda la actualización
        // CAUSA: Si showHelp se pone en true durante playing, este return bloquea todo el update
        // FIX FREEZE NIVEL 1: Asegurar que showHelp nunca bloquee durante playing
        if (this.showHelp && this.state !== 'playing') {
            this.running = true; // FREEZE FIX: Asegurar running para que se dibuje
            this.input.clearPressedKeys();
            // FREEZE FIX: NO hacer return - el draw() debe ejecutarse para mostrar ayuda
        }
        // FIX FREEZE NIVEL 1: Asegurar que showHelp nunca esté activo durante playing
        // Si por alguna razón showHelp está en true durante playing, forzarlo a false
        if (this.state === 'playing' && this.showHelp) {
            this.showHelp = false;
        }

        // ============================================
        // FREEZE FIX: Manejar estado gameOver de forma segura
        // ============================================
        // ANTES: Múltiples returns que podían dejar el juego sin actualizar
        // AHORA: Procesar input y continuar sin hacer return
        if (this.state === 'gameOver') {
            // Asegurar consistencia: si isGameOver está en false, corregirlo
            if (!this.isGameOver) {
                console.log('[STATE] Corrigiendo isGameOver a true (estado gameOver)');
                this.isGameOver = true;
            }
            
            if (this.input.isKeyJustPressed('KeyR')) {
                // R en gameOver: reiniciar nivel MANTENIENDO el personaje seleccionado
                console.log('[STATE] gameOver → reiniciar nivel (tecla R) - Personaje:', this.selectedCharacter);
                // Limpiar flags de game over
                this.isGameOver = false;
                this.levelCompleted = false;
                this.levelCompleted100Percent = false;
                this.state = 'playing';
                this.running = true;
                // Limpiar efectos temporales
                this.projectiles = [];
                this.floatingTexts = [];
                // Recargar el nivel actual manteniendo el personaje
                this.loadLevelByIndex(this.currentLevelIndex);
                this.input.clearPressedKeys();
                // FREEZE FIX: NO hacer return aquí, dejar que el frame actual termine
            }
            // FIX BLOQUEO ESTADO: Permitir volver al menú con Esc o H desde gameOver (reset completo)
            else if (this.input.isKeyJustPressed('Escape') || this.input.isKeyJustPressed('KeyH')) {
                console.log('[STATE] gameOver → characterSelect (tecla Esc/H)');
                this.reset();
                this.input.clearPressedKeys();
                // FREEZE FIX: NO hacer return aquí
            }
            this.input.clearPressedKeys();
            // FREEZE FIX: NO hacer return - el draw() debe ejecutarse para mostrar gameOver
        }
        
        // FIX BLOQUEO ESTADO: Si isGameOver está en true pero el estado no es 'gameOver', corregirlo
        // Esto puede ocurrir si hay una inconsistencia, pero solo si estamos en 'playing'
        if (this.isGameOver && this.state === 'playing') {
            console.log('[STATE] Inconsistencia detectada: isGameOver=true pero state=playing → cambiando a gameOver');
            this.state = 'gameOver';
            this.input.clearPressedKeys();
            // FREEZE FIX: NO hacer return - continuar para que draw() muestre el cambio
        }

        // FIX BLOQUEO ESTADO: Manejar transiciones de nivel completado correctamente
        // ANTES (causa potencial de freeze):
        // - El return temprano bloqueaba TODA la actualización del juego si levelCompleted estaba en true
        // - Esto causaba congelamiento porque el jugador/enemigos/proyectiles no se actualizaban
        // - El juego se quedaba "vivo pero congelado" durante la transición
        //
        // DESPUÉS (FIX FREEZE NIVEL 1 – ESTADO/UPDATE):
        // - Durante 'playing', SIEMPRE permitir actualización del juego
        // - Solo procesar input de transición si levelCompleted está en true
        // - NO hacer return temprano que bloquee la actualización del juego
        // - El juego debe seguir actualizándose durante la transición visual para mantener animaciones
        if (this.state === 'playing' && (this.levelCompleted || this.allLevelsCompleted)) {
            // Procesar input de transición solo si NO estamos en transición activa
            if (!this.levelTransitionActive) {
                // FIX: Usar isKeyPressed para detectar teclas de forma más confiable
                // También usar un flag para evitar procesar múltiples veces
                const pressedN = this.input.isKeyPressed('KeyN');
                const pressedR = this.input.isKeyPressed('KeyR');
                
                // Solo procesar si la tecla no estaba presionada en el frame anterior
                if (pressedN && !this._lastNPressed) {
                    console.log('[LEVEL] Tecla N presionada - allLevelsCompleted:', this.allLevelsCompleted, 'currentLevel:', this.currentLevelIndex);
                    
                    if (this.allLevelsCompleted) {
                        // Reiniciar nivel 1
                        console.log('[LEVEL] N → Reiniciando desde nivel 1');
                        this.loadLevelByIndex(0);
                        this.levelCompleted = false;
                        this.allLevelsCompleted = false;
                        this.isGameOver = false;
                        this.state = 'playing';
                        this.running = true; // FREEZE FIX
                    } else if (this.currentLevelIndex < this.levels.length - 1) {
                        // Siguiente nivel
                        const nextLevelIndex = this.currentLevelIndex + 1;
                        console.log('[LEVEL] N → Cargando siguiente nivel:', nextLevelIndex);
                        this.loadLevelByIndex(nextLevelIndex);
                        this.levelCompleted = false;
                        this.isGameOver = false;
                        this.state = 'playing';
                        this.running = true; // FREEZE FIX
                    } else {
                        // Último nivel completado → pantalla final
                        console.log('[LEVEL] N → Pantalla final (gameCompleted)');
                        this.allLevelsCompleted = true;
                        this.levelCompleted = false;
                        this.isGameOver = false;
                        this.state = 'gameCompleted';
                        this.running = true; // FREEZE FIX
                    }
                } else if (pressedR && !this._lastRPressed) {
                    console.log('[LEVEL] Tecla R presionada durante levelCompleted');
                    
                    if (this.allLevelsCompleted) {
                        // Reiniciar nivel 1
                        console.log('[LEVEL] R → Reiniciando desde nivel 1');
                        this.loadLevelByIndex(0);
                        this.levelCompleted = false;
                        this.allLevelsCompleted = false;
                        this.isGameOver = false;
                        this.state = 'playing';
                        this.running = true; // FREEZE FIX
                    } else {
                        console.log('[LEVEL] R → Reiniciando nivel actual');
                        this.reset();
                    }
                }
                // Guardar estado de teclas para el siguiente frame
                this._lastNPressed = pressedN;
                this._lastRPressed = pressedR;
            }
            // CRÍTICO FREEZE FIX: NO hacer return aquí - permitir que el juego se actualice
        } else {
            // Resetear flags cuando no estamos en levelCompleted
            this._lastNPressed = false;
            this._lastRPressed = false;
        }

        // FIX BLOQUEO ESTADO: Solo actualizar jugador si existe y estamos en estado playing sin bloqueos
        // ANTES (causa potencial de freeze):
        // - La verificación de levelCompleted bloqueaba la actualización del jugador
        // - Si levelCompleted se ponía en true, el jugador dejaba de actualizarse completamente
        //
        // DESPUÉS (FIX FREEZE NIVEL 1 – ESTADO/UPDATE):
        // - Durante 'playing', SIEMPRE actualizar el jugador si existe
        // - Solo bloquear movimiento del jugador durante transición activa o nivel completado
        // - Permitir actualización visual/animation incluso durante transición
        // CRÍTICO: El jugador debe actualizarse siempre durante 'playing' para evitar congelamiento
        if (this.state === 'playing' && this.player && !this.isGameOver) {
            // Durante transición activa o nivel completado, solo actualizar visualmente pero no permitir movimiento
            const allowMovement = !this.levelTransitionActive && !this.levelCompleted && !this.allLevelsCompleted;
            
            // CRÍTICO FREEZE FIX: Bloquear input durante levelCompleted pero permitir actualización visual
            // Crear un input temporal bloqueado si no se permite movimiento
            let inputToUse = this.input;
            if (!allowMovement) {
                // Crear un objeto input bloqueado temporalmente
                // El jugador seguirá actualizándose visualmente pero no responderá a teclas
                const blockedInput = {
                    isKeyPressed: () => false,
                    isKeyJustPressed: () => false,
                    isShooting: () => false,
                    isMovingLeft: () => false,
                    isMovingRight: () => false,
                    isJumping: () => false,
                    isMovingDown: () => false,
                    clearPressedKeys: () => {}
                };
                inputToUse = blockedInput;
            }
            
            // LEVEL INTRO: código eliminado (revertido)
            // Guardar estado anterior antes de actualizar
            const wasInAir = !this.player.prevOnGround;
            const prevVy = this.player.prevVy;
            
            this.player.update(deltaTime, inputToUse, this.gravity, this.groundY);
            this.resolvePlatformCollisions();
        
            // Detectar aterrizaje después de resolver colisiones
            // (onGround puede cambiar en resolvePlatformCollisions)
            if (wasInAir && this.player.onGround && prevVy > 0) {
                // Aterrizó desde el aire con velocidad hacia abajo
                const feetX = this.player.x + this.player.width / 2;
                const feetY = this.player.y + this.player.height;
                this.createLandingDust(feetX, feetY, prevVy);
            }

            // Actualizar cámara para seguir al jugador
            const targetCameraX = this.player.x - this.width / 3;
            this.cameraX = Math.max(0, Math.min(targetCameraX, LEVEL_WIDTH - this.width));
        }

        // === Parallax cielo ===
        // Las estrellas y la luna ahora usan parallax basado en cameraX
        // No se mueven automáticamente, el parallax se aplica al dibujar
        
        // === Bats decorativos ===
        // FIX MURCIÉLAGOS PILLADOS: Actualizar murciélagos SIEMPRE durante playing (no solo cuando no hay transición)
        // Los murciélagos deben moverse independientemente del estado del nivel
        // FIX: Escalar velocidad con deltaTime para movimiento consistente
        // deltaTime está en ms, convertir a factor de frame (asumiendo 60fps = 16.67ms)
        const batDtFactor = deltaTime / 16.67;
        for (const bat of bats) {
            // Movimiento horizontal con deltaTime
            bat.x += bat.speed * batDtFactor;
            
            // Wrapping: si sale por un lado, reaparece por el otro con nueva altura
            if (bat.x < 0) {
                bat.x = LEVEL_WIDTH;
                bat.baseY = 80 + Math.random() * 100;
            } else if (bat.x > LEVEL_WIDTH) {
                bat.x = 0;
                bat.baseY = 80 + Math.random() * 100;
            }
            
            // Actualizar fase del movimiento senoidal con deltaTime
            bat.sinePhase += BAT_SINE_SPEED * batDtFactor;
            if (bat.sinePhase > Math.PI * 2) {
                bat.sinePhase -= Math.PI * 2;
            }
        }

        // FIX BLOQUEO ESTADO: Solo permitir disparo si estamos en estado playing sin bloqueos
        // FIX BLOQUEO CONGELAMIENTO: Asegurar que no haya condiciones que bloqueen la actualización
        // BUG FOUND: showHelp estaba bloqueando el disparo, causando congelamiento aparente
        // CAUSA: Si showHelp se pone en true durante playing, el jugador no puede disparar
        // FIX FREEZE NIVEL 1: Eliminar verificación de showHelp aquí - showHelp solo afecta a overlay de ayuda
        if (this.state === 'playing' && !this.levelTransitionActive && this.player && !this.isGameOver && !this.levelCompleted && !this.allLevelsCompleted) {
            if (this.input.isShooting()) {
                const projectileOrArray = this.player.tryShoot();
                if (projectileOrArray) {
                    // SISTEMA DE ARMAS: doubleShot retorna un array de proyectiles
                    if (Array.isArray(projectileOrArray)) {
                        this.projectiles.push(...projectileOrArray);
                    } else {
                        this.projectiles.push(projectileOrArray);
                    }
                    // Crear partículas de disparo
                    const muzzleX = this.player.facingDirection === 1 
                        ? this.player.x + this.player.width 
                        : this.player.x;
                    const muzzleY = this.player.y + this.player.height / 2;
                    this.createMuzzleParticles(muzzleX, muzzleY, this.player.facingDirection);
                    
                    // FX: mini destellos de disparo - añadir efecto visual de destello
                    this.shotEffects.push({
                        x: muzzleX,
                        y: muzzleY,
                        radius: 6,
                        life: 100,
                        maxLife: 100,
                        type: 'muzzle'
                    });
                }
            }
        }

        this.input.clearPressedKeys();

        // FIX BLOQUEO ESTADO: Actualizar entidades del juego durante 'playing'
        // ANTES (causa potencial de freeze):
        // - La verificación de levelCompleted bloqueaba TODA la actualización de entidades
        // - Si levelCompleted se ponía en true, enemigos/proyectiles/partículas dejaban de actualizarse
        // - Esto causaba congelamiento visual durante la transición
        //
        // DESPUÉS (FIX FREEZE NIVEL 1 – ESTADO/UPDATE):
        // - Durante 'playing', SIEMPRE actualizar entidades visuales (proyectiles, enemigos, partículas)
        // - Solo bloquear colisiones y lógica de juego durante levelCompleted
        // - Las entidades deben seguir actualizándose durante la transición visual
        // CRÍTICO: Las entidades deben actualizarse siempre durante 'playing' para evitar congelamiento
        if (this.state === 'playing' && !this.isGameOver) {
            // CRÍTICO FREEZE FIX: Actualizar entidades visuales SIEMPRE durante 'playing'
            // Esto incluye proyectiles, enemigos, partículas, efectos visuales
            // Estas actualizaciones son necesarias para mantener animaciones durante transición
            
            // REFACTOR PASO 1: limpieza, helpers y constantes
            // Actualizar proyectiles
            this.projectiles.forEach(projectile => projectile.update(deltaTime));
            this.projectiles = this.projectiles.filter(p => p.active);

            // Actualizar enemigos
            this.enemies.forEach(enemy => {
                enemy.update(deltaTime, this.player, this.projectiles);
            });

            // DETALLE VISUAL: Actualizar timers de compresión de plataformas
            this.platforms.forEach(platform => platform.updateCompression(deltaTime));

            // Actualizar partículas, efectos visuales y entidades usando helpers
            this.updateParticles(deltaTime);
            this.updateVisualEffects(deltaTime);
            this.updateEntities(deltaTime);

            // CRÍTICO FREEZE FIX: Solo procesar colisiones y lógica de juego si NO estamos en transición
            // Durante levelCompleted, las entidades se actualizan visualmente pero no hay colisiones
            const allowGameplay = !this.levelTransitionActive && !this.levelCompleted && !this.allLevelsCompleted;
            
            if (allowGameplay) {
                this.handlePlayerEnemyCollisions();
                this.handleProjectileEnemyCollisions();
                this.handleProjectileCollectibleCollisions(); // Abrir master chips con disparos
                this.handleEnemyProjectilePlayerCollisions();
                this.handlePlayerPowerUpBoxCollisions();
                this.handlePlayerCollectibleCollisions();
                this.handlePlayerCheckpointCollisions();

                this.powerUpBoxes = this.powerUpBoxes.filter(box => box.active);

                if (this.checkPlayerGoalCollision()) {
                    // En el nivel 3, verificar que el boss esté derrotado
                    if (this.currentLevelIndex === 2 && !this.bossDefeated) {
                        // Mostrar mensaje indicando que debe derrotar al boss
                        this.bossMessageTimer = BOSS_MESSAGE_DISPLAY_TIME;
                    } else {
                        // MEJORA VISUAL PORTAL Y TRANSICIÓN: Iniciar transición cuando se completa el nivel
                        if (!this.levelTransitionActive && !this.levelCompleted) {
                            console.log('[LEVEL] Nivel', this.currentLevelIndex, 'completado - iniciando transición');
                            
                            this.levelCompleted = true;
                            // Guardar tiempo del nivel completado
                            if (this.levelTime > 0) {
                                this.levelTimes[this.currentLevelIndex] = this.levelTime;
                                console.log('[LEVEL] Tiempo guardado:', this.levelTime);
                            }
                            // Verificar si se completó al 100% (todos los chips recogidos)
                            this.levelCompleted100Percent = (this.collectedCount === this.totalChipsLevel && this.totalChipsLevel > 0);
                            console.log('[LEVEL] Completado al 100%:', this.levelCompleted100Percent, 'chips:', this.collectedCount, '/', this.totalChipsLevel);
                            
                            // Iniciar transición
                            this.levelTransitionActive = true;
                            this.levelTransitionTimer = 0;
                            this.levelTransitionPhase = 0;
                            
                            // Determinar nombre del siguiente nivel
                            if (this.currentLevelIndex < this.levels.length - 1) {
                                const nextLevelIndex = this.currentLevelIndex + 1;
                                if (nextLevelIndex === 1) {
                                    this.nextLevelName = 'Nivel 2 – Downtown';
                                } else if (nextLevelIndex === 2) {
                                    this.nextLevelName = 'Nivel 3 – Skyline';
                                } else {
                                    this.nextLevelName = `Nivel ${nextLevelIndex + 1}`;
                                }
                                console.log('[LEVEL] Siguiente nivel:', this.nextLevelName);
                            } else {
                                this.nextLevelName = 'Final';
                                console.log('[LEVEL] Último nivel completado - mostrando final');
                            }
                            
                            if (this.currentLevelIndex === this.levels.length - 1) {
                                this.allLevelsCompleted = true;
                                // FIX BLOQUEO ESTADO: Cambiar a estado gameCompleted cuando se completa el nivel 3 con boss derrotado
                                // Asegurar que el estado cambie correctamente
                                if (this.currentLevelIndex === 2 && this.bossDefeated) {
                                    console.log('[STATE] Todos los niveles completados → gameCompleted');
                                    this.state = 'gameCompleted';
                                    this.isGameOver = false; // FIX BLOQUEO ESTADO: Asegurar que isGameOver esté en false
                                    this.running = true; // FREEZE FIX: Asegurar running
                                }
                            }
                        }
                    }
                }
            }
        }
        
        // Actualizar timer del mensaje del boss
        if (this.bossMessageTimer > 0) {
            this.bossMessageTimer -= deltaTime;
            if (this.bossMessageTimer < 0) {
                this.bossMessageTimer = 0;
            }
        }
        
        // ============================================
        // VERIFICACIÓN FREEZE NIVEL 1 - ESTADO/UPDATE
        // ============================================
        // En Nivel 1, mientras se juega:
        // - state permanece en 'playing' (o estado activo equivalente)
        // - Game.update() siempre se ejecuta en cada frame durante 'playing'
        // - No hay ningún return temprano que corte la lógica del jugador durante 'playing'
        // - gameLoop sigue llamando a update() y draw() sin interrupción
        // - Las entidades (jugador, enemigos, proyectiles, partículas) se actualizan siempre durante 'playing'
        // - Solo se bloquea el input y las colisiones durante levelCompleted, pero las actualizaciones visuales continúan
        // - El juego nunca se congela porque siempre hay actualización de entidades durante 'playing'
        // ============================================
    }

    // REFACTOR PASO 2: draw helpers, constantes y nombres
    /**
     * Dibuja el fondo del juego (cielo, estrellas, luna, murciélagos).
     * @private
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawBackground(context) {
        context.save();
        
        // Fondo cielo (cubrir todo el ancho visible del canvas)
        const skyGradient = context.createLinearGradient(0, 0, 0, this.height);
        skyGradient.addColorStop(0, '#050816'); // mas oscuro arriba
        skyGradient.addColorStop(1, '#060b1e'); // algo mas claro abajo
        context.fillStyle = skyGradient;
        context.fillRect(0, 0, this.width, this.height);
        
        // Aplicar parallax suave al cielo (muy lento)
        const skyParallaxOffset = this.cameraX * SKY_PARALLAX_FACTOR;
        
        // Estrellas (solo las visibles en el canvas)
        context.fillStyle = '#ffffff';
        for (const star of stars) {
            const starScreenX = star.x - skyParallaxOffset;
            // Wrapping: si sale por un lado, reaparece por el otro
            let adjustedX = starScreenX;
            while (adjustedX < -star.radius) adjustedX += LEVEL_WIDTH;
            while (adjustedX > this.width + star.radius) adjustedX -= LEVEL_WIDTH;
            
            if (adjustedX >= -star.radius && adjustedX <= this.width + star.radius) {
                context.beginPath();
                context.arc(adjustedX, star.y, star.radius, 0, Math.PI * 2);
                context.fill();
            }
        }
        
        // Luna (solo si es visible en el canvas)
        const moonScreenX = moonX - skyParallaxOffset;
        // Wrapping para la luna
        let adjustedMoonX = moonScreenX;
        while (adjustedMoonX < -moonRadius * 2) adjustedMoonX += LEVEL_WIDTH;
        while (adjustedMoonX > this.width + moonRadius * 2) adjustedMoonX -= LEVEL_WIDTH;
        
        if (adjustedMoonX >= -moonRadius * 2 && adjustedMoonX <= this.width + moonRadius * 2) {
            context.beginPath();
            context.fillStyle = '#f5f3c6';
            context.arc(adjustedMoonX, moonY, moonRadius, 0, Math.PI * 2);
            context.fill();
        }
        
        // === Bats decorativos ===
        // POLISH: murciélagos de fondo más visibles
        // Dibujar murciélagos decorativos (después del cielo, antes de las plataformas)
        context.fillStyle = `rgba(${COLOR_BAT_CYAN_R}, ${COLOR_BAT_CYAN_G}, ${COLOR_BAT_CYAN_B}, ${COLOR_BAT_CYAN_A})`;
        for (const bat of bats) {
            const batScreenX = bat.x - this.cameraX * SKY_PARALLAX_FACTOR; // Parallax similar al cielo
            // Wrapping para el dibujo
            let adjustedBatX = batScreenX;
            while (adjustedBatX < -DRAW_BAT_WRAP_MARGIN) adjustedBatX += LEVEL_WIDTH;
            while (adjustedBatX > this.width + DRAW_BAT_WRAP_MARGIN) adjustedBatX -= LEVEL_WIDTH;
            
            // Calcular posición Y con movimiento senoidal
            const batY = bat.baseY + Math.sin(bat.sinePhase) * BAT_SINE_AMPLITUDE;
            
            // Solo dibujar si está visible en pantalla
            if (adjustedBatX >= -DRAW_BAT_WRAP_MARGIN && adjustedBatX <= this.width + DRAW_BAT_WRAP_MARGIN && batY >= 0 && batY <= this.height) {
                // Dibujar murciélago simple (forma de V con dos alas)
                const wingSize = DRAW_BAT_WING_SIZE;
                const bodySize = DRAW_BAT_BODY_SIZE;
                
                // Cuerpo pequeño
                context.fillRect(adjustedBatX - bodySize / 2, batY - bodySize / 2, bodySize, bodySize);
                
                // Ala izquierda (V)
                context.beginPath();
                context.moveTo(adjustedBatX, batY);
                context.lineTo(adjustedBatX - wingSize, batY - wingSize);
                context.lineTo(adjustedBatX - wingSize * 0.7, batY);
                context.closePath();
                context.fill();
                
                // Ala derecha (V)
                context.beginPath();
                context.moveTo(adjustedBatX, batY);
                context.lineTo(adjustedBatX + wingSize, batY - wingSize);
                context.lineTo(adjustedBatX + wingSize * 0.7, batY);
                context.closePath();
                context.fill();
            }
        }
        
        context.restore();
    }

    /**
     * Dibuja las plataformas y el suelo del nivel.
     * @private
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawPlatforms(context) {
        // Dibujar línea del suelo
        context.strokeStyle = COLORS.GROUND_LINE;
        context.lineWidth = DRAW_GROUND_LINE_WIDTH;
        context.beginPath();
        context.moveTo(0, this.groundY);
        context.lineTo(LEVEL_WIDTH, this.groundY);
        context.stroke();

        // Dibujar elementos del juego
        this.platforms.forEach(platform => platform.draw(context, this.currentLevelIndex));
    }

    /**
     * Dibuja las entidades del juego (coleccionables, checkpoints, NPCs, portal).
     * @private
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawEntities(context) {
        // MEJORA VISUAL PORTAL Y TRANSICIÓN: Dibujar portal neón elegante
        if (this.goalArea) {
            this.drawNeonPortal(context);
            
            // Mostrar mensaje si el boss no está derrotado (nivel 3)
            if (this.currentLevelIndex === 2 && !this.bossDefeated && this.bossMessageTimer > 0) {
                const messageY = this.goalArea.y + DRAW_BOSS_MESSAGE_Y_OFFSET;
                const alpha = Math.min(this.bossMessageTimer / DRAW_BOSS_MESSAGE_FADE_DURATION, 1); // Fade in/out
                context.fillStyle = `rgba(${COLOR_BOSS_MESSAGE_R}, ${COLOR_BOSS_MESSAGE_G}, ${COLOR_BOSS_MESSAGE_B}, ${alpha})`;
                context.font = `bold ${FONT_SIZE_BOSS_MESSAGE}px ${FONT_FAMILY_DEFAULT}`;
                context.textAlign = 'center';
                context.fillText('¡Derrota al boss para completar el nivel!', this.goalArea.x + this.goalArea.width / 2, messageY);
            }
        }

        // Dibujar coleccionables (el contexto ya está trasladado, pasar cameraX solo para culling)
        this.collectibles.forEach(collectible => collectible.draw(context, this.cameraX));
        
        // Dibujar checkpoints (el contexto ya está trasladado, pasar cameraX solo para culling)
        this.checkpoints.forEach(checkpoint => checkpoint.draw(context, this.cameraX));
        
        // Dibujar cajas de power-up con tiempo para animaciones
        this.powerUpBoxes.forEach(box => box.draw(context, this.gameTime));
    }

    /**
     * Dibuja los enemigos del nivel.
     * @private
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawEnemies(context) {
        this.enemies.forEach(enemy => enemy.draw(context));
    }

    /**
     * Dibuja el jugador y sus efectos visuales.
     * @private
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawPlayer(context) {
        if (this.player) {
            this.player.draw(context);
        }
    }

    /**
     * Dibuja los proyectiles y efectos de disparo.
     * @private
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawProjectiles(context) {
        this.projectiles.forEach(projectile => projectile.draw(context));
        
        // FX: mini destellos de disparo - dibujar efectos visuales
        this.shotEffects.forEach(effect => {
            const alpha = effect.life / effect.maxLife;
            context.save();
            context.globalAlpha = alpha;
            
            if (effect.type === 'muzzle') {
                // Destello de boca del arma - color cian neón
                context.fillStyle = COLOR_MUZZLE_FLASH;
                context.beginPath();
                context.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
                context.fill();
            } else if (effect.type === 'hit') {
                // Destello de impacto - color blanco/amarillo con contorno
                context.strokeStyle = COLOR_HIT_FLASH_STROKE;
                context.fillStyle = COLOR_HIT_FLASH_FILL;
                context.lineWidth = DRAW_HIT_FLASH_LINE_WIDTH;
                context.beginPath();
                context.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
                context.fill();
                context.stroke();
            }
            
            context.restore();
        });
    }

    /**
     * Dibuja todas las partículas del juego.
     * @private
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawParticles(context) {
        // Dibujar anillos expansivos de power-ups (antes del jugador)
        this.powerUpRings.forEach(ring => ring.draw(context));
        
        // Dibujar partículas de power-ups (antes del jugador)
        this.pickupParticles.forEach(particle => particle.draw(context));
        
        // Dibujar partículas especiales de power-ups (antes del jugador)
        this.powerUpParticles.forEach(particle => particle.draw(context));
        
        // Dibujar partículas normales
        this.particles.forEach(particle => particle.draw(context));
        
        // Dibujar partículas de impacto de escudo (antes del jugador)
        this.shieldHitParticles.forEach(particle => particle.draw(context));
        
        // Dibujar partículas de polvo (antes del jugador para que queden por debajo)
        this.dustParticles.forEach(dust => {
            context.save();
            context.globalAlpha = dust.alpha;
            context.fillStyle = dust.color;
            context.fillRect(dust.x - dust.size / 2, dust.y - dust.size / 2, dust.size, dust.size);
            context.restore();
        });
        
        // Dibujar partículas de chips
        this.chipParticles.forEach(particle => particle.draw(context));
        
        // Dibujar efectos flash de chips
        if (this.chipFlashEffects) {
            this.chipFlashEffects.forEach(flash => {
                context.save();
                context.globalAlpha = flash.alpha;
                const flashGradient = context.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, flash.radius);
                const r = parseInt(flash.color.slice(1, 3), 16);
                const g = parseInt(flash.color.slice(3, 5), 16);
                const b = parseInt(flash.color.slice(5, 7), 16);
                flashGradient.addColorStop(DRAW_FLASH_GRADIENT_STOP_0, `rgba(${r}, ${g}, ${b}, ${DRAW_FLASH_GRADIENT_ALPHA_0})`);
                flashGradient.addColorStop(DRAW_FLASH_GRADIENT_STOP_1, `rgba(${r}, ${g}, ${b}, ${DRAW_FLASH_GRADIENT_ALPHA_1})`);
                flashGradient.addColorStop(DRAW_FLASH_GRADIENT_STOP_2, `rgba(${r}, ${g}, ${b}, ${DRAW_FLASH_GRADIENT_ALPHA_2})`);
                context.fillStyle = flashGradient;
                context.beginPath();
                context.arc(flash.x, flash.y, flash.radius, 0, Math.PI * 2);
                context.fill();
                context.restore();
            });
        }
        
        // Dibujar efectos flash de power-ups
        if (this.powerUpFlashEffects) {
            this.powerUpFlashEffects.forEach(flash => {
                context.save();
                context.globalAlpha = flash.alpha;
                const flashGradient = context.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, flash.radius);
                const r = parseInt(flash.color.slice(1, 3), 16);
                const g = parseInt(flash.color.slice(3, 5), 16);
                const b = parseInt(flash.color.slice(5, 7), 16);
                flashGradient.addColorStop(DRAW_FLASH_GRADIENT_STOP_0, `rgba(${r}, ${g}, ${b}, ${DRAW_FLASH_GRADIENT_ALPHA_0})`);
                flashGradient.addColorStop(DRAW_FLASH_GRADIENT_STOP_1, `rgba(${r}, ${g}, ${b}, ${DRAW_FLASH_GRADIENT_ALPHA_1})`);
                flashGradient.addColorStop(DRAW_FLASH_GRADIENT_STOP_2, `rgba(${r}, ${g}, ${b}, ${DRAW_FLASH_GRADIENT_ALPHA_2})`);
                context.fillStyle = flashGradient;
                context.beginPath();
                context.arc(flash.x, flash.y, flash.radius, 0, Math.PI * 2);
                context.fill();
                context.restore();
            });
        }
    }

    /**
     * Dibuja la UI del juego (HUD, textos flotantes, overlays, mensajes).
     * @private
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawUI(context) {
        // FX: feedback de daño HUD - Dibujar textos flotantes
        this.floatingTexts.forEach(text => {
            const alpha = text.life / text.maxLife;
            context.save();
            context.globalAlpha = alpha;
            context.fillStyle = text.color;
            context.font = `${FONT_SIZE_FLOATING_TEXT}px ${FONT_FAMILY_DEFAULT}`;
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            // Convertir coordenadas del mundo a pantalla (la cámara se aplica con translate(-cameraX + shakeX, shakeY))
            const screenX = text.x - this.cameraX + this.cameraShakeX;
            const screenY = text.y + this.cameraShakeY;
            context.fillText(text.value.toString(), screenX, screenY);
            context.restore();
        });
        
        // Dibujar flash rojo de daño (overlay sobre todo el canvas)
        if (this.damageFlashTimer > 0) {
            const flashAlpha = (this.damageFlashTimer / this.damageFlashDuration) * DRAW_DAMAGE_FLASH_MAX_ALPHA;
            context.fillStyle = `rgba(${COLOR_DAMAGE_FLASH_R}, ${COLOR_DAMAGE_FLASH_G}, ${COLOR_DAMAGE_FLASH_B}, ${flashAlpha})`;
            context.fillRect(0, 0, this.width, this.height);
        }
        
        // Dibujar neblina baja (franja suave en la parte inferior)
        const fogHeight = DRAW_FOG_HEIGHT;
        const fogGradient = context.createLinearGradient(0, this.height - fogHeight, 0, this.height);
        fogGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        fogGradient.addColorStop(DRAW_FOG_GRADIENT_STOP_1, `rgba(0, 0, 0, ${DRAW_FOG_GRADIENT_ALPHA_1})`);
        fogGradient.addColorStop(1, `rgba(0, 0, 0, ${DRAW_FOG_GRADIENT_ALPHA_2})`);
        context.fillStyle = fogGradient;
        context.fillRect(0, this.height - fogHeight, this.width, fogHeight);
        
        // Dibujar texto de combo si está activo (antes del HUD para que esté encima)
        if (this.player && this.comboCount >= DRAW_COMBO_THRESHOLD && this.comboDisplayTimer > 0) {
            const comboAlpha = Math.min(1, this.comboDisplayTimer / DRAW_COMBO_FADE_DURATION); // Fade out rápido al final
            const comboScale = 1 + (1 - comboAlpha) * DRAW_COMBO_SCALE_FACTOR; // Escala ligeramente al desaparecer
            
            const comboX = this.player.x - this.cameraX + this.player.width / 2;
            const comboY = this.player.y + DRAW_COMBO_Y_OFFSET;
            
            // Solo dibujar si está en pantalla
            if (comboX >= 0 && comboX <= CANVAS_WIDTH && comboY >= 0 && comboY <= CANVAS_HEIGHT) {
                context.save();
                context.translate(comboX, comboY);
                context.scale(comboScale, comboScale);
                
                const comboText = `Combo x${this.comboCount}`;
                context.font = `bold ${FONT_SIZE_COMBO}px ${FONT_FAMILY_DEFAULT}`;
                context.textAlign = 'center';
                context.textBaseline = 'middle';
                
                // Sombra
                context.fillStyle = `rgba(0, 0, 0, ${comboAlpha * DRAW_COMBO_SHADOW_ALPHA})`;
                context.fillText(comboText, DRAW_COMBO_SHADOW_OFFSET, DRAW_COMBO_SHADOW_OFFSET);
                
                // Texto principal con color según combo
                let comboColor = COLOR_COMBO_YELLOW; // Amarillo para combo x2-x3
                if (this.comboCount >= DRAW_COMBO_HIGH_THRESHOLD) {
                    comboColor = COLOR_COMBO_MAGENTA; // Magenta para combo alto
                } else if (this.comboCount >= DRAW_COMBO_MEDIUM_THRESHOLD) {
                    comboColor = COLOR_COMBO_ORANGE; // Naranja para combo medio-alto
                }
                
                context.fillStyle = comboColor;
                context.globalAlpha = comboAlpha;
                context.fillText(comboText, 0, 0);
                
                context.restore();
            }
        }
        
        // Dibujar HUD y mensajes en posición fija (no afectados por cámara)
        this.drawHUD(context);

        // UI: ayuda in‑game con H
        // Dibujar ayuda in-game si está activa (solo en estado playing)
        if (this.state === 'playing' && this.showIngameHelp) {
            this.drawIngameHelp(context);
        }

        // Dibujar overlay de ayuda si está activo
        if (this.showHelp) {
            this.drawHelpOverlay(context);
        }

        // MEJORA VISUAL PORTAL Y TRANSICIÓN: Mostrar transición de nivel
        if (this.levelTransitionActive) {
            this.drawLevelTransition(context);
        } else if (this.levelCompleted || this.allLevelsCompleted) {
            context.fillStyle = COLORS.MSG_OVERLAY;
            context.fillRect(0, 0, this.width, this.height);

            if (this.allLevelsCompleted) {
                context.fillStyle = COLORS.MSG_ALL_COMPLETE;
                context.font = `bold ${FONT_SIZE_LEVEL_COMPLETE_TITLE}px ${FONT_FAMILY_DEFAULT}`;
                context.textAlign = 'center';
                context.textBaseline = 'middle';
                context.fillText('¡TODOS LOS NIVELES', this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_TITLE_Y_OFFSET_1);
                context.fillText('COMPLETADOS!', this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_TITLE_Y_OFFSET_2);

                context.font = `${FONT_SIZE_LEVEL_COMPLETE_SUBTITLE}px ${FONT_FAMILY_DEFAULT}`;
                context.fillStyle = COLORS.MSG_TEXT_PRIMARY;
                context.fillText('Has completado la trilogía', this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_SUBTITLE_Y_OFFSET);

                context.fillStyle = COLORS.MSG_TEXT_SECONDARY;
                context.font = `${FONT_SIZE_LEVEL_COMPLETE_HINT}px ${FONT_FAMILY_DEFAULT}`;
                context.fillText('Pulsa N o R para reiniciar', this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_2);
            } else {
                // Mensaje especial si se completó al 100%
                if (this.levelCompleted100Percent) {
                    context.fillStyle = COLORS.GOAL_FILL_GOLDEN; // Dorado para 100%
                    context.font = `bold ${FONT_SIZE_LEVEL_COMPLETE_TITLE}px ${FONT_FAMILY_DEFAULT}`;
                    context.textAlign = 'center';
                    context.textBaseline = 'middle';
                    context.fillText('NIVEL COMPLETADO', this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_TITLE_Y_OFFSET_1);
                    context.fillText('AL 100%', this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_TITLE_Y_OFFSET_2);

                    context.font = `${FONT_SIZE_LEVEL_COMPLETE_SUBTITLE}px ${FONT_FAMILY_DEFAULT}`;
                    context.fillStyle = COLORS.MSG_TEXT_PRIMARY;
                    context.fillText(`${this.currentLevelData.name} completado`, this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_SUBTITLE_Y_OFFSET);
                    context.fillText(`¡Recogiste todos los chips! (${this.collectedCount}/${this.totalChipsLevel})`, this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_100_1);

                    context.fillStyle = COLORS.MSG_TEXT_SECONDARY;
                    context.font = `${FONT_SIZE_LEVEL_COMPLETE_HINT}px ${FONT_FAMILY_DEFAULT}`;
                    if (this.currentLevelIndex < this.levels.length - 1) {
                        context.fillText('Pulsa N para continuar', this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_100_2);
                    } else {
                        context.fillText('Pulsa N para ver el final', this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_100_2);
                    }
                    context.fillStyle = COLORS.MSG_TEXT_PRIMARY;
                    context.font = `${FONT_SIZE_LEVEL_COMPLETE_HINT_SMALL}px ${FONT_FAMILY_DEFAULT}`;
                    context.fillText('Pulsa R para reiniciar', this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_100_3);
                } else {
                    context.fillStyle = COLORS.MSG_LEVEL_COMPLETE;
                    context.font = `bold ${FONT_SIZE_LEVEL_COMPLETE_TITLE}px ${FONT_FAMILY_DEFAULT}`;
                    context.textAlign = 'center';
                    context.textBaseline = 'middle';
                    context.fillText('NIVEL COMPLETADO', this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_TITLE_Y_OFFSET_3);

                    context.font = `${FONT_SIZE_LEVEL_COMPLETE_SUBTITLE}px ${FONT_FAMILY_DEFAULT}`;
                    context.fillStyle = COLORS.MSG_TEXT_PRIMARY;
                    context.fillText(`${this.currentLevelData.name} completado`, this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_SUBTITLE_Y_OFFSET);

                    context.fillStyle = COLORS.MSG_TEXT_SECONDARY;
                    context.font = `${FONT_SIZE_LEVEL_COMPLETE_HINT}px ${FONT_FAMILY_DEFAULT}`;
                    if (this.currentLevelIndex < this.levels.length - 1) {
                        context.fillText('Pulsa N para continuar', this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_1);
                    } else {
                        context.fillText('Pulsa N para ver el final', this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_1);
                    }
                    context.fillStyle = COLORS.MSG_TEXT_PRIMARY;
                    context.font = `${FONT_SIZE_LEVEL_COMPLETE_HINT_SMALL}px ${FONT_FAMILY_DEFAULT}`;
                    context.fillText('Pulsa R para reiniciar', this.width / 2, this.height / 2 + DRAW_LEVEL_COMPLETE_HINT_Y_OFFSET_100_4);
                }
            }
        }

        // FIX ESTADOS: Dibujar gameOver cuando state === 'gameOver' o isGameOver === true
        if (this.state === 'gameOver' || this.isGameOver) {
            context.fillStyle = COLORS.MSG_OVERLAY;
            context.fillRect(0, 0, this.width, this.height);

            context.fillStyle = COLORS.MSG_GAME_OVER;
            context.font = `bold ${FONT_SIZE_LEVEL_COMPLETE_TITLE}px ${FONT_FAMILY_DEFAULT}`;
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.fillText('GAME OVER', this.width / 2, this.height / 2 + DRAW_GAME_OVER_TITLE_Y_OFFSET);

            context.fillStyle = COLORS.MSG_TEXT_PRIMARY;
            context.font = `${FONT_SIZE_LEVEL_COMPLETE_SUBTITLE}px ${FONT_FAMILY_DEFAULT}`;
            context.fillText('Has perdido toda tu salud', this.width / 2, this.height / 2 + DRAW_GAME_OVER_SUBTITLE_Y_OFFSET);

            context.fillStyle = COLORS.MSG_TEXT_SECONDARY;
            context.font = `${FONT_SIZE_LEVEL_COMPLETE_HINT}px ${FONT_FAMILY_DEFAULT}`;
            context.fillText('Pulsa R para reiniciar o Esc/H para volver al menú', this.width / 2, this.height / 2 + DRAW_GAME_OVER_HINT_Y_OFFSET);
        }
    }

    /**
     * Dibuja un árbol mejorado usando formas básicas con copa escalonada y sombra.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del árbol
     * @param {number} y - Posición Y del suelo (base del árbol)
     * @param {number} size - Factor de escala (1.0 = tamaño normal)
     */
    drawTree(context, x, y, size) {
        const trunkWidth = 10 * size;
        const trunkHeight = 30 * size;
        const trunkX = x - trunkWidth / 2;
        const trunkY = y - trunkHeight;
        
        // Sombra en el suelo (rectángulo muy oscuro con baja opacidad)
        const shadowWidth = 20 * size;
        const shadowHeight = 8 * size;
        const shadowX = x - shadowWidth / 2;
        const shadowY = y - shadowHeight / 2;
        context.fillStyle = 'rgba(0, 0, 0, 0.3)';
        context.fillRect(shadowX, shadowY, shadowWidth, shadowHeight);
        
        // Tronco (verde muy oscuro con toque gris - paleta urbana nocturna)
        context.fillStyle = COLORS.VEGETATION_TRUNK;
        context.fillRect(trunkX, trunkY, trunkWidth, trunkHeight);
        context.strokeStyle = '#1a2a1a'; // Borde más oscuro
        context.lineWidth = 1.5;
        context.strokeRect(trunkX, trunkY, trunkWidth, trunkHeight);
        
        // Detalle del tronco (línea vertical central)
        context.strokeStyle = '#0f1f0f'; // Línea más oscura
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(x, trunkY);
        context.lineTo(x, trunkY + trunkHeight);
        context.stroke();
        
        // Copa del árbol: 3 bloques escalonados con esquinas suavizadas
        const crownBaseSize = 35 * size;
        const crownY = trunkY - crownBaseSize * 0.4;
        
        // Función auxiliar para dibujar rectángulo con esquinas redondeadas
        const drawRoundedRect = (ctx, x, y, width, height, radius) => {
            ctx.beginPath();
            ctx.moveTo(x + radius, y);
            ctx.lineTo(x + width - radius, y);
            ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
            ctx.lineTo(x + width, y + height - radius);
            ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
            ctx.lineTo(x + radius, y + height);
            ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
            ctx.lineTo(x, y + radius);
            ctx.quadraticCurveTo(x, y, x + radius, y);
            ctx.closePath();
        };
        
        // Capa inferior (más oscura y ancha) - verde muy oscuro con toque azulado
        const layer1Width = crownBaseSize;
        const layer1Height = 18 * size;
        const layer1X = x - layer1Width / 2;
        const layer1Y = crownY + 12 * size;
        context.fillStyle = COLORS.VEGETATION_FOLIAGE; // #1a2e1a
        drawRoundedRect(context, layer1X, layer1Y, layer1Width, layer1Height, 4 * size);
        context.fill();
        context.strokeStyle = '#0f1f0f'; // Borde más oscuro
        context.lineWidth = 1;
        context.stroke();
        
        // Capa media (verde oscuro)
        const layer2Width = crownBaseSize * 0.75;
        const layer2Height = 16 * size;
        const layer2X = x - layer2Width / 2;
        const layer2Y = crownY + 6 * size;
        context.fillStyle = '#1f3f1f'; // Verde oscuro ligeramente más claro
        drawRoundedRect(context, layer2X, layer2Y, layer2Width, layer2Height, 3 * size);
        context.fill();
        context.strokeStyle = '#1a2e1a'; // Borde igual a la capa inferior
        context.lineWidth = 1;
        context.stroke();
        
        // Capa superior (más clara y pequeña)
        const layer3Width = crownBaseSize * 0.5;
        const layer3Height = 14 * size;
        const layer3X = x - layer3Width / 2;
        const layer3Y = crownY;
        context.fillStyle = '#2f4f2f'; // Verde oscuro ligeramente más claro
        drawRoundedRect(context, layer3X, layer3Y, layer3Width, layer3Height, 2.5 * size);
        context.fill();
        context.strokeStyle = '#1f3f1f'; // Borde igual a la capa media
        context.lineWidth = 1;
        context.stroke();
    }

    /**
     * Dibuja un arbusto mejorado con base y rectángulos superiores desalineados para dar volumen.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del arbusto
     * @param {number} y - Posición Y del suelo (base del arbusto)
     * @param {number} width - Ancho del arbusto
     * @param {number} height - Altura del arbusto
     */
    drawBush(context, x, y, width, height) {
        // Base del arbusto (rectángulo bajo verde oscuro - paleta urbana nocturna)
        const baseHeight = height * 0.4;
        context.fillStyle = COLORS.VEGETATION_FOLIAGE; // #1a2e1a
        context.fillRect(x, y - baseHeight, width, baseHeight);
        context.strokeStyle = '#0f1f0f'; // Borde más oscuro
        context.lineWidth = 1;
        context.strokeRect(x, y - baseHeight, width, baseHeight);
        
        // Encima: 2-3 rectángulos más pequeños y claros, desalineados para dar volumen
        const topHeight = height * 0.7;
        const topY = y - height;
        
        // Rectángulo 1 (izquierda, más oscuro)
        const rect1Width = width * 0.35;
        const rect1Height = topHeight * 0.8;
        const rect1X = x + width * 0.1;
        const rect1Y = topY + (topHeight - rect1Height) * 0.3;
        context.fillStyle = '#1f3f1f'; // Verde oscuro ligeramente más claro
        context.fillRect(rect1X, rect1Y, rect1Width, rect1Height);
        context.strokeStyle = COLORS.VEGETATION_FOLIAGE; // #1a2e1a
        context.lineWidth = 1;
        context.strokeRect(rect1X, rect1Y, rect1Width, rect1Height);
        
        // Rectángulo 2 (centro-derecha, medio)
        const rect2Width = width * 0.4;
        const rect2Height = topHeight * 0.85;
        const rect2X = x + width * 0.45;
        const rect2Y = topY + (topHeight - rect2Height) * 0.2;
        context.fillStyle = '#2f4f2f'; // Verde oscuro ligeramente más claro
        context.fillRect(rect2X, rect2Y, rect2Width, rect2Height);
        context.strokeStyle = '#1f3f1f'; // Borde igual al rectángulo 1
        context.lineWidth = 1;
        context.strokeRect(rect2X, rect2Y, rect2Width, rect2Height);
        
        // Rectángulo 3 (derecha, más claro y pequeño)
        const rect3Width = width * 0.3;
        const rect3Height = topHeight * 0.75;
        const rect3X = x + width * 0.65;
        const rect3Y = topY + (topHeight - rect3Height) * 0.4;
        context.fillStyle = '#2f4f2f'; // Verde oscuro ligeramente más claro
        context.fillRect(rect3X, rect3Y, rect3Width, rect3Height);
        context.strokeStyle = '#1f3f1f'; // Borde igual al rectángulo 1
        context.lineWidth = 1;
        context.strokeRect(rect3X, rect3Y, rect3Width, rect3Height);
    }

    /**
     * Dibuja la vegetación decorativa del nivel actual.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawVegetation(context) {
        if (!this.currentLevelData || !this.currentLevelData.vegetation) {
            return;
        }
        
        const vegetation = this.currentLevelData.vegetation;
        
        // Dibujar árboles
        if (vegetation.trees) {
            vegetation.trees.forEach(tree => {
                const screenX = tree.x - this.cameraX;
                // Solo dibujar si está visible en pantalla
                if (screenX > -50 && screenX < this.width + 50) {
                    this.drawTree(context, tree.x, tree.y, tree.size);
                }
            });
        }
        
        // Dibujar arbustos
        if (vegetation.bushes) {
            vegetation.bushes.forEach(bush => {
                const screenX = bush.x - this.cameraX;
                // Solo dibujar si está visible en pantalla
                if (screenX > -50 && screenX < this.width + 50) {
                    this.drawBush(context, bush.x, bush.y, bush.width, bush.height);
                }
            });
        }
    }

    /**
     * Dibuja una farola reutilizable.
     * @param {CanvasRenderingContext2D} ctx - Contexto 2D del canvas
     * @param {number} x - Posición X de la farola
     * @param {number} y - Posición Y de la farola (suelo)
     */
    drawLampPost(ctx, x, y, gameTime = 0) {
        const postHeight = 60;
        const postWidth = 4;
        const lightY = y - postHeight;
        const lightRadius = 10;
        
        // Poste (gris azulado medio - mismo que edificios cercanos)
        ctx.fillStyle = COLORS.STREETLIGHT_POST; // #2d3a4f
        ctx.fillRect(x - postWidth / 2, lightY, postWidth, postHeight);
        
        // DETALLE VISUAL: Pulso suave de brillo usando globalAlpha con ciclo lento
        const pulseSpeed = 0.002; // Velocidad del pulso (lento)
        const pulsePhase = Math.sin(gameTime * pulseSpeed);
        const pulseAlpha = 0.7 + pulsePhase * 0.3; // Oscila entre 0.4 y 1.0
        
        ctx.save();
        ctx.globalAlpha = pulseAlpha;
        
        // Halo de luz (cian neón con baja opacidad)
        const lightGradient = ctx.createRadialGradient(
            x, lightY,
            0,
            x, lightY,
            lightRadius * 3
        );
        // Convertir #88ddff a rgba
        lightGradient.addColorStop(0, 'rgba(136, 221, 255, 0.25)');
        lightGradient.addColorStop(0.5, 'rgba(136, 221, 255, 0.1)');
        lightGradient.addColorStop(1, 'rgba(136, 221, 255, 0)');
        ctx.fillStyle = lightGradient;
        ctx.beginPath();
        ctx.arc(x, lightY, lightRadius * 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Círculo de la luz (cian neón suave)
        ctx.fillStyle = 'rgba(136, 221, 255, 0.4)';
        ctx.beginPath();
        ctx.arc(x, lightY, lightRadius, 0, Math.PI * 2);
        ctx.fill();
        
        // Centro más brillante
        ctx.fillStyle = 'rgba(136, 221, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(x, lightY, lightRadius / 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }

    /**
     * Dibuja un NPC decorativo simple en el fondo.
     * @param {CanvasRenderingContext2D} ctx - Contexto 2D del canvas
     * @param {number} x - Posición X del NPC
     * @param {number} y - Posición Y del NPC (parte inferior, pies en el suelo)
     */
    drawBackgroundNpc(ctx, x, y) {
        // Cuerpo
        ctx.fillStyle = '#FFD080';
        ctx.fillRect(x, y - 32, 16, 32);
        
        // Cabeza
        ctx.fillStyle = '#FFE0B0';
        ctx.fillRect(x, y - 48, 16, 16);
    }

    /**
     * Dibuja detalles decorativos del entorno urbano.
     * Elementos puramente visuales que no afectan la jugabilidad.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawEnvironmentDetails(context) {
        const levelIndex = this.currentLevelIndex;
        
        // Definir detalles decorativos por nivel
        let environmentDetails = [];
        
        if (levelIndex === 0) {
            // Nivel 1: Señales, barandillas y farolas en el suelo
            environmentDetails = [
                { type: 'sign', x: 400, y: 490, width: 20, height: 30 },
                { type: 'railing', x: 300, y: 520, width: 150, height: 0 },
                { type: 'streetlight', x: 1100, y: this.groundY },  // Farola en el suelo
                { type: 'railing', x: 1350, y: 420, width: 140, height: 0 },
                { type: 'sign', x: 2000, y: 450, width: 20, height: 30 },
                { type: 'streetlight', x: 2500, y: this.groundY },  // Segunda farola
                { type: 'barrier', x: 3200, y: this.groundY - 15, width: 30, height: 15 }  // Barrera en el suelo
            ];
        } else if (levelIndex === 1) {
            // Nivel 2: Más elementos industriales
            environmentDetails = [
                { type: 'sign', x: 550, y: 310, width: 20, height: 30 },
                { type: 'railing', x: 400, y: 460, width: 110, height: 0 },
                { type: 'streetlight', x: 900, y: this.groundY },
                { type: 'streetlight', x: 1650, y: this.groundY },
                { type: 'railing', x: 1250, y: 280, width: 130, height: 0 },
                { type: 'sign', x: 2450, y: 270, width: 20, height: 30 },
                { type: 'barrier', x: 2800, y: this.groundY - 15, width: 30, height: 15 }
            ];
        } else {
            // Nivel 3: Menos elementos, más desgastados
            environmentDetails = [
                { type: 'railing', x: 450, y: 360, width: 100, height: 0 },
                { type: 'streetlight', x: 1100, y: this.groundY },
                { type: 'sign', x: 1500, y: 210, width: 20, height: 30 },
                { type: 'railing', x: 2300, y: 220, width: 110, height: 0 },
                { type: 'streetlight', x: 3100, y: this.groundY },
                { type: 'barrier', x: 2700, y: this.groundY - 15, width: 30, height: 15 }
            ];
        }
        
        // Dibujar cada detalle
        environmentDetails.forEach(detail => {
            const screenX = detail.x - this.cameraX;
            // Solo dibujar si está visible en pantalla
            if (screenX > -50 && screenX < this.width + 50) {
                if (detail.type === 'sign') {
                    // Señal sobre poste
                    const postX = detail.x + detail.width / 2;
                    const postY = detail.y + detail.height;
                    const postHeight = 20;
                    
                    // Poste (gris azulado medio - mismo que edificios cercanos)
                    context.fillStyle = COLORS.RAILING_COLOR; // #2d3a4f
                    context.fillRect(postX - 2, postY, 4, postHeight);
                    
                    // Señal rectangular (gris azulado medio-oscuro - mismo que plataformas)
                    context.fillStyle = COLORS.SIGN_BASE; // #3a4758
                    context.fillRect(detail.x, detail.y, detail.width, detail.height);
                    context.strokeStyle = COLORS.RAILING_COLOR; // #2d3a4f
                    context.lineWidth = 2;
                    context.strokeRect(detail.x, detail.y, detail.width, detail.height);
                    
                    // Texto simple en la señal (cian neón para destacar)
                    context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR; // #00ffff
                    context.font = 'bold 12px "Courier New", monospace';
                    context.textAlign = 'center';
                    context.textBaseline = 'middle';
                    context.fillText('!', detail.x + detail.width / 2, detail.y + detail.height / 2);
                    
                } else if (detail.type === 'railing') {
                    // Barandilla horizontal con soportes
                    const platformY = detail.y;
                    const railingHeight = 8;
                    
                    // Barra horizontal (gris azulado medio)
                    context.fillStyle = COLORS.RAILING_COLOR; // #2d3a4f
                    context.fillRect(detail.x, platformY - railingHeight, detail.width, 3);
                    
                    // Soportes verticales
                    const supportSpacing = 20;
                    context.strokeStyle = COLORS.RAILING_COLOR; // #2d3a4f
                    context.lineWidth = 2;
                    for (let sx = detail.x; sx <= detail.x + detail.width; sx += supportSpacing) {
                        context.beginPath();
                        context.moveTo(sx, platformY - railingHeight);
                        context.lineTo(sx, platformY);
                        context.stroke();
                    }
                    
                } else if (detail.type === 'light') {
                    // Foco/lámpara simple con halo (legacy, mantener compatibilidad)
                    const lightY = detail.y - 5;
                    
                    // Halo tenue
                    const gradient = context.createRadialGradient(
                        detail.x, lightY,
                        0,
                        detail.x, lightY,
                        detail.radius * 2
                    );
                    gradient.addColorStop(0, 'rgba(255, 255, 200, 0.3)');
                    gradient.addColorStop(1, 'rgba(255, 255, 200, 0)');
                    context.fillStyle = gradient;
                    context.beginPath();
                    context.arc(detail.x, lightY, detail.radius * 2, 0, Math.PI * 2);
                    context.fill();
                    
                    // Círculo del foco
                    context.fillStyle = '#ffffaa';
                    context.beginPath();
                    context.arc(detail.x, lightY, detail.radius, 0, Math.PI * 2);
                    context.fill();
                    
                    // Centro brillante
                    context.fillStyle = '#ffffff';
                    context.beginPath();
                    context.arc(detail.x, lightY, detail.radius / 2, 0, Math.PI * 2);
                    context.fill();
                    
                } else if (detail.type === 'streetlight') {
                    // POLISH: halos de farolas y fondo
                    // Farola en el suelo: poste + luz neón cian
                    const postHeight = 60;
                    const postWidth = 4;
                    const lightY = detail.y - postHeight;
                    const lightRadius = 10;
                    
                    // Poste (gris azulado medio - mismo que edificios cercanos)
                    context.fillStyle = COLORS.STREETLIGHT_POST; // #2d3a4f
                    context.fillRect(detail.x - postWidth / 2, lightY, postWidth, postHeight);
                    
                    // Halo de luz mejorado (cian neón con mayor radio y opacidad ajustada)
                    context.save();
                    const haloRadius = 50; // Radio del halo (30-60px como se sugiere)
                    const lightGradient = context.createRadialGradient(
                        detail.x, lightY,
                        0,
                        detail.x, lightY,
                        haloRadius
                    );
                    // Usar color neón del HUD (#00ffff) con transparencia
                    lightGradient.addColorStop(0, 'rgba(0, 255, 255, 0.3)');
                    lightGradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
                    context.fillStyle = lightGradient;
                    context.beginPath();
                    context.arc(detail.x, lightY, haloRadius, 0, Math.PI * 2);
                    context.fill();
                    context.restore();
                    
                    // Círculo de la luz (cian neón suave)
                    context.fillStyle = 'rgba(136, 221, 255, 0.4)';
                    context.beginPath();
                    context.arc(detail.x, lightY, lightRadius, 0, Math.PI * 2);
                    context.fill();
                    
                    // Centro más brillante
                    context.fillStyle = 'rgba(136, 221, 255, 0.6)';
                    context.beginPath();
                    context.arc(detail.x, lightY, lightRadius / 2, 0, Math.PI * 2);
                    context.fill();
                    
                } else if (detail.type === 'barrier') {
                    // Barrera/señal en el suelo (gris azulado medio-oscuro)
                    context.fillStyle = COLORS.SIGN_BASE; // #3a4758
                    context.fillRect(detail.x, detail.y, detail.width, detail.height);
                    context.strokeStyle = COLORS.RAILING_COLOR; // #2d3a4f
                    context.lineWidth = 2;
                    context.strokeRect(detail.x, detail.y, detail.width, detail.height);
                    
                    // Banda diagonal para hacerla más visible pero discreta (cian suave)
                    context.strokeStyle = 'rgba(102, 204, 255, 0.5)'; // Cian suave con opacidad
                    context.lineWidth = 1;
                    context.beginPath();
                    context.moveTo(detail.x, detail.y);
                    context.lineTo(detail.x + detail.width, detail.y + detail.height);
                    context.stroke();
                }
            }
        });
    }

    /**
     * Crea props decorativos para un nivel específico.
     * Los props son elementos puramente visuales sin colisión.
     * @param {number} levelIndex - Índice del nivel (0, 1, 2)
     */
    createDecorPropsForLevel(levelIndex) {
        this.decorProps = [];
        
        if (levelIndex === 0) {
            // Nivel 1: Más farolas, bancos, bichos en farolas y NPCs
            const props = [];
            const lampPositions = [];
            
            // Farolas en el suelo (cada ~400-500px)
            for (let x = 600; x < LEVEL_WIDTH; x += 400 + Math.random() * 200) {
                lampPositions.push(x);
                props.push({
                    type: 'lamp',
                    x: x,
                    y: this.groundY
                });
            }
            
            // Bancos cerca de algunas farolas
            const benchPositions = [800, 1500, 2400, 3200];
            benchPositions.forEach(x => {
                props.push({
                    type: 'bench',
                    x: x,
                    y: this.groundY - 10 // 10px sobre el suelo
                });
            });
            
            // Bichos/pájaros en algunas farolas (cada 2-3 farolas)
            lampPositions.forEach((lampX, index) => {
                if (index % 3 === 0 && Math.random() > 0.3) { // 70% de probabilidad
                    props.push({
                        type: 'lamp-creature',
                        x: lampX, // Misma X que la farola
                        y: this.groundY - 60, // Justo encima del foco de la farola
                        animationPhase: Math.random() * Math.PI * 2 // Fase aleatoria para animación
                    });
                }
            });
            
            // NPCs de fondo (1-2 en el nivel)
            props.push({
                type: 'npc',
                x: 1200,
                y: this.groundY - 60, // Sobre el suelo
                facing: 1 // Mirando a la derecha
            });
            props.push({
                type: 'npc',
                x: 2800,
                y: this.groundY - 60,
                facing: -1 // Mirando a la izquierda
            });
            
            this.decorProps = props;
        } else if (levelIndex === 1) {
            // Nivel 2: Menos props, más dispersos
            const props = [];
            
            for (let x = 500; x < LEVEL_WIDTH; x += 500 + Math.random() * 300) {
                props.push({
                    type: 'lamp',
                    x: x,
                    y: this.groundY
                });
            }
            
            // Algunos bancos
            [1000, 2200].forEach(x => {
                props.push({
                    type: 'bench',
                    x: x,
                    y: this.groundY - 10
                });
            });
            
            // 1 NPC
            props.push({
                type: 'npc',
                x: 1800,
                y: this.groundY - 60,
                facing: 1
            });
            
            this.decorProps = props;
        } else {
            // Nivel 3: Muy pocos props (ambiente más desolado)
            const props = [];
            
            for (let x = 700; x < LEVEL_WIDTH; x += 600 + Math.random() * 400) {
                props.push({
                    type: 'lamp',
                    x: x,
                    y: this.groundY
                });
            }
            
            this.decorProps = props;
        }
    }

    /**
     * Dibuja un prop de tipo farola.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del prop
     * @param {number} y - Posición Y del prop (suelo)
     */
    drawLampProp(context, x, y) {
        const postHeight = 60;
        const postWidth = 4;
        const lightY = y - postHeight;
        const lightRadius = 12; // Radio algo mayor
        
        // Base en el suelo (rectángulo más ancho)
        context.fillStyle = COLORS.STREETLIGHT_POST;
        context.fillRect(x - 5, y - 2, 10, 2);
        
        // Poste con degradado vertical (más claro arriba, más oscuro abajo)
        const postGradient = context.createLinearGradient(x - postWidth / 2, lightY, x - postWidth / 2, y);
        const postColor = COLORS.STREETLIGHT_POST;
        const r = parseInt(postColor.slice(1, 3), 16);
        const g = parseInt(postColor.slice(3, 5), 16);
        const b = parseInt(postColor.slice(5, 7), 16);
        postGradient.addColorStop(0, `rgba(${r + 20}, ${g + 20}, ${b + 20}, 1)`); // Más claro arriba
        postGradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 1)`); // Color original abajo
        context.fillStyle = postGradient;
        context.fillRect(x - postWidth / 2, lightY, postWidth, postHeight);
        
        // Halo de luz mejorado (radio mayor, alpha más bajo)
        const lightGradient = context.createRadialGradient(
            x, lightY,
            0,
            x, lightY,
            lightRadius * 3
        );
        lightGradient.addColorStop(0, 'rgba(136, 221, 255, 0.15)'); // Alpha más bajo
        lightGradient.addColorStop(0.5, 'rgba(136, 221, 255, 0.08)');
        lightGradient.addColorStop(1, 'rgba(136, 221, 255, 0)');
        context.fillStyle = lightGradient;
        context.beginPath();
        context.arc(x, lightY, lightRadius * 3, 0, Math.PI * 2);
        context.fill();
        
        // Elipse difusa en el suelo simulando luz sobre la acera
        context.save();
        const groundLightGradient = context.createRadialGradient(
            x, y,
            0,
            x, y,
            lightRadius * 1.5
        );
        groundLightGradient.addColorStop(0, 'rgba(136, 221, 255, 0.12)');
        groundLightGradient.addColorStop(0.5, 'rgba(136, 221, 255, 0.06)');
        groundLightGradient.addColorStop(1, 'rgba(136, 221, 255, 0)');
        context.fillStyle = groundLightGradient;
        context.beginPath();
        context.ellipse(x, y, lightRadius * 1.5, lightRadius * 0.8, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();
        
        // Círculo de la luz (cian neón suave)
        context.fillStyle = 'rgba(136, 221, 255, 0.4)';
        context.beginPath();
        context.arc(x, lightY, lightRadius, 0, Math.PI * 2);
        context.fill();
        
        // Centro más brillante
        context.fillStyle = 'rgba(136, 221, 255, 0.6)';
        context.beginPath();
        context.arc(x, lightY, lightRadius / 2, 0, Math.PI * 2);
        context.fill();
    }

    /**
     * Dibuja un prop de tipo banco.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del prop
     * @param {number} y - Posición Y del prop (parte superior del banco)
     */
    drawBenchProp(context, x, y) {
        const benchWidth = 50;
        const benchHeight = 8;
        const benchDepth = 4;
        
        // Sombra
        context.fillStyle = 'rgba(0, 0, 0, 0.3)';
        context.fillRect(x - 2, y + benchHeight, benchWidth + 4, 3);
        
        // Asiento (parte superior)
        context.fillStyle = COLORS.PLATFORM_BASE_L1; // #3a4758
        context.fillRect(x, y, benchWidth, benchDepth);
        context.strokeStyle = COLORS.RAILING_COLOR; // #2d3a4f
        context.lineWidth = 1;
        context.strokeRect(x, y, benchWidth, benchDepth);
        
        // Respaldo (parte trasera)
        context.fillStyle = COLORS.PLATFORM_BASE_L1;
        context.fillRect(x, y, benchDepth, benchHeight);
        context.strokeRect(x, y, benchDepth, benchHeight);
        
        // Patas (dos pequeñas líneas)
        context.strokeStyle = COLORS.RAILING_COLOR;
        context.lineWidth = 2;
        // Pata izquierda
        context.beginPath();
        context.moveTo(x + 8, y + benchHeight);
        context.lineTo(x + 8, y + benchHeight + 5);
        context.stroke();
        // Pata derecha
        context.beginPath();
        context.moveTo(x + benchWidth - 8, y + benchHeight);
        context.lineTo(x + benchWidth - 8, y + benchHeight + 5);
        context.stroke();
    }

    /**
     * Dibuja un prop de tipo bicho/pájaro en una farola.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del prop (misma que la farola)
     * @param {number} y - Posición Y del prop (encima del foco)
     * @param {number} animationPhase - Fase de animación para movimiento sutil
     */
    drawLampCreatureProp(context, x, y, animationPhase) {
        // Animación sutil: pequeño movimiento y cambio de opacidad
        const time = this.gameTime * 0.003; // Velocidad de animación
        const offsetX = Math.sin(time + animationPhase) * 1.5; // Movimiento horizontal sutil
        const offsetY = Math.cos(time * 1.3 + animationPhase) * 0.8; // Movimiento vertical sutil
        const alpha = 0.7 + Math.sin(time * 2 + animationPhase) * 0.3; // Parpadeo de opacidad
        
        const drawX = x + offsetX;
        const drawY = y + offsetY;
        
        context.save();
        context.globalAlpha = alpha;
        
        // Cuerpo del pájaro/bicho (pequeño círculo o silueta)
        context.fillStyle = '#4a4a4a'; // Gris oscuro
        context.beginPath();
        context.arc(drawX, drawY, 3, 0, Math.PI * 2);
        context.fill();
        
        // Cabeza (punto más pequeño)
        context.fillStyle = '#2a2a2a';
        context.beginPath();
        context.arc(drawX - 1, drawY - 1, 1.5, 0, Math.PI * 2);
        context.fill();
        
        // Pequeño destello en el ojo (opcional)
        context.fillStyle = '#88ddff'; // Cian suave
        context.beginPath();
        context.arc(drawX - 1.5, drawY - 1.5, 0.5, 0, Math.PI * 2);
        context.fill();
        
        context.restore();
    }

    /**
     * Dibuja un prop de tipo NPC (persona de fondo).
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del prop
     * @param {number} y - Posición Y del prop (parte inferior, pies en el suelo)
     * @param {number} facing - Dirección (-1 izquierda, 1 derecha)
     */
    drawNPCProp(context, x, y, facing) {
        const npcHeight = 50;
        const npcWidth = 20;
        const headSize = 12;
        const bodyHeight = 25;
        const legHeight = 15;
        
        const drawX = x - npcWidth / 2;
        const drawY = y - npcHeight;
        
        // DETALLE VISUAL: Si el jugador está cerca en X, usar variante del sprite como si "mirara" al jugador
        let facingDirection = facing; // Por defecto, usar el facing pasado
        const LOOK_DISTANCE = 150; // Distancia en X para activar el "mirar"
        if (this.player && Math.abs(this.player.x - x) < LOOK_DISTANCE) {
            // Si el jugador está a la izquierda del NPC, mirar izquierda (-1)
            // Si el jugador está a la derecha del NPC, mirar derecha (1)
            facingDirection = this.player.x < x ? -1 : 1;
        }
        
        // Animación mínima: usar gameTime para alternar poses cada ~400ms
        const animationPhase = Math.floor(this.gameTime / 400) % 2;
        const armOffset = animationPhase === 0 ? 0 : 1; // Ligero movimiento de brazos
        
        // Sombra elíptica oscura en el suelo
        context.save();
        context.fillStyle = 'rgba(0, 0, 0, 0.4)';
        context.beginPath();
        context.ellipse(x, y + 2, 10, 4, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();
        
        // Cabeza con COLORS.PLAYER_SKIN y borde
        const headX = drawX + (npcWidth - headSize) / 2;
        context.fillStyle = COLORS.PLAYER_SKIN;
        context.fillRect(headX, drawY, headSize, headSize);
        context.strokeStyle = COLORS.PLAYER_BORDER;
        context.lineWidth = 1;
        context.strokeRect(headX, drawY, headSize, headSize);
        
        // Cuerpo (camiseta) con COLORS.PLAYER_SHIRT
        const bodyX = drawX + 3;
        const bodyY = drawY + headSize;
        context.fillStyle = COLORS.PLAYER_SHIRT;
        context.fillRect(bodyX, bodyY, npcWidth - 6, bodyHeight);
        context.strokeStyle = COLORS.PLAYER_BORDER;
        context.lineWidth = 1;
        context.strokeRect(bodyX, bodyY, npcWidth - 6, bodyHeight);
        
        // Franja de pantalones (COLORS.PLAYER_PANTS) en la parte inferior del cuerpo
        const pantsHeight = 8;
        context.fillStyle = COLORS.PLAYER_PANTS;
        context.fillRect(bodyX, bodyY + bodyHeight - pantsHeight, npcWidth - 6, pantsHeight);
        
        // Brazos con animación mínima
        const armY = bodyY + 6;
        const leftArmX = bodyX - 3 - armOffset;
        const rightArmX = bodyX + (npcWidth - 6) + armOffset;
        context.fillStyle = COLORS.PLAYER_SHIRT;
        // Brazo izquierdo
        context.fillRect(leftArmX, armY, 4, 10);
        // Brazo derecho
        context.fillRect(rightArmX, armY, 4, 10);
        
        // Piernas (pantalones)
        const legWidth = 5;
        const legGap = 3;
        // Pierna izquierda
        context.fillRect(drawX + 4, bodyY + bodyHeight, legWidth, legHeight);
        // Pierna derecha
        context.fillRect(drawX + npcWidth - 4 - legWidth, bodyY + bodyHeight, legWidth, legHeight);
        
        // DETALLE VISUAL: Ojos que miran al jugador cuando está cerca
        const eyeY = drawY + headSize * 0.4;
        const eyeOffset = facingDirection === 1 ? 2 : -2; // Ojos mirando en la dirección del jugador
        context.fillStyle = '#ffffff';
        context.beginPath();
        context.arc(drawX + npcWidth / 2 - 2 + eyeOffset, eyeY, 1, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.arc(drawX + npcWidth / 2 + 2 + eyeOffset, eyeY, 1, 0, Math.PI * 2);
        context.fill();
    }

    /**
     * Dibuja todos los props decorativos del nivel.
     * Se dibujan después del fondo pero antes de las plataformas.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawDecorProps(context) {
        // Aplicar parallax a props decorativos (factor 0.8)
        const propParallaxX = this.cameraX * 0.8;
        
        this.decorProps.forEach(prop => {
            const screenX = prop.x - propParallaxX;
            // Solo dibujar si está visible en pantalla (con margen)
            if (screenX > -100 && screenX < this.width + 100) {
                // Ajustar posición X con parallax para el dibujo
                const propX = prop.x - propParallaxX;
                switch (prop.type) {
                    case 'lamp':
                        this.drawLampProp(context, propX, prop.y);
                        break;
                    case 'bench':
                        this.drawBenchProp(context, propX, prop.y);
                        break;
                    case 'lamp-creature':
                        this.drawLampCreatureProp(context, propX, prop.y, prop.animationPhase || 0);
                        break;
                    case 'npc':
                        this.drawNPCProp(context, propX, prop.y, prop.facing || 1);
                        break;
                }
            }
        });
    }

    /**
     * Dibuja el fondo urbano con degradado y skyline según el nivel.
     * Incluye dos capas de skyline: lejana (muy oscura) y cercana (edificios grandes).
     * Orden de dibujo: cielo -> edificios lejanos -> edificios cercanos -> plataformas/jugador.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawUrbanBackground(context) {
        // Obtener el índice del nivel actual para seleccionar colores
        const levelIndex = this.currentLevelIndex || 0;
        
        // Seleccionar colores según el nivel
        let skyTop, skyBottom, buildingFar, buildingMid, buildingNear, windowOn;
        if (levelIndex === 0) {
            // Nivel 1: Ciudad Azul
            skyTop = COLORS.SKY_TOP_L1;
            skyBottom = COLORS.SKY_BOTTOM_L1;
            buildingFar = COLORS.BUILDING_FAR_L1;
            buildingMid = COLORS.BUILDING_MID_L1;
            buildingNear = COLORS.BUILDING_NEAR_L1;
            windowOn = COLORS.WINDOW_ON_L1;
        } else if (levelIndex === 1) {
            // Nivel 2: Distrito Industrial
            skyTop = COLORS.SKY_TOP_L2;
            skyBottom = COLORS.SKY_BOTTOM_L2;
            buildingFar = COLORS.BUILDING_FAR_L2;
            buildingMid = COLORS.BUILDING_MID_L2;
            buildingNear = COLORS.BUILDING_NEAR_L2;
            windowOn = COLORS.WINDOW_ON_L2;
        } else {
            // Nivel 3: Zona Industrial Avanzada
            skyTop = COLORS.SKY_TOP_L3;
            skyBottom = COLORS.SKY_BOTTOM_L3;
            buildingFar = COLORS.BUILDING_FAR_L3;
            buildingMid = COLORS.BUILDING_MID_L3;
            buildingNear = COLORS.BUILDING_NEAR_L3;
            windowOn = COLORS.WINDOW_ON_L3;
        }
        
        // ============================================
        // 1. CIELO (ahora se dibuja antes de esta función, con estrellas y luna)
        // ============================================
        // El cielo con estrellas y luna se dibuja antes de llamar a drawUrbanBackground
        // para tener parallax independiente
        
        // Margen mínimo de cielo por encima de los edificios
        const SKY_MARGIN = 40;
        
        // ============================================
        // 2. CAPA LEJANA (parallax muy lento: cameraX * 0.3)
        // Edificios muy oscuros, casi negros, sin detalles
        // ============================================
        context.save();
        const farParallaxX = this.cameraX * 0.3;
        context.translate(-farParallaxX, 0);
        
        context.fillStyle = buildingFar;
        const farBuildings = [
            { x: 300, y: this.groundY - 100, width: 200, height: 100 },
            { x: 1400, y: this.groundY - 90, width: 180, height: 90 },
            { x: 2800, y: this.groundY - 95, width: 190, height: 95 }
        ];
        
        farBuildings.forEach((building) => {
            context.fillRect(building.x, building.y, building.width, building.height);
        });
        
        context.restore();
        
        // ============================================
        // 3. CAPA MEDIA (parallax medio: cameraX * 0.5)
        // ============================================
        context.save();
        const midParallaxX = this.cameraX * 0.5;
        context.translate(-midParallaxX, 0);
        
        context.fillStyle = buildingMid;
        const midBuildings = [
            { x: 600, y: this.groundY - 150, width: 120, height: 150 },
            { x: 1600, y: this.groundY - 140, width: 100, height: 140 },
            { x: 2600, y: this.groundY - 160, width: 110, height: 160 },
            { x: 3200, y: this.groundY - 145, width: 95, height: 145 }
        ];
        
        midBuildings.forEach((building) => {
            context.fillRect(building.x, building.y, building.width, building.height);
        });
        
        context.restore();
        
        // ============================================
        // 4. CAPA CERCANA (parallax medio-alto: cameraX * 0.7)
        // ============================================
        context.save();
        const nearParallaxX = this.cameraX * 0.7;
        context.translate(-nearParallaxX, 0);
        
        context.fillStyle = buildingNear;
        const nearBuildings = [
            { x: 200, y: this.groundY - 200, width: 140, height: 200, hasWindows: true },
            { x: 800, y: this.groundY - 250, width: 80, height: 250, hasWindows: false },
            { x: 1800, y: this.groundY - 220, width: 120, height: 220, hasWindows: true },
            { x: 3000, y: this.groundY - 240, width: 100, height: 240, hasWindows: false },
            { x: 3400, y: this.groundY - 190, width: 110, height: 190, hasWindows: true }
        ];
        
        nearBuildings.forEach((building, buildingIndex) => {
            const maxY = SKY_MARGIN;
            const actualY = Math.max(building.y, maxY);
            const actualHeight = building.y + building.height - actualY;
            
            context.fillRect(building.x, actualY, building.width, actualHeight);
            
            // Ventanas: solo bandas verticales en algunos edificios
            if (building.hasWindows) {
                const windowSize = 5;
                const windowSpacing = 10;
                let windowColumnIndex = 0;
                
                const hashWindowState = (bIndex, colIndex) => {
                    return ((bIndex * 17 + colIndex * 23) % 100) < 25; // ~25% encendidas
                };
                
                const columnsToDraw = Math.floor(building.width / windowSpacing) - 2;
                const columnsWithWindows = Math.max(1, Math.floor(columnsToDraw * 0.4));
                
                for (let wx = building.x + 8; wx < building.x + building.width - 8; wx += windowSpacing) {
                    const windowAnim = this.windowAnimations.find(wa => 
                        wa.buildingIndex === buildingIndex && wa.windowColumn === windowColumnIndex
                    );
                    
                    const isAnimatedWindow = windowAnim !== undefined;
                    const windowIsOn = isAnimatedWindow ? windowAnim.isOn : hashWindowState(buildingIndex, windowColumnIndex);
                    
                    if (windowColumnIndex % Math.ceil(columnsToDraw / columnsWithWindows) === 0) {
                        for (let wy = actualY + 12; wy < actualY + actualHeight - 8; wy += windowSpacing) {
                            if (windowIsOn) {
                                // Ventanas con luces neón cian según nivel
                                context.fillStyle = isAnimatedWindow && windowAnim.isOn ? windowOn : COLORS.WINDOW_OFF;
                                context.fillRect(wx, wy, windowSize, windowSize);
                            }
                        }
                    }
                    
                    windowColumnIndex++;
                }
            }
        });
        
        context.restore();
        
        // Capa de oscurecimiento cerca del horizonte
        const horizonGradient = context.createLinearGradient(0, this.height - 200, 0, this.height);
        horizonGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        horizonGradient.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
        context.fillStyle = horizonGradient;
        context.fillRect(0, this.height - 200, LEVEL_WIDTH, 200);
    }


    /**
     * Dibuja el estado actual del juego en el canvas.
     * FREEZE FIX: Este método ahora tiene protecciones para nunca fallar.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    draw(context) {
        // ============================================
        // FREEZE FIX: Protecciones al inicio de draw()
        // ============================================
        try {
            // Validar contexto
            if (!context) {
                console.error('[DRAW] Contexto de canvas no válido');
                return;
            }
            
            // Limpiar el canvas primero
            context.clearRect(0, 0, this.width, this.height);
            
            // Validar estado
            const validStates = ['mainMenu', 'characterSelect', 'introStart', 'playing', 'paused', 'gameOver', 'gameCompleted'];
            if (!validStates.includes(this.state)) {
                console.error('[DRAW] Estado inválido:', this.state, '- dibujando mainMenu como fallback');
                this.state = 'mainMenu';
            }
        } catch (error) {
            console.error('[DRAW] Error en protecciones iniciales:', error);
            return;
        }
        
        // Si estamos en pantalla de selección de personaje
        if (this.state === 'characterSelect') {
            this.drawCharacterSelect(context);
            return;
        }
        
        // Si estamos en menú principal
        if (this.state === 'mainMenu') {
            if (this.showControls) {
                this.drawControlsScreen(context);
            } else {
                this.drawMainMenu(context);
            }
            return;
        }
        
        // Si estamos en estado de introducción, dibujar pantalla de entrada
        if (this.state === 'introStart') {
            this.drawIntroStart(context);
            return;
        }
        
        // FIX ESTADOS: Manejar estado gameOver antes de otros estados
        if (this.state === 'gameOver' || this.isGameOver) {
            // Dibujar fondo del juego congelado
            this.drawBackground(context);
            context.save();
            context.translate(-this.cameraX + this.cameraShakeX, this.cameraShakeY);
            this.drawUrbanBackground(context);
            this.drawLamps(context);
            this.drawNPCs(context);
            this.drawBats(context);
            this.drawVegetation(context);
            this.drawEnvironmentDetails(context);
            this.drawSigns(context);
            this.drawPlatforms(context);
            this.drawEntities(context);
            this.drawEnemies(context);
            this.drawProjectiles(context);
            this.drawParticles(context);
            if (this.player) {
                this.drawPlayer(context);
            }
            context.restore();
            // Dibujar overlay de gameOver (se dibuja en drawUI)
            this.drawUI(context);
            return;
        }
        
        // Si estamos en estado de juego completado, dibujar pantalla de estadísticas
        if (this.state === 'gameCompleted') {
            this.drawGameCompleted(context);
            return;
        }
        
        // Si estamos en estado de pausa, dibujar el mundo congelado y el menú de pausa
        if (this.state === 'paused') {
            // REFACTOR PASO 2: draw helpers, constantes y nombres
            // Dibujar fondo (cielo, estrellas, luna, murciélagos)
            this.drawBackground(context);
            
            // Dibujar el mundo tal como estaba (sin actualizar)
            // Guardar el estado del contexto
            context.save();
            
            // FX: micro temblor de pantalla - Aplicar shake visual
            if (this.shakeTime > 0) {
                const dx = (Math.random() * 2 - 1) * this.shakeIntensity;
                const dy = (Math.random() * 2 - 1) * this.shakeIntensity;
                context.translate(dx, dy);
            }
            
            // Aplicar transformación de cámara con shake
            context.translate(-this.cameraX + this.cameraShakeX, this.cameraShakeY);
            
            // Dibujar fondo urbano
            this.drawUrbanBackground(context);
            
            // Dibujar vegetación decorativa
            this.drawVegetation(context);
            
            // Dibujar props decorativos (farolas, bancos, NPCs, bichos)
            this.drawDecorProps(context);
            
            // Dibujar farolas de fondo según el nivel actual
            let lampsToDraw = [];
            if (this.currentLevelIndex === 0) lampsToDraw = backgroundLampsLevel1;
            else if (this.currentLevelIndex === 1) lampsToDraw = backgroundLampsLevel2;
            else if (this.currentLevelIndex === 2) lampsToDraw = backgroundLampsLevel3;
            
            lampsToDraw.forEach(lamp => {
                this.drawLampPost(context, lamp.x, lamp.y, this.gameTime);
            });
            
            // Dibujar NPC decorativo de fondo según el nivel actual
            const currentLevel = this.currentLevelIndex + 1; // Convertir índice (0-2) a número de nivel (1-3)
            const npc = backgroundNpcs[currentLevel];
            if (npc) {
                this.drawBackgroundNpc(context, npc.x, npc.y);
            }
            
            // Dibujar detalles decorativos del entorno
            this.drawEnvironmentDetails(context);
            
            // Dibujar plataformas y suelo
            this.drawPlatforms(context);
            
            // Dibujar entidades (coleccionables, checkpoints, portal)
            this.drawEntities(context);
            
            // Dibujar enemigos
            this.drawEnemies(context);
            
            // Dibujar proyectiles y efectos de disparo
            this.drawProjectiles(context);
            
            // Dibujar partículas
            this.drawParticles(context);
            
            // Dibujar jugador
            this.drawPlayer(context);
            
            // Restaurar el contexto
            context.restore();
            
            // Dibujar UI (flash de daño, neblina, HUD)
            this.drawUI(context);
            
            // Dibujar menú de pausa encima de todo
            this.drawPauseMenu(context);
            return;
        }
        
        // REFACTOR PASO 2: draw helpers, constantes y nombres
        // Dibujar fondo (cielo, estrellas, luna, murciélagos)
        this.drawBackground(context);
        
        // Guardar el estado del contexto
        context.save();
        
        // FX: micro temblor de pantalla - Aplicar shake visual
        if (this.shakeTime > 0) {
            const dx = (Math.random() * 2 - 1) * this.shakeIntensity;
            const dy = (Math.random() * 2 - 1) * this.shakeIntensity;
            context.translate(dx, dy);
        }
        
        // Aplicar transformación de cámara con shake
        context.translate(-this.cameraX + this.cameraShakeX, this.cameraShakeY);
        
        // Dibujar fondo urbano
        this.drawUrbanBackground(context);
        
        this.drawLamps(context);
        this.drawNPCs(context);
        this.drawBats(context);
        
        // Dibujar vegetación decorativa (después del cielo y edificios, antes de las plataformas)
        this.drawVegetation(context);

        // Dibujar detalles decorativos del entorno (antes de las plataformas)
        this.drawEnvironmentDetails(context);
        
        // Dibujar carteles y señales (después de edificios, antes de plataformas)
        this.drawSigns(context);

        // Dibujar plataformas y suelo
        this.drawPlatforms(context);

        // Dibujar entidades (coleccionables, checkpoints, portal)
        this.drawEntities(context);

        // Dibujar enemigos
        this.drawEnemies(context);

        // Dibujar proyectiles y efectos de disparo
        this.drawProjectiles(context);
        
        // Dibujar partículas
        this.drawParticles(context);
        
        // Dibujar jugador
        this.drawPlayer(context);
        
        // Restaurar el estado del contexto (quitar transformación de cámara)
        context.restore();
        
        // Dibujar UI (textos flotantes, flash de daño, neblina, combo, HUD, mensajes)
        this.drawUI(context);

    }

    /**
     * Dibuja un icono de corazón usando formas geométricas básicas.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del centro del corazón
     * @param {number} y - Posición Y del centro del corazón
     * @param {number} size - Tamaño del corazón
     * @param {string} color - Color del corazón
     */
    drawHeartIcon(context, x, y, size, color) {
        context.save();
        context.translate(x, y);
        context.fillStyle = color;
        context.strokeStyle = '#ffffff';
        context.lineWidth = 1;
        
        // Corazón formado por dos círculos y un triángulo
        const radius = size * 0.4;
        
        // Círculo izquierdo
        context.beginPath();
        context.arc(-size * 0.25, -size * 0.1, radius, 0, Math.PI * 2);
        context.fill();
        context.stroke();
        
        // Círculo derecho
        context.beginPath();
        context.arc(size * 0.25, -size * 0.1, radius, 0, Math.PI * 2);
        context.fill();
        context.stroke();
        
        // Triángulo inferior (punta del corazón)
        context.beginPath();
        context.moveTo(0, size * 0.3);
        context.lineTo(-size * 0.5, -size * 0.2);
        context.lineTo(size * 0.5, -size * 0.2);
        context.closePath();
        context.fill();
        context.stroke();
        
        context.restore();
    }

    /**
     * Dibuja un icono de rayo/energía usando formas geométricas básicas.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del centro del icono
     * @param {number} y - Posición Y del centro del icono
     * @param {number} size - Tamaño del icono
     * @param {string} color - Color del rayo
     */
    drawLightningIcon(context, x, y, size, color) {
        context.save();
        context.translate(x, y);
        context.fillStyle = color;
        context.strokeStyle = '#ffffff';
        context.lineWidth = 1.5;
        
        // Forma de rayo usando path
        context.beginPath();
        context.moveTo(0, -size * 0.4);
        context.lineTo(size * 0.2, -size * 0.1);
        context.lineTo(-size * 0.1, size * 0.1);
        context.lineTo(size * 0.1, size * 0.1);
        context.lineTo(-size * 0.2, size * 0.4);
        context.lineTo(0, size * 0.1);
        context.lineTo(-size * 0.15, -size * 0.05);
        context.closePath();
        context.fill();
        context.stroke();
        
        context.restore();
    }

    /**
     * Dibuja un icono de bala usando formas geométricas básicas.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del centro del icono
     * @param {number} y - Posición Y del centro del icono
     * @param {number} size - Tamaño del icono
     * @param {string} color - Color de la bala
     */
    drawBulletIcon(context, x, y, size, color) {
        context.save();
        context.translate(x, y);
        
        // Cuerpo de la bala (círculo)
        context.fillStyle = color;
        context.strokeStyle = '#ffffff';
        context.lineWidth = 1.5;
        
        context.beginPath();
        context.arc(0, 0, size * 0.35, 0, Math.PI * 2);
        context.fill();
        context.stroke();
        
        // Punto central más claro
        context.fillStyle = '#ffffff';
        context.beginPath();
        context.arc(0, -size * 0.1, size * 0.15, 0, Math.PI * 2);
        context.fill();
        
        // Estela/cola de la bala (pequeño triángulo)
        context.fillStyle = color;
        context.beginPath();
        context.moveTo(size * 0.25, 0);
        context.lineTo(size * 0.4, -size * 0.15);
        context.lineTo(size * 0.4, size * 0.15);
        context.closePath();
        context.fill();
        
        context.restore();
    }

    /**
     * Dibuja un icono de explosión/daño usando formas geométricas básicas.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del centro del icono
     * @param {number} y - Posición Y del centro del icono
     * @param {number} size - Tamaño del icono
     * @param {string} color - Color de la explosión
     */
    drawExplosionIcon(context, x, y, size, color) {
        context.save();
        context.translate(x, y);
        
        // Cuerpo principal (círculo más grande)
        context.fillStyle = color;
        context.strokeStyle = '#ff0000';
        context.lineWidth = 2;
        
        context.beginPath();
        context.arc(0, 0, size * 0.4, 0, Math.PI * 2);
        context.fill();
        context.stroke();
        
        // Picos de explosión (4 direcciones)
        const spikeLength = size * 0.3;
        context.fillStyle = color;
        context.strokeStyle = '#ff0000';
        
        // Pico superior
        context.beginPath();
        context.moveTo(0, -size * 0.4);
        context.lineTo(-size * 0.15, -size * 0.4 - spikeLength);
        context.lineTo(size * 0.15, -size * 0.4 - spikeLength);
        context.closePath();
        context.fill();
        context.stroke();
        
        // Pico inferior
        context.beginPath();
        context.moveTo(0, size * 0.4);
        context.lineTo(-size * 0.15, size * 0.4 + spikeLength);
        context.lineTo(size * 0.15, size * 0.4 + spikeLength);
        context.closePath();
        context.fill();
        context.stroke();
        
        // Pico izquierdo
        context.beginPath();
        context.moveTo(-size * 0.4, 0);
        context.lineTo(-size * 0.4 - spikeLength, -size * 0.15);
        context.lineTo(-size * 0.4 - spikeLength, size * 0.15);
        context.closePath();
        context.fill();
        context.stroke();
        
        // Pico derecho
        context.beginPath();
        context.moveTo(size * 0.4, 0);
        context.lineTo(size * 0.4 + spikeLength, -size * 0.15);
        context.lineTo(size * 0.4 + spikeLength, size * 0.15);
        context.closePath();
        context.fill();
        context.stroke();
        
        // Núcleo brillante
        context.fillStyle = '#ffff00';
        context.beginPath();
        context.arc(0, 0, size * 0.2, 0, Math.PI * 2);
        context.fill();
        
        context.restore();
    }

    /**
     * Dibuja un icono de escudo usando formas geométricas básicas.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del centro del icono
     * @param {number} y - Posición Y del centro del icono
     * @param {number} size - Tamaño del icono
     * @param {string} color - Color del escudo
     */
    drawShieldIcon(context, x, y, size, color) {
        context.save();
        context.translate(x, y);
        
        // Escudo formado por un semicírculo superior y un triángulo inferior
        context.fillStyle = color;
        context.strokeStyle = '#ffffff';
        context.lineWidth = 1.5;
        
        // Semicírculo superior (parte curva del escudo)
        context.beginPath();
        context.arc(0, -size * 0.15, size * 0.35, Math.PI, 0, false);
        context.lineTo(size * 0.35, size * 0.2);
        context.lineTo(0, size * 0.4);
        context.lineTo(-size * 0.35, size * 0.2);
        context.closePath();
        context.fill();
        context.stroke();
        
        // Línea central vertical para dar profundidad
        context.strokeStyle = '#ffffff';
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(0, -size * 0.15);
        context.lineTo(0, size * 0.35);
        context.stroke();
        
        // Punto central brillante
        context.fillStyle = '#ffffff';
        context.beginPath();
        context.arc(0, size * 0.1, size * 0.08, 0, Math.PI * 2);
        context.fill();
        
        context.restore();
    }

    /**
     * Dibuja un icono de arma según el modo de arma actual (estilo pixel art).
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del centro del icono
     * @param {number} y - Posición Y del centro del icono
     * @param {string} weaponMode - Modo de arma: 'basic', 'fastShot', 'damageBoost', 'doubleShot', 'piercing'
     */
    drawWeaponIcon(context, x, y, weaponMode) {
        context.save();
        // HUD ARMA: icono ampliado
        // Tamaño del icono: aproximadamente 28x18 px (aumentado desde 18x12)
        const iconWidth = 28;
        const iconHeight = 18;
        const iconX = x - iconWidth / 2;
        const iconY = y - iconHeight / 2;
        
        // Colores de la paleta
        const gunColor = COLORS.PLAYER_GUN || '#333333';
        const gunDetailColor = COLORS.PLAYER_GUN_DETAIL || '#222222';
        const highlightColor = COLORS.HUD_HIGHLIGHT_COLOR || '#00ffff';
        const bulletColor = COLORS.PROJECTILE_FILL || '#00ffff';
        
        // Borde más marcado para mejor visibilidad
        const borderColor = COLORS.HUD_HIGHLIGHT_COLOR || '#ffffff';
        const borderWidth = 1.5;
        
        if (weaponMode === 'basic') {
            // Pistola básica: culata + cañón simple
            // Culata (parte trasera) - escalada proporcionalmente
            context.fillStyle = gunColor;
            context.fillRect(iconX, iconY + 5, 9, 9);
            context.strokeStyle = borderColor;
            context.lineWidth = borderWidth;
            context.strokeRect(iconX, iconY + 5, 9, 9);
            
            // Cañón (parte delantera) - escalado proporcionalmente
            context.fillStyle = gunDetailColor;
            context.fillRect(iconX + 9, iconY + 6, 12, 6);
            context.strokeStyle = borderColor;
            context.lineWidth = borderWidth;
            context.strokeRect(iconX + 9, iconY + 6, 12, 6);
            
            // Detalle del gatillo - escalado proporcionalmente
            context.fillStyle = gunColor;
            context.fillRect(iconX + 3, iconY + 12, 5, 3);
            
        } else if (weaponMode === 'fastShot') {
            // Pistola con líneas de velocidad delante del cañón
            // Culata
            context.fillStyle = gunColor;
            context.fillRect(iconX, iconY + 5, 9, 9);
            context.strokeStyle = borderColor;
            context.lineWidth = borderWidth;
            context.strokeRect(iconX, iconY + 5, 9, 9);
            
            // Cañón
            context.fillStyle = gunDetailColor;
            context.fillRect(iconX + 9, iconY + 6, 12, 6);
            context.strokeStyle = borderColor;
            context.lineWidth = borderWidth;
            context.strokeRect(iconX + 9, iconY + 6, 12, 6);
            
            // Líneas de velocidad (3 líneas bien visibles delante del cañón)
            context.fillStyle = highlightColor;
            context.fillRect(iconX + 21, iconY + 7, 3, 4);
            context.fillRect(iconX + 24, iconY + 7, 3, 4);
            context.fillRect(iconX + 27, iconY + 7, 3, 4);
            
            // Detalle del gatillo
            context.fillStyle = gunColor;
            context.fillRect(iconX + 3, iconY + 12, 5, 3);
            
        } else if (weaponMode === 'damageBoost') {
            // Pistola con símbolo "+" brillante encima
            // Culata
            context.fillStyle = gunColor;
            context.fillRect(iconX, iconY + 5, 9, 9);
            context.strokeStyle = borderColor;
            context.lineWidth = borderWidth;
            context.strokeRect(iconX, iconY + 5, 9, 9);
            
            // Cañón más grueso (núcleo más visible)
            context.fillStyle = gunDetailColor;
            context.fillRect(iconX + 9, iconY + 4, 12, 10);
            context.strokeStyle = borderColor;
            context.lineWidth = borderWidth;
            context.strokeRect(iconX + 9, iconY + 4, 12, 10);
            
            // Símbolo "+" más grande y visible
            context.fillStyle = highlightColor;
            context.fillRect(iconX + 12, iconY, 3, 10);
            context.fillRect(iconX + 9, iconY + 3, 9, 3);
            
            // Detalle del gatillo
            context.fillStyle = gunColor;
            context.fillRect(iconX + 3, iconY + 12, 5, 3);
            
        } else if (weaponMode === 'doubleShot') {
            // Pistola de doble cañón: dos tubos paralelos claramente separados
            // Culata
            context.fillStyle = gunColor;
            context.fillRect(iconX, iconY + 5, 9, 9);
            context.strokeStyle = borderColor;
            context.lineWidth = borderWidth;
            context.strokeRect(iconX, iconY + 5, 9, 9);
            
            // Doble cañón (dos tubos paralelos bien separados)
            context.fillStyle = gunDetailColor;
            // Cañón superior
            context.fillRect(iconX + 9, iconY + 4, 12, 3);
            context.strokeStyle = borderColor;
            context.lineWidth = borderWidth;
            context.strokeRect(iconX + 9, iconY + 4, 12, 3);
            // Cañón inferior
            context.fillRect(iconX + 9, iconY + 11, 12, 3);
            context.strokeRect(iconX + 9, iconY + 11, 12, 3);
            
            // Detalle del gatillo
            context.fillStyle = gunColor;
            context.fillRect(iconX + 3, iconY + 12, 5, 3);
            
        } else if (weaponMode === 'piercing') {
            // Bala estilizada con punta afilada y flecha que la atraviesa - más visible
            // Cuerpo de la bala (rectángulo central) - más grande
            context.fillStyle = bulletColor;
            context.fillRect(iconX + 9, iconY + 6, 9, 6);
            context.strokeStyle = borderColor;
            context.lineWidth = borderWidth;
            context.strokeRect(iconX + 9, iconY + 6, 9, 6);
            
            // Punta afilada (triángulo delantero) - más grande
            context.beginPath();
            context.moveTo(iconX + 18, iconY + 6);
            context.lineTo(iconX + 24, iconY + 9);
            context.lineTo(iconX + 18, iconY + 12);
            context.closePath();
            context.fillStyle = bulletColor;
            context.fill();
            context.strokeStyle = borderColor;
            context.lineWidth = borderWidth;
            context.stroke();
            
            // Flecha que atraviesa (línea horizontal que sobresale) - más gruesa y visible
            context.strokeStyle = highlightColor;
            context.lineWidth = 3;
            context.beginPath();
            context.moveTo(iconX + 2, iconY + 9);
            context.lineTo(iconX + 24, iconY + 9);
            context.stroke();
            
            // Puntas de la flecha - más grandes y visibles
            context.fillStyle = highlightColor;
            // Punta izquierda
            context.beginPath();
            context.moveTo(iconX + 2, iconY + 9);
            context.lineTo(iconX + 6, iconY + 6);
            context.lineTo(iconX + 6, iconY + 12);
            context.closePath();
            context.fill();
            // Punta derecha
            context.beginPath();
            context.moveTo(iconX + 24, iconY + 9);
            context.lineTo(iconX + 20, iconY + 6);
            context.lineTo(iconX + 20, iconY + 12);
            context.closePath();
            context.fill();
            
        } else {
            // Fallback: pistola básica si el modo no es reconocido
            context.fillStyle = gunColor;
            context.fillRect(iconX, iconY + 5, 9, 9);
            context.strokeStyle = borderColor;
            context.lineWidth = borderWidth;
            context.strokeRect(iconX, iconY + 5, 9, 9);
            
            context.fillStyle = gunDetailColor;
            context.fillRect(iconX + 9, iconY + 6, 12, 6);
            context.strokeRect(iconX + 9, iconY + 6, 12, 6);
        }
        
        context.restore();
    }

    /**
     * Dibuja un icono de corazón estilizado que cambia de color según el porcentaje de vida.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del centro del icono
     * @param {number} y - Posición Y del centro del icono
     * @param {number} size - Tamaño del icono
     * @param {number} healthRatio - Porcentaje de vida (0.0 - 1.0)
     * @param {number} time - Tiempo de animación (usado para parpadeo)
     */
    drawHeartIcon(context, x, y, size, healthRatio, time) {
        context.save();
        context.translate(x, y);
        
        // Calcular colores según el porcentaje de vida
        let fillColor, strokeColor;
        let useGlow = false;
        
        if (healthRatio > 0.6) {
            // Vida alta: verde/amarillo suave
            fillColor = '#00ff66';
            strokeColor = '#00cc44';
        } else if (healthRatio >= 0.3) {
            // Vida media: naranja
            fillColor = '#ff8800';
            strokeColor = '#cc6600';
        } else {
            // Vida baja: contorno rojo brillante, interior oscuro
            fillColor = '#220000'; // Casi negro
            strokeColor = '#ff0000'; // Rojo brillante
            useGlow = true;
        }
        
        // Parpadeo cuando la vida es baja
        let alpha = 1.0;
        let strokeWidth = 2;
        
        if (healthRatio < 0.3) {
            const blinkSpeed = 0.015; // Velocidad del parpadeo
            const blinkPhase = Math.sin(time * blinkSpeed);
            alpha = 0.4 + (blinkPhase + 1) * 0.3; // Oscila entre 0.4 y 1.0
            strokeWidth = 2 + blinkPhase * 1.5; // El grosor del borde también parpadea
        }
        
        context.globalAlpha = alpha;
        context.lineWidth = strokeWidth;
        
        // Efecto de brillo/glow cuando vida baja
        if (useGlow && healthRatio < 0.3) {
            context.shadowBlur = 8;
            context.shadowColor = '#ff0000';
        }
        
        // Dibujar el corazón como una forma única continua
        const heartScale = size / 14; // Escala base
        const radius = heartScale * 3; // Radio de los lóbulos superiores
        
        context.beginPath();
        
        // Empezar desde el lado izquierdo (punto de unión)
        context.moveTo(-heartScale * 4, 0);
        
        // Arco superior izquierdo (lóbulo izquierdo)
        context.arc(-heartScale * 2, -heartScale * 2, radius, Math.PI, 0, false);
        
        // Arco superior derecho (lóbulo derecho)
        context.arc(heartScale * 2, -heartScale * 2, radius, Math.PI, 0, false);
        
        // Línea hacia la punta inferior
        context.lineTo(0, heartScale * 5);
        
        // Cerrar el path (vuelve al inicio)
        context.closePath();
        
        // Relleno del corazón
        context.fillStyle = fillColor;
        context.fill();
        
        // Contorno del corazón
        context.strokeStyle = strokeColor;
        context.stroke();
        
        // Si la vida es alta o media, añadir un punto brillante en el centro
        if (healthRatio >= 0.3) {
            context.fillStyle = '#ffffff';
            const oldAlpha = context.globalAlpha;
            context.globalAlpha = 0.6 * oldAlpha; // Mantener el alpha base si hay parpadeo
            context.beginPath();
            context.arc(0, heartScale * 2, heartScale * 2, 0, Math.PI * 2);
            context.fill();
            context.globalAlpha = oldAlpha;
        }
        
        context.restore();
    }

    /**
     * Dibuja un mini icono simplificado del personaje (Kevin).
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     * @param {number} x - Posición X del centro del icono
     * @param {number} y - Posición Y del centro del icono
     * @param {number} size - Tamaño del icono
     * @param {string} characterType - Tipo de personaje ('KEVIN' o 'BABA')
     */
    drawCharacterIcon(context, x, y, size, characterType, gameTime = 0) {
        context.save();
        
        // Animación de latido (respiración) usando escalado suave
        const heartbeatSpeed = 0.003; // Velocidad del latido
        const heartbeatScale = 0.95 + Math.sin(gameTime * heartbeatSpeed) * 0.05; // Entre 0.95 y 1.05
        
        context.translate(x, y);
        context.scale(heartbeatScale, heartbeatScale);
        
        // Obtener colores según el personaje seleccionado
        const profile = CHARACTER_PROFILES[characterType] || CHARACTER_PROFILES.KEVIN;
        const colors = profile.colors.normal;
        
        const skinColor = colors.skin;
        const hairColor = colors.hair;
        const shirtColor = colors.shirt;
        const pantsColor = colors.pants;
        
        // Escala para el mini icono (más pequeño que el personaje real)
        const scale = size / 40; // Basado en PLAYER_WIDTH = 40
        
        // Cabeza (rectángulo pequeño)
        const headWidth = 12 * scale;
        const headHeight = 12 * scale;
        const headX = -headWidth / 2;
        const headY = -size * 0.3;
        
        context.fillStyle = skinColor;
        context.fillRect(headX, headY, headWidth, headHeight);
        context.strokeStyle = '#ffffff';
        context.lineWidth = 1;
        context.strokeRect(headX, headY, headWidth, headHeight);
        
        // Pelo (sobre la cabeza)
        context.fillStyle = hairColor;
        context.fillRect(headX - 1, headY - 2, headWidth + 2, 3 * scale);
        context.strokeRect(headX - 1, headY - 2, headWidth + 2, 3 * scale);
        
        // Cuerpo (camiseta)
        const bodyWidth = 10 * scale;
        const bodyHeight = 15 * scale;
        const bodyX = -bodyWidth / 2;
        const bodyY = headY + headHeight;
        
        context.fillStyle = shirtColor;
        context.fillRect(bodyX, bodyY, bodyWidth, bodyHeight);
        context.strokeRect(bodyX, bodyY, bodyWidth, bodyHeight);
        
        // Detalle especial de BABA: acento rojo en el pecho
        if (characterType === 'BABA' && colors.accent) {
            const accentY = bodyY + 3 * scale;
            const accentWidth = 4 * scale;
            const accentHeight = 2 * scale;
            context.fillStyle = colors.accent;
            context.fillRect(-accentWidth / 2, accentY, accentWidth, accentHeight);
        }
        
        // Piernas (pantalones)
        const legWidth = 4 * scale;
        const legHeight = 12 * scale;
        const legGap = 1 * scale;
        const legsBaseX = -legWidth - legGap / 2;
        
        context.fillStyle = pantsColor;
        // Pierna izquierda
        context.fillRect(bodyX + legsBaseX, bodyY + bodyHeight, legWidth, legHeight);
        context.strokeRect(bodyX + legsBaseX, bodyY + bodyHeight, legWidth, legHeight);
        // Pierna derecha
        context.fillRect(bodyX - legsBaseX - legWidth, bodyY + bodyHeight, legWidth, legHeight);
        context.strokeRect(bodyX - legsBaseX - legWidth, bodyY + bodyHeight, legWidth, legHeight);
        
        // Barba de BABA (si tiene)
        if (profile.hasBeard) {
            const beardY = headY + headHeight - 2 * scale;
            const beardWidth = headWidth * 0.6;
            const beardHeight = 2 * scale;
            context.fillStyle = '#8b7355'; // Color marrón para la barba
            context.fillRect(-beardWidth / 2, beardY, beardWidth, beardHeight);
        }
        
        context.restore();
    }

    /**
     * Dibuja el HUD profesional con diseño de tres bloques organizados.
     * HUD unificado en la parte superior del canvas con iconos, paneles y controles básicos.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawHUD(context) {
        const HUD_HEIGHT = 80;
        const PADDING = 20;
        const FONT_SIZE = 20;
        const FONT_SIZE_SMALL = 13; // Para controles
        const ICON_SIZE = 28; // Icono de corazón más grande
        const ICON_SPACING = 10;
        const BLOCK_SPACING = 30; // Espacio entre bloques
        
        // ============================================
        // Panel superior semitransparente (banda oscura)
        // ============================================
        context.fillStyle = COLORS.HUD_BACKGROUND_COLOR || 'rgba(0, 0, 0, 0.7)';
        context.fillRect(0, 0, this.width, HUD_HEIGHT);
        
        // Borde inferior del panel con efecto neón sutil usando HUD_HIGHLIGHT_COLOR
        const highlightR = parseInt(COLORS.HUD_HIGHLIGHT_COLOR.slice(1, 3), 16);
        const highlightG = parseInt(COLORS.HUD_HIGHLIGHT_COLOR.slice(3, 5), 16);
        const highlightB = parseInt(COLORS.HUD_HIGHLIGHT_COLOR.slice(5, 7), 16);
        context.strokeStyle = `rgba(${highlightR}, ${highlightG}, ${highlightB}, 0.5)`;
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(0, HUD_HEIGHT);
        context.lineTo(this.width, HUD_HEIGHT);
        context.stroke();
        
        context.font = `bold ${FONT_SIZE}px "Courier New", monospace`;
        context.textBaseline = 'middle';
        
        const centerY = HUD_HEIGHT / 2;
        
        // ============================================
        // BLOQUE IZQUIERDA: Personaje (icono + nombre + barra de vida)
        // ============================================
        context.textAlign = 'left';
        const leftX = PADDING;
        const characterBlockY = 10; // Margen superior del bloque
        
        // Dimensiones del bloque de personaje
        const iconBoxSize = 40; // Tamaño del recuadro del icono
        const iconBoxX = leftX;
        const iconBoxY = characterBlockY;
        
        // Fondo semitransparente del bloque de personaje usando HUD_BACKGROUND_COLOR
        const blockWidth = iconBoxSize + 250; // Ancho: icono + espacio + corazón + barra de vida
        const blockHeight = 75; // Aumentado para incluir tagline
        context.fillStyle = COLORS.HUD_BACKGROUND_COLOR || 'rgba(0, 20, 40, 0.6)';
        context.fillRect(iconBoxX - 5, iconBoxY - 5, blockWidth, blockHeight);
        context.strokeStyle = COLORS.HUD_HIGHLIGHT_COLOR;
        context.lineWidth = 2;
        context.strokeRect(iconBoxX - 5, iconBoxY - 5, blockWidth, blockHeight);
        
        // Dibujar mini icono del personaje dentro del recuadro
        const iconCenterX = iconBoxX + iconBoxSize / 2;
        const iconCenterY = iconBoxY + iconBoxSize / 2;
        const characterType = this.player.characterType || this.selectedCharacter || 'KEVIN';
        this.drawCharacterIcon(context, iconCenterX, iconCenterY, iconBoxSize - 8, characterType, this.gameTime);
        
        // Nombre del personaje (a la derecha del icono)
        const nameX = iconBoxX + iconBoxSize + 10;
        const nameY = iconBoxY + 10;
        context.font = `bold 16px "Courier New", monospace`;
        context.fillStyle = 'rgba(0, 0, 0, 0.9)';
        context.fillText(characterType, nameX + 2, nameY + 2);
        context.fillStyle = COLORS.HUD_TEXT_LEVEL;
        context.fillText(characterType, nameX, nameY);
        
        // HUD: eliminado texto TEST
        
        // Tagline del personaje (debajo del nombre, en tamaño pequeño)
        const tagline = this.player.tagline || CHARACTER_CONFIG[characterType]?.tagline || '';
        if (tagline) {
            const taglineY = nameY + 16;
            context.font = `italic 11px "Courier New", monospace`;
            context.fillStyle = 'rgba(0, 0, 0, 0.7)';
            context.fillText(tagline, nameX + 2, taglineY + 2);
            context.fillStyle = 'rgba(150, 200, 255, 0.8)'; // Color más suave para el tagline
            context.fillText(tagline, nameX, taglineY);
        }
        
        // Barra de vida (debajo del tagline)
        const barX = nameX;
        const barY = nameY + (tagline ? 30 : 18);
        const barWidth = 200;
        const barHeight = 18;
        
        // DETALLE VISUAL: Suavizar la transición de la barra de vida animando el valor visible hacia el valor real
        const realHealthPercent = this.player.health / this.player.maxHealth;
        const animationSpeed = 0.15; // Velocidad de animación (0-1, más alto = más rápido)
        // Interpolar el valor visible hacia el valor real
        this.displayedHealth += (this.player.health - this.displayedHealth) * animationSpeed;
        // Asegurar que no se salga de los límites
        this.displayedHealth = Math.max(0, Math.min(this.displayedHealth, this.player.maxHealth));
        const healthPercent = this.displayedHealth / this.player.maxHealth;
        
        // Icono de corazón a la izquierda de la barra de vida
        const heartSize = 22;
        const heartX = barX - heartSize - 8; // 8px de margen entre corazón y barra
        const heartY = barY + barHeight / 2; // Centrado verticalmente con la barra
        this.drawHeartIcon(context, heartX, heartY, heartSize, healthPercent, this.gameTime);
        
        // Marco de la barra usando HUD_BACKGROUND_COLOR
        context.fillStyle = COLORS.HUD_BACKGROUND_COLOR || 'rgba(0, 0, 0, 0.8)';
        context.fillRect(barX, barY, barWidth, barHeight);
        context.strokeStyle = COLORS.HUD_HIGHLIGHT_COLOR;
        context.lineWidth = 2;
        context.strokeRect(barX, barY, barWidth, barHeight);
        
        // Barra de vida interior (color según porcentaje)
        let barColor = '#00ff00'; // Verde >50%
        if (healthPercent <= 0.2) {
            barColor = '#ff0000'; // Rojo <20%
        } else if (healthPercent <= 0.5) {
            barColor = '#ffaa00'; // Amarillo 20-50%
        }
        
        const fillWidth = barWidth * healthPercent;
        
        // FX: feedback de daño HUD - Flash de barra de vida al recibir daño
        let barAlpha = 1.0;
        if (this.damageFlashTime > 0) {
            const t = this.damageFlashTime / this.DAMAGE_FLASH_DURATION;
            // Interpolar alpha para efecto de parpadeo
            barAlpha = 0.4 + (t * 0.6); // Oscila entre 0.4 y 1.0
            // Cambiar color a rojo/amarillo durante el flash
            if (t > 0.5) {
                barColor = '#ff0000'; // Rojo intenso al inicio
            } else {
                barColor = '#ffaa00'; // Amarillo después
            }
        } else if (healthPercent < 0.3) {
            // Parpadeo cuando vida < 30% (solo si no hay flash de daño)
            const blinkSpeed = 0.01; // Velocidad del parpadeo
            const blinkPhase = Math.sin(this.gameTime * blinkSpeed);
            barAlpha = 0.5 + blinkPhase * 0.5; // Oscila entre 0.5 y 1.0
            
            // Alternar entre verde y amarillo cuando vida < 30%
            if (blinkPhase > 0) {
                barColor = '#00ff00'; // Verde
            } else {
                barColor = '#ffaa00'; // Amarillo
            }
        }
        
        context.save();
        context.globalAlpha = barAlpha;
        context.fillStyle = barColor;
        context.fillRect(barX + 2, barY + 2, fillWidth - 4, barHeight - 4);
        context.restore();
        
        // Reflejo cian que recorre la barra de vida
        if (fillWidth > 4) {
            const reflectionSpeed = 0.002; // Velocidad del reflejo
            const reflectionPhase = (this.gameTime * reflectionSpeed) % (Math.PI * 2);
            const reflectionPosition = (Math.sin(reflectionPhase) * 0.5 + 0.5) * fillWidth; // Entre 0 y fillWidth
            
            const reflectionWidth = 30; // Ancho del reflejo
            const reflectionX = barX + 2 + reflectionPosition - reflectionWidth / 2;
            
            // Crear gradiente para el reflejo
            const gradient = context.createLinearGradient(reflectionX, barY + 2, reflectionX + reflectionWidth, barY + 2);
            gradient.addColorStop(0, 'rgba(0, 255, 255, 0)');
            gradient.addColorStop(0.5, 'rgba(0, 255, 255, 0.6)');
            gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
            
            context.fillStyle = gradient;
            context.fillRect(
                Math.max(barX + 2, reflectionX),
                barY + 2,
                Math.min(reflectionWidth, barX + 2 + fillWidth - 4 - Math.max(barX + 2, reflectionX)),
                barHeight - 4
            );
        }
        
        // Texto de vida (centrado en la barra)
        const healthText = `${Math.ceil(this.player.health)}/${this.player.maxHealth}`;
        context.font = `bold 11px "Courier New", monospace`;
        context.fillStyle = '#ffffff';
        context.textAlign = 'center';
        context.fillText(healthText, barX + barWidth / 2, barY + barHeight / 2 + 1);
        context.textAlign = 'left';
        
        // ============================================
        // BLOQUE CENTRO: Arma/Power-up con icono
        // ============================================
        context.textAlign = 'center';
        const centerX = this.width / 2;
        
        context.textAlign = 'center';
        
        const weaponType = this.player.getCurrentWeaponType();
        const powerUpInfo = this.player.getActivePowerUpInfo();
        let weaponText = '';
        let weaponColor = COLORS.HUD_TEXT_POWERUP_NONE;
        let iconType = 'bullet'; // 'bullet', 'lightning', 'explosion'
        
        // Verificar si el escudo está activo (tiene prioridad visual en el HUD)
        const hasShieldActive = (this.player.hasShield && this.player.shieldTimer > 0) || 
                                (this.player.shield && this.player.shieldTimer > 0);
        
        if (hasShieldActive) {
            // Mostrar escudo activo con tiempo restante
            const shieldTimeSeconds = Math.round(this.player.shieldTimer / 100) / 10;
            weaponText = `Escudo activo (${shieldTimeSeconds}s)`;
            weaponColor = '#00ff88'; // Verde cian para escudo
            iconType = 'shield'; // Nuevo tipo de icono para escudo
        } else if (weaponType === 'fastShot') {
            // Redondear tiempo a un decimal
            const timeSeconds = Math.round((powerUpInfo && powerUpInfo.type === 'fastShot' ? powerUpInfo.timeRemaining : this.player.fastShotTimer) / 100) / 10;
            weaponText = `Arma: disparo rápido (${timeSeconds}s)`;
            weaponColor = COLORS.HUD_TEXT_POWERUP;
            iconType = 'lightning';
        } else if (weaponType === 'damageBoost') {
            // Redondear tiempo a un decimal
            const timeSeconds = Math.round((powerUpInfo && powerUpInfo.type === 'damageBoost' ? powerUpInfo.timeRemaining : this.player.damageBoostTimer) / 100) / 10;
            weaponText = `Arma: daño extra (${timeSeconds}s)`;
            weaponColor = '#ff4444';
            iconType = 'explosion';
        } else if (weaponType === 'doubleShot') {
            // Redondear tiempo a un decimal
            const timeSeconds = Math.round((powerUpInfo && powerUpInfo.type === 'doubleShot' ? powerUpInfo.timeRemaining : this.player.doubleShotTimer) / 100) / 10;
            weaponText = `Arma: doble disparo (${timeSeconds}s)`;
            weaponColor = '#aa44ff'; // Púrpura para doubleShot
            iconType = 'bullet'; // Usar icono de bala (se puede mejorar después)
        } else if (weaponType === 'piercing') {
            // Redondear tiempo a un decimal
            const timeSeconds = Math.round((powerUpInfo && powerUpInfo.type === 'piercing' ? powerUpInfo.timeRemaining : this.player.piercingTimer) / 100) / 10;
            weaponText = `Arma: perforante (${timeSeconds}s)`;
            weaponColor = '#ff8844'; // Naranja para piercing
            iconType = 'explosion'; // Usar icono de explosión (se puede mejorar después)
        } else {
            weaponText = 'Arma: básica';
            weaponColor = '#aaaaaa';
            iconType = 'bullet';
        }
        
        // HUD ARMA: icono ampliado
        // Dibujar icono de arma según el weaponMode del player
        const textWidth = context.measureText(weaponText).width;
        const WEAPON_ICON_WIDTH = 28; // Ancho del icono de arma ampliado (pixel art)
        const WEAPON_ICON_SPACING = 10; // Espacio entre icono y texto (aumentado para mejor separación)
        const iconX = centerX - textWidth / 2 - WEAPON_ICON_WIDTH - WEAPON_ICON_SPACING;
        
        // HUD ARMA: FLASH CAMBIO MODO - dibujar flash si está activo
        let flashAlpha = 0;
        if (this.weaponHudFlashTime > 0) {
            const t = this.weaponHudFlashTime / this.WEAPON_HUD_FLASH_DURATION;
            flashAlpha = t; // de 1 a 0
        }
        
        // Calcular área del arma para el flash (icono + texto)
        const weaponAreaX = iconX - 5;
        const weaponAreaY = centerY - 15;
        const weaponAreaWidth = textWidth + WEAPON_ICON_WIDTH + WEAPON_ICON_SPACING + 20;
        const weaponAreaHeight = 30;
        
        // Dibujar flash si está activo
        if (flashAlpha > 0) {
            context.save();
            context.globalAlpha = flashAlpha * 0.7;
            context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
            context.shadowBlur = 15;
            context.shadowColor = COLORS.HUD_HIGHLIGHT_COLOR;
            
            // Dibujar rectángulo redondeado con halo
            const drawRoundedRect = (x, y, w, h, radius) => {
                context.beginPath();
                context.moveTo(x + radius, y);
                context.lineTo(x + w - radius, y);
                context.quadraticCurveTo(x + w, y, x + w, y + radius);
                context.lineTo(x + w, y + h - radius);
                context.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
                context.lineTo(x + radius, y + h);
                context.quadraticCurveTo(x, y + h, x, y + h - radius);
                context.lineTo(x, y + radius);
                context.quadraticCurveTo(x, y, x + radius, y);
                context.closePath();
            };
            
            drawRoundedRect(weaponAreaX, weaponAreaY, weaponAreaWidth, weaponAreaHeight, 5);
            context.fill();
            context.shadowBlur = 0;
            context.restore();
        }
        
        // Si hay escudo activo, usar el icono de escudo existente
        if (hasShieldActive) {
            this.drawShieldIcon(context, iconX, centerY, ICON_SIZE * 0.8, weaponColor);
        } else {
            // Usar el nuevo icono de arma basado en weaponMode
            this.drawWeaponIcon(context, iconX + WEAPON_ICON_WIDTH / 2, centerY, this.player.weaponMode);
        }
        
        // Sombra del texto
        context.fillStyle = 'rgba(0, 0, 0, 0.9)';
        context.fillText(weaponText, centerX + 2, centerY + 2);
        
        // Texto principal
        context.fillStyle = weaponColor;
        context.fillText(weaponText, centerX, centerY);
        
        // ============================================
        // BLOQUE CENTRO-DERECHA: Chips recolectados y Dificultad
        // ============================================
        context.textAlign = 'left';
        const chipsX = centerX + 200; // A la derecha del arma
        if (this.totalCollectibles > 0) {
            const chipsText = `Chips: ${this.collectedCount}/${this.totalCollectibles}`;
            context.font = `bold 16px "Courier New", monospace`;
            context.fillStyle = 'rgba(0, 0, 0, 0.9)';
            context.fillText(chipsText, chipsX + 2, centerY + 2);
            context.fillStyle = '#00ffff';
            context.fillText(chipsText, chipsX, centerY);
        }
        
        // Mostrar dificultad debajo de los chips
        const difficultyText = `Modo: ${this.difficulty === 'HARD' ? 'Difícil' : 'Normal'}`;
        context.font = `bold 14px "Courier New", monospace`;
        context.fillStyle = 'rgba(0, 0, 0, 0.9)';
        context.fillText(difficultyText, chipsX + 2, centerY + 22);
        context.fillStyle = this.difficulty === 'HARD' ? '#ff6600' : '#88ff88';
        context.fillText(difficultyText, chipsX, centerY + 20);

        // ============================================
        // BLOQUE BOSS: Barra de vida del boss (si existe y está vivo)
        // ============================================
        if (this.bossEnemy && this.bossEnemy.active && this.currentLevelIndex === 2) {
            const bossBarX = this.width / 2;
            const bossBarY = 100;
            const bossBarWidth = 300;
            const bossBarHeight = 25;
            
            // Fondo del panel del boss
            context.fillStyle = 'rgba(0, 0, 0, 0.8)';
            context.fillRect(bossBarX - bossBarWidth / 2 - 10, bossBarY - 10, bossBarWidth + 20, bossBarHeight + 30);
            
            // Borde rojo
            context.strokeStyle = '#ff0000';
            context.lineWidth = 2;
            context.strokeRect(bossBarX - bossBarWidth / 2 - 10, bossBarY - 10, bossBarWidth + 20, bossBarHeight + 30);
            
            // Texto "MINI-BOSS"
            context.font = `bold 16px "Courier New", monospace`;
            context.textAlign = 'center';
            context.fillStyle = '#ff0000';
            context.fillText('MINI-BOSS', bossBarX, bossBarY - 5);
            
            // Fondo de la barra
            context.fillStyle = '#330000';
            context.fillRect(bossBarX - bossBarWidth / 2, bossBarY, bossBarWidth, bossBarHeight);
            
            // Barra de vida
            const bossHealthPercent = this.bossEnemy.health / this.bossEnemy.maxHealth;
            let bossBarColor = '#00ff00';
            if (bossHealthPercent <= 0.2) {
                bossBarColor = '#ff0000';
            } else if (bossHealthPercent <= 0.5) {
                bossBarColor = '#ff8800';
            }
            context.fillStyle = bossBarColor;
            context.fillRect(bossBarX - bossBarWidth / 2 + 2, bossBarY + 2, (bossBarWidth - 4) * bossHealthPercent, bossBarHeight - 4);
            
            // Borde de la barra
            context.strokeStyle = '#ff0000';
            context.lineWidth = 2;
            context.strokeRect(bossBarX - bossBarWidth / 2, bossBarY, bossBarWidth, bossBarHeight);
            
            // Texto de vida
            const bossHealthText = `${Math.ceil(this.bossEnemy.health)}/${this.bossEnemy.maxHealth}`;
            context.font = `bold 14px "Courier New", monospace`;
            context.fillStyle = '#ffffff';
            context.fillText(bossHealthText, bossBarX, bossBarY + bossBarHeight / 2 + 5);
        }
        
        // ============================================
        // BLOQUE DERECHA: Nivel y controles
        // ============================================
        context.textAlign = 'right';
        const rightX = this.width - PADDING;
        
        // Recuadro redondeado para el nivel
        if (this.currentLevelData) {
            const levelNumber = this.currentLevelIndex + 1;
            const levelText = `Nivel ${levelNumber}`;
            const textMetrics = context.measureText(levelText);
            const boxPadding = 14;
            const boxWidth = textMetrics.width + boxPadding * 2;
            const boxHeight = 32;
            const boxX = rightX - boxWidth;
            const boxY = centerY - boxHeight / 2 - 12; // Un poco arriba del centro
            const cornerRadius = 16;
            
            // Fondo del recuadro redondeado
            context.fillStyle = 'rgba(0, 170, 255, 0.25)';
            context.beginPath();
            context.moveTo(boxX + cornerRadius, boxY);
            context.lineTo(boxX + boxWidth - cornerRadius, boxY);
            context.quadraticCurveTo(boxX + boxWidth, boxY, boxX + boxWidth, boxY + cornerRadius);
            context.lineTo(boxX + boxWidth, boxY + boxHeight - cornerRadius);
            context.quadraticCurveTo(boxX + boxWidth, boxY + boxHeight, boxX + boxWidth - cornerRadius, boxY + boxHeight);
            context.lineTo(boxX + cornerRadius, boxY + boxHeight);
            context.quadraticCurveTo(boxX, boxY + boxHeight, boxX, boxY + boxHeight - cornerRadius);
            context.lineTo(boxX, boxY + cornerRadius);
            context.quadraticCurveTo(boxX, boxY, boxX + cornerRadius, boxY);
            context.closePath();
            context.fill();
            
            // Borde del recuadro
            context.strokeStyle = COLORS.HUD_TEXT_LEVEL;
            context.lineWidth = 2;
            context.stroke();
            
            // Texto del nivel
            context.fillStyle = 'rgba(0, 0, 0, 0.9)';
            context.fillText(levelText, rightX - boxPadding + 2, boxY + boxHeight / 2 + 2);
            context.fillStyle = COLORS.HUD_TEXT_LEVEL;
            context.fillText(levelText, rightX - boxPadding, boxY + boxHeight / 2);
            
            // Cronómetro del nivel (debajo del nivel)
            const timeSeconds = Math.floor(this.levelTime / 1000);
            const timeMinutes = Math.floor(timeSeconds / 60);
            const timeSecondsDisplay = timeSeconds % 60;
            const timeText = `${timeMinutes.toString().padStart(2, '0')}:${timeSecondsDisplay.toString().padStart(2, '0')}`;
            const timeTextMetrics = context.measureText(timeText);
            const timeBoxPadding = 10;
            const timeBoxWidth = timeTextMetrics.width + timeBoxPadding * 2;
            const timeBoxHeight = 24;
            const timeBoxX = rightX - timeBoxWidth;
            const timeBoxY = boxY + boxHeight + 4; // Justo debajo del nivel
            const timeBoxCornerRadius = 6;
            
            // Fondo del recuadro del tiempo
            context.fillStyle = 'rgba(0, 100, 150, 0.3)';
            context.beginPath();
            context.moveTo(timeBoxX + timeBoxCornerRadius, timeBoxY);
            context.lineTo(timeBoxX + timeBoxWidth - timeBoxCornerRadius, timeBoxY);
            context.quadraticCurveTo(timeBoxX + timeBoxWidth, timeBoxY, timeBoxX + timeBoxWidth, timeBoxY + timeBoxCornerRadius);
            context.lineTo(timeBoxX + timeBoxWidth, timeBoxY + timeBoxHeight - timeBoxCornerRadius);
            context.quadraticCurveTo(timeBoxX + timeBoxWidth, timeBoxY + timeBoxHeight, timeBoxX + timeBoxWidth - timeBoxCornerRadius, timeBoxY + timeBoxHeight);
            context.lineTo(timeBoxX + timeBoxCornerRadius, timeBoxY + timeBoxHeight);
            context.quadraticCurveTo(timeBoxX, timeBoxY + timeBoxHeight, timeBoxX, timeBoxY + timeBoxHeight - timeBoxCornerRadius);
            context.lineTo(timeBoxX, timeBoxY + timeBoxCornerRadius);
            context.quadraticCurveTo(timeBoxX, timeBoxY, timeBoxX + timeBoxCornerRadius, timeBoxY);
            context.closePath();
            context.fill();
            
            // Borde del recuadro del tiempo
            context.strokeStyle = COLORS.HUD_TEXT_LEVEL;
            context.lineWidth = 1.5;
            context.stroke();
            
            // Texto del tiempo
            context.font = `bold 14px "Courier New", monospace`;
            context.fillStyle = 'rgba(0, 0, 0, 0.9)';
            context.fillText(timeText, rightX - timeBoxPadding + 2, timeBoxY + timeBoxHeight / 2 + 2);
            context.fillStyle = COLORS.HUD_TEXT_LEVEL;
            context.fillText(timeText, rightX - timeBoxPadding, timeBoxY + timeBoxHeight / 2);
            
            // Restaurar fuente para controles
            context.font = `bold ${FONT_SIZE_SMALL}px "Courier New", monospace`;
        }
        
        
        // Recuadro pequeño con controles (debajo del nivel y tiempo)
        context.font = `bold ${FONT_SIZE_SMALL}px "Courier New", monospace`;
        const controlsText = '←/→ mover · Espacio saltar · K disparar';
        const controlsTextMetrics = context.measureText(controlsText);
        const controlsBoxPadding = 10;
        const controlsBoxWidth = controlsTextMetrics.width + controlsBoxPadding * 2;
        const controlsBoxHeight = 24;
        const controlsBoxX = rightX - controlsBoxWidth;
        const controlsBoxY = centerY + 36; // Debajo del nivel y tiempo
        const controlsBoxCornerRadius = 6;
        
        // Fondo del recuadro de controles
        context.fillStyle = 'rgba(30, 30, 45, 0.9)';
        context.beginPath();
        context.moveTo(controlsBoxX + controlsBoxCornerRadius, controlsBoxY);
        context.lineTo(controlsBoxX + controlsBoxWidth - controlsBoxCornerRadius, controlsBoxY);
        context.quadraticCurveTo(controlsBoxX + controlsBoxWidth, controlsBoxY, controlsBoxX + controlsBoxWidth, controlsBoxY + controlsBoxCornerRadius);
        context.lineTo(controlsBoxX + controlsBoxWidth, controlsBoxY + controlsBoxHeight - controlsBoxCornerRadius);
        context.quadraticCurveTo(controlsBoxX + controlsBoxWidth, controlsBoxY + controlsBoxHeight, controlsBoxX + controlsBoxWidth - controlsBoxCornerRadius, controlsBoxY + controlsBoxHeight);
        context.lineTo(controlsBoxX + controlsBoxCornerRadius, controlsBoxY + controlsBoxHeight);
        context.quadraticCurveTo(controlsBoxX, controlsBoxY + controlsBoxHeight, controlsBoxX, controlsBoxY + controlsBoxHeight - controlsBoxCornerRadius);
        context.lineTo(controlsBoxX, controlsBoxY + controlsBoxCornerRadius);
        context.quadraticCurveTo(controlsBoxX, controlsBoxY, controlsBoxX + controlsBoxCornerRadius, controlsBoxY);
        context.closePath();
        context.fill();
        
        // Borde sutil del recuadro
        context.strokeStyle = 'rgba(0, 170, 255, 0.4)';
        context.lineWidth = 1.5;
        context.stroke();
        
        // Texto de controles
        const controlsTextX = rightX - controlsBoxPadding;
        const controlsTextY = controlsBoxY + controlsBoxHeight / 2;
        
        // Sombra del texto
        context.fillStyle = 'rgba(0, 0, 0, 0.8)';
        context.fillText(controlsText, controlsTextX + 1, controlsTextY + 1);
        
        // Texto principal
        context.fillStyle = COLORS.HUD_TEXT_PRIMARY;
        context.fillText(controlsText, controlsTextX, controlsTextY);
        
        // Añadir indicación de pausa a la derecha del bloque de controles
        const pauseText = 'Esc: Pausa';
        const pauseTextMetrics = context.measureText(pauseText);
        const pauseTextX = controlsBoxX - pauseTextMetrics.width - 15; // 15px de separación
        const pauseTextY = controlsTextY;
        
        // Sombra del texto
        context.fillStyle = 'rgba(0, 0, 0, 0.8)';
        context.fillText(pauseText, pauseTextX + 1, pauseTextY + 1);
        
        // Texto principal
        context.fillStyle = COLORS.HUD_TEXT_PRIMARY;
        context.fillText(pauseText, pauseTextX, pauseTextY);

        // Indicador de musica (solo cuando state === 'playing')
        if (this.state === 'playing') {
            context.save();
            context.font = '14px monospace';
            context.fillStyle = isMusicPlaying ? '#00FF00' : '#666666';
            context.fillText(isMusicPlaying ? 'M: ON' : 'M: OFF', this.width - 80, 55);
            context.restore();
        }

        // ============================================
        // MENSAJE TEMPORAL: Checkpoint activado
        // ============================================
        if (this.checkpointMessageTimer > 0) {
            const messageAlpha = Math.min(1, this.checkpointMessageTimer / 500); // Fade out en los últimos 500ms
            const messageY = HUD_HEIGHT + 40;
            
            context.textAlign = 'center';
            context.font = 'bold 20px "Courier New", monospace';
            
            // Sombra del texto
            context.fillStyle = `rgba(0, 0, 0, ${0.8 * messageAlpha})`;
            context.fillText('¡Checkpoint activado!', this.width / 2 + 2, messageY + 2);
            
            // Texto principal
            context.fillStyle = `rgba(0, 255, 0, ${messageAlpha})`;
            context.fillText('¡Checkpoint activado!', this.width / 2, messageY);
            
            context.textAlign = 'left'; // Resetear alineación
        }
        
    }

    /**
     * Dibuja el menú de pausa con overlay semitransparente.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawPauseMenu(context) {
        // Overlay semitransparente oscuro
        context.fillStyle = 'rgba(0, 0, 0, 0.7)';
        context.fillRect(0, 0, this.width, this.height);
        
        // UI: subpágina Guía dentro de pausa
        if (this.pauseView === 'menu') {
            // Vista de menú: mostrar opciones de pausa
            // Panel del menú de pausa centrado
            const panelWidth = 400;
            const panelHeight = 280;
            const panelX = (this.width - panelWidth) / 2;
            const panelY = (this.height - panelHeight) / 2;
            
            // Fondo del panel
            context.fillStyle = 'rgba(20, 20, 35, 0.95)';
            context.fillRect(panelX, panelY, panelWidth, panelHeight);
            
            // Borde del panel con efecto neón
            context.strokeStyle = '#00aaff';
            context.lineWidth = 3;
            context.strokeRect(panelX, panelY, panelWidth, panelHeight);
            
            // Título "PAUSA"
            context.fillStyle = '#00ffff';
            context.font = 'bold 36px "Courier New", monospace';
            context.textAlign = 'center';
            context.textBaseline = 'top';
            context.shadowBlur = 10;
            context.shadowColor = '#00ffff';
            context.fillText('PAUSA', this.width / 2, panelY + 30);
            context.shadowBlur = 0;
            
            // Opciones del menú
            // UI: nombres consistentes guía pausa
            const menuOptions = [
                'Reanudar',
                'Reiniciar nivel',
                'Volver al menú principal',
                'Guía del juego'
            ];
            
            const optionHeight = 50;
            const optionStartY = panelY + 100;
            const optionSpacing = 10;
            
            context.font = 'bold 24px "Courier New", monospace';
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            
            for (let i = 0; i < menuOptions.length; i++) {
                const optionY = optionStartY + i * (optionHeight + optionSpacing);
                const isSelected = this.pauseMenuIndex === i;
                
                // Resaltar opción seleccionada
                if (isSelected) {
                    // Fondo resaltado para la opción seleccionada
                    context.fillStyle = 'rgba(0, 170, 255, 0.3)';
                    context.fillRect(panelX + 20, optionY - optionHeight / 2, panelWidth - 40, optionHeight);
                    
                    // Borde resaltado
                    context.strokeStyle = '#00ffff';
                    context.lineWidth = 2;
                    context.strokeRect(panelX + 20, optionY - optionHeight / 2, panelWidth - 40, optionHeight);
                    
                    // Texto resaltado
                    context.fillStyle = '#00ffff';
                    context.shadowBlur = 5;
                    context.shadowColor = '#00ffff';
                } else {
                    // Texto normal
                    context.fillStyle = '#ffffff';
                    context.shadowBlur = 0;
                }
                
                // Sombra del texto
                context.fillStyle = 'rgba(0, 0, 0, 0.8)';
                context.fillText(menuOptions[i], this.width / 2 + 2, optionY + 2);
                
                // Texto principal
                context.fillStyle = isSelected ? '#00ffff' : '#ffffff';
                if (isSelected) {
                    context.shadowBlur = 5;
                    context.shadowColor = '#00ffff';
                }
                context.fillText(menuOptions[i], this.width / 2, optionY);
                context.shadowBlur = 0;
            }
        } else if (this.pauseView === 'guide') {
            // Vista de guía: mostrar solo la guía sin opciones
            // Panel de la guía centrado
            const panelWidth = 400;
            const panelHeight = 660; // Altura suficiente para la guía completa
            const panelX = (this.width - panelWidth) / 2;
            const panelY = (this.height - panelHeight) / 2;
            
            // Fondo del panel
            context.fillStyle = 'rgba(20, 20, 35, 0.95)';
            context.fillRect(panelX, panelY, panelWidth, panelHeight);
            
            // Borde del panel con efecto neón
            context.strokeStyle = '#00aaff';
            context.lineWidth = 3;
            context.strokeRect(panelX, panelY, panelWidth, panelHeight);
            
            // Título "Guía del juego"
            // UI: nombres consistentes guía pausa
            context.fillStyle = '#00ffff';
            context.font = 'bold 36px "Courier New", monospace';
            context.textAlign = 'center';
            context.textBaseline = 'top';
            context.shadowBlur = 10;
            context.shadowColor = '#00ffff';
            context.fillText('Guía del juego', this.width / 2, panelY + 30);
            context.shadowBlur = 0;
            
            // Contenido de la guía
            context.font = '16px "Courier New", monospace';
            context.textAlign = 'left';
            context.textBaseline = 'top';
            
            const guideStartX = panelX + 30;
            const guideStartY = panelY + 90;
            const guideLineHeight = 20;
            const guideLineSpacing = 4;
            const MARGIN_TITLE_TO_CONTENT = 24;
            const MARGIN_BOTTOM_GUIDE = 24;
            
            let currentY = guideStartY;
            
            // Bloque: Controles
            // UI: nombres consistentes guía pausa
            context.fillStyle = '#00aaff';
            context.font = 'bold 17px "Courier New", monospace';
            context.fillText('Controles:', guideStartX, currentY);
            currentY += guideLineHeight;
            
            context.fillStyle = '#cccccc';
            context.font = '16px "Courier New", monospace';
            const controls = [
                'Mover: ← → / A D',
                'Saltar: Espacio / W / ↑',
                'Disparar: K',
                'Caer por plataforma: S / ↓',
                'Pausa: Esc',
                'Mostrar/Ocultar ayuda: H'
            ];
            controls.forEach(line => {
                context.fillText(line, guideStartX + 10, currentY);
                currentY += guideLineHeight - guideLineSpacing;
            });
            
            currentY += guideLineSpacing * 2;
            
            // Bloque: Objetivo
            // UI: nombres consistentes guía pausa
            context.fillStyle = '#00aaff';
            context.font = 'bold 17px "Courier New", monospace';
            context.fillText('Objetivo:', guideStartX, currentY);
            currentY += guideLineHeight;
            
            context.fillStyle = '#cccccc';
            context.font = '16px "Courier New", monospace';
            const objectives = [
                'Niveles 1 y 2: Reúne todos',
                'los chips y llega a la salida.',
                'Nivel 3: Reúne los chips y',
                'derrota al boss para completar.'
            ];
            objectives.forEach(line => {
                context.fillText(line, guideStartX + 10, currentY);
                currentY += guideLineHeight - guideLineSpacing;
            });
            
            currentY += guideLineSpacing * 2;
            
            // Bloque: HUD
            // UI: nombres consistentes guía pausa
            context.fillStyle = '#00aaff';
            context.font = 'bold 17px "Courier New", monospace';
            context.fillText('HUD:', guideStartX, currentY);
            currentY += guideLineHeight;
            
            context.fillStyle = '#cccccc';
            context.font = '16px "Courier New", monospace';
            const hudInfo = [
                'Arriba izquierda: personaje y vida.',
                'Arriba centro/derecha: arma, chips,',
                'nivel y tiempo.',
                'Feedback: barra de vida y números flotantes.'
            ];
            hudInfo.forEach(line => {
                context.fillText(line, guideStartX + 10, currentY);
                currentY += guideLineHeight - guideLineSpacing;
            });
            
            currentY += guideLineSpacing * 2;
            
            // Bloque: Consejos rápidos
            // UI: nombres consistentes guía pausa
            context.fillStyle = '#00aaff';
            context.font = 'bold 17px "Courier New", monospace';
            context.fillText('Consejos:', guideStartX, currentY);
            currentY += guideLineHeight;
            
            context.fillStyle = '#cccccc';
            context.font = '16px "Courier New", monospace';
            const tips = [
                'Usa las plataformas drop-through',
                'para esquivar enemigos.',
                'Recoge todos los chips antes',
                'de ir a la salida.'
            ];
            tips.forEach(line => {
                context.fillText(line, guideStartX + 10, currentY);
                currentY += guideLineHeight - guideLineSpacing;
            });
            
            // Añadir espacio antes del texto de vuelta
            currentY += guideLineSpacing * 3;
            
            // Texto de instrucción para volver
            // UI: nombres consistentes guía pausa
            context.fillStyle = '#00aaff';
            context.font = 'bold 16px "Courier New", monospace';
            context.textAlign = 'center';
            context.fillText('Esc / B: Volver al menú de pausa', this.width / 2, currentY);
        }
        
        // UI: subpágina Guía dentro de pausa - implementación completada
    }

    /**
     * Dibuja el overlay de ayuda con los controles del juego.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawHelpOverlay(context) {
        // Fondo semitransparente
        context.fillStyle = 'rgba(0, 0, 0, 0.85)';
        context.fillRect(0, 0, this.width, this.height);
        
        // Panel de ayuda centrado
        const panelWidth = 500;
        const panelHeight = 400;
        const panelX = (this.width - panelWidth) / 2;
        const panelY = (this.height - panelHeight) / 2;
        
        // Fondo del panel
        context.fillStyle = 'rgba(20, 20, 35, 0.95)';
        context.fillRect(panelX, panelY, panelWidth, panelHeight);
        
        // Borde del panel
        context.strokeStyle = '#00aaff';
        context.lineWidth = 3;
        context.strokeRect(panelX, panelY, panelWidth, panelHeight);
        
        // Título
        context.fillStyle = '#00ffff';
        context.font = 'bold 32px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'top';
        context.fillText('CONTROLES', this.width / 2, panelY + 30);
        
        // Lista de controles
        context.font = 'bold 20px "Courier New", monospace';
        context.textAlign = 'left';
        context.textBaseline = 'top';
        
        const controls = [
            { key: 'Flechas / A/D', action: 'Movimiento' },
            { key: 'Espacio / W / ↑', action: 'Salto' },
            { key: 'K', action: 'Disparo' },
            { key: 'R', action: 'Reiniciar nivel' },
            { key: 'N', action: 'Siguiente nivel' },
            { key: 'H', action: 'Mostrar/Ocultar ayuda' }
        ];
        
        const startY = panelY + 100;
        const lineHeight = 40;
        const leftMargin = panelX + 50;
        
        controls.forEach((control, index) => {
            const y = startY + index * lineHeight;
            
            // Tecla (en color destacado)
            context.fillStyle = '#00aaff';
            context.fillText(control.key, leftMargin, y);
            
            // Acción (en color normal)
            context.fillStyle = '#ffffff';
            const keyWidth = context.measureText(control.key).width;
            context.fillText(`: ${control.action}`, leftMargin + keyWidth + 10, y);
        });
        
        // Instrucción para cerrar
        context.fillStyle = '#00ffff';
        context.font = 'bold 18px "Courier New", monospace';
        context.textAlign = 'center';
        context.fillText('Pulsa H para cerrar', this.width / 2, panelY + panelHeight - 40);
    }

    /**
     * UI: ayuda in‑game con H
     * Dibuja una pequeña ventana de ayuda in-game en la esquina inferior derecha.
     * @param {CanvasRenderingContext2D} context - Contexto 2D del canvas
     */
    drawIngameHelp(context) {
        // Dimensiones del recuadro de ayuda
        const helpWidth = 280;
        const helpHeight = 140;
        const helpX = this.width - helpWidth - 20; // 20px de margen desde la derecha
        const helpY = this.height - helpHeight - 20; // 20px de margen desde abajo
        const cornerRadius = 6;
        const padding = 12;
        
        // Fondo semitransparente
        context.fillStyle = 'rgba(0, 0, 0, 0.7)';
        context.beginPath();
        context.moveTo(helpX + cornerRadius, helpY);
        context.lineTo(helpX + helpWidth - cornerRadius, helpY);
        context.quadraticCurveTo(helpX + helpWidth, helpY, helpX + helpWidth, helpY + cornerRadius);
        context.lineTo(helpX + helpWidth, helpY + helpHeight - cornerRadius);
        context.quadraticCurveTo(helpX + helpWidth, helpY + helpHeight, helpX + helpWidth - cornerRadius, helpY + helpHeight);
        context.lineTo(helpX + cornerRadius, helpY + helpHeight);
        context.quadraticCurveTo(helpX, helpY + helpHeight, helpX, helpY + helpHeight - cornerRadius);
        context.lineTo(helpX, helpY + cornerRadius);
        context.quadraticCurveTo(helpX, helpY, helpX + cornerRadius, helpY);
        context.closePath();
        context.fill();
        
        // Borde neón (igual que el HUD)
        context.strokeStyle = '#00aaff';
        context.lineWidth = 2;
        context.stroke();
        
        // Texto de ayuda (fuente más pequeña que el HUD)
        context.font = 'bold 14px "Courier New", monospace';
        context.textAlign = 'left';
        context.textBaseline = 'top';
        
        const helpLines = [
            '← → / A D: Mover',
            'Espacio / W / ↑: Saltar',
            'K: Disparar',
            'S / ↓: Caer plataforma',
            'R: Reiniciar nivel'
        ];
        
        const lineHeight = 20;
        const startY = helpY + padding;
        
        helpLines.forEach((line, index) => {
            const y = startY + index * lineHeight;
            // Sombra del texto
            context.fillStyle = 'rgba(0, 0, 0, 0.8)';
            context.fillText(line, helpX + padding + 1, y + 1);
            // Texto principal
            context.fillStyle = '#e0e0e0';
            context.fillText(line, helpX + padding, y);
        });
    }

    // FIX SINTAXIS: métodos duplicados eliminados (drawHelpOverlay y drawIngameHelp duplicados)

    /**
     * Reinicia el nivel actual o vuelve al menú principal.
     * FREEZE FIX: Este método ahora limpia TODOS los estados y arrays para evitar inconsistencias.
     */
    reset() {
        console.log('[STATE] reset() llamado, estado actual:', this.state, 'isGameOver:', this.isGameOver, 'allLevelsCompleted:', this.allLevelsCompleted);
        
        // FIX BLOQUEO ESTADO: Manejar reset desde gameOver correctamente
        // Si se reinicia desde el inicio completo, volver al menú principal
        // Si solo se reinicia el nivel (R durante partida), mantener el personaje
        if (this.allLevelsCompleted || this.isGameOver || this.state === 'gameOver' || this.state === 'gameCompleted') {
            console.log('[STATE] reset() → Reset COMPLETO a mainMenu');
            // Reinicio completo: volver al menú principal
            // === PAUSA DE SONIDO: sfxNight ===
            // Se pausa cuando se reinicia todo el juego (reset completo)
            if (isNightPlaying && sfxNight) {
                sfxNight.pause();
                sfxNight.currentTime = 0;
                isNightPlaying = false;
            }
            // Resetear contadores globales
            this.totalDeaths = 0;
            this.totalEnemiesDefeated = 0;
            this.totalChipsCollected = 0;
            this.maxComboAchieved = 0;
            this.characterUsed = null;
            
            // FREEZE FIX: Resetear TODOS los flags de estado
            // Reinicio completo: volver al menú principal
            this.state = 'mainMenu';
            this.running = true; // CRÍTICO: Siempre asegurar que running esté en true
            this.mainMenuIndex = 0;
            this.characterSelectIndex = 0; // Resetear selección de personaje
            this.showControls = false;
            this.difficultySelectIndex = 0;
            this.difficulty = 'NORMAL';
            this.introShown = false; // Resetear para que se muestre la entrada de nuevo
            this.player = null;
            this.currentLevelIndex = 0;
            this.allLevelsCompleted = false;
            this.isGameOver = false;
            this.levelCompleted = false;
            this.levelCompleted100Percent = false;
            
            // FREEZE FIX: Resetear flags de transición
            this.levelTransitionActive = false;
            this.levelTransitionTimer = 0;
            this.levelTransitionPhase = 0;
            this.nextLevelName = '';
            
            // FREEZE FIX: Limpiar arrays temporales
            this.projectiles = [];
            this.particles = [];
            this.pickupParticles = [];
            this.powerUpParticles = [];
            this.powerUpRings = [];
            this.chipParticles = [];
            this.chipFlashEffects = [];
            this.powerUpFlashEffects = [];
            this.shotEffects = [];
            this.floatingTexts = [];
            
            // FREEZE FIX: Resetear flags de input
            this._lastNPressed = false;
            this._lastRPressed = false;
            
            // FREEZE FIX: Resetear boss
            this.bossEnemy = null;
            this.bossDefeated = false;
            this.bossMessageTimer = 0;
            
            // FREEZE FIX: Resetear ayuda
            this.showHelp = false;
            this.showIngameHelp = false;
            
            console.log('[STATE] reset() completo → estado:', this.state, 'running:', this.running);
        } else {
            console.log('[STATE] reset() → Reinicio de NIVEL', this.currentLevelIndex);
            // Reinicio de nivel: mantener personaje y solo recargar nivel
            // NO resetear contadores globales (se mantienen para toda la partida)
            // FIX BLOQUEO ESTADO: Asegurar que isGameOver y levelCompleted estén en false al reiniciar nivel
            this.isGameOver = false;
            this.levelCompleted = false;
            this.levelCompleted100Percent = false;
            this.levelTransitionActive = false;
            this.levelTransitionTimer = 0;
            this.levelTransitionPhase = 0;
            this.running = true; // CRÍTICO: Siempre asegurar que running esté en true
            this.showHelp = false;
            this.showIngameHelp = false;
            
            // FREEZE FIX: Limpiar proyectiles y efectos antes de recargar
            this.projectiles = [];
            this.floatingTexts = [];
            
            this.loadLevelByIndex(this.currentLevelIndex);
            console.log('[STATE] reset() nivel completo → estado:', this.state, 'running:', this.running);
        }
    }

    /**
     * Pausa o reanuda el juego.
     */
    pause() {
        this.running = false;
    }

    /**
     * Reanuda el juego.
     */
    resume() {
        this.running = true;
    }

    /**
     * Dibuja farolas decorativas de fondo
     */
    drawLamps(context) {
        const levelIndex = this.currentLevelIndex;
        let lamps = [];
        
        if (levelIndex === 0) lamps = backgroundLampsLevel1;
        else if (levelIndex === 1) lamps = backgroundLampsLevel2;
        else if (levelIndex === 2) lamps = backgroundLampsLevel3;
        
        // Aplicar parallax a las farolas (factor 0.8)
        const lampParallaxX = this.cameraX * 0.8;
        
        lamps.forEach(lamp => {
            const lampX = lamp.x - lampParallaxX;
            const lampY = lamp.y;
            
            // Solo dibujar si está en pantalla
            if (lampX > -50 && lampX < CANVAS_WIDTH + 50) {
                // Base en el suelo (rectángulo más ancho)
                context.fillStyle = COLORS.STREETLIGHT_POST;
                context.fillRect(lampX - 4, lampY - 2, 8, 2);
                
                // Poste con degradado vertical (más claro arriba, más oscuro abajo)
                const postGradient = context.createLinearGradient(lampX - 2, lampY - 80, lampX - 2, lampY);
                const postColor = COLORS.STREETLIGHT_POST;
                // Convertir color hex a rgb para el degradado
                const r = parseInt(postColor.slice(1, 3), 16);
                const g = parseInt(postColor.slice(3, 5), 16);
                const b = parseInt(postColor.slice(5, 7), 16);
                postGradient.addColorStop(0, `rgba(${r + 20}, ${g + 20}, ${b + 20}, 1)`); // Más claro arriba
                postGradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 1)`); // Color original abajo
                context.fillStyle = postGradient;
                context.fillRect(lampX - 2, lampY - 80, 4, 80);
                
                // Brazo horizontal
                context.fillStyle = COLORS.STREETLIGHT_POST;
                context.fillRect(lampX - 2, lampY - 80, 20, 3);
                
                // DETALLE VISUAL: Pulso suave de brillo usando globalAlpha con ciclo lento
                const pulseSpeed = 0.002; // Velocidad del pulso (lento)
                const pulsePhase = Math.sin(this.gameTime * pulseSpeed);
                const pulseAlpha = 0.7 + pulsePhase * 0.3; // Oscila entre 0.4 y 1.0
                
                // POLISH: halos de farolas y fondo
                // Halo de luz mejorado (radio mayor, alpha más bajo)
                const lightY = lampY - 78;
                const lightRadius = 15; // Radio mayor
                context.save();
                context.globalAlpha = pulseAlpha;
                // Halo principal con color neón del HUD
                const haloRadius = 50; // Radio del halo (30-60px como se sugiere)
                const lightGradient = context.createRadialGradient(
                    lampX + 18, lightY,
                    0,
                    lampX + 18, lightY,
                    haloRadius
                );
                // Usar color neón del HUD (#00ffff) con transparencia
                lightGradient.addColorStop(0, 'rgba(0, 255, 255, 0.3)');
                lightGradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
                context.fillStyle = lightGradient;
                context.beginPath();
                context.arc(lampX + 18, lightY, haloRadius, 0, Math.PI * 2);
                context.fill();
                context.restore();
                
                // Elipse difusa en el suelo simulando luz sobre la acera
                context.save();
                context.globalAlpha = pulseAlpha;
                const groundLightGradient = context.createRadialGradient(
                    lampX + 18, lampY,
                    0,
                    lampX + 18, lampY,
                    lightRadius * 1.5
                );
                groundLightGradient.addColorStop(0, 'rgba(136, 221, 255, 0.12)');
                groundLightGradient.addColorStop(0.5, 'rgba(136, 221, 255, 0.06)');
                groundLightGradient.addColorStop(1, 'rgba(136, 221, 255, 0)');
                context.fillStyle = groundLightGradient;
                context.beginPath();
                context.ellipse(lampX + 18, lampY, lightRadius * 1.5, lightRadius * 0.8, 0, 0, Math.PI * 2);
                context.fill();
                context.restore();
                
                // Bombilla
                context.save();
                context.globalAlpha = pulseAlpha;
                context.fillStyle = COLORS.STREETLIGHT_LIGHT;
                context.beginPath();
                context.arc(lampX + 18, lightY, 4, 0, Math.PI * 2);
                context.fill();
                context.restore();
            }
        });
    }

    /**
     * MEJORA VISUAL PORTAL Y TRANSICIÓN: Dibuja portal neón elegante
     */
    drawNeonPortal(context) {
        if (!this.goalArea) return;
        
        const allChipsCollected = (this.collectedCount === this.totalChipsLevel && this.totalChipsLevel > 0);
        const portalX = this.goalArea.x;
        const portalY = this.goalArea.y;
        const portalWidth = this.goalArea.width;
        const portalHeight = this.goalArea.height;
        const centerX = portalX + portalWidth / 2;
        const centerY = portalY + portalHeight / 2;
        
        // Halo/aura alrededor del portal
        if (allChipsCollected) {
            const pulse = Math.sin(this.gameTime * 0.005) * 0.3 + 0.7;
            const haloSize = 25;
            const haloGradient = context.createRadialGradient(
                centerX, centerY, 0,
                centerX, centerY, portalWidth / 2 + haloSize
            );
            const goldenR = 255, goldenG = 215, goldenB = 0;
            haloGradient.addColorStop(0, `rgba(${goldenR}, ${goldenG}, ${goldenB}, ${pulse * 0.4})`);
            haloGradient.addColorStop(0.5, `rgba(${goldenR}, ${goldenG}, ${goldenB}, ${pulse * 0.2})`);
            haloGradient.addColorStop(1, `rgba(${goldenR}, ${goldenG}, ${goldenB}, 0)`);
            context.fillStyle = haloGradient;
            context.fillRect(
                portalX - haloSize,
                portalY - haloSize,
                portalWidth + haloSize * 2,
                portalHeight + haloSize * 2
            );
        }
        
        // Marco del portal con bordes neón
        const frameThickness = 4;
        const frameColor = allChipsCollected ? COLORS.GOAL_STROKE_GOLDEN : COLORS.HUD_HIGHLIGHT_COLOR;
        const frameColorAlt = allChipsCollected ? COLORS.GOAL_FILL_GOLDEN : COLORS.PLATFORM_LEVEL1_TOP;
        
        // Borde exterior con glow
        context.save();
        context.shadowBlur = 15;
        context.shadowColor = frameColor;
        context.strokeStyle = frameColor;
        context.lineWidth = frameThickness;
        context.strokeRect(portalX, portalY, portalWidth, portalHeight);
        context.restore();
        
        // Borde interior más sutil
        context.strokeStyle = frameColorAlt;
        context.lineWidth = 2;
        context.strokeRect(portalX + 2, portalY + 2, portalWidth - 4, portalHeight - 4);
        
        // Interior con degradado vertical
        const interiorGradient = context.createLinearGradient(portalX, portalY, portalX, portalY + portalHeight);
        if (allChipsCollected) {
            interiorGradient.addColorStop(0, `rgba(255, 215, 0, 0.3)`);
            interiorGradient.addColorStop(0.5, `rgba(255, 200, 0, 0.2)`);
            interiorGradient.addColorStop(1, `rgba(255, 180, 0, 0.1)`);
        } else {
            interiorGradient.addColorStop(0, `rgba(0, 255, 255, 0.2)`);
            interiorGradient.addColorStop(0.5, `rgba(0, 200, 255, 0.15)`);
            interiorGradient.addColorStop(1, `rgba(0, 150, 255, 0.1)`);
        }
        context.fillStyle = interiorGradient;
        context.fillRect(portalX + frameThickness, portalY + frameThickness, 
                         portalWidth - frameThickness * 2, portalHeight - frameThickness * 2);
        
        // Líneas horizontales tipo escáner (animadas)
        const scanSpeed = this.gameTime * 0.01;
        const scanLineCount = 8;
        const scanLineSpacing = (portalHeight - frameThickness * 2) / scanLineCount;
        context.strokeStyle = allChipsCollected ? `rgba(255, 215, 0, 0.4)` : `rgba(0, 255, 255, 0.3)`;
        context.lineWidth = 1;
        for (let i = 0; i < scanLineCount; i++) {
            const scanY = portalY + frameThickness + i * scanLineSpacing + Math.sin(scanSpeed + i) * 2;
            const alpha = 0.3 + Math.sin(scanSpeed + i * 0.5) * 0.2;
            context.globalAlpha = alpha;
            context.beginPath();
            context.moveTo(portalX + frameThickness, scanY);
            context.lineTo(portalX + portalWidth - frameThickness, scanY);
            context.stroke();
        }
        context.globalAlpha = 1.0;
        
        // Símbolo "M" o icono en el centro (opcional, más sutil)
        context.fillStyle = allChipsCollected ? COLORS.GOAL_FILL_GOLDEN : COLORS.HUD_HIGHLIGHT_COLOR;
        context.font = 'bold 20px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.shadowBlur = 8;
        context.shadowColor = allChipsCollected ? COLORS.GOAL_FILL_GOLDEN : COLORS.HUD_HIGHLIGHT_COLOR;
        context.fillText('M', centerX, centerY);
        context.shadowBlur = 0;
    }

    /**
     * MEJORA VISUAL PORTAL Y TRANSICIÓN: Dibuja la transición de nivel con fade-out/fade-in
     */
    drawLevelTransition(context) {
        if (!this.levelTransitionActive) return;
        
        const phase = this.levelTransitionPhase;
        let alpha = 0;
        
        // Fase 0: Fade-out (0-1000ms)
        if (phase === 0) {
            alpha = Math.min(this.levelTransitionTimer / 1000, 1);
            context.fillStyle = `rgba(0, 0, 0, ${alpha})`;
            context.fillRect(0, 0, this.width, this.height);
        }
        // Fase 1: Texto (1000-2500ms)
        else if (phase === 1) {
            alpha = 0.95; // Pantalla casi oscura
            context.fillStyle = `rgba(0, 0, 0, ${alpha})`;
            context.fillRect(0, 0, this.width, this.height);
            
            // Texto "NIVEL X COMPLETADO" estilo neón
            const levelNum = this.currentLevelIndex + 1;
            const textColor = this.levelCompleted100Percent ? COLORS.GOAL_FILL_GOLDEN : COLORS.HUD_HIGHLIGHT_COLOR;
            
            context.save();
            context.shadowBlur = 20;
            context.shadowColor = textColor;
            context.fillStyle = textColor;
            context.font = 'bold 48px "Courier New", monospace';
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.fillText(`NIVEL ${levelNum} COMPLETADO`, this.width / 2, this.height / 2 - 40);
            context.restore();
            
            // Nombre del siguiente nivel
            if (this.currentLevelIndex < this.levels.length - 1 && this.nextLevelName) {
                context.fillStyle = COLORS.MSG_TEXT_SECONDARY;
                context.font = '24px "Courier New", monospace';
                context.shadowBlur = 10;
                context.shadowColor = COLORS.MSG_TEXT_SECONDARY;
                context.fillText(this.nextLevelName, this.width / 2, this.height / 2 + 20);
                context.shadowBlur = 0;
            }
        }
        // Fase 2: Fade-in (2500-3000ms)
        else if (phase === 2) {
            const fadeInProgress = (this.levelTransitionTimer - 2500) / 500; // 0 a 1 en 500ms
            alpha = 1 - Math.min(fadeInProgress, 1);
            context.fillStyle = `rgba(0, 0, 0, ${alpha})`;
            context.fillRect(0, 0, this.width, this.height);
        }
    }

    /**
     * Dibuja NPCs decorativos de fondo
     */
    drawNPCs(context) {
        // Dibujar todos los NPCs de fondo del nivel actual
        // DETALLE VISUAL: Pasar posición X del jugador para que los NPCs miren al jugador
        const playerX = this.player ? this.player.x : null;
        this.backgroundNpcs.forEach(npc => {
            npc.draw(context, this.cameraX, playerX);
        });
    }

    /**
     * AJUSTE NPCs Y CARTELES: Dibuja carteles y señales decorativas con textos fijos
     */
    drawSigns(context) {
        const currentLevel = this.currentLevelIndex + 1;
        const signs = BACKGROUND_SIGNS[currentLevel];
        if (!signs) return;
        
        // Aplicar parallax a los carteles (factor 0.8, igual que NPCs y edificios cercanos)
        const signParallaxX = this.cameraX * 0.8;
        
        signs.forEach((sign, index) => {
            const signX = sign.x - signParallaxX;
            const signY = sign.y;
            
            // Solo dibujar si está en pantalla
            if (signX > -100 && signX < CANVAS_WIDTH + 100) {
                // DETALLE VISUAL: Pulso suave de brillo usando globalAlpha con ciclo lento
                const pulseSpeed = 0.002; // Velocidad del pulso (lento)
                const pulsePhase = Math.sin(this.gameTime * pulseSpeed);
                const pulseAlpha = 0.7 + pulsePhase * 0.3; // Oscila entre 0.4 y 1.0
                
                context.save();
                context.globalAlpha = pulseAlpha;
                
                // Panel rectangular (monitor/pantalla)
                const panelWidth = 80;
                const panelHeight = 40;
                const panelX = signX - panelWidth / 2;
                const panelY = signY - panelHeight;
                
                // AJUSTE NPCs Y CARTELES: Soporte/poste que conecta el cartel con el edificio
                const supportWidth = 4;
                const supportHeight = 8;
                const supportX = signX - supportWidth / 2;
                const supportY = signY; // Empieza en la parte superior del edificio
                context.fillStyle = COLORS.SIGN_BASE;
                context.fillRect(supportX, supportY, supportWidth, supportHeight);
                
                // Base del panel con color de la paleta
                context.fillStyle = COLORS.SIGN_BASE;
                context.fillRect(panelX, panelY, panelWidth, panelHeight);
                
                // Borde brillante con color neón
                context.strokeStyle = COLORS.HUD_HIGHLIGHT_COLOR;
                context.lineWidth = 2;
                context.strokeRect(panelX, panelY, panelWidth, panelHeight);
                
                // Borde interior más brillante
                context.strokeStyle = COLORS.GOAL_TEXT;
                context.lineWidth = 1;
                context.strokeRect(panelX + 2, panelY + 2, panelWidth - 4, panelHeight - 4);
                
                // AJUSTE NPCs Y CARTELES: Usar texto del sign (ya está fijado en BACKGROUND_SIGNS)
                // Asegurar que el texto sea uno de los permitidos
                const displayText = SIGN_MESSAGES.includes(sign.text) ? sign.text : SIGN_MESSAGES[index % SIGN_MESSAGES.length];
                
                // Texto con fuente pixel/monospace grande y color neón
                context.fillStyle = COLORS.HUD_HIGHLIGHT_COLOR;
                context.font = 'bold 14px "Courier New", monospace';
                context.textAlign = 'center';
                context.textBaseline = 'middle';
                context.fillText(displayText, signX, signY - panelHeight / 2);
                
                // Efecto de brillo adicional (sutil)
                context.shadowBlur = 8;
                context.shadowColor = COLORS.HUD_HIGHLIGHT_COLOR;
                context.fillText(displayText, signX, signY - panelHeight / 2);
                context.shadowBlur = 0;
                
                context.restore();
            }
        });
    }

    /**
     * Dibuja murciélagos decorativos de fondo
     */
    drawBats(context) {
        // POLISH: murciélagos de fondo más visibles
        bats.forEach(bat => {
            const batX = bat.x - this.cameraX * 0.6; // Parallax ligero
            const batY = bat.baseY + Math.sin(bat.sinePhase) * BAT_SINE_AMPLITUDE;
            
            // Solo dibujar si está en pantalla
            if (batX > -30 && batX < CANVAS_WIDTH + 30) {
                context.fillStyle = 'rgba(0, 255, 255, 0.4)'; // Color cian tenue para los murciélagos
                
                // Alas (dos triángulos)
                context.beginPath();
                context.moveTo(batX - 8, batY);
                context.lineTo(batX - 2, batY - 3);
                context.lineTo(batX, batY);
                context.fill();
                
                context.beginPath();
                context.moveTo(batX + 8, batY);
                context.lineTo(batX + 2, batY - 3);
                context.lineTo(batX, batY);
                context.fill();
                
                // Cuerpo pequeño
                context.fillRect(batX - 1, batY - 1, 2, 3);
            }
        });
    }
}

/**
 * ============================================
 * INICIALIZACIÓN DEL CANVAS
 * ============================================
 */
function initCanvas() {
    const canvas = document.getElementById('gameCanvas');
    
    if (!canvas) {
        console.error('Error: No se encontró el elemento #gameCanvas');
        return null;
    }
    

    const context = canvas.getContext('2d');
    
    if (!context) {
        console.error('Error: No se pudo obtener el contexto 2D del canvas');
        return null;
    }
    
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    

    return { canvas, context };
}

/**
 * ============================================
 * GAME LOOP
 * ============================================
 * Bucle principal del juego usando requestAnimationFrame.
 * Calcula el deltaTime y actualiza/dibuja el juego en cada frame.
 * 
 * LOOP INFO:
 * - Nombre de la función de loop: gameLoop
 * - Dónde se llama inicialmente: initGame() línea ~12953-12956
 * - Condiciones que pueden hacer que NO vuelva a llamarse: NINGUNA - siempre llama a requestAnimationFrame al final
 * - IMPORTANTE: El loop SIEMPRE se vuelve a llamar, incluso si game.running es false
 * - CRÍTICO FREEZE FIX: Durante estado 'playing', SIEMPRE se ejecuta game.update() y game.draw()
 * - CRÍTICO FREEZE FIX: El estado 'playing' tiene prioridad absoluta sobre el flag running
 * - NUEVO: Para TODOS los estados válidos, siempre ejecutamos update() y draw()
 */
function gameLoop(timestamp, game, context) {
    // DEBUG: Log cada 3 segundos para verificar que el loop sigue vivo (menos spam)
    if (!window._lastLogTime || timestamp - window._lastLogTime > 3000) {
        console.log('[GAMELOOP]', Math.floor(timestamp/1000) + 's', 'state:', game.state, 'running:', game.running, 
            'levelCompleted:', game.levelCompleted, 'isGameOver:', game.isGameOver, 
            'levelTransitionActive:', game.levelTransitionActive);
        window._lastLogTime = timestamp;
    }
    
    // Validar timestamp y lastTime para evitar deltaTime inválido
    if (!timestamp || isNaN(timestamp)) {
        console.warn('[GAMELOOP] timestamp inválido, reintentando...');
        requestAnimationFrame((ts) => gameLoop(ts, game, context));
        return;
    }
    
    // FIX URGENTE: Si lastTime es 0 o no está inicializado, usar timestamp como referencia
    if (!game.lastTime || game.lastTime === 0) {
        game.lastTime = timestamp;
    }
    
    const deltaTime = timestamp - game.lastTime;
    game.lastTime = timestamp;
    
    // FIX URGENTE: Limitar deltaTime a un máximo razonable para evitar saltos grandes
    // Si el deltaTime es muy grande (p.ej., tab inactivo), limitarlo a ~100ms (6 frames a 60fps)
    const MAX_DELTA_TIME = 100;
    const clampedDeltaTime = Math.min(Math.max(deltaTime, 0), MAX_DELTA_TIME);
    
    // FIX URGENTE: Validar que deltaTime sea válido antes de actualizar
    if (isNaN(clampedDeltaTime)) {
        console.warn('[GAMELOOP] deltaTime NaN, usando 16ms por defecto');
        requestAnimationFrame((ts) => gameLoop(ts, game, context));
        return;
    }

    // ENVOLVER EN TRY-CATCH PARA CAPTURAR ERRORES QUE CONGELEN EL JUEGO
    try {
        // ============================================
        // FREEZE FIX MAESTRO: SIEMPRE ejecutar update/draw para TODOS los estados válidos
        // ============================================
        // El juego NUNCA debe quedarse sin actualizar/dibujar independientemente del estado
        // Cada estado tiene su propia lógica de update() y draw() que debe ejecutarse
        
        const validStates = ['mainMenu', 'characterSelect', 'introStart', 'playing', 'paused', 'gameOver', 'gameCompleted'];
        
        // Verificar que el estado sea válido
        if (!validStates.includes(game.state)) {
            console.error('[GAMELOOP] Estado inválido detectado:', game.state, '- Forzando a mainMenu');
            game.state = 'mainMenu';
            game.running = true;
            game.isGameOver = false;
            game.levelCompleted = false;
        }
        
        // CRÍTICO: Durante 'playing', forzar running = true siempre
        if (game.state === 'playing') {
            game.running = true;
        }
        
        // CRÍTICO: SIEMPRE ejecutar update y draw para todos los estados válidos
        // NO depender del flag 'running' para bloquear la actualización
        game.update(clampedDeltaTime);
        game.draw(context);
        
        // Verificar timeout de seguridad para levelTransition (máximo 10 segundos)
        if (game.levelTransitionActive && game.levelTransitionTimer > 10000) {
            console.warn('[GAMELOOP] levelTransition timeout - forzando finalización');
            game.levelTransitionActive = false;
            game.levelTransitionTimer = 0;
            game.levelTransitionPhase = 0;
        }
        
    } catch (error) {
        console.error('[GAMELOOP ERROR]', error);
        console.error('[GAMELOOP ERROR] Stack:', error.stack);
        console.error('[GAMELOOP ERROR] Estado actual:', game.state);
        // Intentar recuperar el estado del juego
        game.running = true;
        // Si estamos en un estado inválido, volver al menú principal
        if (!['mainMenu', 'introStart', 'playing', 'paused', 'gameOver', 'gameCompleted'].includes(game.state)) {
            console.error('[GAMELOOP ERROR] Estado inválido, volviendo a mainMenu');
            game.state = 'mainMenu';
        }
    }

    // CRÍTICO: Esta línea SIEMPRE se ejecuta, asegurando que el loop nunca se detenga
    requestAnimationFrame((ts) => gameLoop(ts, game, context));
}

/**
 * ============================================
 * INICIALIZACIÓN DEL JUEGO
 * ============================================
 * Se ejecuta cuando el DOM está listo y el script se carga.
 */
function initGame() {
    const canvasData = initCanvas();
    
    if (!canvasData) {
        return;
    }
    
    const { context } = canvasData;
    
    const game = new Game(context, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // UI CLEANUP: visibilidad panel controles menú
    // Inicializar visibilidad del panel de controles
    game.updateControlsPanelVisibility();
    
    // UI: toggle panel de controles (click/teclado)
    const btnControls = document.getElementById('btn-controls');
    const controlsPanel = document.getElementById('controls-panel');
    
    function toggleControlsPanel() {
        if (!controlsPanel) return;
        if (controlsPanel.style.display === 'none' || controlsPanel.style.display === '') {
            controlsPanel.style.display = 'block';
        } else {
            controlsPanel.style.display = 'none';
        }
    }
    
    if (btnControls && controlsPanel) {
        btnControls.addEventListener('click', toggleControlsPanel);
    }
    
    // Tecla M para encender/apagar musica
    document.addEventListener('keydown', (event) => {
        if (event.key.toLowerCase() === 'm') {
            if (isMusicPlaying) {
                bgMusic.pause();
                isMusicPlaying = false;
            } else {
                bgMusic.play()
                    .then(() => { isMusicPlaying = true; })
                    .catch(() => {}); // FIX BLOQUEO ESTADO: Silenciar errores de audio
            }
            return;
        }
    });

    requestAnimationFrame((timestamp) => {
        game.lastTime = timestamp;
        gameLoop(timestamp, game, context);
    });
}

// FIX LOOP: Esperar a que el DOM esté listo antes de inicializar el juego
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
} else {
    // DOM ya está listo, ejecutar inmediatamente
    initGame();
}

// FIX SINTAXIS: cierre de bloques faltantes

