"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CardPicker, { type Selection } from "@/components/CardPicker";
import CardView from "@/components/CardView";
import { RARITIES, getCard } from "@/lib/cards";
import {
  CLAIM_AFTER_MS,
  MOVES,
  MOVE_INFO,
  type DuelState,
  type Move,
} from "@/lib/duel-shared";

type Side = "creator" | "opponent";

export default function DuelRoom({
  initial,
  inventory,
  me,
}: {
  initial: DuelState;
  inventory: Record<number, number>;
  me: string;
}) {
  const router = useRouter();
  const id = initial.id;
  const [state, setState] = useState<DuelState>(initial);
  const [fetchedAt, setFetchedAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Selection>({});
  const [copied, setCopied] = useState(false);
  const stateRef = useRef(state);

  const apply = useCallback((s: DuelState) => {
    stateRef.current = s;
    setState(s);
    setFetchedAt(Date.now());
  }, []);

  const finishedLike =
    state.status === "finished" || state.status === "cancelled" || state.status === "declined";

  // Sondeo del estado
  useEffect(() => {
    if (finishedLike) return;
    const t = setInterval(async () => {
      try {
        const res = await fetch(`/api/duels/${id}`, { cache: "no-store" });
        if (res.ok) apply(await res.json());
      } catch {
        /* ignorar */
      }
    }, 1500);
    return () => clearInterval(t);
  }, [id, finishedLike, apply]);

  // Reloj para cuenta atrás
  useEffect(() => {
    if (state.status !== "playing") return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [state.status]);

  async function act(body: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/duels/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Algo salió mal.");
      } else {
        apply(data as DuelState);
        if (body.action === "cancel" || body.action === "decline") router.refresh();
      }
    } catch {
      setError("No se pudo conectar con el servidor.");
    }
    setBusy(false);
  }

  async function playAgain() {
    setBusy(true);
    const res = await fetch("/api/duels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "bot", bestOf: state.bestOf }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) router.push(`/duelos/${data.id}`);
    else {
      setError(data.error ?? "Error");
      setBusy(false);
    }
  }

  const meSide: Side = state.you === "opponent" ? "opponent" : "creator";
  const otherSide: Side = meSide === "creator" ? "opponent" : "creator";
  const isParticipant = state.you !== "spectator";
  const nameOf = (s: Side) =>
    s === "creator" ? state.creator.username : (state.opponent?.username ?? "???");
  const scoreOf = (s: Side) => (s === "creator" ? state.creatorScore : state.opponentScore);
  const cardOf = (s: Side) => {
    const cid = s === "creator" ? state.creatorCardId : state.opponentCardId;
    return cid ? getCard(cid) : undefined;
  };
  const moveOf = (r: DuelState["rounds"][number], s: Side) =>
    s === "creator" ? r.creatorMove : r.opponentMove;
  const lastRound = state.rounds[state.rounds.length - 1];
  const need = Math.ceil(state.bestOf / 2);

  const elapsed = state.msSinceUpdate + Math.max(0, now - fetchedAt);
  const claimRemaining = Math.max(0, Math.ceil((CLAIM_AFTER_MS - elapsed) / 1000));
  const myMove = state.currentRound?.myMove ?? null;
  const waiting = !!myMove && !state.currentRound?.opponentReady;

  const iWon = state.winner === meSide && isParticipant;
  const rarityInfo = state.rarity ? RARITIES[state.rarity] : null;
  const chosenId = Number(Object.keys(selected)[0] ?? 0) || undefined;

  return (
    <div className="space-y-6">
      <Link href="/duelos" className="inline-block text-sm font-bold text-[var(--neon-cyan)] hover:underline">
        ← Volver a duelos
      </Link>

      {/* MARCADOR */}
      <section className="panel p-5">
        <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
          {rarityInfo && (
            <span className="chip" style={{ color: rarityInfo.color }}>
              {"★".repeat(rarityInfo.stars)} {rarityInfo.label}
            </span>
          )}
          <span className="chip">{state.bestOf === 1 ? "A 1 ronda" : `Mejor de ${state.bestOf}`} · gana quien llegue a {need}</span>
          {state.isBot && <span className="chip text-[var(--neon-green)]">Práctica · sin apuesta</span>}
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
          <Fighter
            name={nameOf(meSide)}
            tag={isParticipant ? "Tú" : "Retador"}
            score={scoreOf(meSide)}
            card={cardOf(meSide)}
            winner={state.status === "finished" && state.winner === meSide}
            noStake={state.isBot}
          />
          <div className="text-center">
            <div className="gd-title text-3xl sm:text-5xl">VS</div>
          </div>
          <Fighter
            name={nameOf(otherSide)}
            tag={isParticipant ? "Rival" : "Rival"}
            score={scoreOf(otherSide)}
            card={cardOf(otherSide)}
            winner={state.status === "finished" && state.winner === otherSide}
            bot={state.isBot}
            pending={!state.opponent && otherSide === "opponent"}
          />
        </div>
      </section>

      {error && (
        <p className="rounded-lg border-2 border-red-500/60 bg-red-500/15 px-3 py-2 text-center font-bold text-red-200">
          {error}
        </p>
      )}

      {/* ABIERTO: creador */}
      {state.status === "open" && state.you === "creator" && (
        <section className="panel space-y-4 p-6 text-center">
          <div className="bob inline-block text-5xl">⏳</div>
          <h2 className="text-2xl font-black text-white">
            {state.target ? `Esperando a ${state.target}...` : "Esperando a un rival..."}
          </h2>
          <p className="mx-auto max-w-lg text-[var(--muted)]">
            Tu carta está en juego. Quien acepte deberá apostar otra carta {rarityInfo?.label.toLowerCase()}.
            Puedes salir de esta página: el reto seguirá en el lobby.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              className="btn btn-cyan btn-sm"
              onClick={async () => {
                await navigator.clipboard?.writeText(`${window.location.origin}/duelos/${id}`);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? "¡Enlace copiado!" : "🔗 Copiar enlace del reto"}
            </button>
            <button className="btn btn-red btn-sm" disabled={busy} onClick={() => act({ action: "cancel" })}>
              Cancelar reto y recuperar carta
            </button>
          </div>
        </section>
      )}

      {/* ABIERTO: otro jugador */}
      {state.status === "open" && state.you !== "creator" && (
        <section className="panel space-y-4 p-5">
          {state.target && state.target !== me ? (
            <p className="py-6 text-center font-bold text-[var(--muted)]">
              Este reto es para {state.target}.
            </p>
          ) : (
            <>
              <h2 className="text-2xl font-black text-white">
                {state.creator.username} te reta a un duelo
              </h2>
              <p className="text-[var(--muted)]">
                Elige una carta <b style={{ color: rarityInfo?.color }}>{rarityInfo?.label.toLowerCase()}</b> para apostar.
                Si ganas, te llevas las dos cartas; si pierdes, tu carta será de {state.creator.username}.
              </p>
              <CardPicker
                single
                inventory={inventory}
                selected={selected}
                onChange={setSelected}
                lockRarity={state.rarity}
                emptyText={`No tienes ninguna carta ${rarityInfo?.label.toLowerCase()}. Abre más sobres o intercambia.`}
                maxHeight="22rem"
              />
              <div className="flex flex-wrap gap-3">
                <button
                  className="btn btn-green text-lg"
                  disabled={!chosenId || busy}
                  onClick={() => act({ action: "join", cardId: chosenId })}
                >
                  ⚔ Aceptar y jugar
                </button>
                {state.target === me && (
                  <button className="btn btn-red" disabled={busy} onClick={() => act({ action: "decline" })}>
                    Rechazar reto
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      )}

      {/* EN JUEGO */}
      {state.status === "playing" && (
        <section className="panel space-y-6 p-5 sm:p-6">
          {lastRound && (
            <div key={lastRound.n} className="pop-in space-y-2 text-center">
              <div className="text-xs font-black uppercase tracking-wider text-[var(--muted)]">
                Resultado de la ronda {lastRound.n}
              </div>
              <div className="flex items-center justify-center gap-6 text-6xl sm:text-7xl">
                <span>{MOVE_INFO[moveOf(lastRound, meSide)].emoji}</span>
                <span className="text-2xl text-[var(--muted)]">vs</span>
                <span>{MOVE_INFO[moveOf(lastRound, otherSide)].emoji}</span>
              </div>
              <div className="text-lg font-black">
                {lastRound.result === "draw" ? (
                  <span className="text-[var(--neon-yellow)]">¡Empate! Se repite la ronda</span>
                ) : lastRound.result === meSide ? (
                  <span className="text-[var(--neon-green)]">
                    {isParticipant ? "¡Ganaste la ronda!" : `${nameOf(meSide)} gana la ronda`}
                  </span>
                ) : (
                  <span className="text-red-300">
                    {isParticipant ? "Perdiste la ronda" : `${nameOf(otherSide)} gana la ronda`}
                  </span>
                )}
              </div>
            </div>
          )}

          {isParticipant ? (
            <div className="space-y-4">
              <h2 className="text-center text-2xl font-black text-white">
                Ronda {state.currentRound?.number ?? "?"}
                {myMove ? "" : " · ¡Elige tu jugada!"}
              </h2>
              <div className="mx-auto grid max-w-xl grid-cols-3 gap-3">
                {MOVES.map((m: Move) => (
                  <button
                    key={m}
                    disabled={!!myMove || busy}
                    onClick={() => act({ action: "move", move: m })}
                    className={`btn flex-col !gap-1 !py-5 ${
                      myMove === m ? "btn-green" : "btn-purple"
                    }`}
                  >
                    <span className="text-5xl sm:text-6xl">{MOVE_INFO[m].emoji}</span>
                    <span className="text-sm sm:text-base">{MOVE_INFO[m].label}</span>
                  </button>
                ))}
              </div>
              {waiting && (
                <div className="space-y-3 text-center">
                  <p className="animate-pulse font-bold text-[var(--neon-cyan)]">
                    Has elegido {MOVE_INFO[myMove!].emoji}. Esperando a {nameOf(otherSide)}...
                  </p>
                  {!state.isBot &&
                    (claimRemaining > 0 && !state.canClaim ? (
                      <p className="text-xs text-[var(--muted)]">
                        Si no juega, podrás reclamar la victoria en {claimRemaining}s.
                      </p>
                    ) : (
                      <button className="btn btn-yellow btn-sm" disabled={busy} onClick={() => act({ action: "claim" })}>
                        🏁 Reclamar victoria por abandono
                      </button>
                    ))}
                </div>
              )}
              {!myMove && state.canAbort && (
                <div className="text-center">
                  <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => act({ action: "abort" })}>
                    Anular duelo inactivo (se devuelven las cartas)
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-center font-bold text-[var(--muted)]">
              Estás viendo este duelo en directo. Ronda {state.currentRound?.number}.
            </p>
          )}
        </section>
      )}

      {/* TERMINADO */}
      {state.status === "finished" && (
        <section className="panel space-y-4 p-6 text-center">
          <div className="text-6xl">{state.isBot ? (iWon ? "🎉" : "🤖") : iWon ? "🏆" : isParticipant ? "💀" : "🏁"}</div>
          <h2 className="gd-title text-4xl">
            {state.isBot
              ? iWon
                ? "¡Has ganado a Geometrito!"
                : "Geometrito gana esta vez"
              : iWon
                ? "¡Victoria!"
                : isParticipant
                  ? "Derrota"
                  : `Gana ${nameOf(state.winner ?? "creator")}`}
          </h2>
          {!state.isBot && (
            <p className="text-[#c3cbf5]">
              {state.forfeit ? "Por abandono del rival. " : ""}
              {iWon
                ? "Las dos cartas apostadas ya están en tu colección."
                : isParticipant
                  ? `${nameOf(otherSide)} se lleva las dos cartas.`
                  : "El ganador se lleva las dos cartas."}
            </p>
          )}
          {!state.isBot && (
            <div className="flex justify-center gap-4">
              {[state.creatorCardId, state.opponentCardId].map((cid) => {
                const c = cid ? getCard(cid) : undefined;
                return c ? (
                  <div key={cid} className="w-28 sm:w-36">
                    <CardView card={c} />
                  </div>
                ) : null;
              })}
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            {state.isBot && (
              <button className="btn btn-green" disabled={busy} onClick={playAgain}>
                ↻ Jugar otra vez
              </button>
            )}
            <Link href="/duelos" className="btn btn-cyan">
              Volver a duelos
            </Link>
            {!state.isBot && isParticipant && (
              <Link href="/coleccion" className="btn btn-ghost">
                Ver colección
              </Link>
            )}
          </div>
        </section>
      )}

      {(state.status === "cancelled" || state.status === "declined") && (
        <section className="panel space-y-3 p-6 text-center">
          <div className="text-5xl">🚫</div>
          <h2 className="text-2xl font-black text-white">
            {state.status === "declined" ? "Reto rechazado" : "Duelo cancelado"}
          </h2>
          <p className="text-[var(--muted)]">Las cartas apostadas han vuelto a sus dueños.</p>
          <Link href="/duelos" className="btn btn-cyan">
            Volver a duelos
          </Link>
        </section>
      )}

      {/* HISTORIAL DE RONDAS */}
      {state.rounds.length > 0 && (
        <section className="panel p-5">
          <h3 className="mb-3 text-lg font-black text-white">Rondas</h3>
          <div className="space-y-2">
            {state.rounds.map((r) => (
              <div
                key={r.n}
                className="flex items-center justify-between rounded-lg bg-black/25 px-4 py-2 text-sm"
              >
                <span className="font-bold text-[var(--muted)]">Ronda {r.n}</span>
                <span className="text-2xl">
                  {MOVE_INFO[moveOf(r, meSide)].emoji} <span className="text-sm text-[var(--muted)]">vs</span>{" "}
                  {MOVE_INFO[moveOf(r, otherSide)].emoji}
                </span>
                <span
                  className={`font-black ${
                    r.result === "draw"
                      ? "text-[var(--neon-yellow)]"
                      : r.result === meSide
                        ? "text-[var(--neon-green)]"
                        : "text-red-300"
                  }`}
                >
                  {r.result === "draw"
                    ? "Empate"
                    : r.result === meSide
                      ? isParticipant
                        ? "Ganada"
                        : nameOf(meSide)
                      : isParticipant
                        ? "Perdida"
                        : nameOf(otherSide)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Fighter({
  name,
  tag,
  score,
  card,
  winner,
  bot,
  pending,
  noStake,
}: {
  name: string;
  tag: string;
  score: number;
  card?: ReturnType<typeof getCard>;
  winner?: boolean;
  bot?: boolean;
  pending?: boolean;
  noStake?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div className="text-[10px] font-black uppercase tracking-widest text-[var(--muted)]">{tag}</div>
      <div className="max-w-full truncate text-base font-black text-white sm:text-xl">
        {winner && "👑 "}
        {pending ? "Esperando..." : name}
      </div>
      <div className="gd-title text-5xl text-[var(--neon-yellow)] sm:text-6xl">{score}</div>
      <div className="w-24 sm:w-36">
        {card ? (
          <CardView card={card} />
        ) : (
          <div className="grid aspect-[5/7] place-items-center rounded-2xl border-4 border-dashed border-[#2b3a9f] bg-black/25 text-4xl text-[#4a5499]">
            {bot ? "🤖" : noStake ? "▣" : "?"}
          </div>
        )}
      </div>
    </div>
  );
}
