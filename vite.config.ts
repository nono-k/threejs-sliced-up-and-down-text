import path from 'node:path';
import { defineConfig } from 'vite';
import glsl from 'vite-plugin-glsl';

export default defineConfig({
  base: '/threejs-sliced-up-and-down-text/',
  root: 'src/',
  publicDir: '../public/',
  plugins: [glsl()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
