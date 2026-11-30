# sticard 달력뷰 (`#/calendar`) — 넘겨받는 법

sticard 의 `calendar` 화면(지금은 "준비 중" placeholder)을 Figma 달력뷰(본체 1500:11731 / 모듈 1500:6327)대로 구현한 것.
새 패키지 설치 없음. `src/scenes/calendar/` 폴더 하나 + `registry.ts` 4줄이 전부다.

## 방법 A — 명령 한 줄 (추천)

sticard 폴더에서 `main` 이 최신인 상태로:

```bash
git am /경로/sticard-calendar.patch
npm run build
git push
```

`git am` 이 커밋까지 만들어 준다 (README 에 달력뷰 설명도 같이 들어감). push 하면 GitHub Pages 에 1~2분 뒤 반영.
충돌이 나면 `git am --abort` 하고 방법 B.

## 방법 B — 직접 넣기

1. 이 폴더의 `calendar/` 를 sticard 의 `src/scenes/calendar/` 로 복사
2. `src/scenes/registry.ts` 맨 위 import 에 두 줄 추가

   ```ts
   import { CalendarMain } from './calendar/CalendarMain'
   import { CalendarSmall } from './calendar/CalendarSmall'
   ```

3. 같은 파일의 `id: 'calendar'` 항목에서 `...placeholder,` 를 이렇게 바꾸기

   ```ts
       Small: CalendarSmall,
       Main: CalendarMain,
   ```

4. `npm run build` → push

## 동작

- 작은 화면: 연도 + 큰 월 숫자, 양옆 점 화살표로 이전/다음 달
- 큰 화면: 날짜 칸마다 그날의 색·스티커. 좌우로 넘겨도 달이 바뀜 (마우스는 끌어서)
- 앞뒤 달 날짜는 흐리게 (칸 30%, 스티커 20% — Figma 값)
- 4~6줄 달 모두 지원. 6줄이면 줄 높이가 줄고 스티커도 같이 줄어듦
- "오늘의 이야기 확인" → 오늘의 키워드, 동그란 격자 버튼 → 메인 로비
- 날짜별 데이터는 `calendarData.ts` 의 `CALENDAR_ENTRIES` (키 `YYYY-MM-DD`). 처음 보여 줄 달은 `DEFAULT_MONTH` (2026년 11월)

## 알아 둘 것

- Figma 는 11월 1일이 **목요일**로 그려져 있는데 실제 2026년 11월 1일은 **일요일**이다. 실제 요일대로 그렸기 때문에
  스티커가 Figma 와 다른 칸(같은 날짜)에 있다. Figma 배치 그대로가 필요하면 말해 줘.
- 23일 칸이 진한 회색(#d0c9cd)인 이유가 Figma 에 없어서 일단 그 날짜 색으로만 넣었다 (오늘 표시인지 선택 표시인지 확인 필요).
- 확인: `npm run build` 통과, 820×1180 브라우저에서 10·11·12월 넘겨 봄. 실제 아이패드 터치는 아직 확인 안 함.
