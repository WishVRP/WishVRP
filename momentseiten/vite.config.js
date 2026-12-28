import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [laravel({
        input: ['resources/css/marketing.css', 'resources/css/app.css', 'resources/css/seite.css', 'resources/css/schriften-vorlagen.css',
            'resources/js/marketing.js', 'resources/js/editor.js', 'resources/js/gast.js', 'resources/js/wand.js', 'resources/js/werkzeuge.js', 'resources/js/konto.js'],
        refresh: true,
    })],
    build: { assetsInlineLimit: 0 },
});
