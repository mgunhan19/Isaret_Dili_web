import "server-only";
import { prisma } from "./prisma";
import type { Rol } from "./tipler";

export async function kullaniciBulEposta(eposta: string) {
  return prisma.kullanici.findUnique({ where: { eposta } });
}

export async function kullaniciGetir(id: number) {
  return prisma.kullanici.findUnique({ where: { id } });
}

export async function kullaniciOlustur(veri: {
  ad: string;
  eposta: string;
  parolaHash: string;
}) {
  // .env.local'daki YONETICI_EPOSTA ile kayıt olan kişi yönetici olur
  const yoneticiEposta = process.env.YONETICI_EPOSTA?.trim().toLowerCase();
  const rol: Rol = veri.eposta === yoneticiEposta ? "yonetici" : "oyuncu";
  return prisma.kullanici.create({ data: { ...veri, rol } });
}
