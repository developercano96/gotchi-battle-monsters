# Gotchi Battle Monsters

Tamagotchi web (PWA instalable, **mobile-first**) con una mascota **Gotchi**. Más adelante, combates asíncronos (PvP) entre los Gotchi de distintos jugadores.

## Fases
1. **Tamagotchi** (en curso): cuidar al Gotchi.
2. **Combates**: PvP asíncrono contra el equipo guardado de otros jugadores.

## Arrancar
```
npm install
npm run dev        # http://localhost:3000
npm run build
npm run typecheck
```

## Qué hay ahora
- Next.js (App Router) + TypeScript, sin librerías de UI. Estado guardado en `localStorage`.
- PWA: `manifest`, iconos (`npm run icons`) y service worker (solo en producción).
- Al abrir por primera vez nace un Gotchi **aleatorio** de los 30.
- Acciones: Comer (elige entre 9 comidas y golosinas), Jugar (elige juguete: sube el ánimo y gasta energía), Limpiar, Luz (dormir/despertar), Medicina, Regañar, Estado y Tienda (juguetes).
- Mecánicas: hambre, ánimo, energía, higiene, salud, cacas, enfermedad, peso, llamadas de atención, travesuras y disciplina, errores de cuidado, etapas (Cría/Joven/Adulto) y muerte.
- El tiempo sigue pasando con la app cerrada (tope de 12 h al volver).
- ⚙️ **Opciones de prueba**: acelerar el tiempo (×60, ×600, ×3600), forzar situaciones y elegir Gotchi.

## Animación
Los sprites son estáticos; el animador (`src/sprites/animator.ts`) los mueve **transformándolos** fotograma a fotograma (salto, aplastamiento, balanceo, giro) con muestreo de vecino más cercano, y dibuja encima objetos y efectos. Así los 30 Gotchi se animan sin redibujarlos. Se renderiza en un canvas de 96×80 a ~12 fps.

- Continuas: reposo (balanceo, saltitos, se gira), dormir (respira, de noche, Z), enfermo (verdoso, tiembla, gotas), muerto.
- Por acción: comer (la comida cae, mordiscos, migas, masticar), jugar (el juguete rebota, notas), limpiar (burbujas), medicina, regañar, rechazo (X), alegría y despertar.

## Objetos y economía
- Arte pixel en `src/sprites/items.js`: 9 comidas, 6 juguetes, pastilla, caca y efectos. `npm run items:sheet` genera la hoja de revisión.
- Reglas en `src/game/items.ts`: cada objeto tiene `price` y efectos. Lo más caro da mejores estadísticas; lo básico es gratis.
- **Comida:** se paga cada vez que se ofrece (solo se cobra si el Gotchi se la come). La manzana es gratis.
- **Juguetes:** se compran una sola vez en la Tienda y se conservan. Se empieza con la pelota (básica, gratis).
- Las monedas y los juguetes comprados viven en `src/game/wallet.ts` (guardado `gotchi:wallet:v1`), separados del Gotchi: no se pierden si se cambia o muere.
- **Cómo se ganan monedas:** aún no hay forma (el primer método será un minijuego por definir). Mientras, el panel ⚙️ tiene "+50" y "+500".

## Estructura
- `src/game/engine.ts`: lógica pura del Tamagotchi (sin React), fácil de probar.
- `src/game/wallet.ts`: monedas y juguetes comprados (economía del jugador).
- `src/game/storage.ts`: guardado local.
- `src/components/`: `GotchiGame` (pantalla), `Stage` (canvas animado), `Sprite`, `ItemIcon`.
- `src/sprites/`: arte pixel dibujado **con código** (`engine.js` = motor, `creatures.js` = los 30 Gotchi, 10 tipos; `items.js` = objetos y efectos; `animator.ts` = animación).
- `scripts/`: `render-sheet.mjs` (hoja PNG de los Gotchi, `npm run sprites:sheet`), `render-items.mjs` y `make-icons.mjs`.

## Pendiente
- Evolución según los cuidados, sonido.
- **Notificaciones push** (hambre, caca, enfermedad), junto con el backend de la fase 2: la app calcula con el motor
  cuándo ocurrirá cada evento y envía al servidor esas horas más la suscripción Web Push (claves VAPID); el servidor
  las guarda (Neon) y avisa a su hora, recalculando cuando el usuario abre la app. En iPhone exige iOS 16.4+ con la app
  instalada. Vercel Hobby solo permite un cron al día, así que hace falta un cron externo o una cola con retraso (QStash).
- Ganar monedas: minijuego (por definir) y reequilibrar precios cuando exista.
- Servidor/cuentas y combates (fase 2). Estilo de combate aún por decidir.
