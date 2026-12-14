// Starts the Vite dev server, runs the Cucumber/Selenium suite against it,
// then shuts the server down. Keeps `yarn test` a single, reliable command.
import { spawn } from 'node:child_process';
import path from 'node:path';

const PORT = Number(process.env.E2E_PORT ?? 5173);
const BASE_URL = `http://127.0.0.1:${PORT}/`;
const TIMEOUT_MS = 30_000;

const bin = (name) =>
  path.join('node_modules', '.bin', process.platform === 'win32' ? `${name}.cmd` : name);

const run = (command, args, options = {}) =>
  spawn(command, args, { stdio: 'inherit', shell: process.platform === 'win32', ...options });

async function waitForServer(url) {
  const deadline = Date.now() + TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Server not ready yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Vite did not start at ${url} within ${TIMEOUT_MS}ms`);
}

const server = run(bin('vite'), ['--port', String(PORT), '--strictPort', '--host', '127.0.0.1']);

let shuttingDown = false;
const shutdown = () => {
  if (shuttingDown) return;
  shuttingDown = true;
  if (!server.killed) server.kill('SIGTERM');
};

process.on('exit', shutdown);
process.on('SIGINT', () => {
  shutdown();
  process.exit(130);
});
process.on('SIGTERM', () => {
  shutdown();
  process.exit(143);
});

try {
  await waitForServer(BASE_URL);
  const cucumber = run(bin('cucumber-js'), []);
  const exitCode = await new Promise((resolve) =>
    cucumber.on('exit', (code) => resolve(code ?? 1)),
  );
  process.exitCode = exitCode;
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  shutdown();
}
