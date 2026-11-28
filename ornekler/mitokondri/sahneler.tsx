// Örnek proje: her sahne kimliği (metin.txt) bir görsele bağlanır.
import type { Proje } from "../../motor/Root";
import { C } from "./parcalar";
import { Atp, ElectronScene, Etc, Intro, ProtonScene, SynthaseScene } from "./Sahneler1";
import { Calvin, Chloro, Compare, Ferment, Mito, Outro } from "./Sahneler2";

export const renkAnahtari: Proje["renkAnahtari"] = [
  { renk: C.E, ad: "electron" },
  { renk: C.H, ad: "H+" },
  { renk: C.NAD, ad: "taşıyıcı" },
  { renk: C.ATP, ad: "ATP" },
];

export const gorseller: Proje["gorseller"] = {
  intro: Intro,
  atp: Atp,
  electron: ElectronScene,
  proton: ProtonScene,
  etc: Etc,
  synthase: SynthaseScene,
  mito: Mito,
  ferment: Ferment,
  chloro: Chloro,
  calvin: Calvin,
  compare: Compare,
  outro: Outro,
};
