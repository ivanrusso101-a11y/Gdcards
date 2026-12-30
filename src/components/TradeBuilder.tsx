"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CardPicker, { type Selection } from "@/components/CardPicker";
import { getCard, type Rarity } from "@/lib/cards";

const VALUE: Record<Rarity, number> = { common: 1, rare: 3, epic: 8, legendary: 20, mythic: 50 };

function toItems(sel: Selection) {
  return Object.entries(sel)
    .filter(([, q]) => q > 0)
    .map(([id, qty]) => ({ cardId: Number(id), qty }));
}

function totalValue(sel: Selection) {
  return Object.entries(sel).reduce((sum, [id, qty]) => {
    const c = getCard(Number(id));
    return sum + (c ? VALUE[c.rarity] * qty : 0);
  }, 0);
}

function count(sel: Selection) {
  return Object.values(sel).reduce((a, b) => a + b, 0);
}

export default function TradeBuilder({
  partner,
  mine,
  theirs,
}: {
  partner: string;
  mine: Record<number, number>;
  theirs: Record<number, number>;
}) {
  const router = useRouter();
  const [offered, setOffered] = useState<Selection>({});
  const [requested, setRequested] = useState<Selection>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const give = totalValue(offered);
  const get = totalValue(requested);
  const ready = count(offered) > 0 && count(requested) > 0;

  async function send() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/trades", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        toUsername: partner,
        offered: toItems(offered),
        requested: toItems(requested),
        message,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "No se pudo enviar la propuesta.");
      setBusy(false);
      return;
    }
    router.push("/intercambios");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="panel sticky top-[4.5rem] z-30 flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-4 text-center">
          <div>
            <div className="text-xs font-bold uppercase text-[var(--muted)]">Das</div>
            <div className="text-xl font-black text-white">{count(offered)} cartas</div>
            <div className="text-xs text-[var(--neon-yellow)]">valor {give}</div>
          </div>
          <div className="text-3xl">🔁</div>
          <div>
            <div className="text-xs font-bold uppercase text-[var(--muted)]">Recibes</div>
            <div className="text-xl font-black text-white">{count(requested)} cartas</div>
            <div className="text-xs text-[var(--neon-yellow)]">valor {get}</div>
          </div>
        </div>
        <div className="flex min-w-60 flex-1 flex-col gap-2 sm:max-w-md">
          <input
            className="input !py-1.5 text-sm"
            placeholder="Mensaje opcional (máx. 140)"
            maxLength={140}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button className="btn btn-green" disabled={!ready || busy} onClick={send}>
            {busy ? "Enviando..." : `Proponer a ${partner}`}
          </button>
        </div>
      </div>
      {error && (
        <p className="rounded-lg border-2 border-red-500/60 bg-red-500/15 px-3 py-2 font-bold text-red-200">
          {error}
        </p>
      )}
      {give > 0 && get > 0 && Math.abs(give - get) > Math.max(give, get) * 0.6 && (
        <p className="rounded-lg border-2 border-yellow-400/50 bg-yellow-400/10 px-3 py-2 text-sm font-bold text-yellow-100">
          💡 Esta propuesta parece desigual. Las rarezas valen: Común 1 · Rara 3 · Épica 8 · Legendaria 20 · Mítica 50.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-xl font-black text-[var(--neon-cyan)]">Tus cartas (ofreces)</h2>
          <CardPicker
            inventory={mine}
            selected={offered}
            onChange={setOffered}
            emptyText="Aún no tienes cartas. ¡Abre unos sobres!"
          />
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-black text-[var(--neon-yellow)]">Cartas de {partner} (pides)</h2>
          <CardPicker
            inventory={theirs}
            selected={requested}
            onChange={setRequested}
            emptyText={`${partner} aún no tiene cartas.`}
          />
        </section>
      </div>
    </div>
  );
}
