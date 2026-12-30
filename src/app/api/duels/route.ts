import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createDuel, DuelError, listDuels } from "@/lib/duels";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  return NextResponse.json(await listDuels(user.id));
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const mode = body.mode === "bot" ? "bot" : body.mode === "direct" ? "direct" : "open";
  try {
    const id = await createDuel(user.id, {
      mode,
      cardId: Number(body.cardId) || undefined,
      targetUsername: typeof body.targetUsername === "string" ? body.targetUsername : undefined,
      bestOf: Number(body.bestOf),
    });
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    if (err instanceof DuelError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
