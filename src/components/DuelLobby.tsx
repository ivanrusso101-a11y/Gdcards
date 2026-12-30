"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CardPicker, { type Selection } from "@/components/CardPicker";
import CardView from "@/components/CardView";
import { RARITIES, getCard } from "@/lib/cards";
import type { DuelSummary } from "@/lib/duel-shared";

type Lists = { open: DuelSummary[]; mine: DuelSummary[] };
type Tab = "open" | "direct" | "bot";

export default function DuelLobby({
  inventory,
  initialTarget,
  me,
}: {
  inventory: Record<number, number>;
  initialTarget?: string;
  me: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(initialTarget ? "direct" : "open");
  const [selected, setSelected] = useState<Selection>({});
  const [target, setTarget] = useState(initialTarget ?? "");
  const [bestOf, setBestOf] = useState(3);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lists, setLists] = useState<Lists | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/duels", { cache: "no-store" });
      if (res.ok) setLists(await res.json());
    } catch {
      /* ignorar errores de red puntuales */
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const t = setInterval(refresh, 4000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [refresh]);

  const chosenId = Number(Object.keys(selected)[0] ?? 0) || undefined;
  const chosen = chosenId ? getCard(chosenId) : undefined;

  async function create() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/duels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: tab,
        cardId: chosenId,
        targetUsername: tab === "direct" ? target : undefined,
        bestOf,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "No se pudo crear el duelo.");
      setBusy(false);
      return;
    }
    router.push(`/duelos/${data.id}`);
  }

  const forMe = lists?.open.filter((d) => d.target === me) ?? [];
  const openPublic = lists?.open.filter((d) => !d.target) ?? [];
  const active = lists?.mine.filter((d) => d.status === "playing" || d.status === "open") ?? [];
  const history = lists?.mine.filter((d) => !(d.status === "playing" || d.status === "open")) ?? [];
  const canSubmit = tab === "bot" || (!!chosen && (tab !== "direct" || target.trim().length >= 3));

  return (
    <div className="space-y-10">
      <div>
        <h1 className="gd-title text-4xl sm:text-5xl">Duelos</h1>
        <p className="mt-1 max-w-2xl text-[var(--muted)]">
          Piedra, papel o tijera con cartas de por medio. Cada jugador apuesta <b>una carta de la misma rareza</b>.
          El primero en ganar las rondas necesarias se lleva las dos.
        </p>
      </div>

      {/* CREAR */}
      <section className="panel space-y-5 p-5">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["open", "🌍 Reto abierto"],
              ["direct", "🎯 Retar a un jugador"],
              ["bot", "🤖 Entrenar contra el bot"],
            ] as [Tab, string][]
          ).map(([t, label]) => (
            <button
              key={t}
              className={`btn btn-sm ${tab === t ? "btn-green" : "btn-ghost"}`}
              onClick={() => {
                setTab(t);
                setError(null);
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "bot" ? (
          <p className="rounded-lg bg-black/25 p-4 text-sm text-[#c3cbf5]">
            Practica sin riesgo: no se apuesta ninguna carta y no cuenta para tu récord.
          </p>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
            <div className="space-y-2">
              <h3 className="font-black text-white">1. Elige la carta que apuestas</h3>
              <CardPicker
                single
                inventory={inventory}
                selected={selected}
                onChange={setSelected}
                emptyText="No tienes cartas para apostar. ¡Abre sobres!"
                maxHeight="24rem"
              />
            </div>
            <div className="space-y-4">
              <h3 className="font-black text-white">2. Prepara el reto</h3>
              {tab === "direct" && (
                <label className="block">
                  <span className="mb-1 block text-sm font-bold text-[#cfd6ff]">Nombre del rival</span>
                  <input
                    className="input"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    placeholder="Nombre de jugador"
                  />
                </label>
              )}
              {!chosen && (
                <p className="rounded-lg bg-black/25 p-3 text-sm text-[var(--muted)]">
                  Toca una de tus cartas para apostarla. Tu rival tendrá que poner otra de la misma rareza.
                </p>
              )}
              {chosen && (
                <div className="flex items-center gap-3 rounded-lg bg-black/25 p-3">
                  <div className="w-16 shrink-0">
                    <CardView card={chosen} />
                  </div>
                  <div className="text-sm">
                    <div className="font-black text-white">{chosen.name}</div>
                    <div style={{ color: RARITIES[chosen.rarity].color }} className="font-bold">
                      {RARITIES[chosen.rarity].label}
                    </div>
                    <div className="text-[var(--muted)]">Tu rival deberá apostar otra {RARITIES[chosen.rarity].label.toLowerCase()}.</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-[#cfd6ff]">Formato:</span>
            {[1, 3, 5].map((n) => (
              <button
                key={n}
                className={`btn btn-sm ${bestOf === n ? "btn-cyan" : "btn-ghost"}`}
                onClick={() => setBestOf(n)}
              >
                {n === 1 ? "A 1 ronda" : `Mejor de ${n}`}
              </button>
            ))}
          </div>
          <button className="btn btn-yellow text-lg" disabled={!canSubmit || busy} onClick={create}>
            {busy ? "Creando..." : tab === "bot" ? "▶ Jugar práctica" : "⚔ Lanzar reto"}
          </button>
        </div>
        {error && (
          <p className="rounded-lg border-2 border-red-500/60 bg-red-500/15 px-3 py-2 font-bold text-red-200">
            {error}
          </p>
        )}
      </section>

      {/* LISTAS */}
      {forMe.length > 0 && (
        <DuelSection title="🎯 Retos para ti" items={forMe} cta="Responder" highlight />
      )}
      <DuelSection
        title="🌍 Retos abiertos de otros jugadores"
        items={openPublic}
        cta="Aceptar reto"
        empty={lists ? "Ahora mismo no hay retos abiertos. ¡Crea el primero!" : "Cargando..."}
      />
      <DuelSection
        title="⚔ Mis duelos activos"
        items={active}
        cta="Entrar"
        empty={lists ? "No tienes duelos activos." : "Cargando..."}
        me={me}
      />
      <DuelSection title="📜 Historial" items={history} cta="Ver" empty="Aún no has jugado duelos." me={me} />
    </div>
  );
}

function DuelSection({
  title,
  items,
  cta,
  empty,
  highlight,
  me,
}: {
  title: string;
  items: DuelSummary[];
  cta: string;
  empty?: string;
  highlight?: boolean;
  me?: string;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-black text-white">{title}</h2>
      {items.length === 0 ? (
        <div className="panel p-5 text-center text-[var(--muted)]">{empty}</div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((d) => (
            <DuelRow key={d.id} d={d} cta={cta} highlight={highlight} me={me} />
          ))}
        </div>
      )}
    </section>
  );
}

const STATUS_LABEL: Record<string, string> = {
  open: "Esperando rival",
  playing: "En juego",
  finished: "Terminado",
  cancelled: "Cancelado",
  declined: "Rechazado",
};

function DuelRow({
  d,
  cta,
  highlight,
  me,
}: {
  d: DuelSummary;
  cta: string;
  highlight?: boolean;
  me?: string;
}) {
  const card = d.creatorCardId ? getCard(d.creatorCardId) : undefined;
  const oppCard = d.opponentCardId ? getCard(d.opponentCardId) : undefined;
  let result: string | null = null;
  let won = false;
  if (d.status === "finished" && d.winner) {
    won =
      (d.winner === "creator" && d.creator === me) || (d.winner === "opponent" && d.opponent === me);
    result = d.isBot ? (won ? "Ganaste al bot" : "Perdiste contra el bot") : won ? "🏆 Ganaste" : "💀 Perdiste";
  }
  return (
    <div className={`panel flex items-center gap-4 p-4 ${highlight ? "!border-[var(--neon-pink)]" : ""}`}>
      <div className="flex shrink-0 -space-x-4">
        {card ? (
          <div className="w-14">
            <CardView card={card} />
          </div>
        ) : (
          <div className="grid h-20 w-14 place-items-center rounded-lg border-2 border-black bg-[#0b1038] text-2xl">
            🤖
          </div>
        )}
        {oppCard && (
          <div className="w-14">
            <CardView card={oppCard} />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1 text-sm">
        <div className="truncate font-black text-white">
          {d.creator} <span className="text-[var(--muted)]">vs</span> {d.opponent ?? "???"}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          {d.rarity && (
            <span className="chip" style={{ color: RARITIES[d.rarity].color }}>
              {RARITIES[d.rarity].label}
            </span>
          )}
          <span className="chip">{d.bestOf === 1 ? "A 1 ronda" : `Mejor de ${d.bestOf}`}</span>
          {d.isBot && <span className="chip">Práctica</span>}
          <span className="chip">{STATUS_LABEL[d.status]}</span>
          {(d.status === "playing" || d.status === "finished") && (
            <span className="chip text-[var(--neon-yellow)]">
              {d.creatorScore} - {d.opponentScore}
            </span>
          )}
        </div>
        {result && (
          <div className={`mt-1 font-bold ${won ? "text-[var(--neon-green)]" : "text-red-300"}`}>{result}</div>
        )}
      </div>
      <Link href={`/duelos/${d.id}`} className="btn btn-cyan btn-sm shrink-0">
        {cta}
      </Link>
    </div>
  );
}
