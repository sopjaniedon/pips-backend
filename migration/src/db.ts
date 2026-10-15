// Target database (PIPS PostgreSQL). The migration never imports the mailer: no email can be sent from here.
import { PrismaClient } from "@prisma/client";

export const db = new PrismaClient({ log: ["warn", "error"] });
