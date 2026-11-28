import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import React, { createContext, useContext, useMemo } from "react";
import { Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { DELAY, FPS } from "./sure.mjs";

export const HEADLINE = loadOswald("normal", { weights: ["600", "700"], subsets: ["latin", "latin-ext"] }).fontFamily;
export const BODY = loadInter("normal", { weights: ["500", "700", "800"], subsets: ["latin", "latin-ext", "greek"] }).fontFamily;
export const MONO = loadMono("normal", { weights: ["500", "700"], subsets: ["latin", "latin-ext"] }).fontFamily;

// Temel renkler. Konuya özgü renkler her projenin sahneler dosyasında tanımlanır.
export const C = {
  INK: "#0d1117", CARD: "#161b22", LINE: "#30363d", WHITE: "#f0f3f6", DIM: "#8b949e",
  ACCENT: "#ffd23f", BLUE: "#58a6ff", GREEN: "#3fb950", RED: "#f85149", PINK: "#ff5d8f",
  ORANGE: "#ff9f43", PURPLE: "#c792ea", CYAN: "#4dd0e1", GRAY: "#a3b1c2", TAN: "#b8a07a",
};

export { DELAY, FPS };

type Group = { d: string; term: boolean; startMs: number; endMs: number };
export type Sentence = { groups: Group[]; startMs: number; endMs: number };
export type SceneData = { id: string; baslik: string; file: string; audioMs: number; sentences: Sentence[] };

const SceneCtx = createContext<SceneData | null>(null);
export const SceneProvider = SceneCtx.Provider;

const norm = (w: string) => w.toLocaleLowerCase("tr").replace(/[.,:;?!()]/g, "");

/** cue("NADH", 2): anlatımda bu sözün 2. kez söylendiği kare. Söz yoksa render durur. */
export const useCue = () => {
  const scene = useContext(SceneCtx)!;
  const words = useMemo(() => scene.sentences.flatMap((s) => s.groups.flatMap((g) => g.d.split(" ").map((w) => ({ w: norm(w), ms: g.startMs })))), [scene]);
  return (phrase: string, nth = 1) => {
    const want = phrase.split(" ").map(norm);
    let seen = 0;
    for (let i = 0; i + want.length <= words.length; i++) {
      if (want.every((p, j) => words[i + j].w.startsWith(p)) && ++seen === nth) {
        return DELAY + Math.round((words[i].ms / 1000) * FPS);
      }
    }
    throw new Error(`Sahne ${scene.id}: "${phrase}" (${nth}) anlatımda yok`);
  };
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** at karesinden başlayıp dur kare süren 0-1 ilerleme. */
export const useP = () => {
  const frame = useCurrentFrame();
  return (at: number, dur = 16) => interpolate(frame, [at, at + dur], [0, 1], { ...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1) });
};

/** Düz metindeki formülleri alt ve üst simge parçalarına böler. */
// Kimyasal formül ve iyonlar: H2O, C6H12O6, CO2, H+, Na+, Ca2+, Cl−, NAD+, e−, x^2
const CHEM = /((?<![A-Za-zÇĞİÖŞÜçğışöü])(?:(?:NADP|NAD|Na|K|Ca2|Mg2|Fe2|Fe3|Cl|OH|H|e)[+−](?![A-Za-z0-9])|(?:FADH2|(?=[A-Za-z]*\d)(?:(?:Na|Ca|Mg|Cl|Fe|[HCNOPSK])\d*){2,}|[ONH]2)(?![A-Za-z]))|\^-?\w+)/g;
export const pieces = (s: string) => {
  const out: { t: string; k: "n" | "sub" | "sup" }[] = [];
  s.split(CHEM).forEach((part, i) => {
    if (i % 2 === 0) {
      if (part) out.push({ t: part, k: "n" });
      return;
    }
    if (part.startsWith("^")) {
      out.push({ t: part.slice(1), k: "sup" });
      return;
    }
    const charge = /[+−]$/.test(part);
    for (const [j, ch] of [...part].entries()) {
      const ionDigit = charge && j === part.length - 2 && /\d/.test(ch);
      const k = ionDigit || ch === "+" || ch === "−" ? "sup" : /\d/.test(ch) ? "sub" : "n";
      const last = out[out.length - 1];
      if (last && last.k === k) last.t += ch;
      else out.push({ t: ch, k });
    }
  });
  return out;
};

/** SVG yazı. */
export const T: React.FC<{ x: number; y: number; s?: number; c?: string; w?: number; a?: "start" | "middle" | "end"; o?: number; f?: string; children: string }> = ({ x, y, s = 28, c = C.WHITE, w = 500, a = "middle", o = 1, f = BODY, children }) => {
  let shift = 0;
  return (
    <text x={x} y={y} textAnchor={a} fill={c} opacity={o} fontFamily={f} fontWeight={w} fontSize={s}>
      {pieces(children).map((p, i) => {
        const target = p.k === "sub" ? 0.28 * s : p.k === "sup" ? -0.38 * s : 0;
        const dy = target - shift;
        shift = target;
        return (
          <tspan key={i} dy={dy} fontSize={p.k === "n" ? s : s * 0.68}>
            {p.t}
          </tspan>
        );
      })}
    </text>
  );
};

/** HTML yazı (alt ve üst simgeli). */
export const H: React.FC<{ children: string }> = ({ children }) => (
  <>
    {pieces(children).map((p, i) =>
      p.k === "n" ? (
        <span key={i}>{p.t}</span>
      ) : (
        <span key={i} style={{ fontSize: "0.68em", verticalAlign: p.k === "sub" ? "-0.25em" : "0.45em", lineHeight: 0 }}>
          {p.t}
        </span>
      ),
    )}
  </>
);

/** Molekül etiketi. */
export const Chip: React.FC<{ x: number; y: number; text: string; color: string; o?: number; s?: number; solid?: boolean; scale?: number }> = ({ x, y, text, color, o = 1, s = 30, solid = false, scale = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * s * 0.62 + s * 1.1;
  const h = s * 1.8;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.6} fill={solid ? color : C.CARD} stroke={color} strokeWidth={3} />
      <T x={0} y={s * 0.36} s={s} c={solid ? C.INK : color} w={700} f={MONO}>
        {text}
      </T>
    </g>
  );
};

/** Düz ok; p 0-1 arası çizilir. */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; p?: number; color?: string; w?: number; dash?: boolean; head?: number }> = ({ x1, y1, x2, y2, p = 1, color = C.DIM, w = 4, dash = false, head = 14 }) => {
  if (p <= 0.01) return null;
  const x = lerp(x1, x2, p);
  const y = lerp(y1, y2, p);
  const a = Math.atan2(y2 - y1, x2 - x1);
  const pts = [
    [x, y],
    [x - head * Math.cos(a - 0.45), y - head * Math.sin(a - 0.45)],
    [x - head * Math.cos(a + 0.45), y - head * Math.sin(a + 0.45)],
  ];
  return (
    <g>
      <line x1={x1} y1={y1} x2={x - Math.cos(a) * head * 0.6} y2={y - Math.sin(a) * head * 0.6} stroke={color} strokeWidth={w} strokeDasharray={dash ? "10 8" : undefined} />
      <polygon points={pts.map((q) => q.join(",")).join(" ")} fill={color} />
    </g>
  );
};

/** Dairesel yay ok (açılar derece, saat yönünde). */
export const Arc: React.FC<{ cx: number; cy: number; r: number; a1: number; a2: number; p?: number; color?: string; w?: number; head?: number }> = ({ cx, cy, r, a1, a2, p = 1, color = C.DIM, w = 6, head = 18 }) => {
  if (p <= 0.01) return null;
  const end = lerp(a1, a2, p);
  const n = 40;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const a = (lerp(a1, end, i / n) * Math.PI) / 180;
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  });
  const ae = (end * Math.PI) / 180;
  const ex = cx + r * Math.cos(ae);
  const ey = cy + r * Math.sin(ae);
  const t = ae + Math.PI / 2;
  const tri = [
    [ex + Math.cos(t) * head * 0.7, ey + Math.sin(t) * head * 0.7],
    [ex - Math.cos(t) * head * 0.5 + Math.cos(ae) * head * 0.6, ey - Math.sin(t) * head * 0.5 + Math.sin(ae) * head * 0.6],
    [ex - Math.cos(t) * head * 0.5 - Math.cos(ae) * head * 0.6, ey - Math.sin(t) * head * 0.5 - Math.sin(ae) * head * 0.6],
  ];
  return (
    <g>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={w} />
      <polygon points={tri.map((q) => q.join(",")).join(" ")} fill={color} />
    </g>
  );
};

/** Yazı kartı. */
export const Card: React.FC<{ x: number; y: number; w: number; o: number; color?: string; title?: string; children?: string; s?: number }> = ({ x, y, w, o, color = C.DIM, title, children, s = 27 }) =>
  o <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: o, translate: `0px ${(1 - o) * 14}px`, background: C.CARD, border: `2px solid ${color}`, borderRadius: 14, padding: "12px 20px", fontFamily: BODY, color: C.WHITE, fontSize: s, lineHeight: 1.28, fontWeight: 500 }}>
      {title ? (
        <div style={{ fontWeight: 800, color, marginBottom: children ? 4 : 0 }}>
          <H>{title}</H>
        </div>
      ) : null}
      {children ? <H>{children}</H> : null}
    </div>
  );

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

export type LegendItem = { renk: string; ad: string };

/** Üst başlık ve (verildiyse) renk anahtarı. */
export const Header: React.FC<{ title: string; index: number; total: number; legend?: LegendItem[] }> = ({ title, index, total, legend = [] }) => (
  <>
    <div style={{ position: "absolute", left: 70, top: 34, fontFamily: MONO, fontSize: 22, color: C.DIM }}>
      {String(index).padStart(2, "0")} / {total}
    </div>
    <div style={{ position: "absolute", left: 70, top: 72, fontFamily: HEADLINE, fontWeight: 700, fontSize: 56, color: C.WHITE, lineHeight: 1.15 }}>
      <H>{title}</H>
    </div>
    <div style={{ position: "absolute", right: 70, top: 44, display: "flex", gap: 22, fontFamily: MONO, fontSize: 22, color: C.DIM }}>
      {legend.map((l) => (
        <span key={l.ad} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 18, height: 18, borderRadius: 9, background: l.renk, display: "inline-block" }} />
          <span>
            <H>{l.ad}</H>
          </span>
        </span>
      ))}
    </div>
  </>
);

/** Ders malzemesinden resim: projenin uretim/ klasörüne kopyalanır, src="gorsel/ad.png" verilir. */
export const Pic: React.FC<{ src: string; x: number; y: number; w: number; h: number; o?: number }> = ({ src, x, y, w, h, o = 1 }) =>
  o <= 0 ? null : <Img src={staticFile(src)} style={{ position: "absolute", left: x, top: y, width: w, height: h, objectFit: "contain", opacity: o }} />;

/** Hafifçe titreyen parçacık bulutu; ilk n tanesi görünür. */
export const Particles: React.FC<{ n: number; x0: number; x1: number; y0: number; y1: number; seed: string; o?: number; color: string; r?: number; label?: string }> = ({ n, x0, x1, y0, y1, seed, o = 1, color, r = 15, label }) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={o}>
      {Array.from({ length: Math.max(0, Math.floor(n)) }, (_, i) => {
        const px = lerp(x0, x1, random(`${seed}x${i}`)) + Math.sin(frame / 22 + random(`${seed}p${i}`) * 6.28) * 8;
        const py = lerp(y0, y1, random(`${seed}y${i}`)) + Math.cos(frame / 27 + random(`${seed}p${i}`) * 6.28) * 8;
        return (
          <g key={i}>
            <circle cx={px} cy={py} r={r} fill={color} />
            {label ? (
              <T x={px} y={py + r * 0.38} s={r * 1.05} c={C.INK} w={800}>
                {label}
              </T>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/** Alt yazı: o anki cümle; terimler renkli. */
export const Subtitle: React.FC = () => {
  const scene = useContext(SceneCtx)!;
  const frame = useCurrentFrame();
  const ms = ((frame - DELAY) / FPS) * 1000;
  const list = scene.sentences;
  let k = list.findIndex((s, i) => ms >= s.startMs - 120 && (i + 1 === list.length || ms < list[i + 1].startMs - 120));
  if (k === -1) k = ms < list[0].startMs ? -1 : list.length - 1;
  if (k === -1) return null;
  return (
    <div style={{ position: "absolute", left: 150, right: 150, top: 952, textAlign: "center", fontFamily: BODY, fontWeight: 500, fontSize: 32, lineHeight: 1.32, color: C.WHITE }}>
      {list[k].groups.map((g, i) => (
        <span key={i} style={{ color: g.term ? "#ffd08a" : C.WHITE, fontWeight: g.term ? 700 : 500 }}>
          <H>{g.d}</H>
          {" "}
        </span>
      ))}
    </div>
  );
};
