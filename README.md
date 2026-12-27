# react-modern-drawer

> creating drawers made easy!

[![CI](https://github.com/Farzin-Firoozi/react-modern-drawer/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/Farzin-Firoozi/react-modern-drawer/actions/workflows/ci.yml)
[![NPM](https://img.shields.io/npm/v/react-modern-drawer.svg)](https://www.npmjs.com/package/react-modern-drawer)
![npm](https://img.shields.io/npm/dt/react-modern-drawer)
![npm](https://img.shields.io/npm/dw/react-modern-drawer)
![npm bundle size (version)](https://img.shields.io/bundlephobia/min/react-modern-drawer/1.5.0)
![npm bundle size (version)](https://img.shields.io/bundlephobia/minzip/react-modern-drawer/1.5.0)
![NPM](https://img.shields.io/npm/l/react-modern-drawer)

## Low bundle size with fantastic performance

## Demo 💻🔥

[click here to see the demo](https://farzin-firoozi.github.io/react-modern-drawer/)

## Browsers support

| [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/edge/edge_48x48.png" alt="IE / Edge" width="24px" height="24px" />](http://godban.github.io/browsers-support-badges/)<br/>IE / Edge | [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/firefox/firefox_48x48.png" alt="Firefox" width="24px" height="24px" />](http://godban.github.io/browsers-support-badges/)<br/>Firefox | [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/chrome/chrome_48x48.png" alt="Chrome" width="24px" height="24px" />](http://godban.github.io/browsers-support-badges/)<br/>Chrome | [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/safari/safari_48x48.png" alt="Safari" width="24px" height="24px" />](http://godban.github.io/browsers-support-badges/)<br/>Safari | [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/safari-ios/safari-ios_48x48.png" alt="iOS Safari" width="24px" height="24px" />](http://godban.github.io/browsers-support-badges/)<br/>iOS Safari | [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/samsung-internet/samsung-internet_48x48.png" alt="Samsung" width="24px" height="24px" />](http://godban.github.io/browsers-support-badges/)<br/>Samsung | [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/opera/opera_48x48.png" alt="Opera" width="24px" height="24px" />](http://godban.github.io/browsers-support-badges/)<br/>Opera |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| All                                                                                                                                                                                                             | All                                                                                                                                                                                                               | All                                                                                                                                                                                                           | All                                                                                                                                                                                                           | All                                                                                                                                                                                                                           | All                                                                                                                                                                                                                                 | All                                                                                                                                                                                                       |

## Install

```bash
npm install --save react-modern-drawer
```

or if you are using yarn :

```bash
yarn add react-modern-drawer
```

## Usage

```tsx
import React from 'react'

// import component 👇
import Drawer from 'react-modern-drawer'

//import styles 👇
import 'react-modern-drawer/dist/index.css'

const App = () => {
    const [isOpen, setIsOpen] = React.useState(false)
    const toggleDrawer = () => {
        setIsOpen((prevState) => !prevState)
    }

    return (
        <>
            <button onClick={toggleDrawer}>Show</button>
            <Drawer
                open={isOpen}
                onClose={toggleDrawer}
                direction='right'
                className='bla bla bla'
            >
                <div>Hello World</div>
            </Drawer>
        </>
    )
}

export default App
```

## API

| api                  | type                | required | default                                  | value                                     | desciption                                                                                  |
| -------------------- | ------------------- | -------- | ---------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------- |
| direction            | string              | yes      | "right"                                  | "right" , "left" , "top","bottom"         | Selecting the direction that drawer opens                                                   |
| open                 | boolean             | yes      | false                                    | true , false                              | Select when to show drawer                                                                  |
| onClose              | function            | no       | ( )=>{ }                                 | any executable function                   | This function is called when clicking on backdrop layer usually used for closing the drawer |
| size                 | number or string    | no       | 250                                      | integer or '{integer}px' or '{integer}vw' | Determines the size of drawer                                                               |
| style                | React.CSSProperties | no       | null                                     | Normal stylings                           | Can be used for inline styles                                                               |
| duration             | number              | no       | 500                                      | Any positive Integer                      | Determines the duration of opening the drawer                                               |
| overlayOpacity       | number              | no       | 0.4                                      | Number between 0 and 1                    | Determines the opacity of overlay                                                           |
| overlayColor         | string              | no       | "#000"                                   | Any color code                            | Determines the color of overlay                                                             |
| enableOverlay        | boolean             | no       | true                                     | true , false                              | Determines whether to show the overlay                                                      |
| zIndex               | number              | no       | 100                                      | Any positive Integer                      | Determines the zIndex of drawer                                                             |
| children             | React.ReactNode     | no       | null                                     | Any ReactNode                             | This is the same as props.children                                                          |
| className            | string              | no       | undefined                                | -                                         | normal regular classNames and stuff                                                         |
| overlayClassName     | string              | no       | undefined                                | -                                         | normal regular classNames and stuff                                                         |
| customIdSuffix       | string              | no       | A generated unique string                | -                                         | Used for making different ids for drawers, can be customized for special cases.             |
| lockBackgroundScroll | boolean             | no       | false                                    | -                                         | Locks the body scroll when drawer is open.                                                  |
| closeOnEscape        | boolean             | no       | false                                    | true , false                              | Calls `onClose` when the Escape key is pressed                                              |
| trapFocus            | boolean             | no       | false                                    | true , false                              | Makes the drawer a modal dialog: keeps focus inside while open and restores it on close     |
| aria-label           | string              | no       | undefined                                | -                                         | Accessible name of the drawer                                                               |
| aria-labelledby      | string              | no       | undefined                                | id of an element                          | Id of the element that names the drawer                                                     |

## Accessibility

For a drawer that behaves like a modal dialog, turn on `trapFocus` and `closeOnEscape` and give it a name:

```tsx
<Drawer
    open={isOpen}
    onClose={() => setIsOpen(false)}
    direction='right'
    trapFocus
    closeOnEscape
    aria-label='Main menu'
>
    ...
</Drawer>
```

Changing `trapFocus` on a mounted drawer remounts its children, so keep it constant.

## Next.js

The package is marked with `'use client'`, so it can be imported from a Server Component. The component that holds the `open` state still has to be a Client Component. Import the styles once, for example in `app/layout.tsx`.

## Support

If you like this package please consider giving it a star.

## Contribution

clone the project and run `yarn install` then run `yarn start` to run the main project.

run `yarn test` to run the tests.

then `cd example` and run `yarn start` to start the development example in order to test the component.

any PRs are welcome!

## License

MIT © [Farzin-Firoozi](https://github.com/Farzin-Firoozi)
