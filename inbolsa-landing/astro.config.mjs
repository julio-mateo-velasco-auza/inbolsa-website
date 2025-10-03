import { defineConfig } from 'astro/config';

export default defineConfig({
  // Para poder usar Astro.request.headers en SSR
  output: 'server',

  // Evita errores por dynamic imports del Dev Toolbar durante redirects
  devToolbar: { enabled: false },

  server: { host: true, port: 4321 },

  vite: {
    server: {
      // API PHP (docker php-apache en :8088)
      proxy: {
        '/api': 'http://localhost:8088',
      },
    },
  },
});
