# Third-Party Assets

## Integrated audio

Both files were supplied by the user and match the selected Pixabay creator and asset identifiers. They were copied unchanged to `frontend/public/audio-local/`; this local-only directory is excluded by `.gitignore`. SHA-256 values of the source and copied files matched.

| Asset | Source page / creator | File details | App mapping |
|---|---|---|---|
| UI Pop Sound | [Pixabay asset 316482](https://pixabay.com/sound-effects/film-special-effects-ui-pop-sound-316482/), 47313572 | `47313572-ui-pop-sound-316482.mp3`; 43,467 bytes; 52 MPEG-1 Layer III frames at 44.1 kHz / 256 kbps; 1.358 s; SHA-256 `a0b8dd00d4f3d0f06c223aa4762f756427fca3bc6a78e801f153de2ba788cda3` | Radio, toggle on/off, language selection, dropdown open/close |
| App Interface Click 2 | [Pixabay asset 476372](https://pixabay.com/sound-effects/app-interface-click-2-476372/), u_o8xh7gwsrj | `u_o8xh7gwsrj-app_interface_click_2-476372.mp3`; 2,507 bytes; 3 MPEG-1 Layer III frames at 44.1 kHz / 256 kbps; 0.078 s; SHA-256 `c2112ca664842e5bcb60cc93239998a1aadb507f82f9a4ddaf75f978d8469c7d` | Primary/secondary buttons, navigation, copy, paste, clear, download |

The durations were calculated from valid MPEG audio frames. The files parsed without trailing or unparsed data. The browser player was unavailable during this integration, so listening, perceived loudness, and sound suitability were not audibly verified. The SoundProvider measures decoded sample peak and applies a volume-scaled gain capped at 1.5; it applies a short start/end envelope. No offline edits or transcoding were made.

## License and distribution

The two linked Pixabay pages describe the files as MP3 sound effects free for use under the Pixabay Content License. The [Pixabay Content License summary](https://pixabay.com/service/license-summary/) permits free use and adaptation without required attribution, subject to prohibited uses. It prohibits selling or distributing content on a standalone basis and says the full license is legally binding. The files are therefore kept in the ignored local asset directory and are not included in Git tracking, commits, or deployments. Review the full current license before any future redistribution.

Four other user-selected Pixabay reference effects remain unused: [Soft UI Click](https://pixabay.com/sound-effects/film-special-effects-soft-ui-click-147352/), [Soft UI Pop](https://pixabay.com/sound-effects/technology-soft-ui-pop-light-minimal-click-451232/), [UI Sounds Pack 4](https://pixabay.com/sound-effects/film-special-effects-ui-sounds-pack-4-10-359740/), and [UI Drop Success](https://pixabay.com/sound-effects/film-special-effects-ui-drop-success-521938/). Their pages also state use under the Pixabay Content License; none is bundled.

## Other existing assets

| Asset / code | Source | License | Use |
|---|---|---|---|
| Lucide React SVG icon components (existing dependency) | [Lucide](https://lucide.dev/) | [ISC](https://github.com/lucide-icons/lucide/blob/main/LICENSE), with applicable upstream notices | Existing inline monochrome SVG icons |
| Procedural interface sound profiles | Original project code in `frontend/src/context/SoundContext.jsx` | Original project work | Distinct fallback profiles for unavailable real assets and categories without a mapped recording |

The project does not copy Apple branding, proprietary fonts, SF Symbols, proprietary sounds, or external animation assets.

## V3 illustrations

The four hero SVG files supplied in the Phase 03B package remain in the local workspace but are excluded from the public release because the package README's “original” description does not establish authorship or redistribution rights, and no separate license or creator permission was supplied. The public app uses the inline responsive `HeroIllustration` fallback in `frontend/src/components/hero/HeroIllustration.jsx`; this release does not import or publish those four SVG files. The Translator, Text Checker, Prompt Engineering, organic background, empty-state, and fallback visuals are project-authored SVG/JSX. No external image service, stock image, or paid asset is used.
