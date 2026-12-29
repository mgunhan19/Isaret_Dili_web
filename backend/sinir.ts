import "server-only";

// Hatalı giriş denemelerini sayar (Hafta 13).
// Bellekte tutulur: sunucu yeniden başlayınca sıfırlanır. Birden çok sunucuda
// çalışan bir uygulamada ortak bir depo gerekir.
const LIMIT = 5;
const PENCERE = 15 * 60 * 1000; // 15 dakika

const depo = globalThis as unknown as { denemeler?: Map<string, number[]> };
const denemeler = (depo.denemeler ??= new Map<string, number[]>());

export function engelliMi(anahtar: string) {
  const simdi = Date.now();
  const yakin = (denemeler.get(anahtar) ?? []).filter((t) => simdi - t < PENCERE);
  denemeler.set(anahtar, yakin);
  return yakin.length >= LIMIT;
}

export function basarisizDeneme(anahtar: string) {
  denemeler.set(anahtar, [...(denemeler.get(anahtar) ?? []), Date.now()]);
}

export function denemeleriSifirla(anahtar: string) {
  denemeler.delete(anahtar);
}
