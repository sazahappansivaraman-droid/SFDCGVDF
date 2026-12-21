import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const apiProc = spawn(process.execPath, [path.join(rootDir, 'server', 'index.mjs')], {
  cwd: rootDir,
  stdio: 'inherit',
});

const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
const viteProc = spawn(process.execPath, [viteBin], {
  cwd: rootDir,
  stdio: 'inherit',
});

function shutdown() {
  apiProc.kill();
  viteProc.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
apiProc.on('exit', (code) => {
  if (code && code !== 0) console.error(`[NEXORA API] exited with code ${code}`);
});
viteProc.on('exit', (code) => {
  apiProc.kill();
  process.exit(code ?? 0);
});
