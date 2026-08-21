import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { spawn } from 'child_process';
import { randomUUID } from 'crypto';
import { LANGUAGE_CONFIG } from './config/language.config';
import { Language } from 'apps/submission-service/generated/prisma';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

@Injectable()
export class SandboxService {
  constructor(
    @InjectPinoLogger(SandboxService.name)
    private readonly logger: PinoLogger,
  ) {}

  async exectueCode(code: string, language: Language, requestId: string) {
    const executionId = randomUUID();
    const config = LANGUAGE_CONFIG[language];
    const tempDir = path.join('/tmp/leetcode-sandbox', executionId);
    const logContext = { requestId, executionId, language };

    this.logger.info(
      {
        ...logContext,
        tempDir,
        fileName: config.fileName,
      },
      'sandbox execution started',
    );

    await fs.mkdir(tempDir, { recursive: true });

    const filePath = path.join(tempDir, config.fileName);

    this.logger.debug(
      {
        ...logContext,
        filePath,
      },
      'sandbox source file path prepared',
    );

    await fs.writeFile(filePath, code, 'utf-8');

    this.logger.debug(
      {
        ...logContext,
        filePath,
      },
      'sandbox source file written',
    );

    try {
      const result = await new Promise<{
        stdout: string;
        stderr: string;
        exitCode: number;
      }>((resolve, reject) => {
        let isSettled = false;

        const containerName = `sandbox-${executionId}`;
        const MAX_OUTPUT_SIZE = 1024 * 1024;

        this.logger.debug(
          {
            ...logContext,
            containerName,
            image: config.image,
            runCommand: config.runCommand,
            memory: '128m',
            cpus: '0.5',
            maxOutputSize: MAX_OUTPUT_SIZE,
          },
          'sandbox docker process starting',
        );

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
          this.logger.debug(
            {
              ...logContext,
              containerName,
              stdoutChunkBytes: data.length,
              stdoutBytes: stdout.length,
            },
            'sandbox stdout chunk received',
          );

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

          stdout += data.toString();
        });

        dockerProcess.stderr.on('data', (data) => {
          this.logger.debug(
            {
              ...logContext,
              containerName,
              stderrChunkBytes: data.length,
              stderrBytes: stderr.length,
            },
            'sandbox stderr chunk received',
          );

          stderr += data.toString();
        });

        dockerProcess.on('close', (exitCode) => {
          if (isSettled) return;

          isSettled = true;

          clearTimeout(timeout);

          this.logger.info(
            {
              ...logContext,
              containerName,
              exitCode: exitCode ?? 0,
              stdoutBytes: stdout,
              stderrBytes: stderr,
            },
            'sandbox docker process closed',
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
      this.logger.debug(logContext, 'sandbox cleanup started');
      await fs.rm(tempDir, { recursive: true, force: true });
      this.logger.debug(logContext, 'sandbox cleanup finished');
    }
  }
}
