import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { userCards } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import PackOpener from "@/components/PackOpener";

export const dynamic = "force-dynamic";

export default async function PacksPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(userCards)
    .where(eq(userCards.userId, user.id));
  return <PackOpener initialPacksOpened={user.packsOpened} initialUnique={row?.n ?? 0} />;
}
