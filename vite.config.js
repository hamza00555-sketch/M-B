import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['icon.svg'],
            manifest: {
                name: 'مرشحات مكة',
                short_name: 'مرشحات',
                description: 'دفتر ذكي لتسجيل المرشحات وتجميع الانطباعات',
                lang: 'ar',
                dir: 'rtl',
                theme_color: '#0f766e',
                background_color: '#f8faf9',
                display: 'standalone',
                orientation: 'portrait',
                start_url: '/',
                icons: [
                    {
                        src: 'icon.svg',
                        sizes: 'any',
                        type: 'image/svg+xml',
                        purpose: 'any maskable'
                    }
                ]
            }
        })
    ]
});
