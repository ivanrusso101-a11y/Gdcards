import { redirect } from "next/navigation";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getInventory } from "@/lib/inventory";
import TradeBuilder from "@/components/TradeBuilder";

export const dynamic = "force-dynamic";

export default async function NewTradePage({
  searchParams,
}: {
  searchParams: Promise<{ con?: string }>;
}) {
  const me = await getCurrentUser();
  if (!me) redirect("/login");
  const { con } = await searchParams;
  if (!con) redirect("/jugadores");

  const partner = (
    await db
      .select({ id: users.id, username: users.username })
      .from(users)
      .where(sql`lower(${users.username}) = lower(${con})`)
      .limit(1)
  )[0];
  if (!partner || partner.id === me.id) redirect("/jugadores");

  const [mine, theirs] = await Promise.all([getInventory(me.id), getInventory(partner.id)]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="gd-title text-4xl sm:text-5xl">Intercambio con {partner.username}</h1>
        <p className="mt-1 text-[var(--muted)]">
          Toca las cartas que quieres dar y las que quieres recibir. {partner.username} deberá aceptar la propuesta.
        </p>
      </div>
      <TradeBuilder
        partner={partner.username}
        mine={Object.fromEntries(mine)}
        theirs={Object.fromEntries(theirs)}
      />
    </div>
  );
}
