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
- Acciones: Comer (elige entre 9 comidas y golosinas), Jugar (elige juguete: sube el ánimo y gasta energía), Limpiar, Luz (dormir/despertar), Medicina, Regañar, Estado y Explorar.
- Mecánicas: hambre, ánimo, energía, higiene, salud, cacas, enfermedad, peso, llamadas de atención, travesuras y disciplina, errores de cuidado, etapas (Cría/Joven/Adulto) y muerte.
- El tiempo sigue pasando con la app cerrada (tope de 12 h al volver).
- ⚙️ **Opciones de prueba**: acelerar el tiempo (×60, ×600, ×3600), forzar situaciones y elegir Gotchi.

## Evoluciones
Cada Gotchi tiene 3 formas y evoluciona por nivel: la 2ª en el 8 y la 3ª en el 18 (`src/sprites/forms.ts`). El arte sale de los bocetos por script de `design/evoluciones` y se convierte a `src/sprites/evolutions.js` con `npm run evolutions`.

## Animación
Los sprites son estáticos; el animador (`src/sprites/animator.ts`) los mueve **transformándolos** fotograma a fotograma (salto, aplastamiento, balanceo, giro) con muestreo de vecino más cercano, y dibuja encima objetos y efectos. Así los 30 Gotchi se animan sin redibujarlos. Se renderiza en un canvas de 96×80 a ~12 fps.

- Continuas: reposo (balanceo, saltitos, se gira), dormir (respira, de noche, Z), enfermo (verdoso, tiembla, gotas), muerto.
- Por acción: comer (la comida cae, mordiscos, migas, masticar), jugar (el juguete rebota, notas), limpiar (burbujas), medicina, regañar, rechazo (X), alegría y despertar.

## Objetos y economía
- Arte pixel en `src/sprites/items.js`: 9 comidas, 6 juguetes, pastilla, caca y efectos. `npm run items:sheet` genera la hoja de revisión.
- Reglas en `src/game/items.ts`: cada objeto tiene `price` y efectos. Lo más caro da mejores estadísticas; lo básico es gratis.
- **Comida:** se paga cada vez que se ofrece (solo se cobra si el Gotchi se la come). La manzana es gratis.
- **Juguetes:** se pagan cada vez que se juega con ellos, igual que la comida (solo se cobra si el Gotchi juega). La pelota es gratis. No hay tienda.
- Las monedas viven en `src/game/wallet.ts` (guardado `gotchi:wallet:v1`), separados del Gotchi: no se pierden si se cambia o muere.
- **Cómo se ganan monedas:** con la **Expedición** (botón 🗺️ Explorar). El panel "Pruebas" (⚙️) tiene además "+50" y "+500".

## Expedición (minijuego)
- Arena 2D infinita vista desde arriba. Joystick flotante con el pulgar en la mitad izquierda (en escritorio, WASD o flechas). El Gotchi ataca solo al enemigo más cercano.
- **Sin tiempo límite: 3 oleadas con su jefe** (`WAVES` en `src/game/expedition.ts`: 45, 70 y 100 monstruos, cada vez más vida, daño y ritmo de aparición). Al caer el jefe empieza la siguiente; al caer el tercero se gana (unos 4-5 min).
- **Ataque básico de agua**: chorro de gotas que atraviesa enemigos. **De rayo**: rayos quebrados muy rápidos, de dos en dos.
- **Ataque básico de tierra**: piedras grandes y lentas que ruedan y atraviesan hasta 3 enemigos.
- **Sonido** (`src/game/sound.ts`): todo sintetizado con Web Audio, sin archivos. Efectos de disparo, golpe, muerte, monedas, objetos, daño, especiales (los de pulso suenan una vez; los mantenidos suenan mientras los pulsas), avisos y embestidas, proyectiles, aplastones, jefes y fanfarrias de victoria/derrota, más una música de fondo que se acelera con los jefes. El motor solo emite nombres de evento (`Run.ev`) y el componente los reproduce. Botón 🔊/🔇 en la partida (se recuerda en `gotchi:sound:v1`). Pendiente: sonido en el resto del tamagotchi.
- **Enemigos con comportamiento** (`enemyMove` en `src/game/expedition.ts`, máquina de estados sencilla): los slimes avanzan a saltitos; los murciélagos se acercan, se quedan quietos y temblando, fijan la dirección (se ve una línea roja de puntos) y embisten rápido, luego descansan.
- **Los jefes atacan distinto**: el Rey Slime se agacha, marca una zona roja en el suelo y salta a aplastar; el Conde Vampiro mantiene la distancia, da vueltas y dispara abanicos de orbes lentos y esquivables (5 con menos de la mitad de vida); el Golem lento quema con un aura naranja si pasas cerca y de vez en cuando da un pisotón avisado.
- **Un jefe distinto por oleada** (`BOSS_NAMES`, sprites `boss1..3` en `items.js`): Rey Slime (aplasta al botar), Conde Vampiro (vuela) y Golem de Obsidiana (el más grande). Para verlos sin jugar: abrir la app con `?oleada=2` o `?oleada=3` y lanzar la expedición (salta directo al jefe).
- Los enemigos (slime, murciélago, bruto, jefe) sueltan monedas, rupias, corazones, energía e imanes.
- **Objetos de ayuda que aparecen solos por el mapa** (con halo): ❤ vida (+30 %), ⚡ energía (+50) y ⬆ poder (+12 % de daño acumulable, hasta 8). Los jefes sueltan los tres.
- Cuesta 20 de energía al salir. Si superas las 3 oleadas te llevas todas las monedas (~100); si te derrotan o abandonas, la mitad.
- Cada tipo de Gotchi tiene un **rol** y ataca distinto (`TYPE_MODS` en `src/game/expedition.ts`): tanques (metal, tierra, planta: más vida y menos daño), cañones de cristal (fuego, rayo, sombra: mucho daño y poca vida), veloz (aire), control (hielo), apoyo (luz) y equilibrado (agua).
- **Barra de energía y ataque especial** (botón redondo a la derecha, o Espacio/E en escritorio). La energía se recarga sola y con cada enemigo derrotado. Dos modos:
  - *Pulso* (toque, gasta de golpe, más fuerte): fuego Nova ígnea (sin daño instantáneo: deja un charco de llamas que dura 4 s, avanza despacio en línea recta hacia el enemigo más cercano en el momento del lanzamiento (la dirección no cambia aunque ese enemigo muera) y quema a todo lo que esté dentro, hasta 80 de daño si se quedan), planta Zarzas (3 ramas giran 4 s alrededor del Gotchi y golpean a lo que tocan; mientras duran no se regenera energía y las muertes devuelven solo un tercio), tierra Terremoto (zona fija en el suelo donde lo lanzas: tiembla 2 s y daña a todo lo que haya dentro), rayo Tormenta, hielo Ventisca (ola de hielo ancha que sale hacia el enemigo más cercano, atraviesa a todos y los congela).
  - *Mantenido* (gasta por segundo mientras lo pulsas): agua Torrente, aire Torbellino, sombra Drenaje, metal Coraza, luz Resplandor (halo de luz cuyo daño crece cuanto más tiempo lo mantienes y que atrae el botín cercano).
- Lógica pura en `src/game/expedition.ts`; dibujo, entrada y HUD en `src/components/Expedition.tsx`; arte de enemigos y botín en `src/sprites/items.js`.

## Estructura
- `src/game/engine.ts`: lógica pura del Tamagotchi (sin React), fácil de probar.
- `src/game/expedition.ts`: lógica pura del minijuego de expedición.
- `src/game/wallet.ts`: monedas y juguetes comprados (economía del jugador).
- `src/game/storage.ts`: guardado local.
- `src/components/`: `GotchiGame` (pantalla), `Stage` (canvas animado), `Sprite`, `ItemIcon`.
- `src/sprites/`: arte pixel dibujado **con código** (`engine.js` = motor, `creatures.js` = los 30 Gotchi, 10 tipos; `items.js` = objetos y efectos; `animator.ts` = animación).
- `scripts/`: `render-sheet.mjs` (hoja PNG de los Gotchi, `npm run sprites:sheet`), `render-items.mjs` y `make-icons.mjs`.

## Pendiente
- Sonido.
- **Notificaciones push** (hambre, caca, enfermedad), junto con el backend de la fase 2: la app calcula con el motor
  cuándo ocurrirá cada evento y envía al servidor esas horas más la suscripción Web Push (claves VAPID); el servidor
  las guarda (Neon) y avisa a su hora, recalculando cuando el usuario abre la app. En iPhone exige iOS 16.4+ con la app
  instalada. Vercel Hobby solo permite un cron al día, así que hace falta un cron externo o una cola con retraso (QStash).
- Expedición: ajustar dificultad y monedas por partida, reequilibrar los precios de comida y juguetes, y que los juguetes den algún bonus en la expedición.
- Servidor/cuentas y combates (fase 2). Estilo de combate aún por decidir.

## Experiencia y niveles

Cada Gotchi tiene su propia experiencia (si muere o lo cambias, el siguiente empieza en nivel 1). Hasta el nivel 30; pasar de nivel cuesta 40, 60, 80... XP.

- **Cuidados**: comer (+4, golosina +2), jugar (+5), limpiar (+3), medicina (+6), regañar bien (+5), despertarlo tras descansar de verdad (+4: debe recuperar al menos 30 de energía entre apagar y encender la luz). Solo si la acción sale bien; jugar con el ánimo al máximo (95 o más) no da XP.
- **Expedición**: +1 por enemigo, +30 por oleada superada, +50 por completarla.
- **Premios**: al subir a un nivel N recibes 10 x N monedas. En la expedición, +3 % de vida y de daño por nivel.

## Varios Gotchis y huevos

- Hasta **3 Gotchis a la vez** (cada hueco es un Gotchi o un huevo). Se gestionan desde el botón 🐣 de la cabecera (`src/game/roster.ts`).
- Se cambia de Gotchi con un toque; **todos siguen viviendo** (hambre, cacas...) aunque no juegues con ellos, y los huevos incuban aunque cierres el juego.
- **Huevo aleatorio: 500 monedas** (sale un Gotchi de cualquier tipo). **Huevo de un tipo: 1000 monedas** (eliges el tipo). Incuban 3 minutos.
- El guardado local pasa a `gotchi:roster:v1`; la partida antigua de un solo Gotchi se migra sola.

## Guardado en la nube

El progreso (plantilla de Gotchis + cartera) se guarda en local **y** en un backend propio:

- **Base de datos**: Neon Postgres, proyecto `gotchi-battle-monsters` (org Gadexia). Rama `main` = producción, rama `dev` = local y Preview. Tablas `players` y `saves` (un documento JSON por jugador con número de revisión).
- **API** (Next.js route handlers, driver `@neondatabase/serverless`): `POST /api/player` crea un jugador anónimo y devuelve `playerId` + secreto (en la base solo queda el hash); `GET/PUT /api/save` leen y guardan con `Authorization: Bearer <playerId>.<secreto>`. El PUT usa revisiones: si otro dispositivo guardó antes, responde 409 con sus datos.
- **Cliente** (`src/game/cloud.ts`): al abrir el juego gana lo más reciente (nube o local); después sube solo los **cambios reales** (acciones, compras, cambios de Gotchi) cada 15 s y al cerrar. El paso pasivo del tiempo no se sube: se recalcula con la hora. Sin conexión sigue funcionando en local y reintenta.
- **Login con Google**: ver sección siguiente. Sin iniciar sesión el jugador es anónimo y queda ligado al navegador.
- Variable de entorno: `DATABASE_URL` (en `.env.local` para desarrollo; en Vercel por entorno).
## Login con Google

OAuth 2.0 de Google con flujo de código (sin librerías; `src/server/google.ts`). Variables: `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`. URI de redirección autorizadas: `<origen>/api/auth/callback` (local `http://localhost:3100`, producción `https://gotchi-battle-monsters.vercel.app`).

1. `POST /api/auth/start` guarda un `state` (y el jugador anónimo actual) y devuelve la URL de Google; el `state` también va en una cookie HttpOnly.
2. `GET /api/auth/callback` canjea el código, valida el `id_token` (emisor, audiencia, caducidad) y **enlaza** la partida anónima a la cuenta (o usa la que ya tenía la cuenta). Deja un ticket de un solo uso.
3. `POST /api/auth/claim` canjea el ticket por credenciales propias de ese dispositivo (tabla `sessions`; varios dispositivos a la vez). `POST /api/auth/logout` borra la sesión de ese dispositivo. `GET /api/me` devuelve nombre y correo.

Al iniciar sesión, la primera sincronización compara la partida local con la de la cuenta y gana la más reciente.
## Bebida energética

En el menú de comida, sección *Bebidas*: **Bebida energética, 200 monedas** (cara a propósito), devuelve **+50 de energía** de golpe y +3 de ánimo. No se puede dar si la energía ya está en 85 o más y no da experiencia.

## Ataque básico de fuego

Sale como una llama (cabeza redonda, tres capas de color, cola que ondula y chispas) que flota sobre su sombra en el suelo, igual que los objetos que se recogen por el mapa.

## Ataques básicos por tipo

Cada tipo tiene su propio disparo (código en `src/game/shotArt.ts`): fuego llama, agua chorro, planta hoja cortante, tierra piedra gris que rueda hacia delante, aire ráfaga, rayo (no es un proyectil: un haz que va del Gotchi al objetivo y golpea al instante, doble), hielo carámbano, sombra orbe, luz destello de seis puntas y metal tornillo. Todos flotan sobre su sombra en el suelo. La página `/muestras/ataques-basicos.html` los enseña animados y ampliados (usa el mismo código que el juego).

### Enemigos y especiales (aspecto)

Los enemigos se dibujan con luz y sombra (`src/game/spriteShade.ts`) y se animan (slime que se aplasta, alas que baten, bruto y golem que se balancean, aura de color en los jefes). Los especiales tienen su arte en `src/game/specialArt.ts`. Muestras: `/muestras/especiales.html`.

### Mapas de expedición

Al salir de expedición se elige mapa (datos en `src/game/maps.ts`): **Pradera** (normal, sin cambios), **Cripta Maldita** (difícil: monedas ×1,8, XP ×1,5) y **Volcán Infernal** (extremo: monedas ×3, XP ×2). Cada uno trae oleadas más duras, suelo, enemigos y jefes con su propia piel, lanzadores a distancia, un peligro de escenario (maldiciones o meteoritos) y música propia. Sala de pruebas sin sesión ni guardado: `/expedicion?mapa=dificil&nivel=10&oleada=2`.

