import React from "react";
import { useCurrentFrame } from "remotion";
import { Arc, Arrow, BODY, Card, Chip, H, lerp, MONO, Svg, T, useCue, useP } from "../../motor/kit";
import { C, Cloud, Electron, Membrane, Protein, Proton, Synthase } from "./parcalar";

/** 7. Mitochondria: bütün yol. */
export const Mito: React.FC = () => {
  const cue = useCue();
  const p = useP();
  const frame = useCurrentFrame();
  const pumpsX = [1100, 1260, 1420];
  const synX = 1640;
  const memY = 222;
  const etcOn = cue("Taşıyıcılar");
  const flowOn = cue("intermembrane");
  const rot = frame >= cue("Acetyl CoA", 2) ? (frame - cue("Acetyl CoA", 2)) * 2.4 : 0;
  const period = 70;
  const tE = frame >= etcOn ? ((frame - etcOn) % period) / period : 0;
  const n = frame >= flowOn ? Math.min(26, 4 + (frame - flowOn) / 8) : frame >= etcOn ? 4 : 0;
  const rows: [string, string, string, number, number, string][] = [
    ["glycolysis", "2", "substrate-level", cue("ATP", 1), cue("substrate-level"), C.SUGAR],
    ["citric acid cycle", "2", "substrate-level", cue("ATP", 2), cue("substrate-level"), C.SUGAR],
    ["ETC + ATP synthase", "≈ 28", "oxidative", cue("Bir glucose'dan"), cue("Geri"), C.H],
  ];
  return (
    <>
      <Svg>
        {/* cytosol */}
        <T x={70} y={200} s={30} w={700} a="start" c={C.DIM}>
          cytosol
        </T>
        <Chip x={300} y={250} text="glucose" color={C.SUGAR} s={34} solid o={p(cue("Glucose"))} />
        <Arrow x1={300} y1={290} x2={300} y2={342} p={p(cue("ikiye"))} color={C.SUGAR} />
        <g opacity={p(cue("glycolysis"))}>
          <rect x={150} y={348} width={300} height={72} rx={18} fill={C.CARD} stroke={C.SUGAR} strokeWidth={3} />
          <T x={300} y={395} s={34} w={700} c={C.SUGAR}>
            glycolysis
          </T>
        </g>
        <Arrow x1={300} y1={424} x2={300} y2={470} p={p(cue("pyruvate"))} color={C.SUGAR} />
        <Chip x={300} y={508} text="2 pyruvate" color={C.SUGAR} s={30} o={p(cue("pyruvate"))} />
        <Chip x={120} y={445} text="2 NADH" color={C.NAD} s={22} solid o={p(cue("NADH"))} />
        <Chip x={480} y={445} text="2 ATP" color={C.ATP} s={22} solid o={p(cue("ATP"))} />

        {/* organel */}
        <rect x={600} y={170} width={1270} height={762} rx={170} fill="#111c26" stroke={C.LIPID} strokeWidth={10} opacity={p(cue("mitochondria"))} />
        <rect x={642} y={memY} width={1186} height={668} rx={140} fill="#17242f" stroke={C.LIPID} strokeWidth={8} opacity={p(cue("mitochondria"))} />
        <T x={800} y={350} s={30} w={700} c={C.DIM} o={p(cue("matrix'e"))}>
          matrix
        </T>
        <T x={905} y={204} s={22} w={700} c={C.DIM} o={p(cue("intermembrane"))}>
          intermembrane space
        </T>

        {/* pyruvate -> acetyl CoA */}
        <Arrow x1={410} y1={522} x2={750} y2={632} p={p(cue("Pyruvate", 2), 22)} color={C.SUGAR} />
        <Chip x={880} y={650} text="acetyl CoA" color={C.SUGAR} s={30} o={p(cue("acetyl"))} />
        <Chip x={800} y={570} text="CO2" color={C.CO2} s={22} o={p(cue("CO2"))} />
        <Chip x={940} y={570} text="NADH" color={C.NAD} s={22} solid o={p(cue("CO2"))} />
        <Arrow x1={990} y1={650} x2={1040} y2={650} p={p(cue("Acetyl CoA", 2))} color={C.SUGAR} />

        {/* citric acid cycle */}
        <g opacity={p(cue("citric"))}>
          <Arc cx={1170} cy={650} r={118} a1={rot} a2={rot + 300} color={C.SUGAR} w={8} />
          <T x={1170} y={640} s={24} w={700}>
            citric acid
          </T>
          <T x={1170} y={672} s={24} w={700}>
            cycle
          </T>
        </g>
        <Chip x={1170} y={490} text="CO2" color={C.CO2} s={24} o={p(cue("carbon'lar"))} />
        <Chip x={1395} y={625} text="NADH" color={C.NAD} s={24} solid o={p(cue("NADH", 3))} />
        <Chip x={1395} y={690} text="FADH2" color={C.NAD} s={24} solid o={p(cue("FADH2"))} />
        <Chip x={1395} y={755} text="2 ATP" color={C.ATP} s={24} solid o={p(cue("ATP", 2))} />
        <g opacity={p(cue("asıl kazancı"))}>
          <rect x={1320} y={595} width={150} height={132} rx={14} fill="none" stroke={C.NAD} strokeWidth={4} strokeDasharray="8 6" />
        </g>

        {/* ETC ve ATP synthase üst iç membrane üzerinde */}
        <Arrow x1={1395} y1={590} x2={1320} y2={330} p={p(etcOn, 26)} color={C.NAD} w={6} head={20} />
        {pumpsX.map((x, i) => (
          <Protein key={x} x={x} y={memY} w={74} h={96} o={p(etcOn + i * 6)} />
        ))}
        <T x={1260} y={305} s={26} w={700} c={C.E} o={p(etcOn)}>
          ETC
        </T>
        {frame >= etcOn ? (
          <g>
            <Electron x={lerp(pumpsX[0], pumpsX[2], tE)} y={memY} r={12} />
            {pumpsX.map((x, i) => {
              const w = (tE * 3 - i * 0.9) / 0.9;
              return w > 0 && w < 1 ? <Proton key={x} x={x} y={lerp(memY + 52, memY - 28, w)} r={12} /> : null;
            })}
          </g>
        ) : null}
        <Cloud n={n} x0={1050} x1={1590} y0={186} y1={202} seed="mito" r={11} />
        <g opacity={p(flowOn)}>
          <rect x={synX - 32} y={memY - 44} width={64} height={88} rx={12} fill="#2c5f46" stroke={C.ATP} strokeWidth={3} />
          <circle cx={synX} cy={memY + 76} r={38} fill="#1f4631" stroke={C.ATP} strokeWidth={3} />
          {[0, 90, 180, 270].map((d) => {
            const a = ((d + (frame - flowOn) * 7) * Math.PI) / 180;
            return <line key={d} x1={synX} y1={memY + 76} x2={synX + 32 * Math.cos(a)} y2={memY + 76 + 32 * Math.sin(a)} stroke={C.ATP} strokeWidth={5} />;
          })}
          <T x={synX} y={memY + 150} s={24} w={700} c={C.ATP}>
            ATP synthase
          </T>
          <Proton x={synX} y={lerp(memY - 40, memY + 80, ((frame - flowOn) % 30) / 30)} r={11} />
        </g>
      </Svg>

      {/* ATP dökümü */}
      <div style={{ position: "absolute", left: 66, top: 610, width: 520, fontFamily: BODY, color: C.WHITE, fontSize: 25 }}>
        {rows.map(([name, count, kind, rowAt, kindAt, color]) => (
          <div key={name} style={{ display: "grid", gridTemplateColumns: "248px 72px 1fr", gap: 8, padding: "9px 12px", background: C.CARD, border: `1px solid ${C.LINE}`, borderRadius: 10, marginBottom: 6, opacity: p(rowAt) }}>
            <span style={{ fontWeight: 700 }}>{name}</span>
            <span style={{ fontFamily: MONO, fontWeight: 700, color: C.ATP }}>{count}</span>
            <span style={{ color, fontSize: 20, opacity: p(kindAt), alignSelf: "center" }}>{kind}</span>
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 12px", borderRadius: 10, border: `2px solid ${C.ATP}`, fontWeight: 800, opacity: p(cue("Bir glucose'dan")) }}>
          <span>1 glucose → toplam</span>
          <span style={{ fontFamily: MONO, color: C.ATP }}>≈ 32 ATP</span>
        </div>
      </div>
    </>
  );
};

/** 8. Oxygen yoksa. */
export const Ferment: React.FC = () => {
  const cue = useCue();
  const p = useP();
  const frame = useCurrentFrame();
  const y = 330;
  const depleted = p(cue("tükenir"), 40);
  const refill = p(cue("verir"), 50);
  const level = lerp(1, 0.08, depleted) * (1 - refill) + refill;
  const piled = Math.floor(p(cue("bırakamaz"), 45) * 5);
  const ride = frame >= cue("verir") ? ((frame - cue("verir")) % 90) / 90 : -1;
  return (
    <>
      <Svg>
        <g>
          <rect x={150} y={y - 50} width={300} height={100} rx={20} fill={C.CARD} stroke={C.SUGAR} strokeWidth={4} />
          <T x={300} y={y + 13} s={38} w={700} c={C.SUGAR}>
            glycolysis
          </T>
        </g>
        <Arrow x1={460} y1={y} x2={620} y2={y} color={C.SUGAR} w={5} />
        <Chip x={750} y={y} text="pyruvate" color={C.SUGAR} s={36} />
        <Arrow x1={880} y1={y} x2={1200} y2={y} color={C.DIM} dash w={5} />
        <g>
          <rect x={1210} y={y - 90} width={560} height={180} rx={24} fill={C.CARD} stroke={C.LINE} strokeWidth={3} />
          <T x={1490} y={y - 22} s={40} w={700} c={C.DIM}>
            ETC
          </T>
          <T x={1490} y={y + 42} s={32} w={700} c={C.O}>
            O2 yok
          </T>
          <g opacity={p(cue("durur"))}>
            <line x1={1230} y1={y - 80} x2={1750} y2={y + 80} stroke={C.RED} strokeWidth={10} />
            <line x1={1750} y1={y - 80} x2={1230} y2={y + 80} stroke={C.RED} strokeWidth={10} />
          </g>
        </g>
        {Array.from({ length: piled }, (_, i) => (
          <Chip key={i} x={980 + (i % 3) * 120} y={y - 120 - Math.floor(i / 3) * 56} text="NADH" color={C.NAD} s={24} solid o={1 - refill} />
        ))}
        {/* NAD+ göstergesi */}
        <g opacity={p(cue("NAD+"))}>
          <T x={300} y={225} s={28} w={700} c={C.NAD}>
            NAD+ miktarı
          </T>
          <rect x={150} y={240} width={300} height={20} rx={10} fill={C.CARD} stroke={C.LINE} strokeWidth={2} />
          <rect x={150} y={240} width={300 * level} height={20} rx={10} fill={level < 0.25 ? C.RED : C.NAD} />
        </g>
        <T x={300} y={425} s={30} w={800} c={C.RED} o={p(cue("olmadan")) * (1 - refill)}>
          NAD+ yoksa durur
        </T>
        {/* fermentation */}
        <g opacity={p(cue("verir"))}>
          <Arrow x1={750} y1={y + 40} x2={640} y2={y + 300} color={C.NAD} w={5} p={p(cue("verir"), 18)} />
          <Arrow x1={760} y1={y + 40} x2={1040} y2={y + 300} color={C.NAD} w={5} p={p(cue("ethanol"), 18)} />
          <T x={860} y={y + 95} s={24} w={700} a="start" c={C.NAD}>
            NADH electron verir
          </T>
          {ride >= 0 ? <Electron x={lerp(750, 660, ride)} y={lerp(y + 40, y + 280, ride)} r={15} /> : null}
          <Arrow x1={470} y1={y + 305} x2={330} y2={y + 62} color={C.NAD} w={5} p={p(cue("verir") + 20, 26)} />
          <T x={225} y={y + 190} s={26} w={700} c={C.NAD} o={p(cue("verir") + 20)}>
            NAD+ geri döner
          </T>
        </g>
        <Chip x={560} y={y + 340} text="insan kası: lactate" color={C.SUGAR} s={30} solid o={p(cue("lactate"))} />
        <Chip x={1130} y={y + 340} text="maya: ethanol + CO2" color={C.SUGAR} s={30} solid o={p(cue("ethanol"))} />
      </Svg>
      <Card x={1160} y={510} w={690} o={p(cue("fermentation"))} color={C.SUGAR} title="fermentation">
        NADH'yi yeniden NAD+'ya çevirir
      </Card>
      <Card x={1160} y={760} w={690} o={p(cue("üretmez"))} color={C.RED} title="kendisi ATP üretmez">
        glycolysis'in net 2 ATP'si sürer
      </Card>
    </>
  );
};

/** 9. Chloroplast: aynı düzenek. */
export const Chloro: React.FC = () => {
  const cue = useCue();
  const p = useP();
  const frame = useCurrentFrame();
  const y = 520;
  const ps2 = 360;
  const mid = 720;
  const ps1 = 1020;
  const syn = 1400;
  const start = cue("zincire");
  const period = 100;
  const running = frame >= start;
  const t = running ? ((frame - start) % period) / period : 0;
  const path: [number, number][] = [[ps2, y], [mid, y], [ps1, y], [1180, y + 190]];
  const seg = Math.min(2, Math.floor(t * 3));
  const st = t * 3 - seg;
  const pumpOn = cue("zincirden");
  const loops = frame >= pumpOn ? Math.floor((frame - pumpOn) / 22) : 0;
  const flowOn = cue("stroma'ya");
  const angle = frame >= flowOn ? (frame - flowOn) * 7 : 0;
  const lightOn = p(cue("ışığı"));
  const light = (x: number) => {
    const w = ((frame / 3) % 24) - 12;
    return `M ${x - 210} ${y - 255} q 30 ${-14 + w} 60 0 t 60 0 t 60 0`;
  };
  const made = frame >= flowOn ? Math.floor((frame - flowOn) / 42) : 0;
  const nadph = p(cue("NADPH", 1));
  return (
    <>
      <Svg>
        <T x={100} y={205} s={30} w={700} a="start" c={C.DIM}>
          thylakoid iç boşluğu
        </T>
        <T x={100} y={905} s={30} w={700} a="start" c={C.DIM}>
          stroma
        </T>
        <Membrane x={60} y={y} w={1500} />
        <T x={1340} y={y - 56} s={24} a="end" c={C.LIPID}>
          thylakoid membrane
        </T>
        <Protein x={ps2} y={y} w={120} color="#23663f" o={p(cue("chlorophyll"))} lit={lightOn} />
        <Protein x={mid} y={y} o={p(cue("zincire"))} />
        <Protein x={ps1} y={y} w={120} color="#23663f" o={p(cue("zincire"))} />
        <g opacity={lightOn}>
          <path d={light(ps2)} fill="none" stroke={C.WHITE} strokeWidth={4} />
          <Arrow x1={ps2 - 34} y1={y - 255} x2={ps2 - 8} y2={y - 90} color={C.WHITE} w={4} />
          <T x={ps2 - 210} y={y - 276} s={26} w={700} a="start">
            ışık
          </T>
        </g>
        <T x={ps2} y={y + 112} s={22} w={700} c={C.DIM} o={p(cue("chlorophyll"))}>
          chlorophyll
        </T>
        <T x={ps2} y={y + 142} s={22} w={700} c={C.DIM} o={p(cue("reaction"))}>
          reaction center
        </T>
        {/* su parçalanır */}
        <g opacity={p(cue("suyun"))}>
          <Chip x={560} y={330} text="H2O" color={C.O} s={34} />
          <Arrow x1={500} y1={345} x2={400} y2={430} color={C.E} p={p(cue("suyun"), 20)} />
          <Chip x={700} y={250} text="O2" color={C.O} s={34} solid o={p(cue("Oxygen"))} />
          <Arrow x1={590} y1={300} x2={660} y2={268} color={C.O} p={p(cue("Oxygen"))} />
          <Proton x={700} y={345} r={17} o={p(cue("Oxygen"))} />
        </g>
        {running ? (
          <g>
            <Electron x={lerp(path[seg][0], path[seg + 1][0], st) - 12} y={lerp(path[seg][1], path[seg + 1][1], st)} r={14} />
            <Electron x={lerp(path[seg][0], path[seg + 1][0], st) + 12} y={lerp(path[seg][1], path[seg + 1][1], st)} r={14} />
          </g>
        ) : null}
        {/* H+ pompalanır */}
        <Cloud n={Math.min(loops, 30)} x0={820} x1={1320} y0={230} y1={410} seed="chl" />
        {frame >= pumpOn ? <Proton x={mid} y={lerp(y + 170, y - 120, ((frame - pumpOn) % 50) / 50)} r={15} /> : null}
        <Cloud n={6} x0={560} x1={1000} y0={680} y1={860} seed="chlb" o={p(pumpOn)} />
        <Synthase x={syn} y={y} angle={angle} o={p(cue("ATP synthase'den"))} />
        {frame >= flowOn ? <Proton x={syn} y={lerp(y - 110, y + 230, ((frame - flowOn) % 40) / 40)} r={14} /> : null}
        {frame >= flowOn
          ? Array.from({ length: Math.min(made, 6) }, (_, i) => <Chip key={i} x={1580 + (i % 2) * 118} y={y + 90 + Math.floor(i / 2) * 62} text="ATP" color={C.ATP} s={28} solid />)
          : null}
        {/* NADP+ -> NADPH */}
        <Chip x={1180} y={y + 200} text={nadph > 0.5 ? "NADPH" : "NADP+"} color={C.NAD} s={32} solid={nadph > 0.5} o={p(cue("NADP+"))} />
      </Svg>
      <Card x={1510} y={200} w={350} o={p(cue("Bu bölümün"))} color={C.E} title="light reactions" s={28} />
      <Card x={1510} y={280} w={350} o={p(cue("Çıkan"))} color={C.ATP} title="ürünler: ATP, NADPH" s={26}>
        yan ürün: O2
      </Card>
    </>
  );
};

/** 10. Calvin cycle. */
export const Calvin: React.FC = () => {
  const cue = useCue();
  const p = useP();
  const frame = useCurrentFrame();
  const cx = 720;
  const cy = 570;
  const R = 255;
  const point = (deg: number, r = R) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
  const A = -150;   // RuBP
  const B = -30;    // 3-phosphoglycerate
  const D = 90;     // G3P
  const fix = p(cue("İlk adımda"), 40);
  const red = p(cue("İkinci adımda"), 40);
  const reg = p(cue("Üçüncü adımda"), 40);
  const [ax, ay] = point(A);
  const [bx, by] = point(B);
  const [dx, dy] = point(D);
  const t = frame / 3.2;
  const [ox, oy] = point((t % 360) - 180, R);
  const go = p(cue("Üçüncü adımda") + 60);
  return (
    <>
      <Svg>
        <T x={cx} y={cy - 10} s={44} w={800} c={C.SUGAR} o={p(cue("Adı"))}>
          Calvin cycle
        </T>
        <T x={cx} y={cy + 42} s={28} c={C.DIM} o={p(cue("stroma'da"))}>
          stroma'da
        </T>
        <Arc cx={cx} cy={cy} r={R} a1={A + 14} a2={B - 14} p={fix} color={C.SUGAR} />
        <Arc cx={cx} cy={cy} r={R} a1={B + 14} a2={D - 10} p={red} color={C.SUGAR} />
        <Arc cx={cx} cy={cy} r={R} a1={D + 10} a2={A + 346} p={reg} color={C.SUGAR} />
        {go > 0 ? <circle cx={ox} cy={oy} r={11} fill={C.WHITE} opacity={go} /> : null}

        <Chip x={ax} y={ay} text="RuBP (5C)" color={C.SUGAR} s={28} solid o={p(cue("RuBP'ye"))} />
        <Chip x={bx + 60} y={by - 12} text="3-phosphoglycerate" color={C.SUGAR} s={26} solid o={p(cue("3-phosphoglycerate"))} />
        <Chip x={dx} y={dy} text="G3P (3C)" color={C.SUGAR} s={28} solid o={p(cue("G3P"))} />

        {/* girişler */}
        <g opacity={p(cue("CO2'yi"))}>
          <Chip x={cx - 90} y={215} text="CO2" color={C.CO2} s={32} solid />
          <Arrow x1={cx - 70} y1={245} x2={cx - 20} y2={cy - R - 8} color={C.CO2} w={5} />
          <Chip x={cx + 120} y={235} text="Rubisco" color={C.WHITE} s={24} />
        </g>
        <g opacity={p(cue("ATP", 1))}>
          <Chip x={1120} y={560} text="ATP" color={C.ATP} s={32} solid />
          <Arrow x1={1065} y1={562} x2={985} y2={575} color={C.ATP} w={5} />
          <T x={1120} y={522} s={24} w={700} c={C.ATP}>
            enerji
          </T>
        </g>
        <g opacity={p(cue("NADPH"))}>
          <Chip x={1120} y={680} text="NADPH" color={C.NAD} s={32} solid />
          <Arrow x1={1035} y1={680} x2={965} y2={665} color={C.NAD} w={5} />
          <T x={1120} y={738} s={24} w={700} c={C.E}>
            electron
          </T>
        </g>
        <g opacity={p(cue("ATP", 2))}>
          <Chip x={280} y={700} text="ATP" color={C.ATP} s={30} solid />
          <Arrow x1={330} y1={690} x2={470} y2={660} color={C.ATP} w={5} />
        </g>
        {/* çıkış */}
        <g opacity={p(cue("şeker yapımına"))}>
          <Arrow x1={dx - 100} y1={dy + 16} x2={dx - 260} y2={dy + 28} color={C.SUGAR} w={6} />
          <Chip x={dx - 345} y={dy + 30} text="şeker" color={C.SUGAR} s={36} solid />
        </g>
      </Svg>
      <Card x={1270} y={200} w={590} o={p(cue("İlk adımda"))} color={C.SUGAR} title="1. carbon fixation">
        Rubisco, CO2'yi RuBP'ye bağlar
      </Card>
      <Card x={1270} y={345} w={590} o={p(cue("İkinci adımda"))} color={C.SUGAR} title="2. reduction">
        ATP ve NADPH harcanır, G3P oluşur
      </Card>
      <Card x={1270} y={490} w={590} o={p(cue("Üçüncü adımda"))} color={C.SUGAR} title="3. regeneration">
        G3P'nin kalanından yeniden RuBP oluşur
      </Card>
      <Card x={1270} y={760} w={590} o={p(cue("Harcanan"))} color={C.NAD} title="ADP ve NADP+ thylakoid'e döner">
        light reactions'ta yeniden kullanılır
      </Card>
    </>
  );
};

/** 11. Karşılaştırma tablosu. */
export const Compare: React.FC = () => {
  const cue = useCue();
  const p = useP();
  const rows: [string, string, string][] = [
    ["Electron nereden geliyor?", "besin (glucose)", "su (H2O)"],
    ["Taşıyıcı hangisi?", "NADH ve FADH2", "NADPH"],
    ["Electron'u en son kim alıyor?", "oxygen (O2)", "NADP+"],
    ["H+ nereye pompalanıyor?", "intermembrane space", "thylakoid iç boşluğu"],
    ["ATP nerede oluşuyor?", "matrix", "stroma"],
    ["ATP nerede harcanıyor?", "hücrenin işleri", "Calvin cycle"],
  ];
  const qCue = [cue("Electron nereden"), cue("Taşıyıcı hangisi"), cue("Electron'u en"), cue("H+ nereye"), cue("ATP nerede"), cue("Bu ATP")];
  const cols = "560px 560px 560px";
  return (
    <div style={{ position: "absolute", left: 90, top: 180, width: 1740, fontFamily: BODY, color: C.WHITE }}>
      <div style={{ display: "grid", gridTemplateColumns: cols, gap: 16, fontWeight: 800, fontSize: 36, marginBottom: 12 }}>
        <span />
        <span style={{ color: C.H, opacity: p(0) }}>mitochondria</span>
        <span style={{ color: C.ATP, opacity: p(0) }}>chloroplast</span>
      </div>
      {rows.map(([q, m, c], i) => (
        <div key={q} style={{ display: "grid", gridTemplateColumns: cols, gap: 16, alignItems: "center", background: C.CARD, border: `2px solid ${C.LINE}`, borderRadius: 14, padding: "28px 24px", marginBottom: 12, fontSize: 32, opacity: p(qCue[i]) }}>
          <span style={{ fontWeight: 700, color: C.DIM, fontSize: 30 }}>
            <H>{q}</H>
          </span>
          <span style={{ fontWeight: 700, opacity: p(cue("Mitochondria'da", i + 1)) }}>
            <H>{m}</H>
          </span>
          <span style={{ fontWeight: 700, opacity: p(cue("chloroplast'ta", i + 1)) }}>
            <H>{c}</H>
          </span>
        </div>
      ))}
    </div>
  );
};

/** 12. Döngü ve özet. */
export const Outro: React.FC = () => {
  const cue = useCue();
  const p = useP();
  const frame = useCurrentFrame();
  const y = 550;
  const flow = (frame / 60) % 1;
  const a = p(cue("Chloroplast"), 26);
  const b = p(cue("Mitochondria"), 26);
  const cards: [string, string, string, number][] = [
    ["NAD+", "electron taşır", C.NAD, cue("NAD+")],
    ["ETC", "electron enerjisini H+ farkına çevirir", C.E, cue("ETC")],
    ["H+ farkı", "ATP synthase'i döndürür, ATP yapılır", C.H, cue("H+ farkı", 2)],
    ["Calvin cycle", "ATP ve NADPH harcayıp CO2'den şeker yapar", C.SUGAR, cue("Calvin")],
  ];
  return (
    <>
      <Svg>
        <rect x={110} y={y - 110} width={290} height={220} rx={40} fill="#16321f" stroke={C.ATP} strokeWidth={5} />
        <T x={255} y={y + 12} s={36} w={800} c={C.ATP}>
          chloroplast
        </T>
        <rect x={700} y={y - 110} width={290} height={220} rx={40} fill="#351a26" stroke={C.H} strokeWidth={5} />
        <T x={845} y={y + 12} s={36} w={800} c={C.H}>
          mitochondria
        </T>
        <g opacity={a}>
          <Arrow x1={410} y1={y - 60} x2={690} y2={y - 60} color={C.SUGAR} w={6} p={a} />
          <T x={550} y={y - 80} s={30} w={700} c={C.SUGAR}>
            şeker + O2
          </T>
          <Arrow x1={255} y1={230} x2={255} y2={y - 118} color={C.WHITE} w={5} />
          <T x={255} y={218} s={30} w={700}>
            ışık
          </T>
          <circle cx={lerp(410, 690, flow)} cy={y - 60} r={9} fill={C.SUGAR} />
        </g>
        <g opacity={b}>
          <Arrow x1={690} y1={y + 60} x2={410} y2={y + 60} color={C.CO2} w={6} p={b} />
          <T x={550} y={y + 104} s={30} w={700} c={C.CO2}>
            CO2 + H2O
          </T>
          <Arrow x1={845} y1={y + 118} x2={845} y2={800} color={C.ATP} w={5} />
          <Chip x={845} y={840} text="ATP" color={C.ATP} s={32} solid />
          <circle cx={lerp(690, 410, flow)} cy={y + 60} r={9} fill={C.CO2} />
        </g>
        <T x={430} y={790} s={28} c={C.DIM} o={p(cue("Bitki"))}>
          bitki hücresinde ikisi de var
        </T>
      </Svg>
      {cards.map(([title, body, color, at], i) => (
        <Card key={title} x={1080} y={210 + i * 175} w={770} o={p(at)} color={color} title={title} s={32}>
          {body}
        </Card>
      ))}
    </>
  );
};
