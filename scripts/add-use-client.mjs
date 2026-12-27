// Marks the bundles as client components for React Server Components setups such
// as the Next.js App Router. The bundler drops the directive, so add it here.
import { readFileSync, writeFileSync } from 'node:fs'

for (const name of ['index.js', 'index.modern.js']) {
    const file = new URL(`../dist/${name}`, import.meta.url)
    const code = readFileSync(file, 'utf8')
    if (code.startsWith("'use client'")) continue
    writeFileSync(file, `'use client';\n${code}`)

    // The added line shifts the output down by one; ';' is an empty line.
    const mapFile = new URL(`../dist/${name}.map`, import.meta.url)
    const map = JSON.parse(readFileSync(mapFile, 'utf8'))
    map.mappings = ';' + map.mappings
    writeFileSync(mapFile, JSON.stringify(map))
}
