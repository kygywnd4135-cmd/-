# Sticard — 작업 규칙

듀얼 스크린 전용 기기(작은 화면 위 639×252 + 큰 화면 아래 639×750)를 아이패드 한 대에서 흉내 내는 PWA 프로토타입.
사용자가 화면별 인터랙션을 설명하면 그 화면을 하나씩 구현한다. 기능이 불분명하면 구현 전에 물어본다.

- Figma: file `25Lxgwh8atE09t8Cc07MMJ`, 페이지 node `1483:14246`. 각 화면의 small/main node ID 는 `src/scenes/registry.ts` 에 있다.
- 화면 코드는 Figma px 를 그대로 쓴다. 스케일은 `DeviceStage` 가 처리. Tailwind 는 쓰지 않는다 — CSS Modules + `src/styles/tokens.css` 변수.
- 터치는 반드시 `src/touch` 도구를 쓴다 (click 이벤트 금지 — 터치 지연·스케일 보정 문제). 새 제스처가 필요하면 `src/touch` 에 추가하고 `#/touch-lab` 에서 확인할 수 있게 한다.
- 사용자는 맥(마우스·트랙패드)에서도 테스트한다. 모든 제스처에 마우스 대체 조작을 둔다 (README "맥에서 테스트" 표). 마우스 전용 안내는 `mouse-only` 클래스.
- 배포: `main` push → GitHub Pages (https://becky00301.github.io/sticard/). 아이패드 앱은 Capacitor(`ios/`, `npm run ios`) — 웹 코드 하나로 PWA·앱 둘 다 만든다. `ios/` 의 Info.plist(세로 고정·상태 표시줄 숨김·아이패드 전용)를 유지할 것.
- 스티커는 새로 그리지 말고 Figma 이미지를 그대로 쓴다: `<StickerImage id="…" />` (`src/stickers`, 40종). Figma 화면에서 시트를 크롭해 쓴 자리는 `<StickerCrop id crop={imageTransform} width height />` 로 똑같이 배치한다 (어느 스티커인지는 크롭 영역과 `sheetRect` 를 비교). 새 시트가 생기면 `design/sticker-sheets/` 에 넣고 `scripts/slice-stickers.py` 의 PACKS 에 추가.
- 카드는 사용자가 벡터로 준다 → `src/cards/art/<id>.svg` 에 넣으면 `<CardSlot id>` 가 자동으로 쓴다. 없으면 임시 카드.
- 손글씨는 손가락도 되어야 한다 (Scribble 은 펜슬 전용이라 안 씀) → `<HandwritingPad>` + `src/lib/handwriting.ts` (Google 손글씨 엔진에 획 좌표 전송, 비공식·인터넷 필요).
- Figma 프레임이 90° 회전되어 있어 metadata 좌표가 화면 좌표와 다르다. 위치는 `use_figma` 로 `absoluteBoundingBox` 를 프레임 기준으로 빼서 읽는다. 배경 격자 타일(49.854px 사각형) 때문에 프레임 통째 `get_design_context` 는 잘리므로 자식 노드 단위로 읽는다.
- 스크롤 영역에는 `scroll-x` / `scroll-y` 클래스 (body 는 touch-action: none).
- 본체(큰 화면)는 Figma 캔버스처럼 카메라가 있다 (`src/scenes/lobby/boardCamera.ts`): 콜라주·붙인 요소는 "월드" 좌표(Figma 좌표 그대로)에 두고, 화면 좌표 = 월드 × zoom + (x, y). 누른 자리를 쓸 때는 `screenToWorld` 로 바꾼다. 화면에 고정돼야 하는 것(아래 흐림·버튼)은 월드 밖에 둔다. 판 위 `TransformCanvas` 는 `pinch="same-item"` · `plainWheel="ignore"` 로 두 손가락·휠을 카메라에 양보한다.
- 포인터 붙잡기는 `capturePointer` (`src/touch/capture.ts`) — `setPointerCapture` 를 직접 부르지 않는다 (이미 뗀 손가락이면 예외가 나서 제스처가 반쯤 시작된 채 멈춤).
- 화면 이동은 `useFlow` (`src/flow/flowStore.ts`). 새 화면 ID 는 `src/flow/sceneIds.ts` 와 `registry.ts` 양쪽에 추가.
- 확인: `npm run build` (타입 검사 포함), 브라우저 820×1180(세로 아이패드)에서 확인.
