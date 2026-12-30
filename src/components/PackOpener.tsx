"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import CardView from "@/components/CardView";
import { RARITIES, RARITY_ORDER, TOTAL_CARDS, getCard, type Card } from "@/lib/cards";

type PackResult = { cardId: number; isNew: boolean }[][];
type Phase = "idle" | "opening" | "single" | "bulk";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function PackOpener({
  initialPacksOpened,
  initialUnique,
}: {
  initialPacksOpened: number;
  initialUnique: number;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [packs, setPacks] = useState<PackResult>([]);
  const [flipped, setFlipped] = useState<boolean[]>([]);
  const [opening, setOpening] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [packsOpened, setPacksOpened] = useState(initialPacksOpened);
  const [unique, setUnique] = useState(initialUnique);

  async function openPacks(count: number) {
    setPhase("opening");
    setOpening(count);
    setError(null);
    try {
      const [res] = await Promise.all([
        fetch("/api/packs/open", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ count }),
        }),
        sleep(1200),
      ]);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "No se pudo abrir el sobre.");
        setPhase("idle");
        return;
      }
      const result = data.packs as PackResult;
      setPacks(result);
      setPacksOpened(data.packsOpened);
      setUnique((u) => u + new Set(result.flat().filter((c) => c.isNew).map((c) => c.cardId)).size);
      if (count === 1) {
        setFlipped(Array(5).fill(false));
        setPhase("single");
      } else {
        setPhase("bulk");
      }
    } catch {
      setError("No se pudo conectar con el servidor.");
      setPhase("idle");
    }
  }

  const single = packs[0] ?? [];
  const allFlipped = flipped.length > 0 && flipped.every(Boolean);

  const bulk = useMemo(() => {
    const map = new Map<number, { card: Card; qty: number; isNew: boolean }>();
    for (const pack of packs) {
      for (const c of pack) {
        const card = getCard(c.cardId);
        if (!card) continue;
        const prev = map.get(c.cardId);
        if (prev) prev.qty += 1;
        else map.set(c.cardId, { card, qty: 1, isNew: c.isNew });
      }
    }
    return Array.from(map.values()).sort(
      (a, b) =>
        RARITIES[b.card.rarity].order - RARITIES[a.card.rarity].order || a.card.id - b.card.id,
    );
  }, [packs]);

  const bulkNew = bulk.filter((b) => b.isNew).length;
  const bulkTotal = packs.flat().length;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="gd-title text-4xl sm:text-5xl">Abrir sobres</h1>
        <p className="mt-2 text-[var(--muted)]">
          5 cartas por sobre · el último hueco siempre es Rara o mejor · sin límite
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <span className="chip">📦 {packsOpened} sobres abiertos</span>
          <span className="chip">
            🃏 {unique} / {TOTAL_CARDS} distintas
          </span>
        </div>
      </div>

      {error && (
        <p className="mx-auto max-w-md rounded-lg border-2 border-red-500/60 bg-red-500/15 px-3 py-2 text-center font-bold text-red-200">
          {error}
        </p>
      )}

      {phase === "idle" && (
        <div className="flex flex-col items-center gap-8 py-4">
          <button
            type="button"
            className="pack pack-float"
            onClick={() => openPacks(1)}
            aria-label="Abrir un sobre"
          >
            <PackLabel />
          </button>
          <div className="flex flex-wrap justify-center gap-3">
            <button className="btn btn-green text-lg" onClick={() => openPacks(1)}>
              Abrir 1 sobre
            </button>
            {[5, 10, 20].map((n) => (
              <button key={n} className="btn btn-yellow" onClick={() => openPacks(n)}>
                Abrir {n}
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === "opening" && (
        <div className="flex flex-col items-center gap-6 py-4">
          <div className="pack pack-shake">
            <PackLabel />
          </div>
          <p className="animate-pulse text-lg font-black text-[var(--neon-cyan)]">
            Abriendo {opening === 1 ? "sobre" : `${opening} sobres`}...
          </p>
        </div>
      )}

      {phase === "single" && (
        <div className="space-y-6">
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {single.map((c, i) => {
              const card = getCard(c.cardId)!;
              const isFlipped = flipped[i];
              const rare = card.rarity !== "common" && card.rarity !== "rare";
              return (
                <div
                  key={i}
                  className={`flip relative aspect-[5/7] ${isFlipped ? "is-flipped" : ""}`}
                  onClick={() =>
                    setFlipped((f) => {
                      const next = [...f];
                      next[i] = true;
                      return next;
                    })
                  }
                >
                  <div className="flip-inner">
                    <div className="flip-face flip-back">
                      <span className="gd-title text-5xl">?</span>
                    </div>
                    <div className={`flip-face flip-front ${isFlipped && rare ? "flash rounded-2xl" : ""}`}>
                      <CardView card={card} />
                      {c.isNew && (
                        <span className="absolute -left-2 -top-3 z-10 -rotate-6 rounded-md border-2 border-black bg-[var(--neon-green)] px-2 py-0.5 text-xs font-black text-black shadow-[0_2px_0_#000]">
                          ¡NUEVA!
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {!allFlipped ? (
              <>
                <button
                  className="btn btn-cyan"
                  onClick={() => {
                    const idx = flipped.findIndex((f) => !f);
                    if (idx >= 0)
                      setFlipped((f) => f.map((v, i) => (i === idx ? true : v)));
                  }}
                >
                  Revelar siguiente
                </button>
                <button className="btn btn-yellow" onClick={() => setFlipped(Array(5).fill(true))}>
                  Revelar todas
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-green text-lg" onClick={() => openPacks(1)}>
                  📦 Abrir otro sobre
                </button>
                <button className="btn btn-yellow" onClick={() => openPacks(5)}>
                  Abrir 5
                </button>
                <Link href="/coleccion" className="btn btn-ghost">
                  Ver colección
                </Link>
              </>
            )}
          </div>
          {allFlipped && (
            <p className="text-center font-bold text-[var(--neon-yellow)]">
              {single.filter((c) => c.isNew).length > 0
                ? `¡${single.filter((c) => c.isNew).length} carta(s) nueva(s) para tu colección!`
                : "Todo repetido... ¡pero sirve para intercambiar y apostar!"}
            </p>
          )}
        </div>
      )}

      {phase === "bulk" && (
        <div className="space-y-6">
          <div className="panel mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-2 p-4 text-center">
            <div>
              <div className="text-2xl font-black text-white">{packs.length}</div>
              <div className="text-xs uppercase text-[var(--muted)]">sobres</div>
            </div>
            <div>
              <div className="text-2xl font-black text-white">{bulkTotal}</div>
              <div className="text-xs uppercase text-[var(--muted)]">cartas</div>
            </div>
            <div>
              <div className="text-2xl font-black text-[var(--neon-green)]">{bulkNew}</div>
              <div className="text-xs uppercase text-[var(--muted)]">nuevas</div>
            </div>
            {RARITY_ORDER.slice(2)
              .reverse()
              .map((r) => {
                const n = bulk
                  .filter((b) => b.card.rarity === r)
                  .reduce((sum, b) => sum + b.qty, 0);
                if (!n) return null;
                return (
                  <div key={r}>
                    <div className="text-2xl font-black" style={{ color: RARITIES[r].color }}>
                      {n}
                    </div>
                    <div className="text-xs uppercase text-[var(--muted)]">{RARITIES[r].label}s</div>
                  </div>
                );
              })}
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {bulk.map((b, i) => (
              <div
                key={b.card.id}
                className="pop-in relative"
                style={{ animationDelay: `${Math.min(i, 30) * 35}ms` }}
              >
                <CardView card={b.card} count={b.qty} />
                {b.isNew && (
                  <span className="absolute -left-1.5 -top-2 z-10 -rotate-6 rounded-md border-2 border-black bg-[var(--neon-green)] px-1.5 py-0.5 text-[10px] font-black text-black shadow-[0_2px_0_#000]">
                    NUEVA
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button className="btn btn-green text-lg" onClick={() => openPacks(1)}>
              📦 Abrir 1 sobre
            </button>
            <button className="btn btn-yellow" onClick={() => openPacks(opening)}>
              Abrir {opening} más
            </button>
            <Link href="/coleccion" className="btn btn-ghost">
              Ver colección
            </Link>
          </div>
        </div>
      )}

      <section className="panel mx-auto max-w-3xl p-5">
        <h2 className="mb-3 text-center text-lg font-black text-white">Probabilidades</h2>
        <div className="grid grid-cols-5 gap-2 text-center text-sm">
          {RARITY_ORDER.map((r) => (
            <div key={r}>
              <div className="font-black" style={{ color: RARITIES[r].color }}>
                {RARITIES[r].label}
              </div>
              <div className="text-[var(--muted)]">{RARITIES[r].weight}%</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-[var(--muted)]">
          Probabilidad por cada una de las 4 primeras cartas. La quinta carta es siempre Rara o mejor.
        </p>
      </section>
    </div>
  );
}

function PackLabel() {
  return (
    <div className="relative z-10 flex flex-col items-center gap-3 px-4 text-center">
      <div className="grid h-20 w-20 place-items-center rounded-lg border-4 border-black bg-gradient-to-b from-[#b4f94f] to-[#3ec914] text-4xl shadow-[0_5px_0_#000]">
        ▣
      </div>
      <div className="gd-title text-3xl leading-none">GD CARDS</div>
      <div className="rounded-full border-2 border-black bg-[var(--neon-yellow)] px-3 py-1 text-sm font-black text-black">
        5 CARTAS
      </div>
    </div>
  );
}
