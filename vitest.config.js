import { defineConfig } from 'vitest/config';
import { alias } from './vite.config.js';

export default defineConfig({
  resolve: { alias },
  test: {
    root: '.',
    include: ['tests/unit/**/*.test.js', 'tests/content/**/*.test.js'],
    environment: 'node',
  },
});
