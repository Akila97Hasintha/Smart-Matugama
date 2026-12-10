import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

const serverProc = spawn(process.execPath, ['server/index.js'], { stdio: 'inherit' });
const clientProc = spawn(npmCmd, ['run', 'dev'], { stdio: 'inherit', shell: isWin });

const shutdown = () => {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
serverProc.on('exit', (code) => {
  if (code) {
    clientProc.kill();
    process.exit(code);
  }
});
clientProc.on('exit', (code) => {
  serverProc.kill();
  process.exit(code || 0);
});
