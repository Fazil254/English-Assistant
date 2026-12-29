# V3 Asset Inventory

All listed illustrations are original/user-supplied project assets. Sizes below are filesystem bytes as inspected during Phase 03E.

| File | Format | Bytes | Theme / layout | Origin |
|---|---|---:|---|---|
| `frontend/src/components/hero/illustrations/hero-light-desktop.svg` | SVG | 8,257 | Light, desktop | User-supplied Phase 03B package; README identifies original artwork |
| `frontend/src/components/hero/illustrations/hero-dark-desktop.svg` | SVG | 8,228 | Dark, desktop | Same package |
| `frontend/src/components/hero/illustrations/hero-light-mobile.svg` | SVG | 8,085 | Light, mobile | Same package |
| `frontend/src/components/hero/illustrations/hero-dark-mobile.svg` | SVG | 8,056 | Dark, mobile | Same package |
| `frontend/src/components/hero/ToolIllustrations.jsx` | Inline SVG/JSX | 6,276 | Token-based Light/Dark; responsive | Original project component |
| `frontend/src/components/hero/OrganicBackground.jsx` | Inline SVG/JSX | 2,393 | Token-based Light/Dark | Original project component |
| `frontend/src/components/hero/ProductEmptyState.jsx` | Inline SVG/JSX | 2,817 | Token-based Light/Dark | Original project component |
| `frontend/src/components/hero/hero-illustration.css` | CSS | 4,947 | Shared responsive presentation | Original project stylesheet extending tokens |

No raster images, remote image requests, fonts, or new packages are used. Phase 03B README describes the supplied artwork as original and confirms UTF-8, English/Malayalam/Arabic text, explicit RTL, no bundled fonts, and no continuous animation. No separate third-party license was supplied for those illustrations; do not imply a broader redistribution license beyond the user's supplied package.

Repeated inline SVG definition IDs use React-generated instance IDs. Supplied SVGs render as separate `<img>` documents, so their internal IDs are isolated per document.
