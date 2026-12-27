import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import ts from 'typescript'

// Vite cannot go below ES2015, but the package has always shipped ES5, which
// also works in apps that do not transpile their dependencies.
const emitES5 = (): Plugin => ({
    name: 'emit-es5',
    renderChunk(code, chunk) {
        const { outputText, sourceMapText } = ts.transpileModule(code, {
            fileName: chunk.fileName,
            compilerOptions: {
                allowJs: true,
                target: ts.ScriptTarget.ES5,
                module: ts.ModuleKind.ESNext,
                sourceMap: true,
            },
        })
        return {
            code: outputText.replace(/\n?\/\/# sourceMappingURL=.*\s*$/, '\n'),
            map: sourceMapText!,
        }
    },
})

// Builds the package. The demo has its own config in example/.
export default defineConfig({
    publicDir: false,
    plugins: [emitES5()],
    build: {
        // Leaves the rest to emitES5, whose helpers are much smaller.
        target: 'es2018',
        minify: false,
        cssMinify: false,
        sourcemap: true,
        lib: {
            entry: 'src/index.tsx',
            cssFileName: 'index',
        },
        rollupOptions: {
            external: ['react'],
            output: [
                { format: 'es', entryFileNames: 'index.modern.js' },
                {
                    format: 'cjs',
                    entryFileNames: 'index.js',
                    // `require('react-modern-drawer')` is the component itself.
                    exports: 'default',
                },
            ].map((output) => ({
                ...output,
                // Vite's default still rewrites the code, after emitES5 has run.
                minify: false,
                // For React Server Components, such as in the Next.js App Router.
                banner: "'use client';",
            })) as object[],
        },
    },
})
