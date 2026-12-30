import Link from "next/link";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { matches, trades } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function Navbar() {
  const user = await getCurrentUser();

  let pendingTrades = 0;
  let pendingDuels = 0;
  if (user) {
    const [t, d] = await Promise.all([
      db
        .select({ n: sql<number>`count(*)::int` })
        .from(trades)
        .where(and(eq(trades.toUserId, user.id), eq(trades.status, "pending"))),
      db
        .select({ n: sql<number>`count(*)::int` })
        .from(matches)
        .where(and(eq(matches.targetUserId, user.id), eq(matches.status, "open"))),
    ]);
    pendingTrades = t[0]?.n ?? 0;
    pendingDuels = d[0]?.n ?? 0;
  }

  const links: { href: string; label: string; badge?: number }[] = [
    { href: "/sobres", label: "📦 Sobres" },
    { href: "/coleccion", label: "🃏 Colección" },
    { href: "/intercambios", label: "🔁 Intercambios", badge: pendingTrades },
    { href: "/duelos", label: "✊ Duelos", badge: pendingDuels },
    { href: "/jugadores", label: "🏆 Jugadores" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b-4 border-black bg-[#0a0f3a]/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span
            className="grid h-9 w-9 place-items-center rounded-md border-[3px] border-black bg-gradient-to-b from-[#b4f94f] to-[#3ec914] text-lg shadow-[0_3px_0_#000]"
            aria-hidden="true"
          >
            ▣
          </span>
          <span className="gd-title text-xl leading-none">
            GD <span className="text-[var(--neon-cyan)]">Cards</span>
          </span>
        </Link>

        {user && (
          <nav className="order-3 flex w-full gap-1 overflow-x-auto scroll-thin sm:order-none sm:w-auto sm:flex-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="relative whitespace-nowrap rounded-lg px-3 py-2 text-sm font-extrabold text-[#cfd6ff] transition hover:bg-white/10 hover:text-white"
              >
                {l.label}
                {l.badge ? (
                  <span className="ml-1.5 inline-grid min-w-5 place-items-center rounded-full border-2 border-black bg-[var(--neon-pink)] px-1 text-[11px] font-black text-white">
                    {l.badge}
                  </span>
                ) : null}
              </Link>
            ))}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <Link
                href={`/jugadores/${encodeURIComponent(user.username)}`}
                className="chip hover:bg-white/15"
                title="Mi perfil"
              >
                👤 {user.username}
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                Entrar
              </Link>
              <Link href="/registro" className="btn btn-green btn-sm">
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
