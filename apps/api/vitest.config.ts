import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    // Each file boots its own local workerd (real D1 + R2 through getPlatformProxy).
    testTimeout: 30_000,
    hookTimeout: 60_000,
    pool: 'forks',
  },
});
