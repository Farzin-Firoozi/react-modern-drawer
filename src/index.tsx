import React, { useRef } from 'react'
import type { CSSProperties } from 'react'
import { useGeneratedId, useKeyboard, useScrollLock } from './hooks'
import './styles.css'

type IDirection = 'left' | 'right' | 'top' | 'bottom'

type Props = {
    open: boolean
    onClose?: VoidFunction
    direction: IDirection
    lockBackgroundScroll?: boolean
    children?: React.ReactNode
    duration?: number
    overlayOpacity?: number
    // Not `string`, because narrowing a published type would be breaking.
    // eslint-disable-next-line @typescript-eslint/no-wrapper-object-types
    overlayColor?: String
    enableOverlay?: boolean
    style?: CSSProperties
    zIndex?: number
    size?: number | string
    className?: string
    customIdSuffix?: string
    overlayClassName?: string
    /** Call `onClose` when the Escape key is pressed. */
    closeOnEscape?: boolean
    /**
     * Expose the drawer as a modal dialog: move focus into it when it opens,
     * keep it there, and give it back when it closes. Changing this on a
     * mounted drawer remounts its children.
     */
    trapFocus?: boolean
    'aria-label'?: string
    'aria-labelledby'?: string
}

type DirectionStyle = Pick<
    CSSProperties,
    'top' | 'left' | 'right' | 'bottom' | 'width' | 'height' | 'transform'
>
const getDirectionStyle = (
    dir: IDirection,
    size?: number | string,
): DirectionStyle => {
    const directionStyle: Record<IDirection, DirectionStyle> = {
        left: {
            top: 0,
            left: 0,
            transform: 'translate3d(-100%, 0, 0)',
            width: size,
            height: '100vh',
        },
        right: {
            top: 0,
            right: 0,
            transform: 'translate3d(100%, 0, 0)',
            width: size,
            height: '100vh',
        },
        bottom: {
            left: 0,
            right: 0,
            bottom: 0,
            transform: 'translate3d(0, 100%, 0)',
            width: '100%',
            height: size,
        },
        top: {
            left: 0,
            right: 0,
            top: 0,
            transform: 'translate3d(0, -100%, 0)',
            width: '100%',
            height: size,
        },
    }
    return directionStyle[dir]
}

const EZDrawer: React.FC<Props> = (props) => {
    const {
        open,
        onClose = () => {},
        children,
        style,
        enableOverlay = true,
        overlayColor = '#000',
        overlayOpacity = 0.4,
        zIndex = 100,
        duration = 500,
        direction,
        size = 250,
        className = '',
        customIdSuffix,
        lockBackgroundScroll = false,
        overlayClassName = '',
        closeOnEscape = false,
        trapFocus = false,
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledBy,
    } = props

    const containerRef = useRef<HTMLElement>(null)

    useScrollLock(open && lockBackgroundScroll)
    useKeyboard(containerRef, {
        open,
        trapFocus,
        closeOnEscape,
        onEscape: () => onClose(),
    })

    const generatedId = useGeneratedId()
    const idSuffix = customIdSuffix || generatedId
    const getId = (name: string) =>
        idSuffix === undefined ? undefined : name + idSuffix

    const overlayStyles: CSSProperties = {
        backgroundColor: overlayColor.toString(),
        opacity: open ? overlayOpacity : 0,
        zIndex: zIndex,
        transitionDuration: `${duration}ms`,
    }

    const drawerStyles: CSSProperties = {
        zIndex: zIndex + 1,
        transitionDuration: `${duration}ms`,
        ...getDirectionStyle(direction, size),
        ...style,
    }

    const containerProps = {
        ref: containerRef as React.RefObject<HTMLDivElement>,
        id: getId('EZDrawer__container'),
        style: drawerStyles,
        className: 'EZDrawer__container ' + className,
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledBy,
        children,
    }

    return (
        <div id={getId('EZDrawer')} className='EZDrawer'>
            <input
                type='checkbox'
                id={getId('EZDrawer__checkbox')}
                className='EZDrawer__checkbox'
                onChange={onClose}
                checked={open}
            />
            {trapFocus ? (
                <div
                    {...containerProps}
                    role='dialog'
                    aria-modal={open}
                    tabIndex={-1}
                />
            ) : (
                <nav {...containerProps} role='navigation' />
            )}
            {enableOverlay && (
                <label
                    htmlFor={getId('EZDrawer__checkbox')}
                    id={getId('EZDrawer__overlay')}
                    className={'EZDrawer__overlay ' + overlayClassName}
                    style={overlayStyles}
                />
            )}
        </div>
    )
}

export default EZDrawer
