import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  abortDuel,
  cancelDuel,
  claimVictory,
  declineDuel,
  DuelError,
  getDuelState,
  joinDuel,
  playMove,
} from "@/lib/duels";
import { isMove } from "@/lib/duel-shared";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Id no válido." }, { status: 400 });
  const state = await getDuelState(id, user.id);
  if (!state) return NextResponse.json({ error: "Duelo no encontrado." }, { status: 404 });
  return NextResponse.json(state);
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Id no válido." }, { status: 400 });
  const body = await req.json().catch(() => ({}));

  try {
    switch (body.action) {
      case "join":
        await joinDuel(id, user.id, Number(body.cardId));
        break;
      case "move":
        if (!isMove(body.move)) throw new DuelError("Jugada no válida.");
        await playMove(id, user.id, body.move);
        break;
      case "cancel":
        await cancelDuel(id, user.id);
        break;
      case "decline":
        await declineDuel(id, user.id);
        break;
      case "claim":
        await claimVictory(id, user.id);
        break;
      case "abort":
        await abortDuel(id, user.id);
        break;
      default:
        throw new DuelError("Acción no válida.");
    }
  } catch (err) {
    if (err instanceof DuelError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }

  const state = await getDuelState(id, user.id);
  return NextResponse.json(state);
}
