import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const fromRoot = (path: string) =>
    fileURLToPath(new URL(`../${path}`, import.meta.url))

export default defineConfig({
    root: fileURLToPath(new URL('.', import.meta.url)),
    // Relative, because GitHub Pages serves the demo from a subfolder.
    base: './',
    build: { outDir: 'build' },
    resolve: {
        // Use the source, so changes to the package show up right away.
        alias: [
            {
                find: 'react-modern-drawer/dist/index.css',
                replacement: fromRoot('src/styles.css'),
            },
            {
                find: /^react-modern-drawer$/,
                replacement: fromRoot('src/index.tsx'),
            },
        ],
    },
})
