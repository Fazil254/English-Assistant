# Liquid Glass UI Kit

Open the local showcase at [http://127.0.0.1:5175/ui-kit](http://127.0.0.1:5175/ui-kit).

The route renders the same reusable controls and overlays used by the app shell and Dashboard. It includes acrylic button variants, selection controls, segmented tabs, sliders, floating navigation, animated dropdown, accessible modal and bottom sheet, skeletons, fields, toolbars, feedback, illustrations, organic surfaces and empty states. Use the Light/Dark/System selector for the application appearance; paired material previews also show explicit Light and Dark token sets.

## Interaction checks

- Activate buttons, radios, checkboxes and toggles and inspect their focus, selected, disabled and pressed states.
- Change the segmented control with pointer and arrow/Home/End keys; its glass selection layer follows the selected item.
- Adjust the slider with pointer or keyboard.
- Open the dropdown and move through options with Arrow, Home, End, Enter and Escape.
- Open the modal and bottom sheet. Each traps focus, closes with Escape or its close control, and returns focus to its opener.
- Inspect the floating navigation selection indicator and responsive app navigation.

## Motion and sound preview

The **Sound and motion stay together** section uses the shared animated button, glass toggle, floating navigation, Appearance selector, language-swap preview and SoundContext typing preview. The final loading-to-success sample is a local presentation state only; it does not call an API. Sound previews respect the saved master and typing preferences. See `FLUID_UX_FINAL_REPORT.md` for the sound map, reduced-motion notes, verification limits and a manual acceptance checklist.

Premium materials use restrained translucency, a reflective upper edge, inner highlight, thin border and layered shadow with solid fallbacks. Reduced-motion preferences suppress nonessential transitions. The existing sound and magnetic/liquid button behavior remains attached to shared controls.

Illustrations and third-party asset notes are documented in `ILLUSTRATION_SYSTEM.md`, `V3_ASSET_INVENTORY.md` and `THIRD_PARTY_ASSETS.md`.

## Verification status

The production build and local route response were checked during the Fluid UX Part 05 audit. Chrome browser access was unavailable for that audit, so no current visual, audible, mobile-emulation or keyboard-interaction result is claimed. Use the manual acceptance checklist in `FLUID_UX_FINAL_REPORT.md` for those checks. Light and Dark paired previews have explicit local tokens so both remain distinct regardless of the app's active theme.
