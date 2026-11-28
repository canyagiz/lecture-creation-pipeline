import React from "react";
import { useCurrentFrame } from "remotion";
import { Arrow, Card, Chip, lerp, Svg, T, useCue, useP } from "../../motor/kit";
import { C, Cloud, Electron, Membrane, Protein, Proton, Synthase } from "./parcalar";

/** 1. Dört ad ve üç adım. */
export const Intro: React.FC = () => {
  const cue = useCue();
  const p = useP();
  const dim = p(cue("Bu adların"), 20);
  const terms: [string, string, string][] = [
    ["Calvin cycle", "Calvin", C.SUGAR],
    ["ETC", "ETC", C.E],
    ["NAD+", "NAD+", C.NAD],
    ["H+", "H+", C.H],
  ];
  const xs = [430, 800, 1110, 1400];
  const steps: [string, string, string, string, number][] = [
    ["Birinci", "1", "electron alınır", C.E, 320],
    ["İkinci", "2", "H+ farkı kurulur", C.H, 960],
    ["Üçüncü", "3", "ATP yapılır", C.ATP, 1600],
  ];
  return (
    <Svg>
      {terms.map(([label, word, color], i) => (
        <Chip key={label} x={xs[i]} y={290} text={label} color={color} s={42} o={p(cue(word)) * lerp(1, 0.55, dim)} />
      ))}
      <T x={960} y={430} s={36} o={p(cue("İki organel"))} c={C.DIM}>
        mitochondria ve chloroplast aynı düzeneği çalıştırır
      </T>
      {steps.map(([word, n, text, color, x], i) => {
        const a = p(cue(word), 20);
        return (
          <g key={n} opacity={a}>
            <rect x={x - 250} y={510} width={500} height={330} rx={26} fill={C.CARD} stroke={color} strokeWidth={4} />
            <T x={x} y={600} s={68} w={800} c={color}>
              {n}
            </T>
            {i === 0 ? <Electron x={x} y={680} r={40} /> : null}
            {i === 1 ? <Proton x={x} y={680} r={40} /> : null}
            {i === 2 ? <Chip x={x} y={680} text="ATP" color={C.ATP} s={46} solid /> : null}
            <T x={x} y={790} s={36} w={700}>
              {text}
            </T>
            {i < 2 ? <Arrow x1={x + 262} y1={675} x2={x + 378} y2={675} color={C.DIM} w={6} head={22} p={p(cue(steps[i + 1][0]), 20)} /> : null}
          </g>
        );
      })}
    </Svg>
  );
};

/** 2. ATP -> ADP + P ve geri. */
export const Atp: React.FC = () => {
  const cue = useCue();
  const p = useP();
  const frame = useCurrentFrame();
  const y = 540;
  const off = p(cue("koptuğunda"), 24);
  const back = p(cue("takma işi"), 30);
  const third = lerp(lerp(1000, 1320, off), 1000, back);
  const isADP = off > 0.5 && back < 0.6;
  const burst = p(cue("koptuğunda") + 4, 30) * (1 - p(cue("koptuğunda") + 40, 16));
  return (
    <>
      <Svg>
        <g opacity={p(cue("ister"))}>
          <Chip x={420} y={250} text="kas kasılması" color={C.DIM} s={30} />
        </g>
        <g opacity={p(cue("taşınması"))}>
          <Chip x={860} y={250} text="membrane'den taşıma" color={C.DIM} s={30} />
        </g>
        <g opacity={p(cue("Bu enerjiyi"))}>
          <T x={760} y={410} s={64} w={800} c={isADP ? C.DIM : C.ATP}>
            {isADP ? "ADP" : "ATP"}
          </T>
          <rect x={430} y={y - 62} width={280} height={124} rx={22} fill="#26313d" stroke={C.DIM} strokeWidth={3} />
          <T x={570} y={y + 12} s={34} w={700}>
            adenosine
          </T>
          <line x1={710} y1={y} x2={thirdBond(third)} y2={y} stroke={C.P} strokeWidth={8} />
          {[780, 890].map((x) => (
            <g key={x}>
              <circle cx={x} cy={y} r={50} fill={C.P} />
              <T x={x} y={y + 14} s={40} w={800} c={C.INK}>
                P
              </T>
            </g>
          ))}
          <circle cx={third} cy={y} r={50} fill={C.P} />
          <T x={third} y={y + 14} s={40} w={800} c={C.INK}>
            P
          </T>
        </g>
        {burst > 0
          ? [0, 45, 90, 135, 180, 225, 270, 315].map((d) => {
              const a = (d * Math.PI) / 180;
              return <line key={d} x1={945 + 40 * Math.cos(a)} y1={y + 40 * Math.sin(a)} x2={945 + (60 + burst * 70) * Math.cos(a)} y2={y + (60 + burst * 70) * Math.sin(a)} stroke={C.WHITE} strokeWidth={6} opacity={burst} />;
            })
          : null}
        <T x={1120} y={y - 150} s={38} w={800} o={off * (1 - p(cue("Hücre ATP'yi"), 16))}>
          enerji açığa çıkar
        </T>
        <g opacity={p(cue("takmak"))}>
          <Arrow x1={1300} y1={700} x2={960} y2={700} color={C.WHITE} w={5} p={p(cue("takmak"), 24)} />
          <T x={1130} y={760} s={34} w={700} o={p(cue("takma işi"))}>
            enerji gerekir
          </T>
        </g>
        <g opacity={p(cue("nereden"))}>
          <T x={1560} y={560 + Math.sin(frame / 14) * 6} s={180} w={800} c={C.E}>
            ?
          </T>
        </g>
      </Svg>
    </>
  );
};
const thirdBond = (third: number) => Math.min(third, 945);

/** 3. Glucose'tan söküm, NAD+ -> NADH. */
export const ElectronScene: React.FC = () => {
  const cue = useCue();
  const p = useP();
  const gx = 290;
  const gy = 560;
  const R = 130;
  const hex = Array.from({ length: 6 }, (_, i) => [gx + R * Math.cos((i * 60 - 90) * (Math.PI / 180)), gy + R * Math.sin((i * 60 - 90) * (Math.PI / 180))]);
  const tearAt = cue("söker");
  const toWait = p(tearAt, 24);
  const toNad = p(cue("İki electron"), 26);
  const release = p(cue("bırakınca"), 30);
  const isNADH = p(cue("NADH", 1), 12);
  const reuse = p(cue("tekrar"), 22);
  const nadX = 980;
  const pos = (i: number) => {
    const [hx, hy] = hex[i];
    const wx = 640;
    const wy = gy + (i === 1 ? -36 : 36);
    let x = lerp(hx, wx, toWait);
    let y = lerp(hy, wy, toWait);
    x = lerp(x, nadX + (i === 1 ? -62 : 62), toNad);
    y = lerp(y, gy - 66, toNad);
    x = lerp(x, 1500, release);
    y = lerp(y, gy + (i === 1 ? -30 : 30), release);
    return [x, y];
  };
  const carrierLoaded = isNADH * (1 - release);
  const hIn = p(cue("İki electron") + 8, 24);
  return (
    <>
      <Svg>
        <polygon points={hex.map((q) => q.join(",")).join(" ")} fill="#3a2a14" stroke={C.SUGAR} strokeWidth={6} />
        <T x={gx} y={gy + 11} s={36} w={700} c={C.SUGAR}>
          glucose
        </T>
        {hex.map(([x, y], i) => {
          if (i === 1 || i === 2) {
            const [px, py] = pos(i);
            return <Electron key={i} x={px} y={py} r={20} />;
          }
          return <Electron key={i} x={x} y={y} r={20} />;
        })}
        <g opacity={p(cue("NAD+'dır"))}>
          <Chip x={nadX} y={gy} text={carrierLoaded > 0.5 ? "NADH" : "NAD+"} color={C.NAD} s={52} solid={carrierLoaded > 0.5} />
          <Proton x={lerp(nadX, nadX + 150, 1 - hIn)} y={lerp(gy + 60, gy + 190, 1 - hIn)} r={22} o={p(cue("İki electron")) * (1 - isNADH)} />
          <T x={nadX} y={gy + 96} s={30} c={C.DIM} o={isNADH}>
            taşıyıcı
          </T>
        </g>
        <Arrow x1={nadX + 150} y1={gy} x2={1460} y2={gy} color={C.E} w={5} p={release} />
        <T x={1610} y={gy + 12} s={34} w={700} o={release} c={C.E}>
          zincire
        </T>
        <T x={nadX} y={gy + 150} s={32} w={700} c={C.NAD} o={reuse}>
          NAD+ yeniden kullanılır
        </T>
        <g opacity={p(cue("FAD"))}>
          <Chip x={840} y={840} text="FAD" color={C.NAD} s={40} />
          <Arrow x1={930} y1={840} x2={1050} y2={840} color={C.NAD} p={p(cue("FADH2"), 16)} />
          <Chip x={1170} y={840} text="FADH2" color={C.NAD} s={40} solid o={p(cue("FADH2"))} />
        </g>
      </Svg>
      <Card x={480} y={200} w={460} o={p(cue("kaybetmesine"))} color={C.RED} title="electron kaybı = oxidation" />
      <Card x={980} y={200} w={500} o={p(cue("kazanmasına"))} color={C.ATP} title="electron kazanımı = reduction" />
      <Card x={1520} y={200} w={330} o={p(cue("redox"))} color={C.DIM} title="ikisi birlikte: redox" />
    </>
  );
};

/** 4. H+ nedir, fark neden enerjidir. */
export const ProtonScene: React.FC = () => {
  const cue = useCue();
  const p = useP();
  const frame = useCurrentFrame();
  const cx = 300;
  const cy = 330;
  const lost = p(cue("kaybetmiş"), 26);
  const ang = (frame / 12) % 6.283;
  const ex = lerp(cx + 100 * Math.cos(ang), cx + 300, lost);
  const ey = lerp(cy + 100 * Math.sin(ang), cy - 130, lost);
  const m = p(cue("varsayalım"), 22);
  const my = 600;
  const blockAt = cue("geçemez");
  const b = frame < blockAt ? 0 : Math.abs(Math.sin(((frame - blockAt) / 40) * Math.PI));
  return (
    <>
      <Svg>
        <circle cx={cx} cy={cy} r={100} fill="none" stroke={C.LINE} strokeWidth={3} strokeDasharray="8 8" opacity={1 - lost} />
        <Proton x={cx} y={cy} r={36} />
        <Electron x={ex} y={ey} r={20} o={1 - p(cue("kaybetmiş") + 26, 14)} />
        <T x={cx} y={cy + 150} s={32} w={700} c={C.H} o={lost}>
          H+ = tek bir proton
        </T>
        <g opacity={m}>
          <Membrane x={680} y={my} w={1180} />
          <Cloud n={38} x0={720} x1={1810} y0={345} y1={530} seed="top" />
          <Cloud n={5} x0={720} x1={1810} y0={670} y1={880} seed="bot" />
          <Proton x={880} y={lerp(530, 555, b)} r={20} o={p(blockAt)} />
          <T x={935} y={562} s={60} w={800} c={C.RED} o={p(blockAt)}>
            ×
          </T>
        </g>
        <g opacity={p(cue("yoğunluk"))}>
          <T x={700} y={320} s={30} w={700} a="start" c={C.H}>
            çok H+
          </T>
          <T x={700} y={905} s={30} w={700} a="start" c={C.H}>
            az H+
          </T>
        </g>
        <g opacity={p(cue("yük farkı"))}>
          <T x={1840} y={320} s={38} w={800} a="end" c={C.H}>
            + + +
          </T>
          <T x={1840} y={905} s={38} w={800} a="end" c={C.NAD}>
            − − −
          </T>
        </g>
      </Svg>
      <Card x={70} y={560} w={530} o={p(cue("taşıdığı"))} color={C.NAD} title="NADH taşır: electron" />
      <Card x={70} y={650} w={530} o={p(cue("pompalanan"))} color={C.H} title="membrane'den pompalanır: H+" />
      <Card x={70} y={740} w={530} o={p(cue("proton-motive"))} color={C.WHITE} title="proton-motive force">
        H+ farkında depolanmış enerji
      </Card>
      <Card x={1020} y={190} w={520} o={p(cue("kuruyor"))} color={C.E} title="Farkı kim kuruyor? Kim harcıyor?" />
    </>
  );
};

const CHAIN_Y = 540;
const PROTEINS = [430, 790, 1150];

/** 5. ETC: electron akışı ve H+ pompalama. */
export const Etc: React.FC = () => {
  const cue = useCue();
  const p = useP();
  const frame = useCurrentFrame();
  const y = CHAIN_Y;
  const start = cue("ilk proteine");
  const period = 110;
  const running = frame >= start;
  const t = running ? ((frame - start) % period) / period : 0;
  const loops = running ? Math.floor((frame - start) / period) : 0;
  // electron yolu: NADH -> protein 1 -> 2 -> 3 -> oxygen
  const path: [number, number][] = [[160, y + 190], [PROTEINS[0], y], [PROTEINS[1], y], [PROTEINS[2], y], [1440, y + 180]];
  const seg = Math.min(3, Math.floor(t * 4));
  const st = t * 4 - seg;
  const ex = lerp(path[seg][0], path[seg + 1][0], st);
  const ey = lerp(path[seg][1], path[seg + 1][1], st);
  const showWater = p(cue("suya"));
  const pumped = running ? 2 + loops * 3 + seg : 0;
  return (
    <>
      <Svg>
        <T x={100} y={205} s={30} w={700} a="start" c={C.DIM}>
          intermembrane space
        </T>
        <T x={100} y={905} s={30} w={700} a="start" c={C.DIM}>
          matrix
        </T>
        <Membrane x={60} y={y} w={1800} />
        <T x={1860} y={y - 56} s={24} a="end" c={C.LIPID}>
          iç membrane
        </T>
        {PROTEINS.map((x, i) => (
          <Protein key={x} x={x} y={y} o={p(cue("Farkı kuran") + i * 8)} lit={running && ((seg === i && st > 0.6) || (seg === i + 1 && st < 0.4)) ? 1 : 0} />
        ))}
        <Cloud n={Math.min(pumped, 40)} x0={120} x1={1500} y0={285} y1={425} seed="etc" />
        {running
          ? PROTEINS.map((x, i) => {
              const w = (t * 4 - (i + 1)) / 0.9;
              if (w <= 0 || w >= 1) return null;
              return <Proton key={x} x={x} y={lerp(y + 170, y - 130, w)} r={17} />;
            })
          : null}
        <Cloud n={7} x0={560} x1={1400} y0={700} y1={860} seed="etcb" />
        <Chip x={160} y={y + 190} text="NADH" color={C.NAD} s={38} solid o={p(cue("NADH"))} />
        {running ? (
          <g>
            <Electron x={ex - 14} y={ey} r={15} />
            <Electron x={ex + 14} y={ey} r={15} />
          </g>
        ) : null}
        <g opacity={p(cue("oxygen'dir"))}>
          <Chip x={1440} y={y + 180} text="O2" color={C.O} s={42} />
          <Arrow x1={1510} y1={y + 180} x2={1610} y2={y + 180} color={C.O} p={showWater} />
          <Chip x={1700} y={y + 180} text="H2O" color={C.O} s={42} solid o={showWater} />
        </g>
        <g opacity={p(cue("azalır"))}>
          <T x={1650} y={215} s={26} w={700} c={C.E}>
            electron enerjisi
          </T>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={1540 + i * 58} y={235 + i * 36} width={46} height={160 - i * 36} rx={6} fill={C.E} opacity={running && (seg === i || (t > 0.98 && i === 3)) ? 1 : 0.28} />
          ))}
        </g>
      </Svg>
      <Card x={560} y={185} w={720} o={p(cue("electron transport"))} color={C.E} title="electron transport chain (ETC)" s={30} />
      <Card x={1510} y={790} w={350} o={p(cue("tek başına"))} color={C.RED} title="ETC ATP yapmaz" s={27}>
        yalnızca H+ farkını kurar
      </Card>
    </>
  );
};

/** 6. ATP synthase. */
export const SynthaseScene: React.FC = () => {
  const cue = useCue();
  const p = useP();
  const frame = useCurrentFrame();
  const y = 510;
  const x = 720;
  const begin = cue("geçerken");
  const running = frame >= begin;
  const angle = running ? (frame - begin) * 7 : 0;
  const period = 26;
  const flow = running ? Array.from({ length: 4 }, (_, i) => ((frame - begin + i * period) % (period * 4)) / (period * 4)) : [];
  const madeEvery = 42;
  const made = running ? Math.floor((frame - begin) / madeEvery) : 0;
  const cycle = running ? ((frame - begin) % madeEvery) / madeEvery : 0;
  return (
    <>
      <Svg>
        <T x={100} y={205} s={30} w={700} a="start" c={C.DIM}>
          intermembrane space
        </T>
        <T x={100} y={905} s={30} w={700} a="start" c={C.DIM}>
          matrix
        </T>
        <Membrane x={60} y={y} w={1260} />
        <Cloud n={30} x0={110} x1={1270} y0={250} y1={430} seed="syn" />
        <Synthase x={x} y={y} angle={angle} o={p(cue("Bu proteinin"))} />
        {flow.map((w, i) => (
          <Proton key={i} x={x} y={lerp(y - 110, y + 240, w)} r={15} o={w < 0.92 ? 1 : 0} />
        ))}
        <g opacity={p(cue("ADP'ye"))}>
          <Chip x={330} y={y + 130} text="ADP" color={C.DIM} s={38} />
          <T x={430} y={y + 144} s={40} w={700} c={C.DIM}>
            +
          </T>
          <circle cx={490} cy={y + 130} r={30} fill={C.P} />
          <T x={490} y={y + 140} s={28} w={800} c={C.INK}>
            P
          </T>
          <Arrow x1={530} y1={y + 130} x2={640} y2={y + 125} color={C.DIM} p={p(cue("ADP'ye"), 20)} />
          <Arrow x1={800} y1={y + 125} x2={920} y2={y + 125} color={C.ATP} p={p(cue("ADP'ye"), 20)} />
        </g>
        {running
          ? Array.from({ length: Math.min(made, 8) }, (_, i) => (
              <Chip key={i} x={1000 + (i % 4) * 118} y={y + 125 + Math.floor(i / 4) * 72} text="ATP" color={C.ATP} s={30} solid />
            ))
          : null}
        {running && made < 8 ? <Chip x={lerp(800, 1000 + (made % 4) * 118, cycle)} y={lerp(y + 125, y + 125 + Math.floor(made / 4) * 72, cycle)} text="ATP" color={C.ATP} s={30} solid o={cycle} /> : null}
      </Svg>
      <Card x={1420} y={210} w={440} o={p(cue("akışıyla"))} color={C.ATP} title="chemiosmosis">
        H+ akışıyla ATP yapılması
      </Card>
      <Card x={1420} y={360} w={440} o={p(cue("toplamının"))} color={C.WHITE} title="oxidative phosphorylation">
        ETC + chemiosmosis
      </Card>
      <Card x={1420} y={510} w={440} o={p(cue("çoğu"))} color={C.ATP} title="Hücrenin ATP'sinin çoğu" />
    </>
  );
};
