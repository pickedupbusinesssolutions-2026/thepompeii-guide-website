/**
 * Create or reset an admin account without putting the password in any file.
 *   npm run admin:create -- you@example.com "Your Name"
 * You are prompted for the password (input hidden). Nothing is logged except the email.
 */
import { PrismaClient } from "@prisma/client";
import { createInterface } from "node:readline";
import { hashPassword } from "../src/lib/auth/scrypt";

function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const internal = rl as unknown as { _writeToOutput: (s: string) => void };
    let muted = false;
    internal._writeToOutput = (s: string) => {
      if (!muted) process.stdout.write(s);
      else if (s.includes("\n") || s.includes("\r")) process.stdout.write("\n");
    };
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
    muted = true;
  });
}

async function main() {
  const [emailArg, ...nameParts] = process.argv.slice(2);
  const email = emailArg?.trim().toLowerCase();
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    console.error('Usage: npm run admin:create -- you@example.com "Your Name"');
    process.exit(1);
  }
  const password = await askHidden("Password (min 12 characters): ");
  if (password.length < 12) throw new Error("Password must be at least 12 characters.");
  const confirm = await askHidden("Repeat password: ");
  if (confirm !== password) throw new Error("Passwords do not match.");

  const prisma = new PrismaClient();
  try {
    const passwordHash = await hashPassword(password);
    const name = nameParts.join(" ").trim() || "Admin";
    await prisma.user.upsert({
      where: { email },
      update: { passwordHash, role: "ADMIN", passwordChangedAt: new Date() },
      create: { email, name, role: "ADMIN", passwordHash },
    });
    console.log(`Admin account ready: ${email}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
