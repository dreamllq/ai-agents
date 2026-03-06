import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import { Logger, createLogger } from '../src/utils/logger';

describe('Logger', () => {
  let originalStderr: typeof console.error;
  let capturedOutput: string[];

  beforeEach(() => {
    capturedOutput = [];
    originalStderr = console.error;
    console.error = (...args: any[]) => {
      capturedOutput.push(args.join(' '));
    };
  });

  afterEach(() => {
    console.error = originalStderr;
  });

  describe('log levels', () => {
    test('debug level outputs debug messages', () => {
      const logger = new Logger({ logLevel: 'debug' });
      logger.debug('test debug message');
      
      expect(capturedOutput.length).toBe(1);
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.level).toBe('debug');
      expect(entry.message).toBe('test debug message');
    });

    test('info level outputs info messages', () => {
      const logger = new Logger({ logLevel: 'info' });
      logger.info('test info message');
      
      expect(capturedOutput.length).toBe(1);
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.level).toBe('info');
      expect(entry.message).toBe('test info message');
    });

    test('warn level outputs warn messages', () => {
      const logger = new Logger({ logLevel: 'warn' });
      logger.warn('test warn message');
      
      expect(capturedOutput.length).toBe(1);
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.level).toBe('warn');
      expect(entry.message).toBe('test warn message');
    });

    test('error level outputs error messages', () => {
      const logger = new Logger({ logLevel: 'error' });
      logger.error('test error message');
      
      expect(capturedOutput.length).toBe(1);
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.level).toBe('error');
      expect(entry.message).toBe('test error message');
    });
  });

  describe('log level filtering', () => {
    test('error level filters out debug, info, and warn', () => {
      const logger = new Logger({ logLevel: 'error' });
      
      logger.debug('debug message');
      logger.info('info message');
      logger.warn('warn message');
      logger.error('error message');
      
      expect(capturedOutput.length).toBe(1);
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.level).toBe('error');
    });

    test('warn level filters out debug and info', () => {
      const logger = new Logger({ logLevel: 'warn' });
      
      logger.debug('debug message');
      logger.info('info message');
      logger.warn('warn message');
      logger.error('error message');
      
      expect(capturedOutput.length).toBe(2);
      expect(JSON.parse(capturedOutput[0]).level).toBe('warn');
      expect(JSON.parse(capturedOutput[1]).level).toBe('error');
    });

    test('info level filters out debug', () => {
      const logger = new Logger({ logLevel: 'info' });
      
      logger.debug('debug message');
      logger.info('info message');
      
      expect(capturedOutput.length).toBe(1);
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.level).toBe('info');
    });

    test('debug level outputs all levels', () => {
      const logger = new Logger({ logLevel: 'debug' });
      
      logger.debug('debug message');
      logger.info('info message');
      logger.warn('warn message');
      logger.error('error message');
      
      expect(capturedOutput.length).toBe(4);
    });
  });

  describe('request ID tracking', () => {
    test('generates a request ID if not provided', () => {
      const logger = new Logger();
      logger.info('test message');
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.requestId).toBeDefined();
      expect(entry.requestId).toMatch(/^req_\d+_[a-z0-9]+$/);
    });

    test('uses provided request ID', () => {
      const logger = new Logger({ requestId: 'custom-request-id' });
      logger.info('test message');
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.requestId).toBe('custom-request-id');
    });

    test('setRequestId updates request ID', () => {
      const logger = new Logger();
      logger.setRequestId('new-request-id');
      logger.info('test message');
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.requestId).toBe('new-request-id');
    });

    test('getRequestId returns current request ID', () => {
      const logger = new Logger({ requestId: 'test-id' });
      expect(logger.getRequestId()).toBe('test-id');
    });

    test('request ID is consistent across multiple log messages', () => {
      const logger = new Logger({ requestId: 'consistent-id' });
      
      logger.info('message 1');
      logger.warn('message 2');
      logger.error('message 3');
      
      const entries = capturedOutput.map(output => JSON.parse(output));
      expect(entries[0].requestId).toBe('consistent-id');
      expect(entries[1].requestId).toBe('consistent-id');
      expect(entries[2].requestId).toBe('consistent-id');
    });
  });

  describe('sensitive data redaction', () => {
    test('redacts api_key', () => {
      const logger = new Logger({ logLevel: 'info' });
      logger.info('test message', { api_key: 'secret123' });
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.metadata.api_key).toBe('[REDACTED]');
    });

    test('redacts apiKey', () => {
      const logger = new Logger({ logLevel: 'info' });
      logger.info('test message', { apiKey: 'secret123' });
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.metadata.apiKey).toBe('[REDACTED]');
    });

    test('redacts API_KEY', () => {
      const logger = new Logger({ logLevel: 'info' });
      logger.info('test message', { API_KEY: 'secret123' });
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.metadata.API_KEY).toBe('[REDACTED]');
    });

    test('redacts password', () => {
      const logger = new Logger({ logLevel: 'info' });
      logger.info('test message', { password: 'secret123' });
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.metadata.password).toBe('[REDACTED]');
    });

    test('redacts token', () => {
      const logger = new Logger({ logLevel: 'info' });
      logger.info('test message', { token: 'secret123' });
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.metadata.token).toBe('[REDACTED]');
    });

    test('redacts secret', () => {
      const logger = new Logger({ logLevel: 'info' });
      logger.info('test message', { secret: 'secret123' });
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.metadata.secret).toBe('[REDACTED]');
    });

    test('redacts credential', () => {
      const logger = new Logger({ logLevel: 'info' });
      logger.info('test message', { credential: 'secret123' });
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.metadata.credential).toBe('[REDACTED]');
    });

    test('redacts nested sensitive data', () => {
      const logger = new Logger({ logLevel: 'info' });
      logger.info('test message', { 
        user: 'john',
        config: {
          api_key: 'secret123',
          password: 'pass456'
        }
      });
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.metadata.user).toBe('john');
      expect(entry.metadata.config.api_key).toBe('[REDACTED]');
      expect(entry.metadata.config.password).toBe('[REDACTED]');
    });

    test('does not redact non-sensitive data', () => {
      const logger = new Logger({ logLevel: 'info' });
      logger.info('test message', { 
        username: 'john',
        email: 'john@example.com',
        count: 42
      });
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.metadata.username).toBe('john');
      expect(entry.metadata.email).toBe('john@example.com');
      expect(entry.metadata.count).toBe(42);
    });
  });

  describe('JSON output format', () => {
    test('output is valid JSON', () => {
      const logger = new Logger({ logLevel: 'info' });
      logger.info('test message');
      
      expect(() => JSON.parse(capturedOutput[0])).not.toThrow();
    });

    test('output includes all required fields', () => {
      const logger = new Logger({ requestId: 'test-123', logLevel: 'info' });
      logger.info('test message', { extra: 'data' });
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.timestamp).toBeDefined();
      expect(entry.level).toBe('info');
      expect(entry.message).toBe('test message');
      expect(entry.requestId).toBe('test-123');
      expect(entry.metadata).toEqual({ extra: 'data' });
    });

    test('timestamp is valid ISO 8601', () => {
      const logger = new Logger({ logLevel: 'info' });
      logger.info('test message');
      
      const entry = JSON.parse(capturedOutput[0]);
      const timestamp = new Date(entry.timestamp);
      expect(timestamp).toBeInstanceOf(Date);
      expect(timestamp.getTime()).not.toBeNaN();
    });
  });

  describe('createLogger factory function', () => {
    test('creates a logger with default options', () => {
      const logger = createLogger();
      logger.info('test message');
      
      expect(capturedOutput.length).toBe(1);
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.requestId).toBeDefined();
    });

    test('creates a logger with custom options', () => {
      const logger = createLogger({ requestId: 'factory-id', logLevel: 'warn' });
      logger.info('should be filtered');
      logger.warn('should appear');
      
      expect(capturedOutput.length).toBe(1);
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.requestId).toBe('factory-id');
      expect(entry.level).toBe('warn');
    });
  });

  describe('child logger', () => {
    test('child logger inherits request ID', () => {
      const logger = new Logger({ requestId: 'parent-id' });
      const child = logger.child({ service: 'test-service' });
      
      child.info('child message');
      
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.requestId).toBe('parent-id');
    });

    test('child logger adds context to all messages', () => {
      const logger = new Logger({ logLevel: 'info' });
      const child = logger.child({ service: 'test-service', version: '1.0' });
      
      child.info('message 1');
      child.warn('message 2', { extra: 'data' });
      
      const entry1 = JSON.parse(capturedOutput[0]);
      const entry2 = JSON.parse(capturedOutput[1]);
      
      expect(entry1.metadata.service).toBe('test-service');
      expect(entry1.metadata.version).toBe('1.0');
      expect(entry2.metadata.service).toBe('test-service');
      expect(entry2.metadata.version).toBe('1.0');
      expect(entry2.metadata.extra).toBe('data');
    });
  });

  describe('setLogLevel', () => {
    test('dynamically changes log level', () => {
      const logger = new Logger({ logLevel: 'error' });
      
      logger.info('should be filtered');
      expect(capturedOutput.length).toBe(0);
      
      logger.setLogLevel('info');
      logger.info('should appear now');
      
      expect(capturedOutput.length).toBe(1);
      const entry = JSON.parse(capturedOutput[0]);
      expect(entry.message).toBe('should appear now');
    });
  });
});
