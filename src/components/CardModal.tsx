"use client";

import { useEffect } from "react";
import CardView from "@/components/CardView";
import { RARITIES, TOTAL_CARDS, CARDS_BY_RARITY, type Card } from "@/lib/cards";

export default function CardModal({
  card,
  count,
  onClose,
}: {
  card: Card;
  count?: number;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const r = RARITIES[card.rarity];
  const pool = CARDS_BY_RARITY[card.rarity].length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="pop-in flex max-h-[92vh] w-full max-w-3xl flex-col items-center gap-6 overflow-auto rounded-2xl border-2 border-[#2b3a9f] bg-[#0c1240] p-6 sm:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-60 shrink-0 sm:w-72">
          <CardView card={card} showDesc />
        </div>
        <div className="flex-1 space-y-3 text-center sm:text-left">
          <h3 className="gd-title text-3xl">{card.name}</h3>
          <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
            <span className="chip" style={{ color: r.color }}>
              {"★".repeat(r.stars)} {r.label}
            </span>
            <span className="chip">{card.category}</span>
            <span className="chip">Carta {card.id} / {TOTAL_CARDS}</span>
          </div>
          <p className="italic text-[var(--muted)]">“{card.desc}”</p>
          <p className="text-sm text-[var(--muted)]">
            Una de las {pool} cartas {r.label.toLowerCase()}s de la colección.
          </p>
          {count !== undefined && (
            <p className="font-bold text-[var(--neon-yellow)]">
              {count > 0 ? `Tienes ${count} copia${count === 1 ? "" : "s"}` : "Aún no la tienes"}
            </p>
          )}
          <button className="btn btn-cyan mt-2" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
