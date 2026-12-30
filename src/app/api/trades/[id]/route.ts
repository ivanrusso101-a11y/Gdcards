import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { trades } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { addCard, removeCard } from "@/lib/inventory";

class TradeFailed extends Error {}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });

  const { id: idParam } = await ctx.params;
  const id = Number(idParam);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Id no válido." }, { status: 400 });

  const body = await req.json().catch(() => ({}));
  const action = body.action as string;

  const trade = (await db.select().from(trades).where(eq(trades.id, id)).limit(1))[0];
  if (!trade) return NextResponse.json({ error: "Intercambio no encontrado." }, { status: 404 });
  if (trade.status !== "pending") {
    return NextResponse.json({ error: "Este intercambio ya no está pendiente." }, { status: 409 });
  }

  if (action === "cancel" || action === "reject") {
    const allowed = action === "cancel" ? trade.fromUserId === user.id : trade.toUserId === user.id;
    if (!allowed) return NextResponse.json({ error: "No permitido." }, { status: 403 });
    await db
      .update(trades)
      .set({ status: action === "cancel" ? "cancelled" : "rejected", resolvedAt: new Date() })
      .where(and(eq(trades.id, id), eq(trades.status, "pending")));
    return NextResponse.json({ ok: true });
  }

  if (action === "accept") {
    if (trade.toUserId !== user.id) {
      return NextResponse.json({ error: "No permitido." }, { status: 403 });
    }
    try {
      await db.transaction(async (tx) => {
        const locked = (
          await tx.select().from(trades).where(eq(trades.id, id)).for("update").limit(1)
        )[0];
        if (!locked || locked.status !== "pending") throw new TradeFailed("not-pending");

        for (const it of locked.offered) {
          if (!(await removeCard(tx, locked.fromUserId, it.cardId, it.qty))) throw new TradeFailed("from");
        }
        for (const it of locked.requested) {
          if (!(await removeCard(tx, locked.toUserId, it.cardId, it.qty))) throw new TradeFailed("to");
        }
        for (const it of locked.offered) await addCard(tx, locked.toUserId, it.cardId, it.qty);
        for (const it of locked.requested) await addCard(tx, locked.fromUserId, it.cardId, it.qty);

        await tx
          .update(trades)
          .set({ status: "accepted", resolvedAt: new Date() })
          .where(eq(trades.id, id));
      });
    } catch (err) {
      if (err instanceof TradeFailed) {
        if (err.message !== "not-pending") {
          await db
            .update(trades)
            .set({ status: "failed", resolvedAt: new Date() })
            .where(and(eq(trades.id, id), eq(trades.status, "pending")));
        }
        return NextResponse.json(
          { error: "Alguno de los dos ya no tiene las cartas necesarias. Intercambio anulado." },
          { status: 409 },
        );
      }
      throw err;
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Acción no válida." }, { status: 400 });
}
