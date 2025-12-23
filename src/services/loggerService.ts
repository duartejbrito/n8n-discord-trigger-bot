import { blue, magenta, red, yellow } from "colors/safe";

export enum LogType {
  INFO,
  WARN,
  ERROR,
  DEBUG,
}

export interface ILoggerService {
  info(message: string, details?: Record<string, unknown>): void;
  warn(message: string, details?: Record<string, unknown>): void;
  debug(message: string, details?: Record<string, unknown>): void;
  error(error: Error | string, details?: Record<string, unknown>): void;
}

export class LoggerService implements ILoggerService {
  private static instance: ILoggerService;

  private constructor() {
    // Private constructor for singleton
  }

  static getInstance(): ILoggerService {
    if (!LoggerService.instance) {
      LoggerService.instance = new LoggerService();
    }
    return LoggerService.instance;
  }

  private log(
    message: string,
    type: LogType = LogType.INFO,
    args: Record<string, any> = {}
  ): void {
    const now = new Date().toISOString();
    let colorSafe: (str: string) => string;

    switch (type) {
      case LogType.INFO:
        colorSafe = blue;
        break;
      case LogType.WARN:
        colorSafe = yellow;
        break;
      case LogType.ERROR:
        colorSafe = red;
        break;
      case LogType.DEBUG:
        colorSafe = magenta;
        break;
    }

    let logMessage = `${now}: ${colorSafe(`[${LogType[type]}]`)} ${message}`;
    if (Object.keys(args).length > 0) {
      logMessage += ` ${yellow(JSON.stringify(args))}`;
    }

    console.log(logMessage);
  }

  info(message: string, details: Record<string, any> = {}): void {
    this.log(message, LogType.INFO, details);
  }

  warn(message: string, details: Record<string, any> = {}): void {
    this.log(message, LogType.WARN, details);
  }

  debug(message: string, details: Record<string, any> = {}): void {
    this.log(message, LogType.DEBUG, details);
  }

  error(error: Error | string, details: Record<string, any> = {}): void {
    const message = error instanceof Error ? error.message : error;
    this.log(message, LogType.ERROR, details);
  }
}
