import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            '/api': 'http://localhost:8000',
            '/thumbnails': 'http://localhost:8000',
        },
    },
    build: {
        outDir: 'dist',
        assetsDir: 'assets',
        chunkSizeWarningLimit: 600,  // hls.js is inherently large and now isolated as its own cached chunk
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (!id.includes('node_modules')) return undefined
                    if (id.includes('hls.js')) return 'vendor-hls'
                    if (id.includes('plyr')) return 'vendor-plyr'
                    if (id.includes('framer-motion')) return 'vendor-motion'
                    if (id.includes('react') || id.includes('react-dom') || id.includes('scheduler')) return 'vendor-react'
                    return 'vendor'
                },
            },
        },
    },
})
