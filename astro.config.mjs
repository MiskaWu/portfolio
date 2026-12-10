// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// 網域還沒定：確定後在這裡加上 site: 'https://…'，canonical 與 og:url 才有絕對網址可用。
export default defineConfig({
  output: 'static',
  build: { format: 'directory' },
  vite: { plugins: [tailwindcss()] },
});
