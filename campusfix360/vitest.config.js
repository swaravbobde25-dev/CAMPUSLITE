import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    include: ['src/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['src/lib/priority.js', 'src/components/CampusHeatmapSVG.jsx', 'src/components/DuplicateModal.jsx', 'src/pages/AuthPage.jsx'],
    },
  },
});
