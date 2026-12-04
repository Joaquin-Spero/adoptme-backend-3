import winston from 'winston';

const prodLevels = {
  error: 0,
  http: 1,
};

const consoleFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.printf(({ level, message, timestamp }) => `${timestamp} [${level}] ${message}`),
);

export const devLogger = winston.createLogger({
  level: 'debug',
  format: consoleFormat,
  transports: [
    new winston.transports.Console({ level: 'debug' }),
    new winston.transports.File({ level: 'error', filename: 'errors.log' }),
  ],
});

export const testLogger = winston.createLogger({
  level: 'debug',
  format: consoleFormat,
  transports: [
    new winston.transports.Console({ level: 'debug' }),
    new winston.transports.File({ level: 'error', filename: 'errors.log' }),
  ],
});

export const prodLogger = winston.createLogger({
  levels: prodLevels,
  format: consoleFormat,
  transports: [new winston.transports.Console({ level: 'http' })],
});
