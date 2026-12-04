import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { environment } from '../../src/config/config.js';

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

let serverProcess;

export const baseUrl = `http://localhost:${environment.PORT}`;

export const startServer = () => {
  return new Promise((resolve, reject) => {
    serverProcess = spawn(process.execPath, ['src/app.js'], {
      cwd: rootDir,
      env: {
        ...process.env,
        NODE_ENV: 'test',
        MODE: 'test',
      },
    });

    let output = '';

    const timer = setTimeout(() => {
      reject(new Error(`El servidor no inicio a tiempo. Salida:\n${output}`));
    }, 15000);

    serverProcess.stdout.on('data', (chunk) => {
      output += chunk.toString();

      if (output.includes('Listening on')) {
        clearTimeout(timer);
        resolve();
      }
    });

    serverProcess.stderr.on('data', (chunk) => {
      output += chunk.toString();
    });

    serverProcess.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });

    serverProcess.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`El servidor termino con codigo ${code}. Salida:\n${output}`));
    });
  });
};

export const stopServer = () => {
  return new Promise((resolve) => {
    if (!serverProcess || serverProcess.exitCode !== null) return resolve();

    serverProcess.removeAllListeners('exit');
    serverProcess.once('exit', resolve);
    serverProcess.kill('SIGTERM');
  });
};

export const mochaHooks = {
  beforeAll: async function () {
    this.timeout(20000);
    await startServer();
  },
  afterAll: async function () {
    await stopServer();
  },
};
