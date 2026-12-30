import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { userCards, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { TOTAL_CARDS } from "@/lib/cards";

export const dynamic = "force-dynamic";

export default async function PlayersPage() {
  const me = await getCurrentUser();
  if (!me) redirect("/login");

  const rows = await db
    .select({
      id: users.id,
      username: users.username,
      wins: users.wins,
      losses: users.losses,
      packs: users.packsOpened,
      unique: sql<number>`count(${userCards.id})::int`,
      total: sql<number>`coalesce(sum(${userCards.quantity}), 0)::int`,
    })
    .from(users)
    .leftJoin(userCards, sql`${userCards.userId} = ${users.id}`)
    .groupBy(users.id)
    .orderBy(desc(sql`count(${userCards.id})`), desc(users.wins))
    .limit(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="gd-title text-4xl sm:text-5xl">Jugadores</h1>
        <p className="mt-1 text-[var(--muted)]">
          Ranking por cartas distintas. Entra en un perfil para proponer un intercambio o retarle a un duelo.
        </p>
      </div>

      <div className="panel overflow-hidden">
        <div className="hidden grid-cols-[3rem_1fr_7rem_7rem_7rem_9rem] gap-2 border-b-2 border-[#2b3a9f] px-4 py-3 text-xs font-black uppercase tracking-wider text-[var(--muted)] sm:grid">
          <span>#</span>
          <span>Jugador</span>
          <span>Distintas</span>
          <span>Total</span>
          <span>G / P</span>
          <span />
        </div>
        {rows.length === 0 && <p className="p-6 text-center text-[var(--muted)]">Aún no hay jugadores.</p>}
        {rows.map((r, i) => (
          <div
            key={r.id}
            className={`grid grid-cols-[2.5rem_1fr_auto] items-center gap-2 border-b border-white/5 px-4 py-3 sm:grid-cols-[3rem_1fr_7rem_7rem_7rem_9rem] ${
              r.id === me.id ? "bg-[#35e8ff]/10" : ""
            }`}
          >
            <span className="text-lg font-black text-[var(--neon-yellow)]">
              {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
            </span>
            <div className="min-w-0">
              <Link
                href={`/jugadores/${encodeURIComponent(r.username)}`}
                className="block truncate font-black text-white hover:text-[var(--neon-cyan)]"
              >
                {r.username}
                {r.id === me.id && <span className="ml-2 chip text-[10px]">tú</span>}
              </Link>
              <span className="text-xs text-[var(--muted)] sm:hidden">
                {r.unique}/{TOTAL_CARDS} distintas · {r.wins}G/{r.losses}P
              </span>
            </div>
            <span className="hidden font-bold sm:block">
              {r.unique} <span className="text-[var(--muted)]">/ {TOTAL_CARDS}</span>
            </span>
            <span className="hidden font-bold sm:block">{r.total}</span>
            <span className="hidden font-bold sm:block">
              {r.wins} / {r.losses}
            </span>
            <div className="text-right">
              {r.id === me.id ? (
                <Link href="/coleccion" className="btn btn-ghost btn-sm">
                  Mi colección
                </Link>
              ) : (
                <Link
                  href={`/jugadores/${encodeURIComponent(r.username)}`}
                  className="btn btn-cyan btn-sm"
                >
                  Ver perfil
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
