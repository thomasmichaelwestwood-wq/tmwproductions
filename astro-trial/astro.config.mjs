import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tmwproductions.co.uk',
  // Keep addresses exactly as they are now: /venues/beedles-lake.html
  build: { format: 'file' },
});
