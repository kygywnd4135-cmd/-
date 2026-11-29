# 메인로비 스티커 보드 프로토타입

`index.html` 한 파일에 모든 화면과 인터랙션이 들어 있어요.
이미지는 `assets/`에 있어요.
빌드 과정 없이, 파일을 고치고 새로고침하면 바로 반영돼요.

## 미리보기 (GitHub Pages)

1. 레포의 **Settings → Pages**로 가요.
2. **Build and deployment → Source**에서 `Deploy from a branch`를 골라요.
3. 브랜치를 고르고 폴더를 `/docs`로 지정한 다음 **Save**를 눌러요.
4. 1~2분 뒤 `https://<계정>.github.io/<레포>/` 주소가 생겨요.

누가 push하든 같은 주소에 1~2분 안에 반영돼요.

> 비공개(private) 레포는 유료 플랜이어야 Pages를 쓸 수 있어요.

## 친구랑 같이 고치기

1. **Settings → Collaborators → Add people**에서 친구를 초대해요.
2. 친구가 초대를 수락하면 같은 레포에 push할 수 있어요.
3. 고치기 전에는 항상 `git pull`로 최신 상태를 받아요.
   - 둘이 동시에 같은 줄을 고치면 충돌이 나요.
   - 큰 작업은 각자 브랜치를 만들어서 Pull Request로 합치는 게 안전해요.
4. 같은 파일을 정말 동시에 타이핑하면서 고치고 싶으면 VS Code의 **Live Share** 확장을 같이 쓰세요.
   - GitHub 자체에는 실시간 동시 편집 기능이 없어요.

로컬에서 볼 때는 `docs/index.html`을 브라우저로 열면 돼요.

## 어디를 고치면 되나

`index.html` 안에서 아래 이름으로 검색하세요.

| 바꾸고 싶은 것 | 검색어 |
|---|---|
| 로비 카드·스티커 배치 | `const items = [` |
| 꾸미기 팝업 스티커 목록 | `const STICKERS = [` |
| 키워드 칩 (오늘의 이야기) | `const KW = [` |
| 사전질문 4개와 답변 | `const QS = [` |
| 사전질문 완료 요약 3줄 | `const SUMMARY = [` |
| 이야기 카드뉴스 4장면 | `const SCENES = [` |
| 이야기 바꿔보기 AI 문구·답변 | `const ENDING = [` |
| 엔딩 이미지 | `const ENDING_IMG` |
| 여우 스티커 9개 | `const FOX = ` |
| 색상 | 맨 위 `:root{` |

### 이미지 넣기

- **카드뉴스 장면 이미지**
  1. 이미지를 `assets/`에 넣어요.
  2. `SCENES`의 각 장면에 `img:'assets/scene1.webp'`를 추가해요.
  3. 이야기 바꿔보기 목록의 썸네일에도 자동으로 같이 들어가요.
- **엔딩 이미지**: `const ENDING_IMG = 'assets/ending.webp'`로 지정해요.

## 조작 메모

- **오늘의 이야기 → 질문 단계**
  - Enter 1번: 음성 인식 중(…)
  - Enter 2번: 답변이 써져요.
  - 폰에서는 오른쪽 아래 → 버튼이 Enter와 같아요.
- **Esc**: 한 단계 뒤로 가요.
- **꾸미기 편집**
  - 스티커를 드래그하면 움직여요.
  - 모서리 핸들로 확대하거나 회전해요.
  - 아래 툴바에서 레이어 순서를 바꾸거나 삭제해요.
