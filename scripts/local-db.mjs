// Local development database — a real PostgreSQL engine (PGlite, WASM) exposed on a TCP port,
// so you can develop without installing PostgreSQL. Data lives in ./.local-db (gitignored).
//
//   npm run db:local        (keep it running in its own terminal)
//   DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5433/postgres?sslmode=disable&connection_limit=1&pgbouncer=true"
//
// Production uses a normal PostgreSQL database (e.g. Neon free tier) — see README.md.
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const port = Number(process.env.LOCAL_DB_PORT || 5433);
const db = await PGlite.create("./.local-db");
const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 20 });
await server.start();
console.log(`Local PostgreSQL (PGlite) ready on 127.0.0.1:${port} — Ctrl+C to stop`);

const stop = async () => {
  await server.stop();
  await db.close();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
