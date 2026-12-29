# Component Inventory

## Shared application components

| Component | Location | Purpose and states |
|---|---|---|
| `AnimatedButton` | `frontend/src/components/AnimatedButton.jsx` | Acrylic button variants, focus/pressed/disabled/loading/success/error states, existing magnetic/liquid motion and sound hook. |
| `GlassRadio`, `GlassCheckbox`, `GlassToggle`, `GlassSegmented`, `GlassSlider` | `frontend/src/components/glass/GlassControls.jsx` | Accessible glass selection controls; controlled values; keyboard-capable segmented selection. |
| `FloatingGlassNavigation` | `frontend/src/components/glass/FloatingGlassNavigation.jsx` | Controlled or route-aware floating navigation and traveling active indicator. |
| `GlassDropdown` | `frontend/src/components/glass/GlassDropdown.jsx` | Animated listbox, keyboard selection and dismissal. |
| `GlassModal`, `GlassBottomSheet` | `frontend/src/components/glass/GlassOverlays.jsx` | Portal overlays with focus management, Escape/backdrop close and focus restoration. |
| `GlassSkeleton` | `frontend/src/components/glass/GlassSkeleton.jsx` | Accessible loading placeholder with reduced-motion treatment. |
| `AnimatedNavLink`, `AppearanceControl` | `frontend/src/components/` | Existing route link and Light/Dark/System selector with animation/sound integration. |
| `Sidebar`, `BottomNavigation`, `Layout`, `MobileTopBar` | `frontend/src/components/` | Responsive app shell; bottom navigation composes `FloatingGlassNavigation`. |
| `CopyButton`, `CharCount`, `ErrorBanner`, `EmptyState`, `PromptResult` | `frontend/src/components/` | Existing feedback, counts and result presentation. |
| `UiKit` | `frontend/src/pages/UiKit.jsx` | Interactive showcase of the actual shared controls, overlays, materials and illustration system. |

## Adoption

The Dashboard quick text-check selector uses `GlassSegmented`. Shared button styles apply to existing Home and Dashboard buttons while preserving their structure and interactions. Other functional page layouts remain outside this pass.

## Remaining verification

The route has been opened in Chrome at desktop width. Mobile visual inspection, screen-reader checks and exhaustive keyboard acceptance remain manual follow-up items. No claim of full accessibility certification is made.
