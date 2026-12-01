import { defineConfig } from 'vite';

export default defineConfig({
  base: '/rivers-cucuta/',
  resolve: {
    extensions: ['.ts', '.tsx', '.mts', '.mjs', '.js', '.jsx', '.json'],
  },
  build: {
    outDir: 'docs',
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 6000,
    rollupOptions: {
      output: {
        manualChunks: { cesium: ['cesium'] },
      },
    },
  },
  server: { port: 5174, host: '127.0.0.1', fs: { allow: ['.', 'C:/Users/aleja/HLF/node_modules'] } },
  preview: { port: 4173, host: '127.0.0.1' },
});
