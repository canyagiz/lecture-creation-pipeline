import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Composition, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, Header, LegendItem, SceneData, SceneProvider, Subtitle } from "./kit";
import { DELAY, FPS, sahneKareSayisi } from "./sure.mjs";

/** Bir proje klasörünün sahneler.tsx dosyasının dışa verdikleri. */
export type Proje = {
  gorseller: Record<string, React.FC>; // sahne kimliği -> görsel
  renkAnahtari?: LegendItem[]; // sağ üstteki renk açıklaması
};

const Fade: React.FC<{ duration: number; children: React.ReactNode }> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 8, duration - 8, duration], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

const Progress: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  return <div style={{ position: "absolute", left: 0, bottom: 0, height: 6, width: `${(frame / total) * 100}%`, background: C.ACCENT }} />;
};

export const kok = (data: SceneData[], proje: Proje): React.FC => {
  for (const s of data) {
    if (!proje.gorseller[s.id]) throw new Error(`sahneler.tsx içinde "${s.id}" sahnesinin görseli yok`);
  }
  const scenes = data.map((s) => ({ ...s, duration: sahneKareSayisi(s) }));
  const starts = scenes.reduce<number[]>((acc, _, i) => [...acc, i === 0 ? 0 : acc[i - 1] + scenes[i - 1].duration], []);
  const total = starts[starts.length - 1] + scenes[scenes.length - 1].duration;

  const Video: React.FC = () => (
    <AbsoluteFill style={{ background: C.INK }}>
      {scenes.map((s, i) => {
        const Visual = proje.gorseller[s.id];
        return (
          <Sequence key={s.id} name={s.id} from={starts[i]} durationInFrames={s.duration}>
            <SceneProvider value={s}>
              <Fade duration={s.duration}>
                <Header title={s.baslik} index={i + 1} total={scenes.length} legend={proje.renkAnahtari} />
                <Visual />
                <Subtitle />
              </Fade>
            </SceneProvider>
            <Sequence from={DELAY} layout="none" name={`ses ${s.id}`}>
              <Audio src={staticFile(s.file)} />
            </Sequence>
          </Sequence>
        );
      })}
      <Progress total={total} />
    </AbsoluteFill>
  );

  return () => <Composition id="Video" component={Video} durationInFrames={total} fps={FPS} width={1920} height={1080} />;
};
