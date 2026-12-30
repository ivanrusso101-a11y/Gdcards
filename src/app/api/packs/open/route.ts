import { NextResponse } from "next/server";
import { randomInt } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { addCard, getInventory } from "@/lib/inventory";
import { rollPack } from "@/lib/cards";

const MAX_PACKS = 20;

function secureRand(): number {
  return randomInt(0, 1_000_000_000) / 1_000_000_000;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const count = Math.max(1, Math.min(MAX_PACKS, Math.floor(Number(body.count) || 1)));

  const owned = await getInventory(user.id);
  const seenThisRun = new Set<number>();

  const packs = Array.from({ length: count }, () => rollPack(secureRand));

  const result = packs.map((pack) =>
    pack.map((card) => {
      const isNew = !owned.has(card.id) && !seenThisRun.has(card.id);
      seenThisRun.add(card.id);
      return { cardId: card.id, isNew };
    }),
  );

  await db.transaction(async (tx) => {
    const tally = new Map<number, number>();
    for (const pack of packs) for (const card of pack) tally.set(card.id, (tally.get(card.id) ?? 0) + 1);
    for (const [cardId, qty] of tally) await addCard(tx, user.id, cardId, qty);
    await tx
      .update(users)
      .set({ packsOpened: sql`${users.packsOpened} + ${count}` })
      .where(eq(users.id, user.id));
  });

  return NextResponse.json({ packs: result, packsOpened: user.packsOpened + count });
}
