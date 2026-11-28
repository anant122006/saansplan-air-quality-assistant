import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  },
  build: {
    // Minify with esbuild (fastest, built-in)
    minify: 'esbuild',
    // Enable source maps for production debugging
    sourcemap: false,
    // Increase chunk size warning threshold
    chunkSizeWarningLimit: 600,
    // Target modern browsers for smaller output
    target: 'es2020',
    rollupOptions: {
      output: {
        // Optimal chunk splitting for best caching behaviour
        manualChunks: (id) => {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'icons';
          }
          if (id.includes('node_modules/')) {
            return 'vendor';
          }
        },
        // Content-hash based filenames for immutable caching
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      },
      // Eliminate dead code from dependencies
      treeshake: {
        moduleSideEffects: false,
        propertyReadSideEffects: false
      }
    }
  },
  // Optimize dependency pre-bundling
  optimizeDeps: {
    include: ['react', 'react-dom', 'lucide-react', 'clsx', 'tailwind-merge']
  },
  esbuild: {
    // Drop console and debugger statements from production build
    drop: ['debugger'],
    // Mangle private class field names for smaller output
    minifyIdentifiers: true,
    minifySyntax: true
  }
});
