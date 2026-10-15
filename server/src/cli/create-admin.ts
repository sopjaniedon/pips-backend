// Creates (or promotes) an administrator and prints a one-time link to set the password.
// Usage: pnpm --filter @pips/server user:create-admin --email you@pips-ks.org --name "Your Name"
import { PrismaClient } from "@prisma/client";
import { loadConfig } from "../config.js";
import { issueResetToken } from "../auth/session.js";
import { INVITE_TTL, resetMail } from "../admin/auth.js";
import { createMailer } from "../lib/mailer.js";

const arg = (k: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : undefined; };
const email = arg("email")?.trim().toLowerCase();
const name = arg("name")?.trim();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !name) {
  console.error('Usage: user:create-admin --email you@example.org --name "Full Name"');
  process.exit(2);
}
const config = loadConfig();
const db = new PrismaClient();
const role = await db.role.upsert({ where: { key: "administrator" }, update: {}, create: { key: "administrator", name: "Administrator" } });
const existing = await db.user.findUnique({ where: { email } });
const user = existing
  ? await db.user.update({ where: { id: existing.id }, data: { status: existing.passwordHash ? existing.status === "DISABLED" ? "ACTIVE" : existing.status : "INVITED" } })
  : await db.user.create({ data: { email, username: email, displayName: name, status: "INVITED" } });
await db.userRole.upsert({ where: { userId_roleId: { userId: user.id, roleId: role.id } }, update: {}, create: { userId: user.id, roleId: role.id } });
await db.auditLog.create({ data: { action: "user.create_admin_cli", entityType: "User", entityId: String(user.id), meta: { existing: !!existing } } });
const token = await issueResetToken(db, user.id, INVITE_TTL);
const mail = resetMail(config.PUBLIC_BASE_URL, token, true, user.displayName);
await createMailer(config).send({ to: user.email, ...mail }).catch(e => console.warn(`Email not sent (${String(e)}); use the link below.`));
console.log(`${existing ? "Updated" : "Created"} administrator #${user.id} <${user.email}>.`);
console.log(`Set the password within 7 days: ${config.PUBLIC_BASE_URL.replace(/\/$/, "")}/admin/#/reset?token=${encodeURIComponent(token)}`);
await db.$disconnect();
