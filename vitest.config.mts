import { defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        environment: 'jsdom',
        include: ['test/**/*.test.tsx'],
        // Load the real stylesheet so visibility can be asserted.
        css: true,
    },
})
