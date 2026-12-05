import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],

    resolve: {
      alias: { '@': path.resolve(__dirname, '.') },
    },

    build: {
      // Target modern browsers — smaller output, no need for legacy polyfills
      target: 'es2020',
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            // ── pdfjs: 443 KB, only needed when user uploads a PDF.
            // Because pdfExtractor.ts now uses dynamic import(), Rollup
            // will automatically create a separate chunk for it. We only
            // need this entry to prevent it leaking into vendor-misc.
            if (id.includes('pdfjs-dist')) return 'vendor-pdfjs';

            // ── Firebase: keep the whole SDK together so its internal
            // circular requires resolve correctly, but put app-check and
            // the AI plugin in their own micro-chunks (rarely needed at
            // startup and only downloaded when first called).
            if (id.includes('firebase/app-check') || id.includes('@firebase/app-check')) {
              return 'vendor-fb-appcheck';
            }
            if (id.includes('firebase/ai') || id.includes('@firebase/ai')) {
              return 'vendor-fb-ai';
            }
            if (id.includes('firebase') || id.includes('@firebase')) {
              return 'vendor-firebase';
            }

            // ── Google Generative AI SDK (server-side only in dev, but
            // the Firebase AI adapter imports it on the client too)
            if (id.includes('@google/genai') || id.includes('@google/generative-ai')) {
              return 'vendor-genai';
            }

            // ── React core (must stay together — react + react-dom)
            if (id.includes('/react/') || id.includes('/react-dom/') ||
                id.includes('\\react\\') || id.includes('\\react-dom\\')) {
              return 'vendor-react';
            }

            // ── Lucide icons — large but very compressible
            if (id.includes('lucide-react')) return 'vendor-lucide';

            // ── Everything else in node_modules
            if (id.includes('node_modules')) return 'vendor-misc';
          },
        },
      },
      // The pdf worker is 1.2 MB; that's expected — don't spam the console
      chunkSizeWarningLimit: 1400,
    },

    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
