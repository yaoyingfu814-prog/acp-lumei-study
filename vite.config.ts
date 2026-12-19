import fs from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  root: fs.realpathSync(process.cwd()),
  base: './',
  plugins: [react(), tailwindcss()],
});
