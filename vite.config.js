import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import svgLoader from 'vite-svg-loader';

// https://vite.dev/config/
export default defineConfig({
  base: '/cocktail/',
  plugins: [
    vue(),
    svgLoader({
      defaultImport: 'component',
      svgoConfig: {
        plugins: [
          {
            name: 'removeViewBox',
            active: false,
          },
          {
            name: 'removeAttrs',
            params: {
              attrs: ['fill'],
            },
          },
        ],
      },
    }),
  ],
  server: {
    proxy: {
      '/cocktail/api': 'http://127.0.0.1:3000',
    },
  },
});
