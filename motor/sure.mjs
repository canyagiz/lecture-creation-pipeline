// Sahne süresi hesabı: hem video motoru (Root.tsx) hem komutlar aynısını kullanır.
export const FPS = 30;
export const DELAY = 12; // sahne başladıktan sonra sesin başladığı kare
export const TAIL = 24; // ses bittikten sonra ekranda kalma
export const sahneKareSayisi = (s) => DELAY + Math.ceil((s.audioMs / 1000) * FPS) + TAIL;
