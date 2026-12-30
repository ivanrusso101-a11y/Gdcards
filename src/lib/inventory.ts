import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { userCards } from "@/db/schema";

// Tipo de transacción de Drizzle (o la propia conexión)
export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Executor = Tx | typeof db;

export async function getInventory(userId: number): Promise<Map<number, number>> {
  const rows = await db
    .select({ cardId: userCards.cardId, quantity: userCards.quantity })
    .from(userCards)
    .where(eq(userCards.userId, userId));
  return new Map(rows.map((r) => [r.cardId, r.quantity]));
}

export async function addCard(tx: Executor, userId: number, cardId: number, qty = 1) {
  await tx
    .insert(userCards)
    .values({ userId, cardId, quantity: qty })
    .onConflictDoUpdate({
      target: [userCards.userId, userCards.cardId],
      set: { quantity: sql`${userCards.quantity} + ${qty}` },
    });
}

/** Quita `qty` copias. Devuelve false si el usuario no tiene suficientes. */
export async function removeCard(
  tx: Executor,
  userId: number,
  cardId: number,
  qty = 1,
): Promise<boolean> {
  const updated = await tx
    .update(userCards)
    .set({ quantity: sql`${userCards.quantity} - ${qty}` })
    .where(
      and(
        eq(userCards.userId, userId),
        eq(userCards.cardId, cardId),
        sql`${userCards.quantity} >= ${qty}`,
      ),
    )
    .returning({ quantity: userCards.quantity });
  if (updated.length === 0) return false;
  if (updated[0].quantity <= 0) {
    await tx
      .delete(userCards)
      .where(and(eq(userCards.userId, userId), eq(userCards.cardId, cardId)));
  }
  return true;
}
