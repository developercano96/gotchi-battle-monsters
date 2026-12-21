'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CREATURES, TYPES } from '@/sprites/creatures';
import { FORM_LEVELS, formOf, type Form } from '@/sprites/forms';
import type { ActionKind, StageAction } from '@/sprites/animator';
import {
  advance,
  ageLabel,
  gainXp,
  levelBonus,
  levelCoins,
  levelOf,
  levelProgress,
  xpAt,
  CALL_TEXT,
  canExplore,
  canPlay,
  clean,
  EXPEDITION_ENERGY,
  EVENT_TEXT,
  feed,
  finishPlay,
  HOUR,
  medicine,
  newPet,
  OFFLINE_CAP_MS,
  scold,
  speciesOf,
  stageOf,
  startExpedition,
  toggleSleep,
  type ActionResult,
  type Pet,
} from '@/game/engine';
import { FOODS, TOYS, type FoodItem, type ToyItem } from '@/game/items';
import { clearLocalGame, loadRoster, loadWallet, resetLocalOnce, saveRoster, saveWallet } from '@/game/storage';
import { claimLogin, logout, me, pull, push, startLogin, type Profile, type Snapshot } from '@/game/cloud';
import { advanceOthers, canAddEgg, EGG_CHOOSE_PRICE, EGG_RANDOM_PRICE, HATCH_MS, MAX_GOTCHIS, newEgg, newRoster, type Roster } from '@/game/roster';
import { addCoins, newWallet, pay, type Wallet } from '@/game/wallet';
import { Sprite } from './Sprite';
import { Stage } from './Stage';
import { MAP_ORDER, MAPS, type MapId } from '@/game/maps';
import { Expedition } from './Expedition';
import { TYPE_MODS } from '@/game/expedition';
import { ItemIcon } from './ItemIcon';

type Modal = null | 'status' | 'food' | 'toys' | 'explore' | 'debug' | 'gotchis' | 'account';
const SPEEDS = [1, 60, 600, 3600];

export function GotchiGame() {
  const [pet, setPet] = useState<Pet | null>(null);
  const [speed, setSpeed] = useState(1);
  const [modal, setModal] = useState<Modal>(null);
  const [levelModal, setLevelModal] = useState<{ level: number; coins: number; name: string; speciesId: number; evolved: Form | null } | null>(null);
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);
  const [anim, setAnim] = useState<StageAction | null>(null);
  // Sustituir al Gotchi actual pierde la partida: siempre se confirma.
  const [pending, setPending] = useState<null | 'random' | number>(null);

  const [wallet, setWallet] = useState<Wallet>(newWallet);
  const [exploring, setExploring] = useState(false);
  const [mapId, setMapId] = useState<MapId>('normal');
  const [roster, setRoster] = useState<Roster | null>(null);
  const [eggPick, setEggPick] = useState(false); // eligiendo el tipo del huevo de 1000
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  const rosterRef = useRef<Roster | null>(null);
  // Sincronización en la nube: solo se suben cambios reales (acciones, compras, cambios de Gotchi)
  const dirtyRef = useRef(false);
  const syncedRef = useRef(false); // ya se ha hecho la primera sincronización con el servidor
  const pushingRef = useRef(false);
  const localSavedRef = useRef(0); // cuándo se guardó por última vez la partida local (0 = nada propio que valga)
  const bornFreshRef = useRef(false); // este dispositivo no tenía partida: el Gotchi de estreno nunca debe pisar la nube
  const petRef = useRef<Pet | null>(null);
  const walletRef = useRef<Wallet>(wallet);
  const speedRef = useRef(1);
  const lastRef = useRef(0);
  const animId = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const say = useCallback((text: string) => {
    setToast({ text, id: Date.now() });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  /** `passive`: el cambio es solo el paso del tiempo (se guarda en local pero no hace falta subirlo). */
  const commitRoster = useCallback((next: Roster, passive = false) => {
    rosterRef.current = next;
    setRoster(next);
    saveRoster(next);
    if (!passive) dirtyRef.current = true;
  }, []);

  /** Guarda el estado del Gotchi activo (y con él, toda la plantilla). */
  const commit = useCallback(
    (next: Pet, passive = false) => {
      petRef.current = next;
      setPet(next);
      const r = rosterRef.current ?? newRoster(next);
      commitRoster({ ...r, slots: r.slots.map((s, i) => (i === r.active ? { kind: 'pet' as const, pet: next } : s)) }, passive);
    },
    [commitRoster],
  );

  const commitWallet = useCallback((next: Wallet) => {
    walletRef.current = next;
    setWallet(next);
    saveWallet(next);
    dirtyRef.current = true;
  }, []);

  const play = useCallback((kind: ActionKind, extra: Partial<StageAction> = {}) => {
    setAnim({ id: ++animId.current, kind, t0: Date.now(), ...extra });
  }, []);

  // Carga inicial: recupera el Gotchi guardado (con el tiempo transcurrido) o crea uno al azar.
  useEffect(() => {
    resetLocalOnce();
    const saved = loadRoster();
    const now = Date.now();
    lastRef.current = now;
    walletRef.current = loadWallet();
    setWallet(walletRef.current);
    if (!saved) bornFreshRef.current = true;
    localSavedRef.current = bornFreshRef.current ? 0 : (saved?.savedAt ?? 0);
    const first = saved?.roster.slots[saved.roster.active];
    if (saved && first?.kind === 'pet') {
      const elapsed = Math.min(now - saved.savedAt, OFFLINE_CAP_MS);
      const tick = advanceOthers(saved.roster, elapsed);
      rosterRef.current = tick.roster;
      setRoster(tick.roster);
      const r = advance(first.pet, elapsed);
      commit(r.pet, true);
      if (tick.hatched.length) say('¡Ha eclosionado un huevo! Míralo en tus Gotchis.');
      else if (elapsed > 5 * 60_000) say(`Has estado fuera ${Math.round(elapsed / 60_000)} min. Mira cómo está.`);
    } else {
      const fresh = newPet();
      rosterRef.current = newRoster(fresh);
      commit(fresh);
      say(`¡Ha nacido ${speciesOf(fresh.speciesId).name}!`);
    }
  }, [commit, say]);

  // Reloj del juego: una vez por segundo avanza el tiempo (real × velocidad de pruebas).
  useEffect(() => {
    const id = setInterval(() => {
      const cur = petRef.current;
      if (!cur) return;
      const now = Date.now();
      const real = Math.min(now - lastRef.current, OFFLINE_CAP_MS);
      lastRef.current = now;
      const r = advance(cur, real * speedRef.current);
      if (r.pet !== cur) commit(r.pet, true);
      const first = r.events.find((e) => e !== 'call') ?? r.events[0];
      if (first) say(EVENT_TEXT[first]);
      // El resto de la plantilla (otros Gotchis y huevos) también avanza con el tiempo
      const ro = rosterRef.current;
      if (ro && ro.slots.length > 1) {
        const tick = advanceOthers(ro, real * speedRef.current);
        if (tick.changed) commitRoster(tick.roster, true);
        if (tick.hatched.length) {
          dirtyRef.current = true; // un huevo eclosionado sí es un cambio real
          say('🐣 ¡Ha eclosionado un huevo! Míralo en tus Gotchis.');
        }
      }
    }, 1000);
    return () => clearInterval(id);
  }, [commit, commitRoster, say]);

  /** Sustituye la partida local por la del servidor (con el tiempo transcurrido desde que se subió). */
  const adopt = useCallback(
    (snap: Snapshot, savedAt: number) => {
      const elapsed = Math.min(Date.now() - savedAt, OFFLINE_CAP_MS);
      const tick = advanceOthers(snap.roster, elapsed);
      rosterRef.current = tick.roster;
      setRoster(tick.roster);
      walletRef.current = snap.wallet;
      setWallet(snap.wallet);
      saveWallet(snap.wallet);
      const a = tick.roster.slots[tick.roster.active];
      if (a?.kind === 'pet') commit(advance(a.pet, elapsed).pet, true);
      setAnim(null);
      lastRef.current = Date.now();
    },
    [commit],
  );

  /** Sube los cambios pendientes. Si el servidor tiene algo más nuevo, se queda con eso. */
  const flush = useCallback(
    async (keepalive = false) => {
      const ro = rosterRef.current;
      if (!syncedRef.current || pushingRef.current || !dirtyRef.current || !ro) return;
      pushingRef.current = true;
      dirtyRef.current = false;
      const res = await push({ roster: ro, wallet: walletRef.current }, keepalive);
      pushingRef.current = false;
      if (res.status === 'error') dirtyRef.current = true;
      else if (res.status === 'conflict' && res.remote.data) {
        adopt(res.remote.data, res.remote.updatedAt);
        say('☁️ Progreso actualizado desde la nube.');
      }
    },
    [adopt, say],
  );

  // Primera sincronización: gana lo más reciente (la nube o esta partida). Sin conexión se reintenta.
  useEffect(() => {
    let stop = false;
    const first = async () => {
      const remote = await pull();
      if (stop || !remote || syncedRef.current) return;
      if (remote.data && remote.updatedAt > localSavedRef.current + 2000) {
        adopt(remote.data, remote.updatedAt);
        say('☁️ Progreso cargado desde la nube.');
      } else {
        dirtyRef.current = true; // la partida local es la más reciente (o la nube está vacía): se sube
      }
      syncedRef.current = true;
      void flush();
    };
    void first();
    const id = setInterval(() => {
      if (!syncedRef.current) void first();
      else void flush();
    }, 15_000);
    const hide = () => {
      if (document.visibilityState === 'hidden') void flush(true);
    };
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', hide);
    return () => {
      stop = true;
      clearInterval(id);
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('pagehide', hide);
    };
  }, [adopt, flush, say]);

  // Vuelta de Google: `/?login=<ticket>`. Se canjea, se limpia la URL y se vuelve a sincronizar con la cuenta.
  const claimedRef = useRef(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('login');
    const done = async () => {
      setProfile(await me());
    };
    if (!q || claimedRef.current) {
      void done();
      return;
    }
    claimedRef.current = true;
    window.history.replaceState(null, '', window.location.pathname);
    if (q === 'error') {
      say('No se pudo iniciar sesión con Google. Inténtalo de nuevo.');
      void done();
      return;
    }
    void claimLogin(q).then((p) => {
      if (!p) {
        say('El inicio de sesión ha caducado. Inténtalo de nuevo.');
        void done();
      } else {
        // La partida vive en la cuenta: se vacía lo local y se recarga para cargar la de esta cuenta desde el servidor
        clearLocalGame();
        window.location.reload();
      }
    });
  }, [say]);

  const doLogin = async () => {
    setLoginBusy(true);
    await flush(); // sube lo pendiente antes de salir hacia Google
    const r = await startLogin();
    if ('url' in r) {
      window.location.href = r.url;
      return;
    }
    setLoginBusy(false);
    say(r.error === 'not_configured' ? 'El inicio de sesión con Google aún no está activado en este servidor.' : 'No se pudo conectar. Revisa tu conexión.');
  };

  const doLogout = async () => {
    await flush();
    await logout();
    clearLocalGame(); // la partida queda en la cuenta, no en este dispositivo
    window.location.reload();
  };

  const changeSpeed = (s: number) => {
    speedRef.current = s;
    setSpeed(s);
  };

  /** Si la experiencia ganada hace subir de nivel, paga las monedas de premio y devuelve el aviso. */
  const levelUp = (before: Pet, after: Pet): string | null => {
    const a = levelOf(before.xp);
    const b = levelOf(after.xp);
    if (b <= a) return null;
    let coins = 0;
    for (let l = a + 1; l <= b; l++) coins += levelCoins(l);
    commitWallet(addCoins(walletRef.current, coins));
    const evolved = formOf(b) > formOf(a) ? formOf(b) : null;
    setLevelModal({ level: b, coins, name: speciesOf(after.speciesId).name, speciesId: after.speciesId, evolved });
    navigator.vibrate?.([20, 40, 20, 40, 60]);
    return `⭐ ¡Nivel ${b}! +${coins} monedas.${evolved ? ' ¡Ha evolucionado!' : ''}`;
  };

  /** Aplica una acción al Gotchi y devuelve su resultado (la animación la elige quien llama). */
  const run = (fn: (p: Pet) => ActionResult): ActionResult | null => {
    const cur = petRef.current;
    if (!cur) return null;
    const r = fn(cur);
    if (r.pet !== cur) commit(r.pet);
    const up = levelUp(cur, r.pet);
    say(up ? ` ` : r.msg);
    navigator.vibrate?.(r.ok ? 12 : [30, 40, 30]);
    return r;
  };

  const doFeed = (food: FoodItem) => {
    setModal(null);
    const w = walletRef.current;
    if (food.price > w.coins) {
      say(`No tienes monedas para ${food.name} (${food.price} monedas). Prueba con la Manzana, que es gratis.`);
      navigator.vibrate?.([30, 40, 30]);
      play('refuse');
      return;
    }
    const r = run((p) => feed(p, food));
    // Solo se cobra si el Gotchi se lo come (si está lleno o dormido, no se gasta nada).
    if (r?.ok && food.price > 0) commitWallet(pay(w, food.price) ?? w);
    play(r?.ok ? 'eat' : 'refuse', { itemId: food.id });
  };

  const doClean = () => {
    const before = petRef.current?.poop ?? 0;
    const r = run(clean);
    play(r?.ok ? 'clean' : 'refuse', { poopBefore: before });
  };

  const doMedicine = () => {
    const r = run(medicine);
    play(r?.ok ? 'medicine' : 'refuse');
  };

  const doScold = () => {
    const r = run(scold);
    play(r?.ok ? 'scold' : 'refuse');
  };

  const doSleep = () => {
    const wasSleeping = petRef.current?.sleeping;
    const r = run(toggleSleep);
    if (!r?.ok) play('refuse');
    else if (wasSleeping) play('wake');
    else setAnim(null);
  };

  const pickToy = (toy: ToyItem) => {
    const cur = petRef.current;
    if (!cur) return;
    const why = canPlay(cur);
    if (why) {
      say(why);
      navigator.vibrate?.([30, 40, 30]);
      setModal(null);
      play('refuse');
      return;
    }
    setModal(null);
    const w = walletRef.current;
    if (toy.price > w.coins) {
      say(`No tienes monedas para jugar con ${toy.name} (${toy.price} monedas). Prueba con la Pelota, que es gratis.`);
      navigator.vibrate?.([30, 40, 30]);
      play('refuse');
      return;
    }
    const r = run((p) => finishPlay(p, toy));
    // Como la comida: solo se cobra si el Gotchi juega de verdad.
    if (r?.ok && toy.price > 0) commitWallet(pay(w, toy.price) ?? w);
    play('play', { itemId: toy.id });
  };

  const openToys = () => {
    const cur = petRef.current;
    if (!cur) return;
    const why = canPlay(cur);
    if (why) {
      say(why);
      navigator.vibrate?.([30, 40, 30]);
      play('refuse');
      return;
    }
    setModal('toys');
  };

  const openExplore = () => {
    const cur = petRef.current;
    if (!cur) return;
    const why = canExplore(cur);
    if (why) {
      say(why);
      navigator.vibrate?.([30, 40, 30]);
      play('refuse');
      return;
    }
    setModal('explore');
  };

  const startExplore = () => {
    const r = run(startExpedition);
    if (!r?.ok) return setModal(null);
    setModal(null);
    setExploring(true);
  };

  const finishExplore = (coins: number, xp: number) => {
    setExploring(false);
    if (coins > 0) commitWallet(addCoins(walletRef.current, coins));
    const cur = petRef.current;
    let up: string | null = null;
    if (cur) {
      const next = gainXp(cur, xp);
      if (next !== cur) commit(next);
      up = levelUp(cur, next);
    }
    const base = coins > 0 ? `¡Vuelve de la expedición con ${coins} monedas y ${xp} XP!` : `Vuelve de la expedición con ${xp} XP.`;
    say(up ? `Con ${base} ${up}` : base);
  };

  const switchTo = (i: number) => {
    const ro = rosterRef.current;
    const s = ro?.slots[i];
    if (!ro || !s || s.kind !== 'pet' || i === ro.active) return;
    // Primero se guarda el activo (ya está en la plantilla) y luego se cambia
    commitRoster({ ...ro, active: i });
    petRef.current = s.pet;
    setPet(s.pet);
    setAnim(null);
    setModal(null);
    say(`Ahora juegas con ${speciesOf(s.pet.speciesId).name}.`);
  };

  const buyEgg = (type?: string) => {
    const ro = rosterRef.current;
    if (!ro || !canAddEgg(ro)) return say(`Ya tienes ${MAX_GOTCHIS} Gotchis: no caben más huevos.`);
    const price = type ? EGG_CHOOSE_PRICE : EGG_RANDOM_PRICE;
    const paid = pay(walletRef.current, price);
    if (!paid) return say(`Te faltan ${price - walletRef.current.coins} monedas para el huevo.`);
    commitWallet(paid);
    commitRoster({ ...ro, slots: [...ro.slots, newEgg(type)] });
    setEggPick(false);
    say(`🥚 Huevo comprado. Eclosiona en ${Math.round(HATCH_MS / 60_000)} min.`);
  };

  const hatch = (speciesId?: number) => {
    const fresh = newPet(speciesId);
    commit(fresh);
    setPending(null);
    setModal(null);
    setAnim(null);
    say(`¡Ha nacido ${speciesOf(fresh.speciesId).name}!`);
  };

  const force = (patch: Partial<Pet>) => {
    if (petRef.current) commit({ ...petRef.current, ...patch });
  };

  if (!pet || !profile) return <main className="app loading">Cargando…</main>;
  if (!profile.loggedIn) {
    return (
      <main className="app loading" style={{ flexDirection: 'column', gap: 16, padding: 24, textAlign: 'center' }}>
        <h1 style={{ margin: 0 }}>Gotchi Battle Monsters</h1>
        <p>Inicia sesión para jugar. Tus Gotchis (hasta {MAX_GOTCHIS}), monedas y niveles se guardan en tu cuenta.</p>
        <button className="btn google wide" onClick={doLogin} disabled={loginBusy}>
          {loginBusy ? 'Conectando…' : 'Continuar con Google'}
        </button>
      </main>
    );
  }

  const species = speciesOf(pet.speciesId);
  const type = TYPES[species.type as keyof typeof TYPES];
  const stage = stageOf(pet.ageMs);
  const call = pet.callKind ? CALL_TEXT[pet.callKind] : null;
  const xpInfo = levelProgress(pet.xp);

  const stats = [
    { icon: '🍖', label: 'Comida', v: pet.hunger },
    { icon: '😊', label: 'Ánimo', v: pet.happiness },
    { icon: '⚡', label: 'Energía', v: pet.energy },
    { icon: '🛁', label: 'Higiene', v: pet.hygiene },
    { icon: '❤️', label: 'Salud', v: pet.health },
  ];

  return (
    <main className="app">
      <header className="top">
        <div>
          <div className="name">{species.name}</div>
          <div className="sub">
            {type.emoji} {type.label} · {stage} · {ageLabel(pet.ageMs)}
          </div>
          <div className="xp" role="meter" aria-label="Experiencia" aria-valuenow={xpInfo.cur} aria-valuemin={0} aria-valuemax={xpInfo.need || 1}>
            <b>Nv {xpInfo.lvl}</b>
            <span className="xp-bar"><i style={{ width: `${xpInfo.frac * 100}%` }} /></span>
            <small>{xpInfo.need ? `${xpInfo.cur}/${xpInfo.need}` : 'MAX'}</small>
          </div>
        </div>
        <div className="top-right">
          <button className="coins" aria-label="Cuenta" onClick={() => setModal('account')}>
            {profile?.loggedIn ? '👤' : '☁️'}
          </button>
          <button className="coins" aria-label="Tus Gotchis" onClick={() => { setEggPick(false); setModal('gotchis'); }}>
            🐣 {roster?.slots.length ?? 1}/{MAX_GOTCHIS}
          </button>
          <span className="coins" aria-label={`${wallet.coins} monedas`}>
            <Coin /> {wallet.coins}
          </span>
        </div>
      </header>

      <section className="stats" aria-label="Estado">
        {stats.map((s) => (
          <div key={s.label} className={`stat ${s.v < 25 ? 'low' : ''}`}>
            <div className="stat-icon" aria-hidden>
              {s.icon}
            </div>
            <div className="bar" role="meter" aria-label={s.label} aria-valuenow={Math.round(s.v)} aria-valuemin={0} aria-valuemax={100}>
              <i style={{ width: `${s.v}%` }} />
            </div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </section>

      <section className={`scene ${pet.sleeping ? 'night' : 'day'}`}>
        {call && pet.alive && (
          <div className="call" role="status">
            <span>{call.icon}</span> {call.text}
          </div>
        )}
        <div className="ground" />
        <Stage
          state={{
            speciesId: pet.speciesId,
            form: formOf(levelOf(pet.xp)),
            sleeping: pet.sleeping,
            sick: pet.sick,
            alive: pet.alive,
            poop: pet.poop,
            action: anim,
          }}
          onActionDone={(id) => setAnim((a) => (a?.id === id ? null : a))}
        />
        {!pet.alive && (
          <div className="gone-card">
            <p className="big">
              {species.name} se ha ido por {pet.diedOf}.
            </p>
            <p className="muted">Cuida mejor del siguiente.</p>
            <button className="btn primary wide" onClick={() => hatch()}>
              🥚 Nuevo Gotchi
            </button>
          </div>
        )}
      </section>

      <div className="toast-slot" aria-live="polite">
        {toast && (
          <div key={toast.id} className="toast">
            {toast.text}
          </div>
        )}
      </div>

      <nav className="actions" aria-label="Acciones">
        <ActionBtn icon="🍖" label="Comer" onClick={() => setModal('food')} />
        <ActionBtn icon="🎮" label="Jugar" onClick={openToys} />
        <ActionBtn icon="🛁" label="Limpiar" onClick={doClean} />
        <ActionBtn icon={pet.sleeping ? '☀️' : '💡'} label={pet.sleeping ? 'Despertar' : 'Luz'} onClick={doSleep} />
        <ActionBtn icon="💊" label="Medicina" onClick={doMedicine} />
        <ActionBtn icon="☝️" label="Regañar" onClick={doScold} />
        <ActionBtn icon="🗺️" label="Explorar" onClick={openExplore} />
        <ActionBtn icon="📊" label="Estado" onClick={() => setModal('status')} />
        <ActionBtn icon="⚙️" label="Pruebas" onClick={() => setModal('debug')} />
      </nav>

      {modal === 'food' && (
        <Sheet title="¿Qué le das de comer?" onClose={() => setModal(null)}>
          <p className="wallet-line">Tienes <Coin /> {wallet.coins}. La comida se paga al dársela.</p>
          <h3>Comidas</h3>
          <div className="food-list">
            {FOODS.filter((f) => f.kind === 'meal').map((f) => (
              <FoodCard key={f.id} food={f} coins={wallet.coins} onPick={doFeed} />
            ))}
          </div>
          <h3>Golosinas</h3>
          <div className="food-list">
            {FOODS.filter((f) => f.kind === 'snack').map((f) => (
              <FoodCard key={f.id} food={f} coins={wallet.coins} onPick={doFeed} />
            ))}
          </div>
          <h3>Bebidas</h3>
          <div className="food-list">
            {FOODS.filter((f) => f.kind === 'drink').map((f) => (
              <FoodCard key={f.id} food={f} coins={wallet.coins} onPick={doFeed} />
            ))}
          </div>
          <p className="muted">Las golosinas alegran más, pero engordan y pueden poner malo a un Gotchi gordito. La bebida energética es cara, pero devuelve mucha energía de golpe.</p>
        </Sheet>
      )}

      {modal === 'toys' && (
        <Sheet title="¿Con qué juega?" onClose={() => setModal(null)}>
          <p className="wallet-line">Tienes <Coin /> {wallet.coins}. Los juguetes se pagan cada vez que juega.</p>
          <div className="items">
            {TOYS.map((t) => (
              <button key={t.id} className={`item ${t.price > wallet.coins ? 'short' : ''}`} onClick={() => pickToy(t)}>
                <ItemIcon id={t.id} className="item-icon" />
                <span className="item-name">{t.name}</span>
                <span className="item-fx">{toyEffect(t)}</span>
                <span className="price">{t.price === 0 ? 'Gratis' : <><Coin /> {t.price}</>}</span>
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {modal === 'account' && (
        <Sheet title="Tu cuenta" onClose={() => setModal(null)}>
          {profile?.loggedIn ? (
            <>
              <p>
                Sesión iniciada como <b>{profile.name ?? profile.email}</b>
                {profile.name && profile.email ? <span className="muted"> ({profile.email})</span> : null}.
              </p>
              <p className="muted">Tu progreso (hasta {MAX_GOTCHIS} Gotchis o huevos, monedas y niveles) se guarda en tu cuenta y puedes seguirlo desde cualquier dispositivo iniciando sesión con la misma cuenta.</p>
              <button className="btn ghost wide" onClick={doLogout}>
                Cerrar sesión en este dispositivo
              </button>
            </>
          ) : (
            <>
              <p>Inicia sesión para <b>no perder tu progreso</b> y poder jugar desde otro móvil u ordenador.</p>
              <button className="btn google wide" onClick={doLogin} disabled={loginBusy}>
                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
                  <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.5-4.1 7-10.2 7-17.6z" />
                  <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
                  <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
                </svg>
                {loginBusy ? 'Conectando…' : 'Continuar con Google'}
              </button>
              <p className="muted">Tu partida actual se enlaza a la cuenta: no se pierde nada. Mientras no inicies sesión, el progreso queda guardado solo ligado a este navegador.</p>
            </>
          )}
        </Sheet>
      )}

      {modal === 'gotchis' && roster && (
        <Sheet title="Tus Gotchis" onClose={() => { setModal(null); setEggPick(false); }}>
          <p className="wallet-line">Tienes <Coin /> {wallet.coins}. Puedes tener hasta {MAX_GOTCHIS} Gotchis a la vez.</p>
          <div className="slots">
            {roster.slots.map((s, i) => {
              if (s.kind === 'egg') {
                const left = Math.max(0, Math.ceil((s.needMs - s.progressMs) / 1000));
                const t = s.knownType ? TYPES[s.knownType as keyof typeof TYPES] : null;
                return (
                  <div key={i} className="slot egg">
                    <span className="slot-ico" aria-hidden>🥚</span>
                    <div className="slot-body">
                      <b>{t ? `Huevo de tipo ${t.label}` : 'Huevo misterioso'}</b>
                      <span className="slot-sub">Eclosiona en {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
                      <span className="xp-bar"><i style={{ width: `${Math.min(100, (s.progressMs / s.needMs) * 100)}%` }} /></span>
                    </div>
                  </div>
                );
              }
              const sp = speciesOf(s.pet.speciesId);
              const lv = levelOf(s.pet.xp);
              const isActive = i === roster.active;
              return (
                <button key={i} className={`slot ${isActive ? 'on' : ''}`} onClick={() => switchTo(i)} disabled={isActive}>
                  <Sprite speciesId={s.pet.speciesId} form={formOf(lv)} className="slot-sprite" />
                  <div className="slot-body">
                    <b>{sp.name}</b>
                    <span className="slot-sub">
                      Nv {lv} · {stageOf(s.pet.ageMs)} {s.pet.alive ? '' : '· se ha ido'}
                    </span>
                  </div>
                  <span className="slot-tag">{isActive ? 'Jugando' : 'Cambiar'}</span>
                </button>
              );
            })}
            {Array.from({ length: Math.max(0, MAX_GOTCHIS - roster.slots.length) }, (_, k) => (
              <div key={`free${k}`} className="slot free">
                <span className="slot-ico" aria-hidden>➕</span>
                <div className="slot-body"><b>Hueco libre</b><span className="slot-sub">Compra un huevo abajo</span></div>
              </div>
            ))}
          </div>

          <h3>Huevos</h3>
          {canAddEgg(roster) ? (
            <>
              <div className="items">
                <button className={`item ${wallet.coins < EGG_RANDOM_PRICE ? 'short' : ''}`} onClick={() => buyEgg()}>
                  <span className="item-icon big-egg" aria-hidden>🥚</span>
                  <span className="item-name">Huevo aleatorio</span>
                  <span className="item-fx">Sale un Gotchi de cualquier tipo</span>
                  <span className="price"><Coin /> {EGG_RANDOM_PRICE}</span>
                </button>
                <button className={`item ${wallet.coins < EGG_CHOOSE_PRICE ? 'short' : ''}`} onClick={() => setEggPick((v) => !v)}>
                  <span className="item-icon big-egg" aria-hidden>🪺</span>
                  <span className="item-name">Huevo de un tipo</span>
                  <span className="item-fx">Eliges el tipo del Gotchi</span>
                  <span className="price"><Coin /> {EGG_CHOOSE_PRICE}</span>
                </button>
              </div>
              {eggPick && (
                <div className="chips">
                  {(Object.keys(TYPES) as (keyof typeof TYPES)[]).map((tk) =>
                    CREATURES.some((c) => c.type === tk) ? (
                      <button key={tk} className="chip" onClick={() => buyEgg(tk)}>
                        {TYPES[tk].emoji} {TYPES[tk].label}
                      </button>
                    ) : null,
                  )}
                </div>
              )}
              <p className="muted">El huevo tarda {Math.round(HATCH_MS / 60_000)} minutos en eclosionar y cuenta aunque cierres el juego.</p>
            </>
          ) : (
            <p className="muted">Tienes los {MAX_GOTCHIS} huecos ocupados. No caben más huevos.</p>
          )}
        </Sheet>
      )}

      {modal === 'explore' && (
        <Sheet title="Expedición" onClose={() => setModal(null)}>
          <p>
            {species.name} sale a explorar: un mapa infinito con enemigos. Muévelo con el pulgar izquierdo; él ataca solo.
            Recoge las monedas que sueltan los enemigos y supera las oleadas, cada una con su jefe.
          </p>
          <div className="maps" role="radiogroup" aria-label="Elige un mapa">
            {MAP_ORDER.map((id) => {
              const m = MAPS[id];
              return (
                <button key={id} role="radio" aria-checked={mapId === id} className={`map-card ${mapId === id ? 'on' : ''}`} style={{ ['--accent' as string]: m.accent }} onClick={() => setMapId(id)}>
                  <span className="map-ico" aria-hidden>{m.emoji}</span>
                  <span className="map-body">
                    <b>
                      {m.name} <span className="map-stars" aria-label={`Dificultad ${m.stars} de 3`}>{'★'.repeat(m.stars)}{'☆'.repeat(3 - m.stars)}</span>
                    </b>
                    <span className="map-desc">{m.blurb}</span>
                    <span className="map-tags">
                      <i>{m.id === 'normal' ? 'Normal' : m.id === 'dificil' ? 'Difícil' : 'Extremo'}</i>
                      <i>🪙 ×{m.coinMul}</i>
                      <i>⭐ XP ×{m.xpMul}</i>
                      <i>Nv. {m.recLevel}+</i>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <ul className="rules">
            <li>
              ⭐ Nivel {xpInfo.lvl}: +{Math.round((levelBonus(xpInfo.lvl) - 1) * 100)} % de vida y daño. Ganas XP por enemigos y oleadas.
            </li>
            <li>
              ⚡ Gasta {EXPEDITION_ENERGY} de energía al salir (te quedarán {Math.max(0, Math.round(pet.energy) - EXPEDITION_ENERGY)}).
            </li>
            <li>
              {type.emoji} {TYPE_MODS[species.type]?.role ?? 'Básico'}: {TYPE_MODS[species.type]?.label ?? 'ataque básico'}. Especial: {TYPE_MODS[species.type]?.special.name ?? '—'}.
            </li>
            <li>Si superas las {MAPS[mapId].waves.length} oleadas, te llevas todas las monedas; si te derrotan, la mitad. Por el mapa salen objetos de vida, energía y poder.</li>
          </ul>
          <button className="btn primary wide" onClick={startExplore}>
            🗺️ ¡Salir a {MAPS[mapId].name}!
          </button>
        </Sheet>
      )}

      {levelModal && (
        <Sheet title={levelModal.evolved ? '¡Ha evolucionado!' : '¡Subes de nivel!'} onClose={() => setLevelModal(null)}>
          <div className="levelup">
            {levelModal.evolved ? (
              <Sprite speciesId={levelModal.speciesId} form={levelModal.evolved} className="levelup-sprite" />
            ) : (
              <div className="levelup-star" aria-hidden>⭐</div>
            )}
            <p className="levelup-lvl">{levelModal.name} ha llegado al <b>nivel {levelModal.level}</b></p>
            <p className="levelup-prize">Premio: <Coin /> <b>+{levelModal.coins}</b> monedas</p>
            <button className="btn primary wide" onClick={() => setLevelModal(null)}>
              ¡Genial!
            </button>
          </div>
        </Sheet>
      )}

      {exploring && <Expedition speciesId={pet.speciesId} level={levelOf(pet.xp)} mapId={mapId} onFinish={finishExplore} />}

      {modal === 'status' && (
        <Sheet title="Estado" onClose={() => setModal(null)}>
          <dl className="kv">
            <dt>Etapa</dt>
            <dd>{stage}</dd>
            <dt>Forma</dt>
            <dd>
              {formOf(xpInfo.lvl)}ª de 3{formOf(xpInfo.lvl) < 3 ? ` · la siguiente, en el nivel ${FORM_LEVELS[formOf(xpInfo.lvl) - 1]}` : ''}
            </dd>
            <dt>Edad</dt>
            <dd>{ageLabel(pet.ageMs)}</dd>
            <dt>Peso</dt>
            <dd>
              {pet.weight} g {pet.weight >= 16 ? '· ¡gordito!' : ''}
            </dd>
            <dt>Disciplina</dt>
            <dd>{Math.round(pet.discipline)} / 100</dd>
            <dt>Errores de cuidado</dt>
            <dd>{pet.careMistakes}</dd>
            <dt>Enfermo</dt>
            <dd>{pet.sick ? 'Sí 🤒' : 'No'}</dd>
          </dl>
          <p className="muted">
            Cada Gotchi evoluciona al llegar a los niveles {FORM_LEVELS[0]} y {FORM_LEVELS[1]}.
          </p>
        </Sheet>
      )}

      {modal === 'debug' && (
        <Sheet title="Opciones de prueba" onClose={() => { setModal(null); setPending(null); }}>
          <h3>Velocidad del tiempo</h3>
          <div className="chips">
            {SPEEDS.map((s) => (
              <button key={s} className={`chip ${speed === s ? 'on' : ''}`} onClick={() => changeSpeed(s)}>
                {s === 1 ? 'Normal' : `×${s}`}
              </button>
            ))}
          </div>
          <p className="muted">
            {speed === 1 ? 'Tiempo real.' : `1 segundo real = ${speed >= 3600 ? '1 hora' : speed >= 600 ? '10 min' : '1 min'} de juego.`} Un día de juego ={' '}
            {Math.round((24 * HOUR) / 1000 / speed)} s.
          </p>

          <h3>Forzar situaciones</h3>
          <div className="chips">
            <button className="chip" onClick={() => force({ hunger: 10 })}>Hambre</button>
            <button className="chip" onClick={() => force({ poop: 2, hygiene: 40 })}>Cacas</button>
            <button className="chip" onClick={() => force({ sick: true })}>Enfermar</button>
            <button className="chip" onClick={() => force({ energy: 10 })}>Cansancio</button>
            <button className="chip" onClick={() => force({ happiness: 10 })}>Tristeza</button>
            <button className="chip" onClick={() => force({ callKind: 'mischief', callSince: pet.ageMs })}>Travesura</button>
            <button className="chip" onClick={() => force({ ageMs: pet.ageMs + 12 * HOUR })}>+12 h de edad</button>
          </div>

          <h3>Evolución</h3>
          <div className="chips">
            {[1, ...FORM_LEVELS].map((lvl, i) => (
              <button key={lvl} className={`chip ${formOf(xpInfo.lvl) === i + 1 ? 'on' : ''}`} onClick={() => force({ xp: xpAt(lvl) })}>
                {i + 1}ª forma (Nv {lvl})
              </button>
            ))}
          </div>

          <h3>Economía</h3>
          <div className="chips">
            <button className="chip" onClick={() => commitWallet(addCoins(walletRef.current, 50))}>+50 <Coin /></button>
            <button className="chip" onClick={() => commitWallet(addCoins(walletRef.current, 500))}>+500 <Coin /></button>
            <button className="chip" onClick={() => commitWallet(newWallet())}>Vaciar cartera</button>
          </div>

          <h3>Elegir Gotchi</h3>
          {(Object.keys(TYPES) as (keyof typeof TYPES)[]).map((tk) => {
            const group = CREATURES.filter((c) => c.type === tk);
            if (!group.length) return null;
            return (
              <section key={tk} className="pick-group" style={{ ['--tc' as string]: TYPE_MODS[tk]?.color }}>
                <h4>
                  {TYPES[tk].emoji} {TYPES[tk].label} <small>{TYPE_MODS[tk]?.role}</small>
                </h4>
                <div className="picker">
                  {group.map((c) => (
                    <button key={c.id} className={`pick ${c.id === pet.speciesId ? 'on' : ''}`} onClick={() => setPending(c.id)} aria-label={`Nuevo ${c.name}`}>
                      <Sprite speciesId={c.id} className="pick-sprite" />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}

          <h3>Reiniciar</h3>
          <button className="btn danger wide" onClick={() => setPending('random')}>
            Reiniciar con un Gotchi aleatorio
          </button>

          {pending !== null && (
            <div className="confirm" role="alertdialog" aria-label="Confirmar cambio de Gotchi">
              <p>
                Se perderá {species.name} ({ageLabel(pet.ageMs)} de vida) y empezará{' '}
                {pending === 'random' ? 'un Gotchi aleatorio' : speciesOf(pending).name}. No se puede deshacer.
              </p>
              <div className="row2">
                <button className="btn ghost" onClick={() => setPending(null)}>
                  Cancelar
                </button>
                <button
                  className="btn danger"
                  onClick={() => {
                    hatch(pending === 'random' ? undefined : pending);
                  }}
                >
                  Sí, cambiar
                </button>
              </div>
            </div>
          )}
        </Sheet>
      )}
    </main>
  );
}

function Coin() {
  return <i className="coin" aria-hidden />;
}

function toyEffect(t: ToyItem) {
  const base = t.happiness > 0 ? `😊 +${t.happiness}` : 'Básico';
  return base + (t.energy < 0 ? ' · cansa menos' : t.energy > 0 ? ' · cansa más' : '');
}

function FoodCard({ food, coins, onPick }: { food: FoodItem; coins: number; onPick: (f: FoodItem) => void }) {
  return (
    <button className={`food-row ${food.price > coins ? 'short' : ''}`} onClick={() => onPick(food)}>
      <ItemIcon id={food.id} className="food-icon" />
      <span className="food-main">
        <span className="item-name">{food.name}</span>
        <span className="food-fx">
          {food.hunger > 0 && <span>🍖 +{food.hunger}</span>}
          {food.energy ? <span>⚡ +{food.energy}</span> : null}
          <span>😊 +{food.happiness}</span>
          {food.weight >= 3 && <span title="Engorda">⚖️</span>}
        </span>
      </span>
      <span className="price">{food.price === 0 ? 'Gratis' : <><Coin /> {food.price}</>}</span>
    </button>
  );
}
function ActionBtn({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button className="act" onClick={onClick}>
      <span className="act-icon" aria-hidden>
        {icon}
      </span>
      <span className="act-label">{label}</span>
    </button>
  );
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
