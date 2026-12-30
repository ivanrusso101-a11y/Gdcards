import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getInventory } from "@/lib/inventory";
import { getDuelState } from "@/lib/duels";
import DuelRoom from "@/components/DuelRoom";

export const dynamic = "force-dynamic";

export default async function DuelPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await getCurrentUser();
  if (!me) redirect("/login");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const state = await getDuelState(id, me.id);
  if (!state) notFound();
  const inv = await getInventory(me.id);
  return (
    <DuelRoom
      key={id}
      initial={state}
      inventory={Object.fromEntries(inv)}
      me={me.username}
    />
  );
}
