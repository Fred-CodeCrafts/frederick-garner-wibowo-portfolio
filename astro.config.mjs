// @ts-check
import { defineConfig } from 'astro/config';
import { visualizer } from 'rollup-plugin-visualizer';

// https://astro.build/config
const analyzeBundle = process.env.npm_lifecycle_event === 'analyze';

export default defineConfig({
  site: 'https://frederick-gw.vercel.app',
  vite: {
    plugins: analyzeBundle
      ? [visualizer({
        filename: 'dist/bundle-visualizer.html',
        template: 'treemap',
        gzipSize: true,
        brotliSize: true,
      })]
      : [],
  },
});
