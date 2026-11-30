Figma 에서 카드 그룹을 SVG 로 내보낸 파일을 `<카드 id>.svg` 이름으로 넣으면 화면에 들어갑니다.

- 작은 카드(메인 로비): `art/<id>.svg`
- 큰 카드(이야기 소개 등): `art/large/<id>.svg`

| id | 카드 | Figma 그룹 (작은 / 큰) |
|---|---|---|
| rabbit | 두려움에 떨었지만 멋지게 해낸 토끼 | Group 2147228812 / 2147228810 |
| keycap | 영문도 모른 채 한 대 맞은 키캡 | Group 2147228811 / 2147228793 |
| butter | 밤샘 마감 끝에 침대 위에 녹아내린 버터 | Group 2147228813 / 2147228807 |
| email | 잘못 누른 전송 버튼에 얼굴이 빨개진 팝업창 | Group 2147228814 / — |
| moon | 하루 종일 베게를 끌어안고 쉬어간 달 | Group 2147228816 / — |

새로 내보낸 SVG 는 그림자 여백이 달라질 수 있으니 `src/cards/cards.ts` 의 SMALL_BOX / LARGE_BOX 값
(SVG 안 흰 카드 rect 의 x, y, width, height)도 함께 맞춰 주세요.
