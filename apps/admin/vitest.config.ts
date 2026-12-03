import { defineConfig } from 'vitest/config';

// Unit tests run without the Start plugin, which only matters for the app build.
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/tests/setup.ts',
    include: ['src/**/*.test.?(c|m)[jt]s?(x)'],
  },
});
