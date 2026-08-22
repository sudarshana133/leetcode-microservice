import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { spawn } from 'child_process';
import { randomUUID } from 'crypto';
import { LANGUAGE_CONFIG } from './config/language.config';
import { Language } from 'apps/submission-service/generated/prisma';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { AsyncContextService } from '@app/libs/async-context/async-context.service';

@Injectable()
export class SandboxService {
  constructor(
    @InjectPinoLogger(SandboxService.name)
    private readonly logger: PinoLogger,
    private readonly asyncContext: AsyncContextService,
  ) {}

  async executeCode(code: string, language: Language) {
    const executionId = randomUUID();
    const config = LANGUAGE_CONFIG[language];
    const tempDir = path.join('/tmp/leetcode-sandbox', executionId);
    const requestId = this.asyncContext.get('requestId');
    const logContext = { requestId, executionId, language };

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

          this.logger.warn(
            {
              ...logContext,
              containerName,
              timeoutMs: 5000,
            },
            'sandbox execution timed out',
          );

          spawn('docker', ['kill', containerName]);

          reject(new Error('Execution timed out'));
        }, 5000);

        let stdout = '';
        let stderr = '';

        dockerProcess.stdout.on('data', (data) => {
          if (stdout.length > MAX_OUTPUT_SIZE) {
            if (isSettled) return;

            isSettled = true;

            this.logger.warn(
              {
                ...logContext,
                containerName,
                stdoutBytes: stdout.length,
                maxOutputSize: MAX_OUTPUT_SIZE,
              },
              'sandbox output limit exceeded',
            );

            spawn('docker', ['kill', containerName]);

            reject(new Error('Output limit exceeded'));
            return;
          }

          stdout += (data as Buffer | string).toString();
        });

        dockerProcess.stderr.on('data', (data: unknown) => {
          stderr += (data as Buffer | string).toString();
        });

        dockerProcess.on('close', (exitCode) => {
          if (isSettled) return;

          isSettled = true;

          clearTimeout(timeout);

          this.logger.debug(
            {
              ...logContext,
              containerName,
              exitCode: exitCode ?? 0,
              stdoutBytes: stdout.length,
              stderrBytes: stderr.length,
            },
            'sandbox execution finished',
          );

          resolve({
            stdout,
            stderr,
            exitCode: exitCode ?? 0,
          });
        });

        dockerProcess.on('error', (error) => {
          clearTimeout(timeout);

          this.logger.error(
            {
              ...logContext,
              containerName,
              error,
            },
            'sandbox docker process errored',
          );

          reject(error);
        });
      });

      this.logger.info(
        {
          ...logContext,
          stdoutBytes: result.stdout.length,
          stderrBytes: result.stderr.length,
          exitCode: result.exitCode,
        },
        'sandbox execution finished',
      );

      return result;
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  }
}
