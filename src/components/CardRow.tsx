import CardView from "@/components/CardView";
import { getCard } from "@/lib/cards";

export default function CardRow({
  items,
  size = "w-[4.5rem] sm:w-20",
}: {
  items: { cardId: number; qty: number }[];
  size?: string;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {items.map((it) => {
        const card = getCard(it.cardId);
        if (!card) return null;
        return (
          <div key={it.cardId} className={size}>
            <CardView card={card} count={it.qty} />
          </div>
        );
      })}
    </div>
  );
}
