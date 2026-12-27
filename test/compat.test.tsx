// Locks in the behavior and DOM that 1.4.0 consumers may rely on.
// These tests pass against the 1.4.0 source; do not loosen them in a minor.
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/react'
import Drawer from '../src'

afterEach(cleanup)

const parts = (root: ParentNode) => ({
    wrapper: root.querySelector<HTMLElement>('.EZDrawer')!,
    checkbox: root.querySelector<HTMLInputElement>('.EZDrawer__checkbox')!,
    container: root.querySelector<HTMLElement>('.EZDrawer__container')!,
    overlay: root.querySelector<HTMLElement>('.EZDrawer__overlay')!,
})

describe('1.4.0 compatibility', () => {
    it('keeps the DOM structure', () => {
        const { container: root } = render(
            <Drawer open direction='left' customIdSuffix='-x'>
                hi
            </Drawer>,
        )
        const p = parts(root)
        expect(Array.from(p.wrapper.children)).toEqual([
            p.checkbox,
            p.container,
            p.overlay,
        ])
        expect(p.container.tagName).toBe('NAV')
        expect(p.container.getAttribute('role')).toBe('navigation')
        expect(p.overlay.tagName).toBe('LABEL')
        expect(p.wrapper.id).toBe('EZDrawer-x')
        expect(p.checkbox.id).toBe('EZDrawer__checkbox-x')
        expect(p.container.id).toBe('EZDrawer__container-x')
        expect(p.overlay.id).toBe('EZDrawer__overlay-x')
        expect(p.overlay.getAttribute('for')).toBe('EZDrawer__checkbox-x')
        expect(p.container.textContent).toBe('hi')
    })

    it('gives each drawer unique, stable ids by default', () => {
        const ui = (open: boolean) => (
            <>
                <Drawer open={open} direction='left' />
                <Drawer open={open} direction='right' />
            </>
        )
        const { container: root, rerender } = render(ui(false))
        const ids = () =>
            Array.from(root.querySelectorAll('.EZDrawer'), (el) => el.id)
        const before = ids()
        expect(new Set(before).size).toBe(2)
        before.forEach((id) => expect(id).toMatch(/^EZDrawer\w+$/))
        rerender(ui(true))
        expect(ids()).toEqual(before)
    })

    it('reflects open on the checkbox and the drawer visibility', () => {
        const { container: root, rerender } = render(
            <Drawer open={false} direction='left' />,
        )
        const p = parts(root)
        expect(p.checkbox.checked).toBe(false)
        expect(getComputedStyle(p.container).visibility).toBe('hidden')
        rerender(<Drawer open direction='left' />)
        expect(p.checkbox.checked).toBe(true)
        expect(getComputedStyle(p.container).visibility).toBe('visible')
    })

    it('calls onClose once, with the change event, on overlay click', () => {
        const onClose = vi.fn()
        const { container: root } = render(
            <Drawer open onClose={onClose} direction='left' />,
        )
        fireEvent.click(parts(root).overlay)
        expect(onClose).toHaveBeenCalledTimes(1)
        expect(onClose.mock.calls[0][0].type).toBe('change')
    })

    it('ignores Escape by default', () => {
        const onClose = vi.fn()
        render(<Drawer open onClose={onClose} direction='left' />)
        fireEvent.keyDown(document.body, { key: 'Escape' })
        expect(onClose).not.toHaveBeenCalled()
    })

    it('does not move focus by default', () => {
        const ui = (open: boolean) => (
            <>
                <button>out</button>
                <Drawer open={open} direction='left'>
                    <button>in</button>
                </Drawer>
            </>
        )
        const { getByText, rerender } = render(ui(false))
        getByText('out').focus()
        rerender(ui(true))
        expect(document.activeElement).toBe(getByText('out'))
    })

    it.each([
        ['left', 'translate3d(-100%, 0px, 0px)', '250px', '100vh'],
        ['right', 'translate3d(100%, 0px, 0px)', '250px', '100vh'],
        ['top', 'translate3d(0px, -100%, 0px)', '100%', '250px'],
        ['bottom', 'translate3d(0px, 100%, 0px)', '100%', '250px'],
    ] as const)('positions %s', (direction, transform, width, height) => {
        const { container: root } = render(
            <Drawer open={false} direction={direction} />,
        )
        const { style } = parts(root).container
        expect(style.transform).toBe(transform)
        expect(style.width).toBe(width)
        expect(style.height).toBe(height)
        expect(style.transitionDuration).toBe('500ms')
        expect(style.zIndex).toBe('101')
    })

    it('lets size, style, duration and zIndex override defaults', () => {
        const { container: root } = render(
            <Drawer
                open
                direction='left'
                size='50vw'
                duration={100}
                zIndex={5}
                style={{ height: '50%', color: 'red' }}
            />,
        )
        const p = parts(root)
        expect(p.container.style.width).toBe('50vw')
        expect(p.container.style.height).toBe('50%')
        expect(p.container.style.color).toBe('red')
        expect(p.container.style.transitionDuration).toBe('100ms')
        expect(p.container.style.zIndex).toBe('6')
        expect(p.overlay.style.zIndex).toBe('5')
    })

    it('applies class names and overlay styles', () => {
        const { container: root } = render(
            <Drawer
                open
                direction='left'
                className='a b'
                overlayClassName='c'
                overlayColor='red'
                overlayOpacity={0.7}
            />,
        )
        const p = parts(root)
        expect(p.container.classList.contains('a')).toBe(true)
        expect(p.container.classList.contains('b')).toBe(true)
        expect(p.overlay.classList.contains('c')).toBe(true)
        expect(p.overlay.style.backgroundColor).toBe('red')
        expect(p.overlay.style.opacity).toBe('0.7')
    })

    it('omits the overlay when disabled', () => {
        const { container: root } = render(
            <Drawer open direction='left' enableOverlay={false} />,
        )
        expect(parts(root).overlay).toBeNull()
    })
})
