# V3 Component Library

Shared Liquid Glass components extend the existing V3 tokens in `frontend/src/index.css`. They add no dependencies and keep business logic in page components.

## Components

- `AnimatedButton`: primary, secondary, transparent, outline, ghost, icon, destructive and loading appearances. Retains the app's magnetic/liquid interaction and sound hook; exposes disabled, focus, pressed, success and error treatments.
- `GlassControls.jsx`: `GlassRadio`, `GlassCheckbox`, `GlassToggle`, `GlassSegmented` and `GlassSlider`. Native input semantics are retained where applicable; segmented controls support roving keyboard focus and arrow/Home/End selection.
- `FloatingGlassNavigation.jsx`: compact route-aware or controlled navigation with a traveling selection layer. The app's `BottomNavigation` uses it while retaining existing route links and touch behavior.
- `GlassDropdown.jsx`: animated listbox with outside dismissal and Arrow/Home/End/Enter/Space/Escape keyboard handling.
- `GlassOverlays.jsx`: `GlassModal` and `GlassBottomSheet`, rendered in a portal, with Escape/backdrop dismissal, focus trapping/restoration and body scroll locking.
- `GlassSkeleton.jsx`: token-backed loading placeholder with reduced-motion-aware shimmer.
- Existing `AppearanceControl`, `Sidebar`, `Layout`, `CopyButton`, `PromptResult` and feedback components remain in use.

## Material and states

Shared styles in `frontend/src/index.css` define layered acrylic surfaces: controlled translucency, thin reflective edge, inset highlight and soft depth shadow. Light and Dark token values are distinct. Components show default, hover, active, focus-visible, selected, disabled and loading behavior; success/error states include textual or icon cues in addition to color. On browsers without backdrop-filter, the material retains an opaque token-backed surface and border.

## Use and verification

The UI Kit uses these actual components, not separate lookalike controls. Dashboard quick text-check selection uses `GlassSegmented`; the mobile app shell uses `FloatingGlassNavigation`; shared `AnimatedButton` styling also reaches Home and Dashboard actions without moving their layout. The UI Kit was inspected in Chrome at desktop width. Mobile emulation and complete keyboard acceptance remain for visual review. Run `cd frontend; npm run build` for the production bundle.

The components preserve existing sound integration where already attached. `data-sound-managed` prevents global event delegation from duplicating component-owned selection sounds.
