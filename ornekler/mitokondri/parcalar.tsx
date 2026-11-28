import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C as BASE, lerp, T } from "../../motor/kit";

// Bu videoya özgü renkler: her molekül video boyunca aynı renkte kalır.
export const C = {
  ...BASE,
  E: "#ffd23f", // electron
  H: "#ff5d8f", // H+
  NAD: "#58a6ff", // electron taşıyıcıları
  ATP: "#3fb950",
  P: "#c792ea", // phosphate
  O: "#4dd0e1", // oxygen, su
  CO2: "#a3b1c2",
  SUGAR: "#ff9f43", // glucose, pyruvate, G3P
  LIPID: "#b8a07a",
};

export const Electron: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 15, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r} fill={C.E} />
      <T x={x} y={y + r * 0.38} s={r * 1.05} c={C.INK} w={800}>
        e−
      </T>
    </g>
  );

export const Proton: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 17, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r} fill={C.H} />
      <T x={x} y={y + r * 0.38} s={r * 1.05} c={C.INK} w={800}>
        H+
      </T>
    </g>
  );

/** İki katlı lipid membrane. */
export const Membrane: React.FC<{ x: number; y: number; w: number; o?: number }> = ({ x, y, w, o = 1 }) => {
  const n = Math.floor(w / 18);
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const px = x + i * 18 + 9;
        return (
          <g key={i}>
            <line x1={px} y1={y - 28} x2={px} y2={y - 5} stroke={C.LIPID} strokeWidth={2} opacity={0.55} />
            <line x1={px} y1={y + 28} x2={px} y2={y + 5} stroke={C.LIPID} strokeWidth={2} opacity={0.55} />
            <circle cx={px} cy={y - 34} r={8} fill={C.LIPID} />
            <circle cx={px} cy={y + 34} r={8} fill={C.LIPID} />
          </g>
        );
      })}
    </g>
  );
};

export const Protein: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string; label?: string; o?: number; lit?: number }> = ({ x, y, w = 96, h = 150, color = "#2f6f8f", label, o = 1, lit = 0 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={30} fill={color} stroke={lit > 0 ? C.E : "#7fb6d1"} strokeWidth={3 + lit * 3} />
      {label ? (
        <T x={x} y={y + 8} s={22} w={700}>
          {label}
        </T>
      ) : null}
    </g>
  );

/** ATP synthase: membrane içinde kanal, altında dönen baş. */
export const Synthase: React.FC<{ x: number; y: number; angle: number; o?: number; label?: boolean }> = ({ x, y, angle, o = 1, label = true }) => {
  if (o <= 0) return null;
  const headY = y + 125;
  const r = 66;
  return (
    <g opacity={o}>
      <rect x={x - 42} y={y - 70} width={84} height={140} rx={16} fill="#2c5f46" stroke={C.ATP} strokeWidth={3} />
      <rect x={x - 11} y={y - 70} width={22} height={150} fill="#16331f" />
      <circle cx={x} cy={headY} r={r} fill="#1f4631" stroke={C.ATP} strokeWidth={4} />
      {[0, 60, 120, 180, 240, 300].map((d) => {
        const a = ((d + angle) * Math.PI) / 180;
        return <line key={d} x1={x} y1={headY} x2={x + (r - 6) * Math.cos(a)} y2={headY + (r - 6) * Math.sin(a)} stroke={C.ATP} strokeWidth={6} strokeLinecap="round" />;
      })}
      <circle cx={x} cy={headY} r={11} fill={C.ATP} />
      {label ? (
        <T x={x} y={headY + r + 34} s={24} w={700} c={C.ATP}>
          ATP synthase
        </T>
      ) : null}
    </g>
  );
};

/** Hafifçe titreyen H+ bulutu; ilk n tanesi görünür. */
export const Cloud: React.FC<{ n: number; x0: number; x1: number; y0: number; y1: number; seed: string; o?: number; r?: number }> = ({ n, x0, x1, y0, y1, seed, o = 1, r = 15 }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: Math.max(0, Math.floor(n)) }, (_, i) => {
        const px = lerp(x0, x1, random(`${seed}x${i}`));
        const py = lerp(y0, y1, random(`${seed}y${i}`));
        const ph = random(`${seed}p${i}`) * 6.28;
        return <Proton key={i} x={px + Math.sin(frame / 22 + ph) * 8} y={py + Math.cos(frame / 27 + ph) * 8} r={r} o={o} />;
      })}
    </g>
  );
};

