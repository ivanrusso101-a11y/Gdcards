import type { CSSProperties } from "react";
import CardArt from "@/components/CardArt";
import { RARITIES, formatNumber, type Card } from "@/lib/cards";

type Props = {
  card: Card;
  count?: number;
  locked?: boolean;
  selected?: boolean;
  dim?: boolean;
  showDesc?: boolean;
  onClick?: () => void;
  className?: string;
  title?: string;
};

export default function CardView({
  card,
  count,
  locked,
  selected,
  dim,
  showDesc,
  onClick,
  className = "",
  title,
}: Props) {
  const r = RARITIES[card.rarity];
  const classes = [
    "gd-card",
    `r-${card.rarity}`,
    card.rarity === "epic" || card.rarity === "legendary" || card.rarity === "mythic" ? "holo" : "",
    locked ? "gd-card-locked" : "",
    onClick ? "gd-card-clickable" : "",
    selected ? "gd-card-selected" : "",
    dim ? "gd-card-dim" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const style = { "--h": card.hue } as CSSProperties;

  const inner = (
    <>
      <div className="gd-card-frame">
        <div className="gd-card-body">
          <div className="gd-card-top">
            <span className="num">{formatNumber(card.id)}</span>
            <span className="cat">{locked ? "???" : card.category}</span>
          </div>
          <div className="gd-card-art">
            {locked ? "?" : <CardArt art={card.art} hue={card.hue} variant={card.variant} />}
          </div>
          <div className="gd-card-name">{locked ? "???" : card.name}</div>
          {showDesc && !locked && <div className="gd-card-desc">{card.desc}</div>}
          <div className="gd-card-foot">
            <span>{r.label}</span>
            <span aria-hidden="true">{"★".repeat(r.stars)}</span>
          </div>
        </div>
      </div>
      {count !== undefined && count > 1 && <div className="gd-card-count">x{count}</div>}
    </>
  );

  if (onClick) {
    return (
      <div
        role="button"
        tabIndex={0}
        className={classes}
        style={style}
        title={title ?? card.name}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick();
          }
        }}
      >
        {inner}
      </div>
    );
  }
  return (
    <div className={classes} style={style} title={title ?? card.name}>
      {inner}
    </div>
  );
}
