// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  build: {
    // Todo lo compilado queda bajo /rumboa/ para copiarlo tal cual al tema de WordPress
    assets: 'rumboa/assets',
    inlineStylesheets: 'never',
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
