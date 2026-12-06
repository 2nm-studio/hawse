import { spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = resolve(root, "storage/pglite");
const host = "127.0.0.1";
const port = 5432;
const database = "hawse-db";

mkdirSync(dataDir, { recursive: true });

if (!existsSync(resolve(dataDir, "PG_VERSION"))) {
    const cluster = await PGlite.create(dataDir);
    await cluster.exec(`CREATE DATABASE "${database}"`);
    await cluster.close();
}

const db = await PGlite.create(dataDir, { database });
const server = new PGLiteSocketServer({
    db,
    host,
    port,
    maxConnections: 20,
});
await server.start();
console.log(`PGLite listening on ${host}:${port}, database ${database}`);

if (process.env.PGLITE_ONLY === "1") {
    await new Promise(() => {});
}

const child = spawn("bun", ["run", "dev:apps"], {
    cwd: root,
    stdio: "inherit",
    env: process.env,
});

let stopping = false;

async function stop(code: number): Promise<void> {
    if (stopping) {
        return;
    }
    stopping = true;
    if (child.exitCode === null && !child.killed) {
        child.kill("SIGTERM");
    }
    await server.stop();
    await db.close();
    process.exit(code);
}

child.on("exit", (code) => {
    void stop(code ?? 0);
});

process.on("SIGINT", () => {
    void stop(0);
});
process.on("SIGTERM", () => {
    void stop(0);
});
