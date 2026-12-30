"use client";

import { useMemo, useState } from "react";
import CardView from "@/components/CardView";
import { RARITIES, RARITY_ORDER, getCard, type Card, type Rarity } from "@/lib/cards";

export type Selection = Record<number, number>;

export default function CardPicker({
  inventory,
  selected,
  onChange,
  single = false,
  lockRarity,
  emptyText = "No hay cartas disponibles.",
  maxHeight = "28rem",
}: {
  inventory: Record<number, number>;
  selected: Selection;
  onChange: (next: Selection) => void;
  single?: boolean;
  lockRarity?: Rarity | null;
  emptyText?: string;
  maxHeight?: string;
}) {
  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState<Rarity | "all">("all");

  const cards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.keys(inventory)
      .map((id) => getCard(Number(id)))
      .filter((c): c is Card => !!c)
      .filter((c) => (lockRarity ? c.rarity === lockRarity : rarity === "all" || c.rarity === rarity))
      .filter((c) => !q || c.name.toLowerCase().includes(q) || String(c.id) === q.replace("#", ""))
      .sort((a, b) => RARITIES[b.rarity].order - RARITIES[a.rarity].order || a.id - b.id);
  }, [inventory, query, rarity, lockRarity]);

  function pick(card: Card) {
    const have = inventory[card.id] ?? 0;
    if (single) {
      onChange(selected[card.id] ? {} : { [card.id]: 1 });
      return;
    }
    const cur = selected[card.id] ?? 0;
    if (cur >= have) return;
    onChange({ ...selected, [card.id]: cur + 1 });
  }

  function remove(cardId: number) {
    const cur = selected[cardId] ?? 0;
    const next = { ...selected };
    if (cur <= 1) delete next[cardId];
    else next[cardId] = cur - 1;
    onChange(next);
  }

  const selectedList = Object.entries(selected)
    .map(([id, qty]) => ({ card: getCard(Number(id)), qty }))
    .filter((s): s is { card: Card; qty: number } => !!s.card && s.qty > 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <input
          className="input !w-auto min-w-40 flex-1 !py-1.5 text-sm"
          placeholder="Buscar..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {!lockRarity && (
          <select
            className="input !w-auto !py-1.5 text-sm"
            value={rarity}
            onChange={(e) => setRarity(e.target.value as Rarity | "all")}
          >
            <option value="all">Todas las rarezas</option>
            {RARITY_ORDER.map((r) => (
              <option key={r} value={r}>
                {RARITIES[r].label}
              </option>
            ))}
          </select>
        )}
      </div>

      {selectedList.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedList.map(({ card, qty }) => (
            <button
              key={card.id}
              type="button"
              className="chip !cursor-pointer hover:bg-red-500/30"
              style={{ borderColor: RARITIES[card.rarity].color }}
              onClick={() => remove(card.id)}
              title="Quitar una copia"
            >
              <span style={{ color: RARITIES[card.rarity].color }}>●</span> {card.name}
              {qty > 1 ? ` x${qty}` : ""} <b className="text-red-300">✕</b>
            </button>
          ))}
        </div>
      )}

      <div
        className="scroll-thin overflow-y-auto rounded-xl border-2 border-[#2b3a9f] bg-black/25 p-3"
        style={{ maxHeight }}
      >
        {cards.length === 0 ? (
          <p className="p-6 text-center text-sm text-[var(--muted)]">{emptyText}</p>
        ) : (
          <div className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-5">
            {cards.map((c) => {
              const sel = selected[c.id] ?? 0;
              return (
                <div key={c.id} className="relative">
                  <CardView
                    card={c}
                    count={inventory[c.id]}
                    selected={sel > 0}
                    onClick={() => pick(c)}
                  />
                  {sel > 0 && (
                    <span className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 rounded-full border-2 border-black bg-[var(--neon-green)] px-2 text-xs font-black text-black">
                      ✔ {single ? "" : `x${sel}`}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
