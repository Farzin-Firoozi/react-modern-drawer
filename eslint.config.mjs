import globals from 'globals'
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import react from 'eslint-plugin-react'

export default [
    { ignores: ['**/build/', '**/dist/', '**/node_modules/'] },
    { languageOptions: { globals: globals.browser } },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    react.configs.flat.recommended,
    { settings: { react: { version: 'detect' } } },
]
