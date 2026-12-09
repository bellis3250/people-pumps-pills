import { defineConfig } from 'vite';

/* Output is deliberately stable: dist/app.js + dist/app.css are what the Eloqua page references.
   Large binaries (HDRI, models, decoders) sit beside them and resolve relative to app.js. */
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    target: 'es2020',
    assetsInlineLimit: 0,
    cssCodeSplit: false,
    rollupOptions: {
      input: 'index.html',
      output: {
        entryFileNames: 'app.js',
        inlineDynamicImports: true,
        assetFileNames: (a) => (a.name && a.name.endsWith('.css') ? 'app.css' : 'assets/[name]-[hash][extname]')
      }
    }
  }
});
