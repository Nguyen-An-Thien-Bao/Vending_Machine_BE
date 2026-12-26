import type { Request } from 'express';
import type { Params } from 'nestjs-pino';
import { multistream } from 'pino';
import type { ReqId } from 'pino-http';

// Import nanoid using require to handle ESM module compatibility
const nanoidModule = require('nanoid');
const nanoid = nanoidModule.nanoid || nanoidModule.default || nanoidModule;

// Check if we're in development and pino-pretty is available
const isDevelopment = process.env.NODE_ENV !== 'production';
let usePretty = false;

if (isDevelopment) {
  try {
    require.resolve('pino-pretty');
    usePretty = true;
  } catch {
    // pino-pretty not available, use default transport
    usePretty = false;
  }
}

export const loggerOptions: Params = {
  pinoHttp: {
    genReqId: (req: Request): ReqId => req.header('X-Request-Id') ?? nanoid(),
    level: isDevelopment ? 'debug' : 'info',
    autoLogging: true,
    transport: usePretty
      ? {
          target: 'pino-pretty',
          options: { colorize: true, singleLine: true, sync: true },
        }
      : undefined,
    stream: multistream(
      [
        { level: 'debug', stream: process.stdout },
        { level: 'error', stream: process.stderr },
        { level: 'fatal', stream: process.stderr },
      ],
      { dedupe: true },
    ),
  },
};