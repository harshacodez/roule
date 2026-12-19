import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { defineConfig } from 'vite'
import viteCompression from 'vite-plugin-compression'
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'

// Change to a function to access the 'command' variable (build vs serve)
export default defineConfig(({ command }) => {
  const isDevServe = command === 'serve'
  return {
    plugins: [
      // Enable WDYR's JSX importSource only in dev server.
      // This keeps production unchanged while still letting us trace re-render causes.
      react(
        isDevServe
          ? {
              jsxImportSource: '@welldone-software/why-did-you-render',
            }
          : undefined
      ),
      tailwindcss(),
      ...(command === 'build'
        ? [
            viteCompression({ algorithm: 'brotliCompress', ext: '.br' }),
            viteCompression({ algorithm: 'gzip', ext: '.gz' }),
          ]
        : []),
      ViteImageOptimizer({
        webp: { quality: 75 },
        png: { quality: 75 },
        jpg: { quality: 75 },
      }),
    ],

    // This handles the console log removal
    // It only triggers when command === 'build' (npm run build)
    esbuild: {
      drop: command === 'build' ? ['console', 'debugger'] : [],
    },

    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },

    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            // Core React + Preact DOM renderer
            vendor: ['react', 'react-dom'],
            // Firebase & auth flows
            firebase: [
              'firebase/app',
              'firebase/auth',
              'firebase/firestore',
              'firebase/analytics',
            ],
            // Radix / dialog-heavy UI
            radix: [
              '@radix-ui/react-dialog',
              '@radix-ui/react-popover',
              '@radix-ui/react-tooltip',
              '@radix-ui/react-scroll-area',
              '@radix-ui/react-select',
            ],
            // Motion / animation core
            motion: ['@motionone/dom'],
          },
        },
      },
      minify: 'esbuild',
      target: 'esnext',
    },

    define: {
      'process.env.NODE_ENV': '"production"',
    },

    server: {
      host: true,
      port: 5173,
      strictPort: true,
      allowedHosts: [
        'localhost',
        '127.0.0.1',
      ],
    },
  }
})