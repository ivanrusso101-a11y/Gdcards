import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { trades, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getInventory } from "@/lib/inventory";
import { normalizeItems } from "@/lib/trade-utils";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const toUsername = typeof body.toUsername === "string" ? body.toUsername.trim() : "";
  const offered = normalizeItems(body.offered);
  const requested = normalizeItems(body.requested);
  const message =
    typeof body.message === "string" && body.message.trim()
      ? body.message.trim().slice(0, 140)
      : null;

  if (!toUsername || !offered || !requested) {
    return NextResponse.json({ error: "Datos de intercambio no válidos." }, { status: 400 });
  }
  if (offered.length === 0 || requested.length === 0) {
    return NextResponse.json(
      { error: "Elige al menos una carta de cada lado." },
      { status: 400 },
    );
  }
  if (offered.length > 12 || requested.length > 12) {
    return NextResponse.json({ error: "Máximo 12 cartas distintas por lado." }, { status: 400 });
  }

  const target = (
    await db
      .select({ id: users.id })
      .from(users)
      .where(sql`lower(${users.username}) = lower(${toUsername})`)
      .limit(1)
  )[0];
  if (!target) return NextResponse.json({ error: "Ese jugador no existe." }, { status: 404 });
  if (target.id === user.id) {
    return NextResponse.json({ error: "No puedes intercambiar contigo mismo." }, { status: 400 });
  }

  const [mine, theirs] = await Promise.all([getInventory(user.id), getInventory(target.id)]);
  for (const it of offered) {
    if ((mine.get(it.cardId) ?? 0) < it.qty) {
      return NextResponse.json({ error: "No tienes todas las cartas que ofreces." }, { status: 400 });
    }
  }
  for (const it of requested) {
    if ((theirs.get(it.cardId) ?? 0) < it.qty) {
      return NextResponse.json(
        { error: "Ese jugador no tiene todas las cartas que pides." },
        { status: 400 },
      );
    }
  }

  const pendingCount = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(trades)
    .where(and(eq(trades.fromUserId, user.id), eq(trades.status, "pending")));
  if ((pendingCount[0]?.n ?? 0) >= 20) {
    return NextResponse.json(
      { error: "Tienes demasiados intercambios pendientes (máx. 20)." },
      { status: 400 },
    );
  }

  const [created] = await db
    .insert(trades)
    .values({ fromUserId: user.id, toUserId: target.id, offered, requested, message })
    .returning({ id: trades.id });

  return NextResponse.json({ ok: true, id: created.id });
}
