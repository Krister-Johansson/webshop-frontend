import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The browser calls /graphql on this origin; the dev server passes it on to the gateway.
const proxy = {
  '/graphql': { target: process.env.GATEWAY_URL || 'http://localhost:4000', changeOrigin: true },
};

export default defineConfig({
  // Both apps serve the shared files in packages/ui/public: the favicon and the item photos.
  publicDir: '../../packages/ui/public',
  resolve: {
    tsconfigPaths: true,
  },
  // Fixed ports: the shop on 3000, the admin on 3001.
  server: { port: 3000, strictPort: true, proxy },
  preview: { port: 3000, strictPort: true, proxy },
  plugins: [
    tailwindcss(),
    // SPA mode: the build is static files, with index.html as the shell for every route.
    tanstackStart({ spa: { enabled: true, prerender: { outputPath: '/index.html' } } }),
    // React's plugin must come after the Start plugin.
    viteReact(),
  ],
});
