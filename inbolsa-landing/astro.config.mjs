import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';


export default defineConfig({


  server: {
    host: true,     // equivale a 0.0.0.0
    port: 4321,
  },

  
  vite: {
    server: {
      proxy: {
        '/api': { target: 'http://localhost:8088', changeOrigin: true }
      }
    }
  }


  
});
