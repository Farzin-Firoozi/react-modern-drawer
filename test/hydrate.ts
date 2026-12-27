import React from 'react'
import ReactDOM from 'react-dom'
import type { ReactElement } from 'react'
import type { HydrationOptions } from 'react-dom/client'

// React 17 has no `react-dom/client`, and React 19 no `ReactDOM.hydrate`.
const isLegacy = parseInt(React.version, 10) < 18
const CLIENT = 'react-dom/client'
const client: typeof import('react-dom/client') | undefined = isLegacy
    ? undefined
    : await import(/* @vite-ignore */ CLIENT)

type LegacyReactDOM = { hydrate(ui: ReactElement, host: Element): void }

export const hydrate = (
    host: Element,
    ui: ReactElement,
    options?: HydrationOptions,
): void => {
    if (client) client.hydrateRoot(host, ui, options)
    else (ReactDOM as unknown as LegacyReactDOM).hydrate(ui, host)
}
