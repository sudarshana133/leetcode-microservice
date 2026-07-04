import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { spawn } from 'child_process';
import { randomUUID } from 'crypto';
import { LANGUAGE_CONFIG } from './config/language.config';
import { Language } from 'apps/submission-service/generated/prisma';

@Injectable()
export class SandboxService {
  async exectueCode(code: string, language: Language) {
    const executionId = randomUUID();
    const config = LANGUAGE_CONFIG[language];
    const tempDir = path.join('/tmp/leetcode-sandbox', executionId);

    await fs.mkdir(tempDir, { recursive: true });

    const filePath = path.join(tempDir, config.fileName);

    await fs.writeFile(filePath, code, 'utf-8');

    try {
      const result = await new Promise<{
        stdout: string;
        stderr: string;
        exitCode: number;
      }>((resolve, reject) => {
        let isSettled = false;

        const containerName = `sandbox-${executionId}`;
        const MAX_OUTPUT_SIZE = 1024 * 1024;

        const dockerProcess = spawn('docker', [
          'run',
          '--rm',
          '-v',
          `${tempDir}:/app`,
          '--memory',
          '128m',
          '--cpus',
          '0.5',
          '--name',
          containerName,
          '-w',
          '/app',
          config.image,
          ...config.runCommand,
        ]);

        // timeout
        const timeout = setTimeout(() => {
          if (isSettled) return;

          isSettled = true;

          spawn('docker', ['kill', containerName]);

          reject(new Error('Execution timed out'));
        }, 5000);

        let stdout = '';
        let stderr = '';

        dockerProcess.stdout.on('data', (data) => {
          if (stdout.length > MAX_OUTPUT_SIZE) {
            if (isSettled) return;

            isSettled = true;

            spawn('docker', ['kill', containerName]);

            reject(new Error('Output limit exceeded'));
            return;
          }

          stdout += data.toString();
        });

        dockerProcess.stderr.on('data', (data) => {
          stderr += data.toString();
        });

        dockerProcess.on('close', (exitCode) => {
          if (isSettled) return;

          isSettled = true;

          clearTimeout(timeout);

          resolve({
            stdout,
            stderr,
            exitCode: exitCode ?? 0,
          });
        });

        dockerProcess.on('error', (error) => {
          clearTimeout(timeout);

          reject(error);
        });
      });

      return result;
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  }
}
