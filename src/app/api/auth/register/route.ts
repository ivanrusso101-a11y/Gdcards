import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  createSession,
  hashPassword,
  newSalt,
  setSessionCookie,
  validateUsername,
} from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const username = validateUsername(body.username);
  const password = typeof body.password === "string" ? body.password : "";

  if (!username) {
    return NextResponse.json(
      { error: "El nombre debe tener 3-20 caracteres (letras, números, _ o -)." },
      { status: 400 },
    );
  }
  if (password.length < 4 || password.length > 100) {
    return NextResponse.json(
      { error: "La contraseña debe tener al menos 4 caracteres." },
      { status: 400 },
    );
  }

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(sql`lower(${users.username}) = lower(${username})`)
    .limit(1);
  if (existing.length > 0) {
    return NextResponse.json({ error: "Ese nombre ya está en uso." }, { status: 409 });
  }

  const salt = newSalt();
  try {
    const [created] = await db
      .insert(users)
      .values({ username, salt, passwordHash: hashPassword(password, salt) })
      .returning({ id: users.id });
    const { token, expires } = await createSession(created.id);
    await setSessionCookie(token, expires);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Ese nombre ya está en uso." }, { status: 409 });
  }
}
