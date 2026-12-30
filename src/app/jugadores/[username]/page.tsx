import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getInventory } from "@/lib/inventory";
import CollectionBrowser from "@/components/CollectionBrowser";

export const dynamic = "force-dynamic";

export default async function PlayerPage({ params }: { params: Promise<{ username: string }> }) {
  const me = await getCurrentUser();
  if (!me) redirect("/login");
  const { username } = await params;
  const name = decodeURIComponent(username);

  const player = (
    await db
      .select()
      .from(users)
      .where(sql`lower(${users.username}) = lower(${name})`)
      .limit(1)
  )[0];
  if (!player) notFound();

  const inv = await getInventory(player.id);
  const isMe = player.id === me.id;

  return (
    <div className="space-y-6">
      <div className="panel flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-xl border-4 border-black bg-gradient-to-b from-[#66ecff] to-[#0a8fd6] text-3xl shadow-[0_4px_0_#000]">
            ▣
          </div>
          <div>
            <h1 className="gd-title text-3xl sm:text-4xl">{player.username}</h1>
            <div className="mt-1 flex flex-wrap gap-2 text-sm">
              <span className="chip">📦 {player.packsOpened} sobres</span>
              <span className="chip text-[var(--neon-green)]">🏆 {player.wins} victorias</span>
              <span className="chip text-red-300">💀 {player.losses} derrotas</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {isMe ? (
            <Link href="/coleccion" className="btn btn-cyan">
              Ir a mi colección
            </Link>
          ) : (
            <>
              <Link
                href={`/intercambios/nuevo?con=${encodeURIComponent(player.username)}`}
                className="btn btn-green"
              >
                🔁 Proponer intercambio
              </Link>
              <Link
                href={`/duelos?reto=${encodeURIComponent(player.username)}`}
                className="btn btn-yellow"
              >
                ✊ Retar a duelo
              </Link>
            </>
          )}
        </div>
      </div>

      <CollectionBrowser owned={Object.fromEntries(inv)} defaultMode={isMe ? "all" : "owned"} />
    </div>
  );
}
