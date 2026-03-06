/**
 * Structured JSON logger with log levels and request ID tracking
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';
type Metadata = Record<string, any>;

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  requestId: string;
  metadata?: Metadata;
}

const SENSITIVE_PATTERNS = [
  /api[_-]?key/i,
  /password/i,
  /secret/i,
  /token/i,
  /credential/i,
  /auth[_-]?key/i,
  /private[_-]?key/i,
];

function redactSensitiveData(data: any): any {
  if (typeof data !== 'object' || data === null) {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map(item => redactSensitiveData(item));
  }

  const redacted: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    const isSensitive = SENSITIVE_PATTERNS.some(pattern => pattern.test(key));
    
    if (isSensitive) {
      redacted[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      redacted[key] = redactSensitiveData(value);
    } else {
      redacted[key] = value;
    }
  }
  
  return redacted;
}

function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Logger class for structured JSON logging to stderr
 */
export class Logger {
  private requestId: string;
  private logLevel: LogLevel;
  private levelPriority: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
  };

  constructor(options?: { requestId?: string; logLevel?: LogLevel }) {
    this.requestId = options?.requestId || generateRequestId();
    this.logLevel = options?.logLevel || 'info';
  }

  /**
   * Set or get the request ID
   */
  setRequestId(requestId: string): void {
    this.requestId = requestId;
  }

  getRequestId(): string {
    return this.requestId;
  }

  /**
   * Set the log level
   */
  setLogLevel(level: LogLevel): void {
    this.logLevel = level;
  }

  private shouldLog(level: LogLevel): boolean {
    return this.levelPriority[level] >= this.levelPriority[this.logLevel];
  }

  private log(level: LogLevel, message: string, metadata?: Metadata): void {
    if (!this.shouldLog(level)) {
      return;
    }

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      requestId: this.requestId,
    };

    if (metadata) {
      entry.metadata = redactSensitiveData(metadata);
    }

    console.error(JSON.stringify(entry));
  }

  /**
   * Log a debug message
   */
  debug(message: string, metadata?: Metadata): void {
    this.log('debug', message, metadata);
  }

  /**
   * Log an info message
   */
  info(message: string, metadata?: Metadata): void {
    this.log('info', message, metadata);
  }

  /**
   * Log a warning message
   */
  warn(message: string, metadata?: Metadata): void {
    this.log('warn', message, metadata);
  }

  /**
   * Log an error message
   */
  error(message: string, metadata?: Metadata): void {
    this.log('error', message, metadata);
  }

  /**
   * Create a child logger with the same request ID but different metadata context
   */
  child(context?: Metadata): ChildLogger {
    return new ChildLogger(this, context);
  }
}

/**
 * Child logger that adds context to all log messages
 */
export class ChildLogger {
  constructor(
    private parent: Logger,
    private context?: Metadata
  ) {}

  debug(message: string, metadata?: Metadata): void {
    this.parent.debug(message, { ...this.context, ...metadata });
  }

  info(message: string, metadata?: Metadata): void {
    this.parent.info(message, { ...this.context, ...metadata });
  }

  warn(message: string, metadata?: Metadata): void {
    this.parent.warn(message, { ...this.context, ...metadata });
  }

  error(message: string, metadata?: Metadata): void {
    this.parent.error(message, { ...this.context, ...metadata });
  }
}

/**
 * Create a new logger instance
 */
export function createLogger(options?: { requestId?: string; logLevel?: LogLevel }): Logger {
  return new Logger(options);
}
