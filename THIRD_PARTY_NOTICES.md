# Third-party notices

## Role-based game typography (2026-12-16 update)

All fonts are self-hosted from `public/fonts/` (no external font requests) and loaded with `font-display: swap`. Roles and variables live in `src/font-system.css`. Hangul subsets (KS X 1001 2,350 syllables plus every syllable used in the game text) were cut with fontTools; no glyph outlines were modified.

- Logo, large titles, world signs (`--font-display`): Black Han Sans, Copyright 2015 The Black Han Sans Project Authors, SIL OFL 1.1 (`public/fonts/forest/LICENSE-BlackHanSans.txt`).
- Buttons and menus (`--font-control`): Jua by Woowa Brothers, via `@fontsource/jua`, SIL OFL 1.1.
- Body copy (`--font-body`): Gowun Dodum, Copyright 2021 The Gowun Dodum Project Authors, SIL OFL 1.1 (`public/fonts/forest/LICENSE-GowunDodum.txt`); Lotte Mart Dream remains a fallback.
- NPC dialogue and speech bubbles (`--font-npc`): Ownglyph Euiyeon-chae (온글잎 의연체), subset limited to the NPC dialogue text. Terms copied from Noonnu in `public/fonts/forest/LICENSE-Uiyeun.txt`; Nanum Pen Script (SIL OFL 1.1) continues any other glyph.
- Numerals (`--font-num`, HUD numbers): Ownglyph Meetme (온글잎 밑미체), digits and ASCII symbols only. Terms in `public/fonts/forest/LICENSE-Meetme.txt`.
- Title ribbons (`--font-ribbon`): Hakgyoansim Nadeuri (학교안심 나들이) Bold, SIL OFL 1.1 (`public/fonts/fairy/HakgyoansimNadeuri-LICENSE.txt`).
- Pixel scenes and damage numbers (`--font-dot`): Galmuri11, SIL OFL 1.1 (`public/fonts/fairy/Galmuri-OFL.txt`).
- Letters and diary paper (`--font-note`): Nanum Pen Script by NHN Corporation, SIL OFL 1.1.
- Maplestory Bold (Nexon Korea Corporation) is no longer part of the default stack; its files and terms (`public/fonts/LICENSE-Maplestory.txt`) remain in the repository for existing fallback references.
- The in-game copyright dialog (Settings) lists every font above and links to these notices.

## Local notebook typography (OFL 1.1)

- `public/fonts/berry-forest-sans.woff2` is a renamed Korean/Latin subset of Noto Sans KR, retaining its variable weight axis.
- `public/fonts/berry-notebook-serif.woff2` is a renamed, static 700-weight title subset of Noto Serif KR.
- Noto Sans KR: Copyright 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'. Noto Serif KR: Copyright 2017-2023 Adobe (http://www.adobe.com/). Both derivatives remain under the SIL Open Font License 1.1.
- Complete licenses accompany the fonts: `public/fonts/LICENSE-NotoSansKR.txt` and `public/fonts/LICENSE-NotoSerifKR.txt`.
- Upstream: https://github.com/google/fonts/tree/main/ofl/notosanskr and https://github.com/google/fonts/tree/main/ofl/notoserifkr.
- `scripts/generate-design-fonts.py` builds these subsets from legally installed source fonts. Original copyright and license name records are preserved; derivative family names are Berry Forest Sans and Berry Notebook Serif.
- These files are bundled with the game, so viewing the interface does not request fonts from a third-party server.

Berry Forest Adventure School includes the following third-party components.
It is not covered by the project's proprietary license.

## three.js

- Project: https://threejs.org/
- Copyright © 2010-2025 three.js authors
- License: MIT License
- Full license text: https://github.com/mrdoob/three.js/blob/dev/LICENSE

The bundled dependency retains its own copyright and license terms.

## Supertonic 3 (optional, device-local Korean TTS)

- Code: https://github.com/supertone-oss-archive/supertonic/tree/1e9799e964ea4c0dad7cde993b65c3c813a7b373
- Copyright (c) 2025 Supertone Inc.; code license: MIT, included at `public/licenses/supertonic/CODE-LICENSE.txt`.
- `src/vendor/supertonic/helper.js` is adapted only to use ONNX Runtime's WASM-only entry point and add a provenance header.
- Original models and F1/M1 preset styles: https://huggingface.co/supertone-oss-archive/supertonic-3/tree/aafc6e32416a594460b32413efc49d7fe4ce6d46
- Smaller vector estimator and vocoder: https://huggingface.co/csukuangfj2/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/tree/cca5a0e6c96e1d2c720986bf7e75fcc81dee3ae4 (int8 conversion by the sherpa-onnx project).
- Models, derivatives and generated speech remain subject to the original BigScience Open RAIL-M license, including its use restrictions. The complete original license is included at `public/licenses/supertonic/MODEL-LICENSE.txt` and linked before download. Model weights are unmodified pinned upstream downloads, not proprietary game assets.
- The model and preset voice files are downloaded only after the user chooses to prepare the voice. The initial download is approximately 160 MB including the execution runtime; no synthesis text or student save is sent to the model host. Speech is AI-generated, not a recording of a game character or teacher.

## ONNX Runtime Web

- Project: https://github.com/microsoft/onnxruntime
- Version: 1.24.3; license: MIT.
- Copyright (c) Microsoft Corporation. Full license: https://github.com/microsoft/onnxruntime/blob/v1.24.3/LICENSE
- Runtime WASM/module files load lazily from the pinned jsDelivr package only when neural speech is requested. Model and runtime hosts receive normal download requests; device/browser fallback speech follows the browser's voice-service behavior.

## 메이플스토리 서체

오른쪽 위 UI와 상태창은 넥슨이 제공한 메이플스토리 서체를 사용합니다. 원본 Light·Bold TTF를 기기에 포함하며 외부 글꼴 서버에 접속하지 않습니다. 저작권 및 이용조건 전체는 [글꼴 이용조건](public/fonts/LICENSE-Maplestory.txt)에 포함되어 있습니다.


## 여기어때 잘난체 2

이름표와 칭호에 ㈜여기어때컴퍼니의 원본 Jalnan2 서체를 사용합니다. 글꼴 파일은 변환·서브셋·개작하지 않았습니다. 공식 배포처는 https://www.gccompany.co.kr/font 이며, 저작권 안내와 공식 라이선스 전문을 `public/fonts/identity/NOTICE.txt` 및 `public/fonts/identity/Jalnan-LICENSE.pdf`에 포함합니다.

## Current-place handwriting (2026-12-01)

Cafe24 Dongdong Regular, copyright Cafe24. Selected via https://noonnu.cc/font_page/341 and downloaded from the publisher's original v3.0 distribution at https://fonts.cafe24.com/. The unmodified WOFF2 and original License-Dongdong.pdf are bundled in public/fonts/location/. Free commercial web embedding and redistribution are permitted under SIL OFL 1.1; standalone font sale is prohibited. See the included PDF and README for full provenance.

## pixelfx (combat hit, critical and defeat sprites)

- Project: https://github.com/patch-gg/pixelfx
- Copyright (c) 2026 Patch; Copyright (c) 2026 Hugo Duprez (Sprite Fusion pixel art VFX). License: MIT License.
- Used: `impacts/hit-spark`, `impacts/crit-hit`, `pickups/collect-burst`. They are rendered once by `scripts/bake-pixelfx-vfx.mjs`, recoloured to the Berry Forest palette (cream, lime, pink, yellow, no dark outline), reduced 2x into chunky pixels and saved as `public/art/vfx/hit-pop.png`, `crit-burst.png` and `defeat-sparkle.png`. The leaf and berry chips in `defeat-sparkle.png` are Berry Forest's own pixels.
- No pixelfx code ships with the game; only the baked images and their frame table (`src/vfx/pixelfx/sheets.ts`). The pixelfx gallery font (Patch Pixel) is not MIT and is not used.

MIT License — Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
