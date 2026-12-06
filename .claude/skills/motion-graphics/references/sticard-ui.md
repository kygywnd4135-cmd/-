# Sticard / MEmE. service UI — what the MG section shows

Source: Figma file `25Lxgwh8atE09t8Cc07MMJ`, section `1659:12833` ("Section 1", 9726×4658).
Every screen is a **device pair**: small top screen 639×252 ("메인 로비"/"모듈 - …") stacked over the
main screen 639×750 ("본체 - …"). The two halves of one step sit at the same x (top at y≈1278, main at y≈1313).
Screenshots of the section live in the scratchpad (`svc/section.png`, crops `svc/A_left|B_keyword_q|C_story|D_end.png`).
For production, export each node at 2-3× with `get_screenshot` (maxDimension ≥ 2000).

## The flow (user's words → screens)

| # | step | top screen (639×252) | main screen (639×750) |
|---|---|---|---|
| 1 | write my anxious day with a pen on the tablet | — (no screen in this section; the memo text is `1659:9307`: "오늘 발표 날이다. 눈 뜨자마자... 하.. 떨린다 …") | lobby `1659:4781` has the "오늘 스티커 만들기" button that starts it |
| 2 | AI summarises it into keywords | `1659:1518` keyword chips: 미래 걱정 2 / 신체적 반응 2 / 희망적 사고 1 / 자기의심 1 | `1659:8164` "내가 버린 생각 키워드" — "오늘은 **미래에 대한 걱정**과 **신체적 반응**이 주요 증상이에요." + coloured keyword bubbles (말이 안 나오면 어떡하지? / 손이 차가워 / 하.. 떨린다 …) |
| 2b | keyword detail | `1659:4484` orange "하..떨린다" | `1659:8545`, `1659:8928` "키워드 분석": orange/yellow insight card, bar chart (12회), same-keyword chips, the memo with the keyword highlighted |
| 2c | 3 follow-up questions | `1659:1924/2225/2526` step dots 1·2·3 | `1659:6846/7174/7508` question card + 3 pill answers (green/pink/orange) + mic button, "건너뛰기" |
| 3 | AI turns it into a short comic with a character | `1659:3527`, `1659:5278` keyword node-graph (keywords → answers → one dot) | `1659:11776`/`7842` "카드를 만드는 중이에요… 40 %" (white card filling with **halftone dots**) → `1659:11110` "카드를 뒤집어보세요" green card + "click!" → `1659:11458` (639×1775, scrolls) black "I CAN DO IT!" Rabbit card + 4-panel story (발표 날 아침 → 대본 → 마이크 → 해냄) + "스티커 만들러 가기" |
| | | `1659:2828` graph ends in the rabbit face; `1659:3190` "Rabbit / 두려움에 떨었지만 멋지게 해낸 토끼 / 2026.11.30" | |
| 4 | cheer the character on | `1659:3889` the 4 story panels in a row | `1659:9308` "주인공을 위한 한마디": "두려움에 떨었지만 멋지게 해낸 토끼에게 어떤 이야기를 해주고 싶나요?" + green voice waveform + mic |
| 5 | AI makes my own sticker | `1659:4188` "Today's Sticker / 여우는 왜 자신감이 없던걸까요?" | `1659:10008` "스티커를 만들고 있어요… 20 %" (halftone dot card) → `1659:9686` "오늘의 스티커 완성! 언제나처럼 무서워도 천천히 하나씩 해보는거야!" rabbit LET'S GO sticker + "스티커 붙이러 가기" |
| 6 | decorate the lobby → my emotion mood board | `1659:74` Sticker tray, `1659:436` Card tray, `1659:824` Balloon (text bubble + colour swatches), `1659:1176` "2026 / 11" | `1659:4781` lobby collage (cards, stickers "finally", "oops", "SO HYPED", balloons "정말 멋져 Bro", "11.28의 기록") ; `1659:6720` month calendar with a sticker per day ; `1659:1511` day card "Butter / 밤샘 마감 끝에 침대 위에 녹아내린 버터" |

Section titles on the canvas (display type, usable as MG chapter cards): **"Today's Keyword"**, **"TODAY'S EPISODE"** (slab), **"Today, You are..."**, **"Today's Sticker"**.

## Look

- **Paper:** off-white #F8F6F7 with a faint square grid (same grid as the app background); question/loading screens are grey #D8D8D8 with a white grid.
- **Ink:** black #000 for buttons, nav arrows, the story card background.
- **Accents (UI):**
  - neon green #42FF78 (primary; answer 1, flip card, waveform, "Today, You are" dot); dark green #1FAC6D
  - pink #FF9DCD / magenta #E482D5
  - orange #FE8438 / #F57622 (keyword "신체적 반응", insight card)
  - lavender #A99EF5, peach #FEB992
  - yellow insight card ≈ #F4D53A
- **Type:** Pretendard-style UI sans; condensed display (Anton-like) for "Today's Sticker"/"Rabbit"; a slab for "TODAY'S EPISODE".
- **Characters:** rubber-hose 1930s-cartoon black rabbit (and a fox, "여우는 왜 자신감이 없던걸까요?") in muted vintage comic colour; stickers are neon/print style (SO HYPED, finally, oops, LET'S GO).
- **Built-in dot matrix:** both loading screens fill a white card with green **halftone dots** that grow with the %. This is the hook between the app and the ad's dot-matrix signature: the MG can push through these dots (verse.push_in) or reprint UI cards with them.
- **UI motion hints already in the design:** step dots 1→2→3, keyword node-graph lines converging to one dot, flip card with "click!", scrolling story strip, voice waveform, % loader.

## Using it in the MG

- The intro/outro of the ad are purple comic (#16042a/#7b5cff/#f08a30); the app is white-grid + neon green. Bridge them with the dot matrix and hard print-style cuts, not soft fades.
- Show the UI as the device pair (small screen over big screen) or crop to one card. Don't redraw the UI: use the Figma exports 1:1, the way the app code does.
- Slot (edit C, under 1 minute): 35.49 s = 852 frames at 24 fps, 13.17 → 48.67 s of the film, 17 bars of BGM3 (115 BPM, bar 2.087 s).
  - Measured on the final mix (bar starts, film time): full energy 13.17–29.86 s (8 bars); quiet breakdown 29.86–40.30 s (5 bars, ≈ -27 dB vs -16.8 dB); build 40.30–42.38 s; re-drop 42.38–48.67 s (3 bars) into the outro.
  - Product render (7–10 s) fits the breakdown: 4 bars = 8.35 s = 200 frames, 29.86–38.21 s, then 38.21–42.38 bridges back to the UI and the re-drop lands on the sticker / mood board.
- Step 1 (handwriting) has no UI screen in this section. Ask the user for it or use the intro's handwriting footage.
