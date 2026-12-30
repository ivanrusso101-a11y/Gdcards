"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TradeActions({
  tradeId,
  kind,
}: {
  tradeId: number;
  kind: "incoming" | "outgoing";
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function act(action: "accept" | "reject" | "cancel") {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/trades/${tradeId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setError(data.error ?? "Error");
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {kind === "incoming" ? (
          <>
            <button className="btn btn-green btn-sm" disabled={busy} onClick={() => act("accept")}>
              ✔ Aceptar
            </button>
            <button className="btn btn-red btn-sm" disabled={busy} onClick={() => act("reject")}>
              ✕ Rechazar
            </button>
          </>
        ) : (
          <button className="btn btn-red btn-sm" disabled={busy} onClick={() => act("cancel")}>
            Cancelar propuesta
          </button>
        )}
      </div>
      {error && <p className="text-sm font-bold text-red-300">{error}</p>}
    </div>
  );
}
