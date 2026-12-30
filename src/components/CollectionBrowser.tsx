"use client";

import { useMemo, useState } from "react";
import CardView from "@/components/CardView";
import CardModal from "@/components/CardModal";
import {
  CARDS,
  CATEGORIES,
  CARDS_BY_RARITY,
  RARITIES,
  RARITY_ORDER,
  TOTAL_CARDS,
  type Card,
  type Rarity,
} from "@/lib/cards";

type Mode = "all" | "owned" | "missing" | "dupes";

export default function CollectionBrowser({
  owned,
  defaultMode = "all",
}: {
  owned: Record<number, number>;
  defaultMode?: Mode;
}) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [rarity, setRarity] = useState<Rarity | "all">("all");
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"number" | "rarity">("number");
  const [open, setOpen] = useState<Card | null>(null);

  const uniqueCount = Object.keys(owned).length;
  const totalCopies = Object.values(owned).reduce((a, b) => a + b, 0);
  const dupes = Object.values(owned).reduce((a, b) => a + Math.max(0, b - 1), 0);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = CARDS.filter((c) => {
      const qty = owned[c.id] ?? 0;
      if (mode === "owned" && qty < 1) return false;
      if (mode === "missing" && qty > 0) return false;
      if (mode === "dupes" && qty < 2) return false;
      if (rarity !== "all" && c.rarity !== rarity) return false;
      if (category !== "all" && c.category !== category) return false;
      if (q && !c.name.toLowerCase().includes(q) && String(c.id) !== q.replace("#", "")) return false;
      return true;
    });
    if (sort === "rarity") {
      filtered.sort(
        (a, b) => RARITIES[b.rarity].order - RARITIES[a.rarity].order || a.id - b.id,
      );
    }
    return filtered;
  }, [owned, mode, rarity, category, query, sort]);

  const pct = Math.round((uniqueCount / TOTAL_CARDS) * 100);

  return (
    <div className="space-y-6">
      {/* Progreso */}
      <div className="panel space-y-4 p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-sm font-bold uppercase tracking-wider text-[var(--muted)]">
              Progreso de colección
            </div>
            <div className="text-3xl font-black text-white">
              {uniqueCount} <span className="text-[var(--muted)]">/ {TOTAL_CARDS}</span>{" "}
              <span className="text-[var(--neon-green)]">({pct}%)</span>
            </div>
          </div>
          <div className="flex gap-2 text-sm">
            <span className="chip">🃏 {totalCopies} cartas en total</span>
            <span className="chip">♻️ {dupes} repetidas</span>
          </div>
        </div>
        <div className="h-4 overflow-hidden rounded-full border-2 border-black bg-[#0b1038]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8cff3a] to-[#35e8ff] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {RARITY_ORDER.map((r) => {
            const have = CARDS_BY_RARITY[r].filter((c) => (owned[c.id] ?? 0) > 0).length;
            const total = CARDS_BY_RARITY[r].length;
            return (
              <div key={r} className="rounded-lg bg-black/25 px-3 py-2 text-center">
                <div className="text-xs font-black uppercase" style={{ color: RARITIES[r].color }}>
                  {RARITIES[r].label}
                </div>
                <div className="font-black text-white">
                  {have}
                  <span className="text-[var(--muted)]"> / {total}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filtros */}
      <div className="panel space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["all", "Todas"],
              ["owned", "Las que tengo"],
              ["missing", "Me faltan"],
              ["dupes", "Repetidas"],
            ] as [Mode, string][]
          ).map(([m, label]) => (
            <button
              key={m}
              className={`btn btn-sm ${mode === m ? "btn-green" : "btn-ghost"}`}
              onClick={() => setMode(m)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            className={`btn btn-sm ${rarity === "all" ? "btn-cyan" : "btn-ghost"}`}
            onClick={() => setRarity("all")}
          >
            Todas las rarezas
          </button>
          {RARITY_ORDER.map((r) => (
            <button
              key={r}
              className="btn btn-sm btn-ghost"
              style={
                rarity === r
                  ? { borderColor: RARITIES[r].color, color: RARITIES[r].color, background: "rgba(255,255,255,.14)" }
                  : { color: RARITIES[r].color }
              }
              onClick={() => setRarity(r)}
            >
              {RARITIES[r].label}
            </button>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <input
            className="input"
            placeholder="Buscar por nombre o número..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">Todas las categorías</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={sort}
            onChange={(e) => setSort(e.target.value as "number" | "rarity")}
          >
            <option value="number">Ordenar por número</option>
            <option value="rarity">Ordenar por rareza</option>
          </select>
        </div>
      </div>

      <p className="text-sm text-[var(--muted)]">
        Mostrando {list.length} carta{list.length === 1 ? "" : "s"}
      </p>

      {list.length === 0 ? (
        <div className="panel p-10 text-center text-[var(--muted)]">
          No hay cartas con estos filtros.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {list.map((c) => {
            const qty = owned[c.id] ?? 0;
            return (
              <CardView
                key={c.id}
                card={c}
                locked={qty === 0}
                count={qty}
                onClick={() => setOpen(c)}
              />
            );
          })}
        </div>
      )}

      {open && <CardModal card={open} count={owned[open.id] ?? 0} onClose={() => setOpen(null)} />}
    </div>
  );
}
