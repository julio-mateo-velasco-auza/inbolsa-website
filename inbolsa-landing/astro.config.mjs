import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [tailwind()],
  output: 'static' // NO BORRAR POR O CAMBIAR POR NADA DEL MUNDO
});
