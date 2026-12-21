import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/recharts') || id.includes('node_modules/d3-')) return 'charts';
          if (id.includes('node_modules/pdfjs-dist')) return 'pdf-engine';
          if (id.includes('node_modules/html2canvas')) return 'canvas-renderer';
          if (id.includes('node_modules/jspdf')) return 'pdf-report';
          if (id.includes('node_modules/lucide-react')) return 'icons';
          if (id.includes('node_modules/react')) return 'react-vendor';
        }
      }
    }
  }
});
