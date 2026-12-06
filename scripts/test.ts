import { spawn } from 'node:child_process';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const db = await PGlite.create();
const server = new PGLiteSocketServer({ db, host: '127.0.0.1', port: 55432, maxConnections: 20 });
try {
    await server.start();
} catch (error) {
    await db.close();
    throw error;
}

const child = spawn('cargo', ['test', ...process.argv.slice(2), '--', '--test-threads=1'], {
    stdio: 'inherit',
    env: { ...process.env, HAWSE_TEST_SERVER: '127.0.0.1:55432' },
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => child.kill(signal));
}

const code = await new Promise<number>((resolve) => {
    child.once('error', (error) => {
        console.error(error);
        resolve(1);
    });
    child.once('exit', (status, signal) => resolve(status ?? (signal ? 1 : 0)));
});
await server.stop();
await db.close();
process.exitCode = code;
