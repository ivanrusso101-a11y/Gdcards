import type { ReactNode } from "react";
import type { Art } from "@/lib/cards";

const K = "#000";

function starPoints(cx: number, cy: number, outer: number, inner: number, n: number): string {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

function gearPoints(cx: number, cy: number, r1: number, r2: number, teeth: number): string {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i += 1) {
    const a = i * step;
    const q = step / 4;
    const push = (r: number, ang: number) =>
      pts.push(`${(cx + r * Math.cos(ang)).toFixed(2)},${(cy + r * Math.sin(ang)).toFixed(2)}`);
    push(r1, a - q * 1.6);
    push(r2, a - q * 0.8);
    push(r2, a + q * 0.8);
    push(r1, a + q * 1.6);
  }
  return pts.join(" ");
}

function CubeFace({ x, y, w }: { x: number; y: number; w: number }) {
  const e = w * 0.2;
  return (
    <g>
      <rect x={x + w * 0.18} y={y + w * 0.22} width={e} height={e} fill="#fff" stroke={K} strokeWidth={2} />
      <rect x={x + w * 0.62} y={y + w * 0.22} width={e} height={e} fill="#fff" stroke={K} strokeWidth={2} />
      <rect x={x + w * 0.22} y={y + w * 0.6} width={w * 0.56} height={w * 0.14} fill={K} />
    </g>
  );
}

const FACE_COLORS = ["#f9e04b", "#4dd8ff", "#7bd639", "#ffa31a", "#ff5b5b", "#ff4fd8", "#d1202e", "#ffd9a0"];

export default function CardArt({ art, hue, variant = 0 }: { art: Art; hue: number; variant?: number }) {
  const p = `hsl(${hue} 90% 58%)`;
  const s = `hsl(${(hue + 55) % 360} 95% 62%)`;
  const d = `hsl(${hue} 55% 24%)`;
  const l = `hsl(${hue} 100% 90%)`;
  const sw = 4;

  let content: ReactNode = null;

  switch (art) {
    case "cube":
      content = (
        <g>
          <rect x={20} y={20} width={60} height={60} rx={4} fill={p} stroke={K} strokeWidth={sw} />
          <rect x={28} y={28} width={44} height={44} fill={s} stroke={K} strokeWidth={3} />
          <CubeFace x={28} y={28} w={44} />
        </g>
      );
      break;
    case "ship":
      content = (
        <g>
          <polygon points="6,52 18,46 26,60 76,60 94,46 80,76 24,76" fill={p} stroke={K} strokeWidth={sw} strokeLinejoin="round" />
          <rect x={38} y={26} width={28} height={28} rx={3} fill={s} stroke={K} strokeWidth={3} />
          <CubeFace x={38} y={26} w={28} />
          <rect x={28} y={64} width={44} height={6} fill={l} opacity={0.7} />
        </g>
      );
      break;
    case "ball":
      content = (
        <g>
          <circle cx={50} cy={50} r={32} fill={p} stroke={K} strokeWidth={sw} />
          <g stroke={K} strokeWidth={5} strokeLinecap="round">
            <line x1={50} y1={20} x2={50} y2={80} />
            <line x1={20} y1={50} x2={80} y2={50} />
            <line x1={29} y1={29} x2={71} y2={71} />
            <line x1={71} y1={29} x2={29} y2={71} />
          </g>
          <circle cx={50} cy={50} r={13} fill={s} stroke={K} strokeWidth={3} />
          <circle cx={50} cy={50} r={5} fill="#fff" stroke={K} strokeWidth={2} />
        </g>
      );
      break;
    case "ufo":
      content = (
        <g>
          <path d="M28 56 A22 26 0 0 1 72 56 Z" fill={s} stroke={K} strokeWidth={sw} />
          <rect x={42} y={38} width={16} height={14} fill="#fff" stroke={K} strokeWidth={2} />
          <ellipse cx={50} cy={62} rx={42} ry={14} fill={p} stroke={K} strokeWidth={sw} />
          <circle cx={24} cy={62} r={4} fill="#fff" stroke={K} strokeWidth={2} />
          <circle cx={50} cy={67} r={4} fill="#fff" stroke={K} strokeWidth={2} />
          <circle cx={76} cy={62} r={4} fill="#fff" stroke={K} strokeWidth={2} />
          <path d="M34 80 L28 90 M66 80 L72 90" stroke={K} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
      break;
    case "wave":
      content = (
        <g>
          <polyline points="2,78 18,60 30,72 46,52 56,60" fill="none" stroke={K} strokeWidth={13} strokeLinejoin="miter" />
          <polyline points="2,78 18,60 30,72 46,52 56,60" fill="none" stroke={s} strokeWidth={6} strokeLinejoin="miter" />
          <polygon points="50,70 94,24 78,60 60,80 62,58" fill={p} stroke={K} strokeWidth={sw} strokeLinejoin="round" />
          <polygon points="62,62 82,40 74,58" fill="#fff" opacity={0.85} />
        </g>
      );
      break;
    case "robot":
      content = (
        <g>
          <line x1={50} y1={10} x2={50} y2={24} stroke={K} strokeWidth={5} />
          <circle cx={50} cy={10} r={6} fill={s} stroke={K} strokeWidth={3} />
          <rect x={14} y={38} width={10} height={20} rx={2} fill={s} stroke={K} strokeWidth={3} />
          <rect x={76} y={38} width={10} height={20} rx={2} fill={s} stroke={K} strokeWidth={3} />
          <rect x={22} y={24} width={56} height={52} rx={8} fill={p} stroke={K} strokeWidth={sw} />
          <rect x={30} y={36} width={40} height={18} rx={4} fill="#10142e" stroke={K} strokeWidth={3} />
          <circle cx={42} cy={45} r={5} fill="#7dff7d" />
          <circle cx={58} cy={45} r={5} fill="#7dff7d" />
          <g stroke={K} strokeWidth={3}>
            <line x1={34} y1={64} x2={66} y2={64} />
            <line x1={38} y1={70} x2={62} y2={70} />
          </g>
        </g>
      );
      break;
    case "spider":
      content = (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {[
            "M38 44 L18 26 L8 48",
            "M36 52 L12 56 L8 78",
            "M62 44 L82 26 L92 48",
            "M64 52 L88 56 L92 78",
          ].map((path) => (
            <g key={path}>
              <path d={path} stroke={K} strokeWidth={9} />
              <path d={path} stroke={s} strokeWidth={4} />
            </g>
          ))}
          <circle cx={50} cy={52} r={24} fill={p} stroke={K} strokeWidth={sw} />
          <rect x={36} y={42} width={10} height={12} fill="#fff" stroke={K} strokeWidth={2} />
          <rect x={54} y={42} width={10} height={12} fill="#fff" stroke={K} strokeWidth={2} />
          <rect x={40} y={46} width={4} height={6} fill={K} />
          <rect x={58} y={46} width={4} height={6} fill={K} />
          <path d="M40 66 L46 62 L50 66 L54 62 L60 66" stroke={K} strokeWidth={3} />
        </g>
      );
      break;
    case "swing":
      content = (
        <g>
          <line x1={50} y1={26} x2={50} y2={42} stroke={K} strokeWidth={6} />
          <rect x={14} y={20} width={72} height={9} rx={4.5} fill={s} stroke={K} strokeWidth={3} />
          <rect x={30} y={42} width={40} height={40} rx={4} fill={p} stroke={K} strokeWidth={sw} />
          <CubeFace x={30} y={42} w={40} />
          <polygon points="30,60 14,66 30,74" fill={s} stroke={K} strokeWidth={3} />
          <polygon points="70,60 86,66 70,74" fill={s} stroke={K} strokeWidth={3} />
        </g>
      );
      break;
    case "spike":
      content = (
        <g strokeLinejoin="round">
          <polygon points="6,76 24,38 42,76" fill={s} stroke={K} strokeWidth={sw} />
          <polygon points="58,76 76,38 94,76" fill={s} stroke={K} strokeWidth={sw} />
          <polygon points="26,76 50,16 74,76" fill={p} stroke={K} strokeWidth={sw} />
          <polygon points="50,34 60,62 50,62" fill="#fff" opacity={0.35} />
          <rect x={4} y={76} width={92} height={10} fill={d} stroke={K} strokeWidth={sw} />
        </g>
      );
      break;
    case "saw":
      content = (
        <g>
          <g className="gd-spin">
            <polygon points={gearPoints(50, 50, 30, 44, 12)} fill={p} stroke={K} strokeWidth={sw} strokeLinejoin="round" />
            <circle cx={50} cy={50} r={24} fill={d} stroke={K} strokeWidth={3} />
            <circle cx={50} cy={50} r={16} fill={s} stroke={K} strokeWidth={3} />
            <g stroke={K} strokeWidth={4}>
              <line x1={50} y1={34} x2={50} y2={66} />
              <line x1={34} y1={50} x2={66} y2={50} />
            </g>
          </g>
          <circle cx={50} cy={50} r={5} fill="#fff" stroke={K} strokeWidth={2} />
        </g>
      );
      break;
    case "gear":
      content = (
        <g>
          <g className="gd-spin">
            <polygon points={gearPoints(50, 50, 32, 42, 10)} fill={p} stroke={K} strokeWidth={sw} strokeLinejoin="round" />
            <circle cx={50} cy={50} r={20} fill={s} stroke={K} strokeWidth={3} />
            <circle cx={50} cy={50} r={9} fill={d} stroke={K} strokeWidth={3} />
          </g>
        </g>
      );
      break;
    case "block":
      content = (
        <g>
          <rect x={14} y={14} width={72} height={72} fill={d} stroke={K} strokeWidth={sw} />
          <rect x={22} y={22} width={56} height={56} fill={p} stroke="#fff" strokeWidth={3} />
          <rect x={32} y={32} width={36} height={36} fill={s} stroke={K} strokeWidth={3} opacity={0.9} />
          <rect x={42} y={42} width={16} height={16} fill="#fff" opacity={0.7} />
        </g>
      );
      break;
    case "slab":
      content = (
        <g>
          <rect x={6} y={38} width={88} height={26} rx={2} fill={p} stroke={K} strokeWidth={sw} />
          <rect x={12} y={44} width={76} height={14} fill={s} stroke={K} strokeWidth={3} />
          <g fill="#fff" opacity={0.6}>
            <rect x={18} y={48} width={8} height={6} />
            <rect x={36} y={48} width={8} height={6} />
            <rect x={54} y={48} width={8} height={6} />
            <rect x={72} y={48} width={8} height={6} />
          </g>
        </g>
      );
      break;
    case "orb":
      content = (
        <g>
          <circle cx={50} cy={50} r={36} fill="none" stroke={K} strokeWidth={14} />
          <circle cx={50} cy={50} r={36} fill="none" stroke={p} strokeWidth={8} />
          <circle cx={50} cy={50} r={24} fill={s} stroke={K} strokeWidth={4} />
          <circle cx={50} cy={50} r={11} fill="#fff" stroke={K} strokeWidth={3} />
          <circle cx={44} cy={44} r={4} fill="#fff" opacity={0.9} />
        </g>
      );
      break;
    case "pad":
      content = (
        <g>
          <rect x={6} y={68} width={88} height={16} rx={3} fill={d} stroke={K} strokeWidth={sw} />
          <path d="M18 68 Q50 22 82 68 Z" fill={p} stroke={K} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M32 66 Q50 40 68 66 Z" fill={s} />
          <g stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.85}>
            <line x1={50} y1={14} x2={50} y2={26} />
            <line x1={30} y1={22} x2={36} y2={32} />
            <line x1={70} y1={22} x2={64} y2={32} />
          </g>
        </g>
      );
      break;
    case "portal":
      content = (
        <g>
          <ellipse cx={50} cy={50} rx={24} ry={42} fill="none" stroke={K} strokeWidth={16} />
          <ellipse cx={50} cy={50} rx={24} ry={42} fill="none" stroke={p} strokeWidth={9} />
          <ellipse cx={50} cy={50} rx={11} ry={30} fill={s} opacity={0.6} />
          <ellipse cx={50} cy={50} rx={5} ry={18} fill="#fff" opacity={0.7} />
        </g>
      );
      break;
    case "coin":
      content = (
        <g>
          <circle cx={50} cy={50} r={36} fill={p} stroke={K} strokeWidth={sw} />
          <circle cx={50} cy={50} r={27} fill={s} stroke={K} strokeWidth={3} />
          <polygon points={starPoints(50, 50, 18, 8, 5)} fill="#fff" stroke={K} strokeWidth={3} strokeLinejoin="round" />
        </g>
      );
      break;
    case "star":
      content = (
        <g>
          <polygon points={starPoints(50, 54, 42, 18, 5)} fill={p} stroke={K} strokeWidth={sw} strokeLinejoin="round" />
          <polygon points={starPoints(50, 54, 26, 11, 5)} fill={s} />
        </g>
      );
      break;
    case "moon":
      content = (
        <g>
          <path d="M64 12 A40 40 0 1 0 90 62 A32 32 0 1 1 64 12 Z" fill={p} stroke={K} strokeWidth={sw} strokeLinejoin="round" />
          <circle cx={36} cy={52} r={5} fill={s} opacity={0.8} />
          <circle cx={50} cy={72} r={3.5} fill={s} opacity={0.8} />
          <polygon points={starPoints(78, 24, 6, 2.5, 4)} fill="#fff" />
        </g>
      );
      break;
    case "diamond":
      content = (
        <g strokeLinejoin="round">
          <polygon points="50,10 84,38 50,90 16,38" fill={p} stroke={K} strokeWidth={sw} />
          <polygon points="50,10 66,38 50,90 34,38" fill={s} stroke={K} strokeWidth={3} />
          <line x1={16} y1={38} x2={84} y2={38} stroke={K} strokeWidth={3} />
          <polygon points="42,24 50,16 52,28" fill="#fff" opacity={0.85} />
        </g>
      );
      break;
    case "key":
      content = (
        <g transform="rotate(-35 50 50)" strokeLinejoin="round">
          <rect x={44} y={42} width={50} height={12} rx={2} fill={p} stroke={K} strokeWidth={sw} />
          <rect x={76} y={54} width={9} height={14} fill={p} stroke={K} strokeWidth={3} />
          <rect x={64} y={54} width={8} height={10} fill={p} stroke={K} strokeWidth={3} />
          <circle cx={32} cy={48} r={22} fill={s} stroke={K} strokeWidth={sw} />
          <circle cx={32} cy={48} r={9} fill={d} stroke={K} strokeWidth={3} />
        </g>
      );
      break;
    case "chest":
      content = (
        <g strokeLinejoin="round">
          <rect x={14} y={46} width={72} height={38} rx={3} fill={p} stroke={K} strokeWidth={sw} />
          <path d="M14 46 V36 Q14 18 50 18 Q86 18 86 36 V46 Z" fill={s} stroke={K} strokeWidth={sw} />
          <rect x={30} y={18} width={8} height={66} fill={d} opacity={0.65} />
          <rect x={62} y={18} width={8} height={66} fill={d} opacity={0.65} />
          <rect x={43} y={40} width={14} height={18} rx={2} fill="#ffe14d" stroke={K} strokeWidth={3} />
          <circle cx={50} cy={48} r={3} fill={K} />
        </g>
      );
      break;
    case "demon":
      content = (
        <g strokeLinejoin="round">
          <polygon points="20,44 8,8 40,30" fill={s} stroke={K} strokeWidth={sw} />
          <polygon points="80,44 92,8 60,30" fill={s} stroke={K} strokeWidth={sw} />
          <path d="M16 44 Q50 22 84 44 Q86 80 50 90 Q14 80 16 44 Z" fill={p} stroke={K} strokeWidth={sw} />
          <polygon points="26,52 46,60 28,66" fill="#ffe14d" stroke={K} strokeWidth={3} />
          <polygon points="74,52 54,60 72,66" fill="#ffe14d" stroke={K} strokeWidth={3} />
          <polyline points="30,74 38,82 44,74 50,82 56,74 62,82 70,74" fill="#fff" stroke={K} strokeWidth={3} />
        </g>
      );
      break;
    case "crown":
      content = (
        <g strokeLinejoin="round">
          <polygon points="12,72 10,28 32,48 50,18 68,48 90,28 88,72" fill={p} stroke={K} strokeWidth={sw} />
          <rect x={12} y={72} width={76} height={12} fill={s} stroke={K} strokeWidth={sw} />
          <circle cx={50} cy={56} r={7} fill="#ff4f6d" stroke={K} strokeWidth={3} />
          <circle cx={28} cy={60} r={4.5} fill="#4dd8ff" stroke={K} strokeWidth={2.5} />
          <circle cx={72} cy={60} r={4.5} fill="#4dd8ff" stroke={K} strokeWidth={2.5} />
        </g>
      );
      break;
    case "lock":
      content = (
        <g>
          <path d="M33 48 V34 A17 17 0 0 1 67 34 V48" fill="none" stroke={K} strokeWidth={13} />
          <path d="M33 48 V34 A17 17 0 0 1 67 34 V48" fill="none" stroke={s} strokeWidth={6} />
          <rect x={22} y={46} width={56} height={40} rx={5} fill={p} stroke={K} strokeWidth={sw} />
          <circle cx={50} cy={62} r={6} fill={K} />
          <rect x={47} y={62} width={6} height={13} fill={K} />
        </g>
      );
      break;
    case "note":
      content = (
        <g strokeLinejoin="round">
          <polygon points="38,22 84,12 84,30 38,40" fill={p} stroke={K} strokeWidth={sw} />
          <rect x={38} y={22} width={8} height={50} fill={s} stroke={K} strokeWidth={3} />
          <rect x={76} y={14} width={8} height={46} fill={s} stroke={K} strokeWidth={3} />
          <ellipse cx={30} cy={74} rx={15} ry={11} fill={p} stroke={K} strokeWidth={sw} />
          <ellipse cx={68} cy={62} rx={15} ry={11} fill={p} stroke={K} strokeWidth={sw} />
        </g>
      );
      break;
    case "trigger":
      content = (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x={14} y={14} width={72} height={72} rx={10} fill={d} stroke={K} strokeWidth={sw} />
          <rect x={22} y={22} width={56} height={56} rx={6} fill={p} stroke="#fff" strokeWidth={3} />
          <path d="M32 50 H66" stroke={K} strokeWidth={8} />
          <path d="M54 36 L68 50 L54 64" fill="none" stroke={K} strokeWidth={8} />
          <path d="M32 50 H66" stroke="#fff" strokeWidth={4} />
          <path d="M54 36 L68 50 L54 64" fill="none" stroke="#fff" strokeWidth={4} />
        </g>
      );
      break;
    case "bolt":
      content = (
        <g strokeLinejoin="round">
          <polygon points="58,8 22,56 44,56 36,92 78,40 54,40" fill={p} stroke={K} strokeWidth={sw} />
          <polygon points="56,22 38,50 52,50 48,70 64,46 52,46" fill={s} opacity={0.9} />
        </g>
      );
      break;
    case "flame":
      content = (
        <g strokeLinejoin="round">
          <path d="M50 6 C58 28 82 38 80 62 C78 82 64 92 50 92 C36 92 20 82 20 62 C20 46 32 40 36 26 C42 34 44 40 46 44 C50 32 46 20 50 6 Z" fill={p} stroke={K} strokeWidth={sw} />
          <path d="M50 44 C56 58 70 62 66 76 C64 84 56 88 50 88 C42 88 34 84 34 74 C34 64 44 60 50 44 Z" fill={s} />
          <path d="M50 66 C54 72 58 74 56 80 C55 83 52 84 50 84 C47 84 44 83 44 79 C44 74 48 72 50 66 Z" fill="#fff" opacity={0.85} />
        </g>
      );
      break;
    case "planet":
      content = (
        <g>
          <path d="M8 62 Q50 30 92 44" fill="none" stroke={K} strokeWidth={13} strokeLinecap="round" />
          <circle cx={50} cy={50} r={28} fill={p} stroke={K} strokeWidth={sw} />
          <circle cx={40} cy={42} r={6} fill={s} opacity={0.8} />
          <circle cx={58} cy={60} r={8} fill={s} opacity={0.8} />
          <path d="M8 62 Q50 30 92 44" fill="none" stroke={s} strokeWidth={6} strokeLinecap="round" strokeDasharray="0 0" />
          <path d="M10 56 Q20 54 28 54" fill="none" stroke={K} strokeWidth={0} />
          <path d="M26 72 Q48 82 74 64" fill="none" stroke={K} strokeWidth={0} />
        </g>
      );
      break;
    case "skull":
      content = (
        <g strokeLinejoin="round">
          <path d="M18 46 A32 32 0 0 1 82 46 Q82 62 70 66 V80 H30 V66 Q18 62 18 46 Z" fill={l} stroke={K} strokeWidth={sw} />
          <circle cx={36} cy={48} r={9} fill={K} />
          <circle cx={64} cy={48} r={9} fill={K} />
          <circle cx={36} cy={48} r={3} fill={p} />
          <circle cx={64} cy={48} r={3} fill={p} />
          <polygon points="50,56 44,66 56,66" fill={K} />
          <g stroke={K} strokeWidth={3}>
            <line x1={40} y1={70} x2={40} y2={80} />
            <line x1={50} y1={70} x2={50} y2={80} />
            <line x1={60} y1={70} x2={60} y2={80} />
          </g>
        </g>
      );
      break;
    case "face": {
      const v = Math.min(Math.max(variant, 0), 7);
      const color = FACE_COLORS[v];
      const angry = v === 4 || v === 5 || v === 6;
      const mouth =
        v <= 2 || v === 7
          ? "M32 62 Q50 80 68 62"
          : v === 3
            ? "M34 68 H66"
            : "M32 72 Q50 56 68 72";
      content = (
        <g strokeLinecap="round" strokeLinejoin="round">
          {v === 7 && (
            <g>
              <polygon points="24,26 22,6 38,16 50,2 62,16 78,6 76,26" fill="#ffd24a" stroke={K} strokeWidth={3} />
            </g>
          )}
          <circle cx={50} cy={54} r={34} fill={color} stroke={K} strokeWidth={sw} />
          <ellipse cx={37} cy={46} rx={6} ry={8} fill="#fff" stroke={K} strokeWidth={3} />
          <ellipse cx={63} cy={46} rx={6} ry={8} fill="#fff" stroke={K} strokeWidth={3} />
          <circle cx={38} cy={48} r={3} fill={K} />
          <circle cx={62} cy={48} r={3} fill={K} />
          {angry && (
            <g stroke={K} strokeWidth={5}>
              <line x1={28} y1={32} x2={44} y2={39} />
              <line x1={72} y1={32} x2={56} y2={39} />
            </g>
          )}
          <path d={mouth} fill="none" stroke={K} strokeWidth={5} />
        </g>
      );
      break;
    }
    case "clock":
      content = (
        <g strokeLinecap="round">
          <circle cx={50} cy={50} r={38} fill={l} stroke={K} strokeWidth={sw} />
          <circle cx={50} cy={50} r={31} fill="#fff" stroke={p} strokeWidth={4} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return (
              <line
                key={i}
                x1={50 + 25 * Math.sin(a)}
                y1={50 - 25 * Math.cos(a)}
                x2={50 + 29 * Math.sin(a)}
                y2={50 - 29 * Math.cos(a)}
                stroke={K}
                strokeWidth={2.5}
              />
            );
          })}
          <line x1={50} y1={50} x2={50} y2={28} stroke={K} strokeWidth={5} />
          <line x1={50} y1={50} x2={66} y2={58} stroke={s} strokeWidth={5} />
          <circle cx={50} cy={50} r={4} fill={K} />
        </g>
      );
      break;
    case "vault":
      content = (
        <g>
          <circle cx={50} cy={50} r={40} fill={d} stroke={K} strokeWidth={sw} />
          <circle cx={50} cy={50} r={32} fill={p} stroke={K} strokeWidth={3} />
          <g className="gd-spin">
            <g stroke={K} strokeWidth={7} strokeLinecap="round">
              <line x1={50} y1={26} x2={50} y2={74} />
              <line x1={26} y1={50} x2={74} y2={50} />
              <line x1={33} y1={33} x2={67} y2={67} />
              <line x1={67} y1={33} x2={33} y2={67} />
            </g>
            <g stroke={s} strokeWidth={3} strokeLinecap="round">
              <line x1={50} y1={26} x2={50} y2={74} />
              <line x1={26} y1={50} x2={74} y2={50} />
              <line x1={33} y1={33} x2={67} y2={67} />
              <line x1={67} y1={33} x2={33} y2={67} />
            </g>
          </g>
          <circle cx={50} cy={50} r={11} fill="#ffe14d" stroke={K} strokeWidth={3} />
          <circle cx={50} cy={50} r={4} fill={K} />
        </g>
      );
      break;
    case "keeper":
      content = (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x={26} y={12} width={48} height={18} rx={3} fill={p} stroke={K} strokeWidth={sw} />
          <rect x={16} y={28} width={68} height={8} rx={3} fill={s} stroke={K} strokeWidth={3} />
          <circle cx={50} cy={58} r={28} fill="#ffd9a0" stroke={K} strokeWidth={sw} />
          <circle cx={38} cy={54} r={9} fill="#fff" fillOpacity={0.5} stroke={K} strokeWidth={3} />
          <circle cx={62} cy={54} r={9} fill="#fff" fillOpacity={0.5} stroke={K} strokeWidth={3} />
          <line x1={47} y1={54} x2={53} y2={54} stroke={K} strokeWidth={3} />
          <circle cx={38} cy={55} r={2.5} fill={K} />
          <circle cx={62} cy={55} r={2.5} fill={K} />
          <path d="M34 70 Q50 64 66 70 Q58 80 50 74 Q42 80 34 70 Z" fill="#6b3b1b" stroke={K} strokeWidth={3} />
        </g>
      );
      break;
    case "cat":
      content = (
        <g strokeLinejoin="round" strokeLinecap="round">
          <polygon points="18,50 16,12 44,28" fill={p} stroke={K} strokeWidth={sw} />
          <polygon points="82,50 84,12 56,28" fill={p} stroke={K} strokeWidth={sw} />
          <ellipse cx={50} cy={58} rx={34} ry={30} fill={p} stroke={K} strokeWidth={sw} />
          <ellipse cx={37} cy={52} rx={7} ry={9} fill="#e8ff6b" stroke={K} strokeWidth={3} />
          <ellipse cx={63} cy={52} rx={7} ry={9} fill="#e8ff6b" stroke={K} strokeWidth={3} />
          <ellipse cx={37} cy={53} rx={2.5} ry={7} fill={K} />
          <ellipse cx={63} cy={53} rx={2.5} ry={7} fill={K} />
          <polygon points="45,66 55,66 50,72" fill="#ff7bb0" stroke={K} strokeWidth={2} />
          <path d="M50 72 Q44 80 38 76 M50 72 Q56 80 62 76" fill="none" stroke={K} strokeWidth={3} />
          <g stroke={K} strokeWidth={2.5}>
            <line x1={6} y1={62} x2={28} y2={66} />
            <line x1={6} y1={72} x2={28} y2={70} />
            <line x1={94} y1={62} x2={72} y2={66} />
            <line x1={94} y1={72} x2={72} y2={70} />
          </g>
        </g>
      );
      break;
    case "burst":
      content = (
        <g strokeLinejoin="round">
          <polygon points={starPoints(50, 50, 46, 24, 10)} fill={p} stroke={K} strokeWidth={sw} />
          <polygon points={starPoints(50, 50, 30, 16, 10)} fill={s} />
          <circle cx={50} cy={50} r={9} fill="#fff" />
        </g>
      );
      break;
    case "trail":
      content = (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M6 78 Q30 70 52 48 L62 60 Q40 80 6 90 Z" fill={s} stroke={K} strokeWidth={3} opacity={0.9} />
          <path d="M14 66 Q36 58 54 40 L60 48 Q42 64 14 74 Z" fill={p} stroke={K} strokeWidth={3} />
          <circle cx={68} cy={38} r={18} fill={p} stroke={K} strokeWidth={sw} />
          <circle cx={68} cy={38} r={9} fill="#fff" />
          <polygon points={starPoints(86, 16, 7, 3, 4)} fill="#fff" />
        </g>
      );
      break;
    case "progress":
      content = (
        <g>
          <rect x={8} y={36} width={84} height={28} rx={14} fill="#0b1038" stroke={K} strokeWidth={sw} />
          <rect x={12} y={40} width={58} height={20} rx={10} fill={p} />
          <rect x={16} y={43} width={50} height={5} rx={2.5} fill="#fff" opacity={0.5} />
          <polygon points="76,14 86,30 66,30" fill={s} stroke={K} strokeWidth={3} strokeLinejoin="round" />
          <circle cx={76} cy={80} r={4} fill={s} stroke={K} strokeWidth={2} />
          <circle cx={62} cy={80} r={4} fill={p} stroke={K} strokeWidth={2} />
          <circle cx={48} cy={80} r={4} fill={p} stroke={K} strokeWidth={2} />
        </g>
      );
      break;
    case "pause":
      content = (
        <g>
          <circle cx={50} cy={50} r={38} fill={p} stroke={K} strokeWidth={sw} />
          <circle cx={50} cy={50} r={30} fill={s} stroke={K} strokeWidth={3} />
          <rect x={36} y={34} width={10} height={32} rx={2} fill="#fff" stroke={K} strokeWidth={3} />
          <rect x={54} y={34} width={10} height={32} rx={2} fill="#fff" stroke={K} strokeWidth={3} />
        </g>
      );
      break;
    default:
      content = <circle cx={50} cy={50} r={30} fill={p} stroke={K} strokeWidth={sw} />;
  }

  return (
    <svg viewBox="0 0 100 100" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      {content}
    </svg>
  );
}
