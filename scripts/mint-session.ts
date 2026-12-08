import crypto from "crypto";
import { prisma } from "../lib/prisma";

async function main() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET missing");
  const admin = await prisma.adminUser.findFirst();
  if (!admin) throw new Error("no admin user");
  const token = crypto.randomUUID() + crypto.randomUUID();
  const hash = crypto.createHash("sha256").update(token + ":" + secret).digest("hex");
  await prisma.session.create({
    data: { token: hash, userId: admin.id, expiresAt: new Date(Date.now() + 3600e3) },
  });
  console.log("TOKEN=" + token);
}

main().finally(() => process.exit(0));
