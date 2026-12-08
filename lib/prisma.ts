import { PrismaClient, type Prisma } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function clientOptions(): Prisma.PrismaClientOptions {
  const url = process.env.DATABASE_URL;
  if (!url) return {};
  const sep = url.includes("?") ? "&" : "?";
  return { datasources: { db: { url: `${url}${sep}connection_limit=3&pool_timeout=30` } } };
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient(clientOptions());

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
