import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site from /<repo-name>/ (repository: "CapitalLens", case-sensitive).
// Local development is served from the root, so http://localhost:5173/ just works.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/CapitalLens/' : '/',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
}));
