# Cube Cipher 3×3 — Android Final Project

Standalone Android app for a 3×3 Rubik's Cube. This is an independent implementation; it does not contain Cube Cipher's proprietary source code or branding assets.

## Included features
- Interactive 3D CSS cube with drag-to-orbit view.
- Real face turns: U, D, L, R, F, B and inverse turns.
- Manual sticker painting on all six faces, including center stickers.
- Color palette, scramble, reset, undo and redo.
- Kociemba two-phase 3×3 solver (`cubejs`), solution notation and animated playback.
- Offline after installation. No camera permission and no runtime internet access.
- Android minimum API 23 (Android 6.0).

## Build
1. Create a GitHub repository and upload the contents of this folder.
2. Open Actions and run **Build final APK** (or push to main/master).
3. Download the `CubeCipher3x3-final` artifact and extract `app-debug.apk`.

The workflow fetches the MIT-licensed `cubejs` browser build during CI, then packages it into the APK assets. The installed app does not need a network connection.

## Notes
- The solver uses the Kociemba two-phase algorithm from cubejs. Solver table initialization can take several seconds, especially on older phones.
- For manual color entry, each center must have a unique color and each color must appear exactly nine times. The solver library performs the deeper cube-state validation.
- `cubejs` is MIT licensed; see https://github.com/ldez/cubejs for its source and license.
