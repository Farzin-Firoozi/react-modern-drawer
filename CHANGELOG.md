# Changelog

## 1.5.0

No breaking changes: the markup, class names and default behavior are kept.

### Added

- `closeOnEscape`: calls `onClose` when Escape is pressed. Off by default.
- `trapFocus`: makes the drawer a modal dialog that keeps focus inside and restores it on close. Off by default.
- `aria-label` and `aria-labelledby`.
- `'use client'` in the published bundles, for the Next.js App Router.

### Fixed

- Hydration mismatch caused by random ids in server rendered apps.
- `lockBackgroundScroll` left the page locked when the drawer unmounted while open, discarded an existing `overflow` on the body, ignored changes to the prop, and unlocked the page while another drawer was still open.
- The overlay now fades in and out over `duration` instead of appearing abruptly. While closed it is hidden with `visibility` rather than `display: none`.
- The drawer no longer gets an `undefined` class when `className` is not set.
- Drawers no longer extend under mobile browser bars, in browsers that support `dvh`.
- README: the default `duration` is 500, not 300.
