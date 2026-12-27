import React, { useState } from 'react'
import type { CSSProperties } from 'react'

import Drawer from 'react-modern-drawer'
import 'react-modern-drawer/dist/index.css'

const directions = ['left', 'right', 'bottom', 'top'] as const
type Direction = (typeof directions)[number]

const defaultOptions = {
    enableOverlay: true,
    lockBackgroundScroll: false,
    closeOnEscape: false,
    trapFocus: false,
}
type Option = keyof typeof defaultOptions
const optionNames = Object.keys(defaultOptions) as Option[]

const btnStyle: CSSProperties = {
    backgroundColor: '#0072a8',
    color: '#fff',
    borderRadius: '5px',
    border: 'none',
    padding: '10px 25px',
    cursor: 'pointer',
    margin: 5,
    width: 240,
}

const App = () => {
    const [openDrawer, setOpenDrawer] = useState<Direction | null>(null)
    const [options, setOptions] = useState(defaultOptions)

    const close = () => setOpenDrawer(null)

    const toggleOption = (name: Option) => {
        setOptions((prev) => ({ ...prev, [name]: !prev[name] }))
    }

    return (
        <>
            <main
                style={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                {directions.map((direction) => (
                    <button
                        key={direction}
                        style={btnStyle}
                        onClick={() => setOpenDrawer(direction)}
                    >
                        Open {direction}
                    </button>
                ))}
                <fieldset
                    style={{
                        border: '1px solid #ccc',
                        borderRadius: 5,
                        margin: 5,
                        padding: '10px 15px',
                        width: 240,
                        boxSizing: 'border-box',
                    }}
                >
                    <legend>Options</legend>
                    {optionNames.map((name) => (
                        <label
                            key={name}
                            style={{ display: 'block', padding: '4px 0' }}
                        >
                            <input
                                type='checkbox'
                                checked={options[name]}
                                onChange={() => toggleOption(name)}
                            />{' '}
                            {name}
                        </label>
                    ))}
                </fieldset>
            </main>

            <p style={{ padding: '40vh 20px', textAlign: 'center' }}>
                This page scrolls, so you can try lockBackgroundScroll.
            </p>

            {directions.map((direction) => (
                <Drawer
                    key={direction}
                    open={openDrawer === direction}
                    onClose={close}
                    direction={direction}
                    size={300}
                    aria-label={`${direction} drawer`}
                    {...options}
                >
                    <DrawerBody onClose={close} />
                </Drawer>
            ))}
        </>
    )
}

export default App

const DrawerBody = ({ onClose }: { onClose: () => void }) => {
    return (
        <div style={{ padding: 20 }}>
            <h1 style={{ fontWeight: 'bold' }}>Hello World! 🚀🥳</h1>
            <button style={{ ...btnStyle, margin: 0 }} onClick={onClose}>
                Close
            </button>
            <p>
                <a href='https://github.com/Farzin-Firoozi/react-modern-drawer'>
                    View on GitHub
                </a>
            </p>
        </div>
    )
}
