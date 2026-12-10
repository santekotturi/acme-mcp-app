import path from 'node:path';
import preact from '@preact/preset-vite';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// One self-contained HTML file: MCP Apps hosts load a card from a sandboxed iframe with no network of its own, so every
// script and style is inlined. Preact instead of React keeps the file small, and its size is what a phone waits on.
export default defineConfig({
  root: import.meta.dirname,
  plugins: [preact(), viteSingleFile()],
  build: {
    outDir: path.join(import.meta.dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: { input: path.join(import.meta.dirname, 'app.html') },
  },
});
