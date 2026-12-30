import { randomInt } from "node:crypto";
import { and, desc, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { matchRounds, matches, users } from "@/db/schema";
import { addCard, removeCard, type Tx } from "@/lib/inventory";
import { getCard, type Rarity } from "@/lib/cards";
import {
  ABORT_AFTER_MS,
  CLAIM_AFTER_MS,
  MOVES,
  roundResult,
  winsNeeded,
  type DuelState,
  type DuelStatus,
  type DuelSummary,
  type Move,
} from "@/lib/duel-shared";

export class DuelError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

type MatchRow = typeof matches.$inferSelect;

export const BOT_NAME = "Geometrito (Bot)";

async function lockMatch(tx: Tx, id: number): Promise<MatchRow> {
  const m = (await tx.select().from(matches).where(eq(matches.id, id)).for("update").limit(1))[0];
  if (!m) throw new DuelError("Duelo no encontrado.", 404);
  return m;
}

export async function createDuel(
  userId: number,
  opts: { mode: "open" | "direct" | "bot"; cardId?: number; targetUsername?: string; bestOf?: number },
): Promise<number> {
  const bestOf = [1, 3, 5].includes(Number(opts.bestOf)) ? Number(opts.bestOf) : 3;

  if (opts.mode === "bot") {
    const [m] = await db
      .insert(matches)
      .values({ creatorId: userId, isBot: true, status: "playing", bestOf })
      .returning({ id: matches.id });
    await db.insert(matchRounds).values({ matchId: m.id, roundNumber: 1 });
    return m.id;
  }

  const card = opts.cardId ? getCard(Number(opts.cardId)) : undefined;
  if (!card) throw new DuelError("Elige la carta que quieres apostar.");

  let targetId: number | null = null;
  if (opts.mode === "direct") {
    const name = (opts.targetUsername ?? "").trim();
    const target = (
      await db
        .select({ id: users.id })
        .from(users)
        .where(sql`lower(${users.username}) = lower(${name})`)
        .limit(1)
    )[0];
    if (!target) throw new DuelError("Ese jugador no existe.", 404);
    if (target.id === userId) throw new DuelError("No puedes retarte a ti mismo.");
    targetId = target.id;
  }

  return db.transaction(async (tx) => {
    const openCount = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(matches)
      .where(and(eq(matches.creatorId, userId), eq(matches.status, "open")));
    if ((openCount[0]?.n ?? 0) >= 5) {
      throw new DuelError("Ya tienes 5 retos abiertos. Cancela alguno antes de crear otro.");
    }
    if (!(await removeCard(tx, userId, card.id, 1))) {
      throw new DuelError("No tienes esa carta.");
    }
    const [m] = await tx
      .insert(matches)
      .values({
        creatorId: userId,
        targetUserId: targetId,
        creatorCardId: card.id,
        rarity: card.rarity,
        bestOf,
        status: "open",
      })
      .returning({ id: matches.id });
    return m.id;
  });
}

export async function joinDuel(matchId: number, userId: number, cardId: number) {
  const card = getCard(Number(cardId));
  if (!card) throw new DuelError("Elige una carta para apostar.");
  await db.transaction(async (tx) => {
    const m = await lockMatch(tx, matchId);
    if (m.status !== "open") throw new DuelError("Este reto ya no está disponible.", 409);
    if (m.creatorId === userId) throw new DuelError("No puedes aceptar tu propio reto.");
    if (m.targetUserId && m.targetUserId !== userId) {
      throw new DuelError("Este reto es para otro jugador.", 403);
    }
    if (card.rarity !== m.rarity) {
      throw new DuelError("Debes apostar una carta de la misma rareza que el retador.");
    }
    if (!(await removeCard(tx, userId, card.id, 1))) throw new DuelError("No tienes esa carta.");
    const now = new Date();
    await tx
      .update(matches)
      .set({
        opponentId: userId,
        opponentCardId: card.id,
        status: "playing",
        updatedAt: now,
        roundStartedAt: now,
      })
      .where(eq(matches.id, matchId));
    await tx.insert(matchRounds).values({ matchId, roundNumber: 1 });
  });
}

async function refundOpen(tx: Tx, m: MatchRow) {
  if (m.creatorCardId) await addCard(tx, m.creatorId, m.creatorCardId, 1);
}

export async function cancelDuel(matchId: number, userId: number) {
  await db.transaction(async (tx) => {
    const m = await lockMatch(tx, matchId);
    if (m.creatorId !== userId) throw new DuelError("Solo el creador puede cancelar.", 403);
    if (m.status !== "open") throw new DuelError("Este reto ya no se puede cancelar.", 409);
    await refundOpen(tx, m);
    await tx
      .update(matches)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(eq(matches.id, matchId));
  });
}

export async function declineDuel(matchId: number, userId: number) {
  await db.transaction(async (tx) => {
    const m = await lockMatch(tx, matchId);
    if (m.targetUserId !== userId) throw new DuelError("Este reto no es para ti.", 403);
    if (m.status !== "open") throw new DuelError("Este reto ya no está disponible.", 409);
    await refundOpen(tx, m);
    await tx
      .update(matches)
      .set({ status: "declined", updatedAt: new Date() })
      .where(eq(matches.id, matchId));
  });
}

async function finishMatch(
  tx: Tx,
  m: MatchRow,
  winner: "creator" | "opponent",
  scores: { creatorScore: number; opponentScore: number },
  forfeit: boolean,
) {
  const now = new Date();
  if (m.isBot) {
    await tx
      .update(matches)
      .set({
        ...scores,
        status: "finished",
        winnerId: winner === "creator" ? m.creatorId : null,
        botWon: winner === "opponent",
        updatedAt: now,
      })
      .where(eq(matches.id, m.id));
    return;
  }
  const winnerId = winner === "creator" ? m.creatorId : (m.opponentId as number);
  const loserId = winner === "creator" ? (m.opponentId as number) : m.creatorId;
  if (m.creatorCardId) await addCard(tx, winnerId, m.creatorCardId, 1);
  if (m.opponentCardId) await addCard(tx, winnerId, m.opponentCardId, 1);
  await tx
    .update(users)
    .set({ wins: sql`${users.wins} + 1` })
    .where(eq(users.id, winnerId));
  await tx
    .update(users)
    .set({ losses: sql`${users.losses} + 1` })
    .where(eq(users.id, loserId));
  await tx
    .update(matches)
    .set({ ...scores, status: "finished", winnerId, forfeit, updatedAt: now })
    .where(eq(matches.id, m.id));
}

export async function playMove(matchId: number, userId: number, move: Move) {
  await db.transaction(async (tx) => {
    const m = await lockMatch(tx, matchId);
    if (m.status !== "playing") throw new DuelError("El duelo no está en curso.", 409);
    const role =
      m.creatorId === userId ? "creator" : m.opponentId === userId ? "opponent" : null;
    if (!role) throw new DuelError("No participas en este duelo.", 403);

    const round = (
      await tx
        .select()
        .from(matchRounds)
        .where(and(eq(matchRounds.matchId, matchId), isNull(matchRounds.result)))
        .orderBy(desc(matchRounds.roundNumber))
        .limit(1)
    )[0];
    if (!round) throw new DuelError("No hay ronda activa.", 409);

    const mine = role === "creator" ? round.creatorMove : round.opponentMove;
    if (mine) throw new DuelError("Ya has elegido en esta ronda.", 409);

    let cMove = round.creatorMove as Move | null;
    let oMove = round.opponentMove as Move | null;
    if (role === "creator") cMove = move;
    else oMove = move;
    if (m.isBot) oMove = MOVES[randomInt(0, 3)];

    await tx
      .update(matchRounds)
      .set({ creatorMove: cMove, opponentMove: oMove })
      .where(eq(matchRounds.id, round.id));

    if (!(cMove && oMove)) {
      await tx.update(matches).set({ updatedAt: new Date() }).where(eq(matches.id, matchId));
      return;
    }

    const result = roundResult(cMove, oMove);
    await tx.update(matchRounds).set({ result }).where(eq(matchRounds.id, round.id));

    const scores = {
      creatorScore: m.creatorScore + (result === "creator" ? 1 : 0),
      opponentScore: m.opponentScore + (result === "opponent" ? 1 : 0),
    };
    const need = winsNeeded(m.bestOf);
    if (scores.creatorScore >= need || scores.opponentScore >= need) {
      await finishMatch(
        tx,
        m,
        scores.creatorScore >= need ? "creator" : "opponent",
        scores,
        false,
      );
      return;
    }
    const now = new Date();
    await tx
      .update(matches)
      .set({ ...scores, updatedAt: now, roundStartedAt: now })
      .where(eq(matches.id, matchId));
    await tx
      .insert(matchRounds)
      .values({ matchId, roundNumber: round.roundNumber + 1 });
  });
}

export async function claimVictory(matchId: number, userId: number) {
  await db.transaction(async (tx) => {
    const m = await lockMatch(tx, matchId);
    if (m.status !== "playing" || m.isBot) throw new DuelError("No se puede reclamar.", 409);
    const role =
      m.creatorId === userId ? "creator" : m.opponentId === userId ? "opponent" : null;
    if (!role) throw new DuelError("No participas en este duelo.", 403);
    const round = (
      await tx
        .select()
        .from(matchRounds)
        .where(and(eq(matchRounds.matchId, matchId), isNull(matchRounds.result)))
        .orderBy(desc(matchRounds.roundNumber))
        .limit(1)
    )[0];
    const mine = role === "creator" ? round?.creatorMove : round?.opponentMove;
    const theirs = role === "creator" ? round?.opponentMove : round?.creatorMove;
    if (!mine || theirs) throw new DuelError("Aún no puedes reclamar la victoria.", 409);
    if (Date.now() - m.updatedAt.getTime() < CLAIM_AFTER_MS) {
      throw new DuelError("Tu rival aún tiene tiempo para elegir.", 409);
    }
    await finishMatch(
      tx,
      m,
      role,
      { creatorScore: m.creatorScore, opponentScore: m.opponentScore },
      true,
    );
  });
}

export async function abortDuel(matchId: number, userId: number) {
  await db.transaction(async (tx) => {
    const m = await lockMatch(tx, matchId);
    if (m.status !== "playing" || m.isBot) throw new DuelError("No se puede anular.", 409);
    if (m.creatorId !== userId && m.opponentId !== userId) {
      throw new DuelError("No participas en este duelo.", 403);
    }
    if (Date.now() - m.updatedAt.getTime() < ABORT_AFTER_MS) {
      throw new DuelError("Debe pasar más tiempo de inactividad para anular el duelo.", 409);
    }
    const round = (
      await tx
        .select()
        .from(matchRounds)
        .where(and(eq(matchRounds.matchId, matchId), isNull(matchRounds.result)))
        .orderBy(desc(matchRounds.roundNumber))
        .limit(1)
    )[0];
    if (round?.creatorMove || round?.opponentMove) {
      throw new DuelError("Hay una jugada pendiente: usa «Reclamar victoria».", 409);
    }
    if (m.creatorCardId) await addCard(tx, m.creatorId, m.creatorCardId, 1);
    if (m.opponentCardId && m.opponentId) await addCard(tx, m.opponentId, m.opponentCardId, 1);
    await tx
      .update(matches)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(eq(matches.id, matchId));
  });
}

async function usernameMap(ids: number[]): Promise<Map<number, string>> {
  const unique = Array.from(new Set(ids.filter((i) => Number.isInteger(i))));
  if (unique.length === 0) return new Map();
  const rows = await db
    .select({ id: users.id, username: users.username })
    .from(users)
    .where(inArray(users.id, unique));
  return new Map(rows.map((r) => [r.id, r.username]));
}

function winnerOf(m: MatchRow): "creator" | "opponent" | null {
  if (m.status !== "finished") return null;
  if (m.isBot) return m.botWon ? "opponent" : "creator";
  if (m.winnerId === m.creatorId) return "creator";
  if (m.winnerId === m.opponentId) return "opponent";
  return null;
}

export async function getDuelState(matchId: number, viewerId: number | null): Promise<DuelState | null> {
  const m = (await db.select().from(matches).where(eq(matches.id, matchId)).limit(1))[0];
  if (!m) return null;
  const names = await usernameMap([m.creatorId, m.opponentId ?? -1, m.targetUserId ?? -1]);
  const rounds = await db
    .select()
    .from(matchRounds)
    .where(eq(matchRounds.matchId, matchId))
    .orderBy(matchRounds.roundNumber);

  const you: DuelState["you"] =
    viewerId === m.creatorId ? "creator" : viewerId && viewerId === m.opponentId ? "opponent" : "spectator";

  const finished = rounds.filter((r) => r.result && r.creatorMove && r.opponentMove);
  const current = rounds.find((r) => !r.result);

  let currentRound: DuelState["currentRound"] = null;
  let canClaim = false;
  let canAbort = false;
  const msSinceUpdate = Date.now() - m.updatedAt.getTime();

  if (m.status === "playing" && current) {
    const mine =
      you === "creator" ? current.creatorMove : you === "opponent" ? current.opponentMove : null;
    const theirs =
      you === "creator" ? current.opponentMove : you === "opponent" ? current.creatorMove : null;
    currentRound = {
      number: current.roundNumber,
      myMove: (mine as Move | null) ?? null,
      opponentReady: !!theirs || (you === "spectator" && !!(current.creatorMove && current.opponentMove)),
    };
    if (!m.isBot && you !== "spectator") {
      canClaim = !!mine && !theirs && msSinceUpdate >= CLAIM_AFTER_MS;
      canAbort = !current.creatorMove && !current.opponentMove && msSinceUpdate >= ABORT_AFTER_MS;
    }
  }

  return {
    id: m.id,
    status: m.status as DuelStatus,
    rarity: (m.rarity as Rarity | null) ?? null,
    isBot: m.isBot,
    bestOf: m.bestOf,
    creator: { id: m.creatorId, username: names.get(m.creatorId) ?? "?" },
    opponent: m.isBot
      ? { id: 0, username: BOT_NAME }
      : m.opponentId
        ? { id: m.opponentId, username: names.get(m.opponentId) ?? "?" }
        : null,
    target: m.targetUserId ? (names.get(m.targetUserId) ?? null) : null,
    creatorCardId: m.creatorCardId,
    opponentCardId: m.opponentCardId,
    creatorScore: m.creatorScore,
    opponentScore: m.opponentScore,
    winner: winnerOf(m),
    forfeit: m.forfeit,
    you,
    rounds: finished.map((r) => ({
      n: r.roundNumber,
      creatorMove: r.creatorMove as Move,
      opponentMove: r.opponentMove as Move,
      result: r.result as "creator" | "opponent" | "draw",
    })),
    currentRound,
    canClaim,
    canAbort,
    msSinceUpdate,
  };
}

function toSummary(m: MatchRow, userId: number, names: Map<number, string>): DuelSummary {
  return {
    id: m.id,
    status: m.status as DuelStatus,
    rarity: (m.rarity as Rarity | null) ?? null,
    isBot: m.isBot,
    bestOf: m.bestOf,
    creator: names.get(m.creatorId) ?? "?",
    opponent: m.isBot ? BOT_NAME : m.opponentId ? (names.get(m.opponentId) ?? "?") : null,
    target: m.targetUserId ? (names.get(m.targetUserId) ?? null) : null,
    creatorCardId: m.creatorCardId,
    opponentCardId: m.opponentCardId,
    creatorScore: m.creatorScore,
    opponentScore: m.opponentScore,
    winner: winnerOf(m),
    forfeit: m.forfeit,
    updatedAt: m.updatedAt.toISOString(),
    role: m.creatorId === userId ? "creator" : m.opponentId === userId ? "opponent" : "other",
  };
}

export async function listDuels(userId: number) {
  const open = await db
    .select()
    .from(matches)
    .where(
      and(
        eq(matches.status, "open"),
        or(isNull(matches.targetUserId), eq(matches.targetUserId, userId)),
      ),
    )
    .orderBy(desc(matches.createdAt))
    .limit(60);
  const mine = await db
    .select()
    .from(matches)
    .where(or(eq(matches.creatorId, userId), eq(matches.opponentId, userId)))
    .orderBy(desc(matches.updatedAt))
    .limit(40);

  const ids: number[] = [];
  for (const m of [...open, ...mine]) {
    ids.push(m.creatorId);
    if (m.opponentId) ids.push(m.opponentId);
    if (m.targetUserId) ids.push(m.targetUserId);
  }
  const names = await usernameMap(ids);
  return {
    open: open.filter((m) => m.creatorId !== userId).map((m) => toSummary(m, userId, names)),
    mine: mine.map((m) => toSummary(m, userId, names)),
  };
}
