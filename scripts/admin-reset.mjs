// Password reset helper — run: node scripts/admin-reset.mjs
// Prompts for the admin email and a new password (min 10 chars), updates the DB.
import { createInterface } from "node:readline/promises";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const rl = createInterface({ input: process.stdin, output: process.stdout });

try {
  const email = (await rl.question("Admin email: ")).trim().toLowerCase();
  const password = await rl.question("New password (min 10 chars): ");
  if (password.length < 10) throw new Error("Password too short.");
  const user = await prisma.adminUser.findUnique({ where: { email } });
  if (!user) throw new Error(`No admin user found for ${email}`);
  await prisma.adminUser.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(password, 12) },
  });
  await prisma.session.deleteMany({ where: { userId: user.id } });
  console.log("Password updated and all sessions revoked.");
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  rl.close();
  await prisma.$disconnect();
}
