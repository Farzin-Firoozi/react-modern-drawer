import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import Drawer from '../src'

afterEach(() => {
    cleanup()
    document.body.style.overflow = ''
})

const press = (key: string, init = {}) =>
    fireEvent.keyDown(document.activeElement || document.body, { key, ...init })

describe('server rendering', () => {
    it('hydrates without a mismatch', async () => {
        const ui = <Drawer open={false} direction='left' />
        const root = document.createElement('div')
        root.innerHTML = renderToString(ui)
        const error = vi.spyOn(console, 'error').mockImplementation(() => {})
        const onRecoverableError = vi.fn()
        await act(async () => {
            hydrateRoot(root, ui, { onRecoverableError })
        })
        expect(error).not.toHaveBeenCalled()
        expect(onRecoverableError).not.toHaveBeenCalled()
        expect(root.firstElementChild!.id).toMatch(/^EZDrawer\w+$/)
        error.mockRestore()
    })
})

describe('several React roots', () => {
    it('closes the drawer whose overlay was clicked', async () => {
        const closed: number[] = []
        const hosts = [0, 1].map((i) => {
            const ui = (
                <Drawer open onClose={() => closed.push(i)} direction='left' />
            )
            const host = document.createElement('div')
            host.innerHTML = renderToString(ui)
            document.body.appendChild(host)
            return { host, ui }
        })
        await act(async () => {
            hosts.forEach(({ host, ui }) => hydrateRoot(host, ui))
        })
        fireEvent.click(hosts[1].host.querySelector('.EZDrawer__overlay')!)
        expect(closed).toEqual([1])
        hosts.forEach(({ host }) => host.remove())
    })
})

describe('class names', () => {
    it('does not add an "undefined" class', () => {
        const { container } = render(<Drawer open direction='left' />)
        expect(container.innerHTML).not.toContain('undefined')
    })
})

describe('lockBackgroundScroll', () => {
    const { style } = document.body
    const ui = (open: boolean, lock = true) => (
        <Drawer open={open} direction='left' lockBackgroundScroll={lock} />
    )

    it('restores the previous overflow on close', () => {
        style.overflow = 'scroll'
        const { rerender } = render(ui(false))
        expect(style.overflow).toBe('scroll')
        rerender(ui(true))
        expect(style.overflow).toBe('hidden')
        rerender(ui(false))
        expect(style.overflow).toBe('scroll')
    })

    it('does not bring back a lock another library has released', () => {
        style.overflow = 'hidden'
        const { rerender } = render(ui(true))
        style.overflow = ''
        rerender(ui(false))
        expect(style.overflow).toBe('')
    })

    it('unlocks when unmounted while open', () => {
        const { unmount } = render(ui(true))
        expect(style.overflow).toBe('hidden')
        unmount()
        expect(style.overflow).toBe('')
    })

    it('reacts to the prop changing while open', () => {
        const { rerender } = render(ui(true, false))
        expect(style.overflow).toBe('')
        rerender(ui(true, true))
        expect(style.overflow).toBe('hidden')
        rerender(ui(true, false))
        expect(style.overflow).toBe('')
    })

    it('stays locked until the last drawer closes', () => {
        const a = render(ui(true))
        const b = render(ui(true))
        a.rerender(ui(false))
        expect(style.overflow).toBe('hidden')
        b.rerender(ui(false))
        expect(style.overflow).toBe('')
    })
})

describe('overlay', () => {
    it('fades instead of toggling display', () => {
        const ui = (open: boolean) => (
            <Drawer open={open} direction='left' duration={200} />
        )
        const { container, rerender } = render(ui(false))
        const overlay =
            container.querySelector<HTMLElement>('.EZDrawer__overlay')!
        expect(overlay.style.opacity).toBe('0')
        expect(overlay.style.transitionDuration).toBe('200ms')
        expect(getComputedStyle(overlay).visibility).toBe('hidden')
        expect(getComputedStyle(overlay).pointerEvents).toBe('none')
        rerender(ui(true))
        expect(overlay.style.opacity).toBe('0.4')
        expect(getComputedStyle(overlay).visibility).toBe('visible')
        expect(getComputedStyle(overlay).pointerEvents).not.toBe('none')
    })
})

describe('closeOnEscape', () => {
    it('calls onClose only while open', () => {
        const onClose = vi.fn()
        const ui = (open: boolean) => (
            <Drawer
                open={open}
                onClose={onClose}
                direction='left'
                closeOnEscape
            />
        )
        const { rerender } = render(ui(false))
        press('Escape')
        expect(onClose).not.toHaveBeenCalled()
        rerender(ui(true))
        press('a')
        expect(onClose).not.toHaveBeenCalled()
        press('Escape')
        expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('leaves Escape to content that handles it', () => {
        const onClose = vi.fn()
        const { getByRole } = render(
            <Drawer open onClose={onClose} direction='left' closeOnEscape>
                <input onKeyDown={(e) => e.preventDefault()} />
            </Drawer>,
        )
        fireEvent.keyDown(getByRole('textbox'), { key: 'Escape' })
        expect(onClose).not.toHaveBeenCalled()
    })

    it('closes nested drawers one at a time, innermost first', () => {
        const App = () => {
            const [outer, setOuter] = React.useState(true)
            const [inner, setInner] = React.useState(true)
            return (
                <Drawer
                    open={outer}
                    onClose={() => setOuter(false)}
                    direction='left'
                    customIdSuffix='-outer'
                    closeOnEscape
                >
                    <Drawer
                        open={inner}
                        onClose={() => setInner(false)}
                        direction='left'
                        customIdSuffix='-inner'
                        closeOnEscape
                    />
                </Drawer>
            )
        }
        render(<App />)
        const isOpen = (name: string) =>
            (
                document.getElementById(
                    'EZDrawer__checkbox-' + name,
                ) as HTMLInputElement
            ).checked
        press('Escape')
        expect([isOpen('outer'), isOpen('inner')]).toEqual([true, false])
        press('Escape')
        expect([isOpen('outer'), isOpen('inner')]).toEqual([false, false])
    })
})

describe('trapFocus', () => {
    const ui = (open: boolean, children?: React.ReactNode) => (
        <>
            <button>out</button>
            <Drawer open={open} direction='left' trapFocus aria-label='Menu'>
                {children}
            </Drawer>
        </>
    )
    const content = (
        <>
            <button>first</button>
            <button disabled>disabled</button>
            <button>last</button>
        </>
    )

    it('is exposed as a labelled modal dialog', () => {
        const { getByRole } = render(ui(true))
        const dialog = getByRole('dialog', { name: 'Menu' })
        expect(dialog.getAttribute('aria-modal')).toBe('true')
    })

    it('moves focus in, wraps it, and gives it back', () => {
        const { getByText, rerender } = render(ui(false, content))
        getByText('out').focus()
        rerender(ui(true, content))
        expect(document.activeElement).toBe(getByText('first'))
        press('Tab', { shiftKey: true })
        expect(document.activeElement).toBe(getByText('last'))
        press('Tab')
        expect(document.activeElement).toBe(getByText('first'))
        rerender(ui(false, content))
        expect(document.activeElement).toBe(getByText('out'))
    })

    it('focuses the drawer itself when nothing inside can be', () => {
        const { getByRole } = render(ui(true, 'text'))
        expect(document.activeElement).toBe(getByRole('dialog'))
        press('Tab')
        expect(document.activeElement).toBe(getByRole('dialog'))
    })

    it('does not steal focus that moved elsewhere before closing', () => {
        const withOther = (open: boolean) => (
            <>
                <input />
                {ui(open, content)}
            </>
        )
        const { getByText, getByRole, rerender } = render(withOther(false))
        getByText('out').focus()
        rerender(withOther(true))
        getByRole('textbox').focus()
        rerender(withOther(false))
        expect(document.activeElement).toBe(getByRole('textbox'))
    })

    it('gives focus back when the content autofocuses', () => {
        const app = (open: boolean) => (
            <>
                <button>out</button>
                {open && (
                    <Drawer open direction='left' trapFocus>
                        <input autoFocus />
                    </Drawer>
                )}
            </>
        )
        const { getByText, getByRole, rerender } = render(app(false))
        getByText('out').focus()
        rerender(app(true))
        expect(document.activeElement).toBe(getByRole('textbox'))
        rerender(app(false))
        expect(document.activeElement).toBe(getByText('out'))
    })

    it('works when turned on while open', () => {
        const onClose = vi.fn()
        const app = (trapFocus: boolean) => (
            <Drawer
                open
                onClose={onClose}
                direction='left'
                closeOnEscape
                trapFocus={trapFocus}
            >
                {content}
            </Drawer>
        )
        const { getByText, rerender } = render(app(false))
        rerender(app(true))
        expect(document.activeElement).toBe(getByText('first'))
        press('Escape')
        expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('skips controls Tab does not stop at', () => {
        const { getByText, getByLabelText } = render(
            ui(
                true,
                <>
                    <fieldset disabled>
                        <button>disabled</button>
                    </fieldset>
                    <button>first</button>
                    <input
                        type='radio'
                        name='r'
                        aria-label='on'
                        defaultChecked
                    />
                    <input type='radio' name='r' aria-label='off' />
                </>,
            ),
        )
        expect(document.activeElement).toBe(getByText('first'))
        press('Tab', { shiftKey: true })
        expect(document.activeElement).toBe(getByLabelText('on'))
    })

    it('wraps around a radio group with nothing checked', () => {
        const { getByText, getByLabelText } = render(
            ui(
                true,
                <>
                    <button>first</button>
                    <input type='radio' name='r' aria-label='a' />
                    <input type='radio' name='r' aria-label='b' />
                </>,
            ),
        )
        getByLabelText('a').focus()
        press('Tab')
        expect(document.activeElement).toBe(getByText('first'))
    })

    it('keeps focus in the outer drawer when a nested one closes', () => {
        const app = (outer: boolean, inner: boolean) => (
            <>
                <button>out</button>
                <Drawer open={outer} direction='left' trapFocus>
                    <button>outer</button>
                    <Drawer open={inner} direction='left' trapFocus>
                        <button>inner</button>
                    </Drawer>
                </Drawer>
            </>
        )
        const { getByText, rerender } = render(app(false, false))
        getByText('out').focus()
        rerender(app(true, true))
        expect(document.activeElement).toBe(getByText('inner'))
        rerender(app(true, false))
        expect(document.activeElement).toBe(getByText('outer'))
        rerender(app(false, false))
        expect(document.activeElement).toBe(getByText('out'))
    })

    it('survives StrictMode', () => {
        const app = (open: boolean) => (
            <React.StrictMode>{ui(open, content)}</React.StrictMode>
        )
        const { getByText, rerender } = render(app(false))
        getByText('out').focus()
        rerender(app(true))
        expect(document.activeElement).toBe(getByText('first'))
        rerender(app(false))
        expect(document.activeElement).toBe(getByText('out'))
    })
})
