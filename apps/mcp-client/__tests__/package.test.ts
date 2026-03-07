import { describe, test, expect } from 'bun:test';
import { existsSync } from 'fs';
import { join } from 'path';

describe('Package Structure', () => {
  const packageDir = join(import.meta.dir, '..');

  test('package.json exists', () => {
    expect(existsSync(join(packageDir, 'package.json'))).toBe(true);
  });

  test('tsconfig.json exists', () => {
    expect(existsSync(join(packageDir, 'tsconfig.json'))).toBe(true);
  });

  test('.env.example exists', () => {
    expect(existsSync(join(packageDir, '.env.example'))).toBe(true);
  });

  test('src/index.ts exists', () => {
    expect(existsSync(join(packageDir, 'src', 'index.ts'))).toBe(true);
  });

  test('__tests__ directory exists', () => {
    expect(existsSync(join(packageDir, '__tests__'))).toBe(true);
  });
});
