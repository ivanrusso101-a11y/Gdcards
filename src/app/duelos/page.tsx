import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getInventory } from "@/lib/inventory";
import DuelLobby from "@/components/DuelLobby";

export const dynamic = "force-dynamic";

export default async function DuelsPage({
  searchParams,
}: {
  searchParams: Promise<{ reto?: string }>;
}) {
  const me = await getCurrentUser();
  if (!me) redirect("/login");
  const { reto } = await searchParams;
  const inv = await getInventory(me.id);
  return <DuelLobby inventory={Object.fromEntries(inv)} initialTarget={reto} me={me.username} />;
}
