import "server-only";
import { PrismaClient } from "@prisma/client";
import { env } from "./env";

// Next.js geliştirme modunda hot-reload sırasında çok sayıda DB bağlantısı
// açılmasını önlemek için Prisma istemcisini globalThis üzerinde tekil tutuyoruz.
const globalForPrisma = globalThis as unknown as {
  handlingoPrisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.handlingoPrisma ??
  new PrismaClient({
    datasourceUrl: env.DATABASE_URL,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.handlingoPrisma = prisma;
}
