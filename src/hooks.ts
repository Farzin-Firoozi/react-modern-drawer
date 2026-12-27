import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

// Assigned after mount, so the server markup and the first client render always
// match. `useId` is not an option: it needs React 18, and its ids repeat when a
// page has several React roots, which would connect overlays to other drawers.
export const useGeneratedId = (): string | undefined => {
    const [id, setId] = useState<string>()
    useEffect(() => {
        setId(Math.random().toString(36).substring(2))
    }, [])
    return id
}

// Shared by every drawer on the page: the body is only released once the last
// drawer locking it closes.
let scrollLocks = 0
let overflowBeforeLock = ''

export const useScrollLock = (locked: boolean): void => {
    useEffect(() => {
        if (!locked) return undefined

        const { style } = document.body
        if (scrollLocks === 0) {
            // An existing 'hidden' is most likely another library's lock, which
            // may be gone by the time this one is released.
            overflowBeforeLock =
                style.overflow === 'hidden' ? '' : style.overflow
            style.overflow = 'hidden'
        }
        scrollLocks += 1

        return () => {
            scrollLocks -= 1
            if (scrollLocks === 0) style.overflow = overflowBeforeLock
        }
    }, [locked])
}

// Open drawers that handle the keyboard, topmost last. Only the topmost reacts.
type Layer = { container: HTMLElement; trapFocus: boolean }
const keyboardStack: Layer[] = []

const isTopmost = (container: HTMLElement) => {
    const top = keyboardStack[keyboardStack.length - 1]
    return !!top && top.container === container
}

const useKeyboardLayer = (
    active: boolean,
    trapFocus: boolean,
    ref: RefObject<HTMLElement | null>,
): void => {
    useEffect(() => {
        const container = ref.current
        if (!active || !container) return undefined

        const layer = { container, trapFocus }
        // Effects of nested drawers run first, so a parent opening at the same
        // time has to go below the drawers it contains.
        const nested = keyboardStack.findIndex((other) =>
            container.contains(other.container),
        )
        keyboardStack.splice(
            nested === -1 ? keyboardStack.length : nested,
            0,
            layer,
        )

        return () => {
            keyboardStack.splice(keyboardStack.indexOf(layer), 1)
        }
    }, [active, trapFocus, ref])
}

const FOCUSABLE = [
    'a[href]',
    'area[href]',
    'button:not(:disabled)',
    'input:not(:disabled):not([type="hidden"])',
    'select:not(:disabled)',
    'textarea:not(:disabled)',
    'summary',
    'iframe',
    'audio[controls]',
    'video[controls]',
    '[contenteditable]:not([contenteditable="false"])',
    '[tabindex]',
].join(',')

// Missing in older browsers, jsdom and the TypeScript version of the bundler.
type MaybeCheckVisibility = { checkVisibility?: () => boolean }

const isVisible = (el: HTMLElement) => {
    const { checkVisibility } = el as MaybeCheckVisibility
    return (
        getComputedStyle(el).visibility !== 'hidden' &&
        (!checkVisibility || checkVisibility.call(el))
    )
}

const isSameRadioGroup = (a: Element | null, b: Element | null) => {
    const x = a as HTMLInputElement | null
    const y = b as HTMLInputElement | null
    return (
        !!x &&
        !!y &&
        x.type === 'radio' &&
        y.type === 'radio' &&
        !!x.name &&
        x.name === y.name &&
        x.form === y.form
    )
}

// Tab only stops at the checked radio button of a group.
const isSkippedRadio = (el: HTMLElement, all: HTMLElement[]) =>
    !(el as HTMLInputElement).checked &&
    all.some(
        (other) =>
            (other as HTMLInputElement).checked && isSameRadioGroup(el, other),
    )

const getFocusable = (container: HTMLElement) =>
    Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el, _, all) =>
            el.tabIndex >= 0 && isVisible(el) && !isSkippedRadio(el, all),
    )

const useFocusTrap = (
    active: boolean,
    ref: RefObject<HTMLElement | null>,
): void => {
    // Read while rendering: by the time effects run, an `autoFocus` inside the
    // drawer has already moved the focus.
    const previousFocus = useRef<Element | null>(null)
    const wasActive = useRef(false)
    if (active && !wasActive.current && typeof document !== 'undefined') {
        previousFocus.current = document.activeElement
    }

    useEffect(() => {
        wasActive.current = active
        const container = ref.current
        if (!active || !container) return undefined

        const hasFocus = () => container.contains(document.activeElement)
        const previous = previousFocus.current as HTMLElement | null

        // The drawer can still be hidden on the first frame of its transition,
        // when browsers refuse to focus it, so retry for a few frames.
        let frame = 0
        let attempts = 0
        const focusInside = () => {
            if (hasFocus() || !isTopmost(container)) return
            const target = getFocusable(container)[0] || container
            // Scrolling to an element that is sliding in breaks the animation.
            target.focus({ preventScroll: true })
            attempts += 1
            if (!hasFocus() && attempts < 10) {
                frame = requestAnimationFrame(focusInside)
            }
        }
        focusInside()

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Tab' || event.defaultPrevented) return
            if (!isTopmost(container)) return

            const current = document.activeElement
            // Tab leaves a radio group instead of moving within it.
            const focusable = getFocusable(container).filter(
                (el) => el === current || !isSameRadioGroup(el, current),
            )
            const first = focusable[0] || container
            const last = focusable[focusable.length - 1] || container
            const leaving = event.shiftKey
                ? current === first || current === container
                : current === last

            if (leaving || !hasFocus()) {
                event.preventDefault()
                ;(event.shiftKey ? last : first).focus()
            }
        }
        document.addEventListener('keydown', onKeyDown)

        return () => {
            cancelAnimationFrame(frame)
            document.removeEventListener('keydown', onKeyDown)
            // Leave focus alone if it was deliberately moved somewhere else.
            const current = document.activeElement
            const isLost = !current || current === document.body || hasFocus()
            if (!isLost) return

            // Never send focus behind another drawer that still traps it.
            const top = keyboardStack[keyboardStack.length - 1]
            if (top && top.trapFocus && !top.container.contains(previous)) {
                const target =
                    getFocusable(top.container).find(
                        (el) => !container.contains(el),
                    ) || top.container
                target.focus({ preventScroll: true })
            } else if (previous && previous.isConnected) {
                previous.focus({ preventScroll: true })
            }
        }
    }, [active, ref])
}

const useEscape = (
    active: boolean,
    trapFocus: boolean,
    ref: RefObject<HTMLElement | null>,
    onEscape: () => void,
): void => {
    const callback = useRef(onEscape)
    useEffect(() => {
        callback.current = onEscape
    })

    useEffect(() => {
        const container = ref.current
        if (!active || !container) return undefined

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return
            // Already handled by the content, or cancelling an IME composition.
            if (event.defaultPrevented || event.isComposing) return
            if (!isTopmost(container)) return
            // Tells the other drawers that this key press has been used.
            event.preventDefault()
            callback.current()
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
        // `trapFocus` changes the element that `ref` points to.
    }, [active, trapFocus, ref])
}

type KeyboardOptions = {
    open: boolean
    trapFocus: boolean
    closeOnEscape: boolean
    onEscape: () => void
}

export const useKeyboard = (
    ref: RefObject<HTMLElement | null>,
    { open, trapFocus, closeOnEscape, onEscape }: KeyboardOptions,
): void => {
    useKeyboardLayer(open && (trapFocus || closeOnEscape), trapFocus, ref)
    useFocusTrap(open && trapFocus, ref)
    useEscape(open && closeOnEscape, trapFocus, ref, onEscape)
}
