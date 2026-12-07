# 애니메이션 그림체 바이블 (2026-12-04, 원문 보존)

처음·끝 애니메이션과 모든 캐릭터·제품·토끼 시트의 기준. GPT 이미지 생성으로 시트를 만들고, Seedance 2.5 I2V로 영상화했다.

- 원작 스타일 레퍼런스: KREAM 광고 (`sheets/K0_kream_full_ad.jpg`).
- 색 결정: 사용자가 "그냥 그대로 드가자" → 크림슨 레드 포인트 유지(주황 변경 안 함). 브랜드 네온 그린/라임은 후반 효과에서만.
- 시트 이미지: `sheets/characters/` (턴어라운드·표정·제품).
- 토끼는 사람 얼굴 규칙을 씌우면 "징그럽게" 나옴 → 원본 디자인 100% 유지, 렌더링만 변환 (7번).
- Seedance MOTION 블록 (인트로에 사용):
```
MOTION: anime-style limited animation on twos, snappy and abrupt timing, strong
held poses that snap into the next pose, no floaty or smooth drifting motion.
Smear frames on fast movement, white jagged starburst impact frames on key hits,
comic halftone motion trails. Dynamic camera: fast push-ins, crash zooms,
whip pans with heavy motion blur, low-angle fisheye on action, foreground objects
thrusting toward the lens with exaggerated perspective.
```
- 규칙: GPT 2:3(1024×1536)→9:16은 좌우가 잘림, 3:2→16:9는 위아래가 잘림. 15초를 한 번에 생성하지 말고 4–6초 클립에서 좋은 0.5–2초만 쓴다.


---

## 1. 원작(KREAM) 그림체 정밀 분석 + 흑발 캐릭터 얼굴/시트 프롬프트

좋아, 이번엔 그림체를 얼굴 부위 단위까지 쪼개서 분석했어. 프롬프트로 바로 가면 GPT가 자기 기본 그림체로 끌고 가니까, 먼저 이 그림체를 결정하는 규칙부터 정리할게.

---

## 1. 그림체 정밀 분석 (레퍼런스 1~3)

### 얼굴 구조: 제일 중요해
| 부위 | 특징 |
|---|---|
| **얼굴형** | 세로로 긴 달걀형, 옆선이 거의 직선이고 턱은 좁고 둥글어. 가로:세로가 대략 1 : 1.4 |
| **비율** | **눈 아래가 길어.** 눈이 얼굴 중간쯤에 있고 그 아래로 볼이 길게 내려가다가 **입이 아주 낮게** 붙어 있어. 이 "긴 중안부"가 그림체의 정체성이야 |
| **피부** | **순백에 명암이 0.** 얼굴엔 그림자를 거의 안 넣어. 근데 농구남은 피부가 라벤더 회색이야. **피부 명도로 캐릭터 성격을 구분해** (순한 캐릭터는 흰색, 센 캐릭터는 회색) |
| **눈** | 작고 미간이 넓어. 눈꺼풀은 얇은 선 하나고, 눈동자는 **작은 검은 점**에 하이라이트가 없어. 메이는 눈꼬리가 위로 올라가고 끝에 속눈썹 획이 2~3개 있어. 기본 시선은 **반쯤 감은 눈으로 옆을 흘겨보는** 무심한 눈빛 |
| **눈썹** | 아주 얇은 한 획이거나 앞머리에 가려서 안 보여 |
| **코** | 비니남은 눈썹 근처에서 시작해 아래로 내려오는 **열린 선 하나**. 메이는 거의 없어 |
| **입** | 아주 작아. 다문 입은 짧은 선 하나, 벌린 입은 **회색으로 채운 반달 모양**에 이빨이나 혀는 없어 |
| **귀** | 크고 둥근 C자 모양이고 옆으로 튀어나와. 안쪽 선은 최소한만 |
| **감정 표현** | 얼굴 근육으로 안 해. **만화 기호로 해** (땀방울 하나, 볼에 빗금 `///`) |

### 머리카락
- **단색으로 꽉 채운 큰 그래픽 덩어리**에 안쪽에 머리결 선을 몇 개만 넣어
- 끝이 뭉툭하고 실루엣이 단순해. 메이는 히메컷 단발인데 **안쪽에 빨간 브릿지**가 있어

### 손: 이 그림체의 숨은 시그니처
- 얼굴은 단순한데 **손은 디테일이 많아.** 손가락이 길고 마디가 앙상하게 드러나
- **손톱은 둥근 사각형으로 따로** 그리고, 반지는 선으로 표현해
- 화면에서 손이 얼굴만큼 크게 잡히는 컷이 많아

### 몸·옷
- 성인 기준 7~7.5등신에 팔다리가 살짝 길어
- **오버사이즈 스트릿웨어**에 주름은 외곽선이 아니라 **가는 선 몇 개**로만 표현해
- 그림자는 경계가 딱 끊어진 평평한 보라 면 하나

### 선·채색·질감
- 순검정이 아니라 **진보라색 선**이야. 굵기가 일정하고 얇아. 끝이 안 닫힌 선이 꽤 있어
- **2단 셀 셰이딩**이고 그라데이션이 없어
- 화면 전체에 **고운 노이즈 그레인**이 있고 살짝 부드럽게 번져 있어
- 팔레트: 진보라 계열 모노톤(검보라, 탁한 보라, 라벤더 회색, 흰색) + **크림슨 레드 하나**

---

## 2. 냉정하게 짚을 것 3가지

### ① 하늘색은 이 세계관에서 못 써
4번 컨셉의 핵심이 하늘색 옷이랑 민트 네일인데, 이 그림체의 정체성은 **"보라 모노톤 + 빨강만"**이야. 파랑을 넣는 순간 다른 작품처럼 보여.

**내 추천:** 하늘색 옷은 **아주 연한 라벤더 화이트**로 바꿔. 원래 연한 색이라 이 팔레트에 자연스럽게 녹아. 그리고 빨강을 줄 곳을 2~3개만 골라. 예를 들면 **별 헤어핀 하나, 긴 손톱, 어깨 리본**.

굳이 파랑을 유지하고 싶으면 "이 캐릭터만 예외적으로 파랑" 같은 의도된 설정이어야 해. 그냥 두면 실수처럼 보일 거야.

### ② 디테일을 덜어내야 해
사진 속 별 스티커, 볼 글리터, 반지 7개, 네일 아트, 리본을 다 넣으면 이 그림체의 "덜어낸 맛"이 깨져. **시그니처 3개만** 남겨:
- **긴 생머리 + 무거운 일자 앞머리**: 실루엣 담당
- **별 헤어핀**: 소품 담당
- **긴 아몬드형 손톱 + 반지 몇 개**: 이 그림체가 손을 디테일하게 그리니까 딱 맞아떨어져

볼 메이크업은 **볼에 작은 빨간 별 하나 + 빗금 몇 개**로 바꾸면 원작 기호 체계랑 맞아.

### ③ GPT는 자기 그림체로 끌고 가
GPT 이미지 생성은 기본적으로 **눈을 키우고, 예쁘게 다듬고, 부드러운 그라데이션을 넣으려는** 경향이 강해. 그래서 프롬프트에 **"하지 말 것"을 꽤 길게** 써야 하고, **한 번에 시트 전체를 뽑으면 안 돼.** 얼굴을 먼저 고정하고 그걸 다시 레퍼런스로 넣는 3단계가 훨씬 안정적이야.

그리고 4번이 실제 인물(모델·아이돌) 사진이면, **얼굴은 닮게 하지 말고 패션이랑 무드만** 가져가는 게 맞아. 공개하거나 상업적으로 쓸 거면 초상권 문제가 생길 수 있어. 아래 프롬프트에도 그렇게 써뒀어.

---

## 3. 프롬프트 (3단계)

### STEP 1: 얼굴 고정 (흉상 1장)
이미지 4장을 전부 첨부하고 넣어.

```
Create a single bust portrait of a NEW original character.

HOW TO USE THE ATTACHED IMAGES:
- Images 1, 2, 3 = STYLE reference ONLY. Match their drawing style, face proportions,
  line quality, shading method, color palette and texture as exactly as possible.
  Do NOT copy those characters.
- Image 4 = CONCEPT reference ONLY: take the hairstyle, fashion, accessories and mood.
  Do NOT copy the photo's realism, and do NOT make the face resemble the real person.

FACE (most important, follow strictly):
- Long, vertically elongated egg-shaped face, nearly straight sides, narrow softly
  rounded chin. Face width to height about 1 : 1.4.
- Eyes sit at the middle of the face; long mid-face below the eyes; tiny mouth placed
  very low, close to the chin.
- Skin is flat pure white with NO shading, no blush gradient, no highlights.
- Small, wide-set, upward-slanted almond eyes, half-lidded, glancing sideways.
  Eyelid = one thin line, iris = small solid black dot with NO catchlight,
  2-3 short eyelash ticks at the outer corners.
- Eyebrows: very thin single strokes, mostly hidden under the bangs.
- Nose: almost none, at most one tiny open line.
- Mouth: tiny short line, slightly pouty, deadpan cool expression.
- Ears: simple rounded C shapes.
- One small crimson red star mark on one cheek with 3 short diagonal hatch lines
  as a graphic blush.

HAIR: very long straight hair with heavy blunt hime-cut bangs, drawn as one big flat
solid near-black violet shape with only a few thin interior strand lines, blunt chunky
silhouette. Two star hair clips: one white, one crimson red.

OUTFIT (visible part): off-shoulder fitted long-sleeve top in very pale lavender-white,
thin ribbon ties on the shoulders.

LINE & COLOR:
- Thin, uniform-weight clean line art in dark violet (not pure black), some lines
  left open-ended.
- Two-tone hard cel shading on clothes and hair only, flat shapes, no gradients.
- Strict palette: near-black aubergine, dusty violet, lavender grey, white,
  and crimson red as the ONLY saturated color.
- Fine film grain over the whole image, slightly soft, subtle vignette.
- Background: plain dark violet with soft blurred bokeh dots.

DO NOT: big anime eyes, sparkly eyes, eye highlights, cute moe face, rosy cheeks,
soft gradient shading, painterly rendering, 3D look, thick outlines, glossy hair
highlights, blue or teal colors, realistic face, Western cartoon style,
generic "AI illustration" look.
```

마음에 드는 얼굴이 나올 때까지 이 단계만 돌려. **여기서 타협하면 뒤가 다 무너져.**

### STEP 2: 턴어라운드 시트
STEP 1 결과물 + 1~3번 스타일 이미지를 첨부해 (4번은 이제 빼도 돼).

```
Using the character from the attached portrait (keep her face EXACTLY the same) and the
same art style as the other attached reference images, create a character turnaround
sheet: full body, standing neutral pose, 4 views side by side —
front, three-quarter, side profile, back. Same scale, aligned on one ground line,
plain light lavender-grey background, no text, no labels.

BODY PROPORTIONS: adult, about 7 to 7.5 heads tall, slim, narrow shoulders,
slightly elongated limbs, long thin neck.
HANDS: long bony fingers with visible knuckles, long almond-shaped nails drawn as
separate shapes, filled crimson red, a few thin rings drawn as simple lines.
Hands are more detailed than the face — this is a key style trait.

OUTFIT: off-shoulder fitted long-sleeve top in very pale lavender-white with thin
ribbon ties at the shoulders, white mini shorts, chunky glossy boots in light lavender-grey.
Clothing folds drawn with only a few thin lines, shadows as flat hard-edged violet shapes.

Keep: thin uniform dark-violet line art, two-tone hard cel shading, flat pure white skin,
strict violet monochrome + crimson red accent palette, fine film grain.

DO NOT: change the face, big eyes, gradients, blue or teal, thick outlines, 3D, chibi
proportions, extra accessories.
```

### STEP 3: 표정·손·디테일 시트

```
Same character, same face, same art style as attached. Create a model sheet on a plain
light lavender-grey background, no text:
- Top row: 5 head shots with expressions — deadpan side glance, smug half-smile,
  bored pout with puffed cheek, shocked with small grey half-moon open mouth and one
  sweat drop, sly wink.
  Emotions shown with manga symbols (sweat drop, cheek hatch lines), NOT with big
  facial deformation.
- Bottom row: 2 close-ups of her hands (holding a smartphone, resting flat on the floor)
  with long bony fingers, red almond nails, thin rings; 1 close-up of the star hair clips.

Keep: elongated face with low tiny mouth, small wide-set dot eyes without highlights,
flat white skin, thin dark-violet lines, hard two-tone cel shading,
violet monochrome + crimson red only, fine film grain.
```

---

## 4. GPT 쓸 때 팁

- **첨부 이미지마다 역할을 꼭 말로 지정해.** "1~3은 스타일만, 4는 컨셉만" 이걸 안 쓰면 GPT가 사진 얼굴을 따라가거나 메이를 복제해
- 결과가 그림체에서 벗어나면 새로 뽑지 말고 **같은 대화에서 콕 집어 고쳐.** 예: "눈이 너무 커, 레퍼런스 2번처럼 작은 점 눈으로", "얼굴에 그라데이션 빼". 이렇게 하나씩 고치는 게 훨씬 빨라
- 시트에 글자 라벨은 넣지 마. 깨지기 쉽고 나중에 영상 레퍼런스로 쓸 때 방해만 돼
- 4번 사진처럼 **위에서 내려다보며 바닥에 엎드린 포즈**는 원작의 과감한 앵글이랑 잘 맞아. STEP 3 다음에 "키 비주얼 포즈"로 따로 한 장 뽑아두면 나중에 시댄스 첫 프레임으로 쓰기 좋아

STEP 1 결과 나오면 보여줘. 원작이랑 어디가 어긋났는지 짚어서 수정 프롬프트 써줄게.

---

## 2. 금발 캐릭터: 둥글둥글한 얼굴 버전 프롬프트

이게 왜 뾰족하게 나왔는지 보니까, 내가 앞 프롬프트에 넣은 **"세로로 긴 달걀형 얼굴, 좁은 턱"** 때문이야. 그건 비니남 기준이었고, **메이는 같은 그림체 안에서도 얼굴 설계가 달라.**

## 메이가 둥글어 보이는 이유

- **얼굴형**: 세로로 길지 않고 **떡처럼 통통한 둥근 얼굴**이야. 볼이 아래쪽에서 오히려 넓어지고, 턱은 뾰족하지 않고 둥글게 뭉툭해. 가로:세로가 대략 1 : 1.15
- **볼**: 한쪽 볼을 부풀린 표정이 핵심이야. 얼굴 외곽선이 볼에서 **바깥으로 볼록하게** 나와
- **머리카락**: 각진 데 없이 **둥근 바가지 모양** 덩어리
- **옷**: 후드가 **포근하게 부푼 형태**고, 그림자 경계도 직선보다 곡선이야
- **목**: 거의 안 보여. 옷깃에 묻혀 있어서 머리랑 몸이 붙어 보이고, 그게 귀여운 인상을 만들어
- 그런데 **눈은 여전히 작고 가늘어.** 둥근데 귀엽기만 하지 않고 무심한 이유가 이거야. 이건 꼭 지켜야 해

냉정하게 하나만 짚을게. "둥글게" 하라고 하면 GPT가 **머리를 키우고 눈을 키워서 치비(SD 캐릭터)로** 가버리기 쉬워. 그러면 다른 두 캐릭터랑 같은 작품처럼 안 보여. 그래서 **등신은 6.5~7로 붙잡고, 눈 크기는 그대로 작게** 고정해뒀어.

---

첨부: **원작 1~3번 + 이 메이 이미지(얼굴 기준용으로 한 번 더) + 첫 번째 여자 캐릭터 결과물 + 금발 사진**

```
FULL-BODY character design of a NEW original female character, head to toe.
Vertical portrait image (2:3).

HOW TO USE THE ATTACHED IMAGES:
- Images 1, 2, 3 = STYLE reference ONLY (drawing style, line, shading, palette, texture).
  Do NOT copy those characters or their camera framing.
- Image 4 (the girl with red headphones) = PRIMARY FACE-SHAPE reference: copy her round,
  soft, chubby face construction and her rounded, puffy overall shapes.
  Do NOT copy her hairstyle, headphones or outfit.
- Image 5 (the first female character) = SAME-UNIVERSE reference: match her rendering,
  line weight and palette. Do NOT copy her face, hair or outfit.
- Image 6 (photo) = CONCEPT reference ONLY: take the hair, the apple-print sweatshirt
  and the mood. Do NOT copy the photo's realism or the real person's face.

OVERALL FEEL (most important): soft, round and squishy. Every shape is built from
rounded curves — round face, round puffy hair mass, puffy clothes, rounded shoes.
No sharp corners, no pointy chin, no angular shadows.
But keep her cool and deadpan, not cutesy.

FRAMING: long shot, ENTIRE body from the top of the hair to the soles of the shoes,
both feet fully visible on the ground, empty margin above and below, character takes up
about 85% of image height. Nothing cropped.

POSE & GAZE:
- Standing facing the viewer, relaxed slightly slouchy pose, weight on one leg,
  hands half-hidden in the long sleeves, fingertips visible.
- Looking DIRECTLY INTO THE CAMERA. Both irises (small solid black dots) are placed
  exactly in the CENTER of the eyes, making direct eye contact.
  NOT looking sideways, NOT side glance, NOT looking down.

BODY: adult woman, about 6.5 to 7 heads tall (NOT chibi), soft rounded shoulders,
short neck mostly hidden by the sweatshirt collar.

SKIN: flat fair white skin, no shading, no blush gradient.

FACE (copy the girl with red headphones):
- Round, soft, mochi-like face, face width to height about 1 : 1.15.
- Full chubby cheeks that bulge slightly outward at the lower half of the face,
  blunt rounded chin, no pointed chin, no sharp jawline.
- Eyes stay SMALL: small wide-set almond eyes, half-lidded and drowsy,
  dot irises with no catchlights, 2-3 short eyelash ticks at the outer corners.
- Thin eyebrows, almost no nose, tiny pouty mouth placed low,
  one cheek slightly puffed.
- Dreamy, blank, slightly bored expression.

HAIR (keep it graphic, not detailed):
- Very long, voluminous, wavy-curly hair reaching below the waist, forming a big round
  puffy cloud-like mass around the face, with soft wispy bangs parted in the middle
  so both eyes are clearly visible.
- Color: muted pale champagne blonde, desaturated, NOT bright yellow.
- Drawn as ONE big flat-filled rounded silhouette with a soft wavy scalloped outline,
  only a few long thin S-curve lines inside, one darker blonde shadow shape with
  curved edges. Two-tone only.
- NO individual strands, NO gradients, NO glossy highlights.

OUTFIT (hip streetwear, soft and puffy):
- Oversized, puffy drop-shoulder charcoal-violet sweatshirt with round slouchy shoulders,
  very long sleeves covering the hands, hem reaching the upper thighs,
  with a vertical row of flat crimson red bitten apple-core prints on the front.
- A short black pleated mini skirt just peeking out under the sweatshirt hem.
- Thick, bunched, slouchy lavender-grey leg warmers over the calves.
- Chunky round-toe white platform sneakers with crimson red laces.
- A small round black crossbody mini bag on a thin strap.
- Folds drawn with only a few thin curved lines, shadows as flat violet shapes
  with soft curved edges.

STYLE: thin uniform dark-violet line art (not pure black), two-tone hard cel shading,
flat shadow shapes, no gradients.
Strict palette for clothing and background: near-black aubergine, charcoal violet,
dusty violet, lavender grey, white, and crimson red as the only saturated accent.
The hair is the exception and stays muted champagne blonde.
Fine film grain. Plain light lavender-grey background.

DO NOT: pointy chin, long narrow face, sharp jawline, angular shapes, side glance,
eyes looking away, eyes covered by bangs, big anime eyes, eye highlights, chibi
proportions, cutesy kawaii face, crop the body, cut off feet, realistic face,
detailed hair strands, hair shine, bright yellow hair, gradients, blue colors,
thick outlines, 3D.
```

---

**이렇게 나오면 이렇게 고쳐 (같은 대화에서):**

| 증상 | 보낼 말 |
|---|---|
| 아직 얼굴이 길쭉함 | `Make her face rounder and chubbier, like the girl with red headphones: full cheeks bulging at the bottom, blunt round chin.` |
| 너무 귀여워짐 (눈 커지고 치비화) | `Keep the round face but make the eyes small and half-lidded again, and make her 7 heads tall. Cool and deadpan, not cute.` |
| 시선이 옆을 봄 | `Move both iris dots to the exact center of the eyes so she looks straight at the viewer. Change nothing else.` |
| 머리가 세밀하고 반짝임 | `Simplify the hair into one flat round blonde cloud shape with only a few thin curl lines inside. No strands, no shine.` |

---

## 3. 제품 시트 (태블릿·펜) 프롬프트 + 색 판단

응, **무조건 만들어둬야 해.** 오히려 캐릭터 시트보다 더 중요해.

- **영상 모델은 제품을 제일 잘 망가뜨려.** 컷마다 다이얼 위치가 바뀌거나, 화면 비율이 늘어나거나, 펜 단면이 둥글어졌다 각졌다 해. 캐릭터는 조금 달라져도 넘어가지만 **제품 광고에서 제품이 바뀌면 끝이야**
- 원작 KREAM 광고에서도 신발을 **같은 선 그림체의 플랫 벡터로 따로 그려서** 턴테이블까지 돌렸어. 제품을 그림체로 번역한 기준 이미지가 있어야 컷마다 똑같이 나와
- 시댄스에 넣을 때도 **제품 시트를 레퍼런스로 같이 넣으면** 형태가 훨씬 덜 녹아

---

## 시트 만들기 전에 결정할 것 두 가지

### ① 색: 지금 빨강이랑 주황이 싸워. 이게 제일 중요해
원작 광고의 진짜 공식은 **"유일한 유채색 = 제품"**이었어. 빨강이 곧 조던 신발 색이었고, 캐릭터의 빨간 소품은 전부 그 신발을 가리키는 장치였어.

근데 지금은 캐릭터 포인트가 **크림슨 레드**고 제품은 **주황 펜 + 보라 다이얼**이야. 빨강과 주황은 색상이 가까워서 한 화면에 같이 있으면 **제품이 안 튀고 탁해져.**

**내 추천:** 세계관 포인트 색을 **크림슨 레드 → 펜 주황으로 바꿔.** 캐릭터들 빨간 부분(모자, 사과, 네일, 별 핀)을 전부 주황으로 바꾸는 거야. 그러면 "주황 = 이 제품"이 되고 원작 공식을 그대로 가져오게 돼. 보라 다이얼은 배경 보라보다 **채도를 확 높인 전기 보라**로 두면 세계관 안에서도 제품 부품으로 튀어.

캐릭터는 이미 만든 결과물에서 같은 대화로 이렇게만 보내면 돼:
```
Change every crimson red accent on this character to a warm vivid orange (#FF8A3D). Keep everything else exactly the same.
```

빨강을 꼭 지키고 싶으면 그것도 선택이야. 다만 그러면 **제품이 화면에서 덜 보인다는 걸** 감수해야 해.

### ② 펜 모양이 두 이미지에서 달라
첫 번째 이미지는 **원통형 + 원뿔 촉**이고, 두 번째는 **사각 단면 + 한쪽이 깎인 쐐기 촉**이야. 아래 프롬프트는 단독 렌더인 **두 번째(사각)** 기준으로 썼어. 첫 번째가 맞으면 말해줘, 바꿔줄게.

그리고 실제 치수(태블릿 가로·세로·두께, 펜 길이)를 알면 `[ ]` 부분에 넣어. 비율이 정확해질수록 영상에서도 덜 흔들려.

---

## 프롬프트

시트 3장으로 나눴어. 한 장에 다 넣으면 GPT가 디테일을 뭉개.

### SHEET 1: 태블릿
첨부: **원작 1~3번 + 태블릿 사진**

```
Product design sheet of a small handheld writing tablet, redrawn in a flat 2D animation style.
Landscape image (3:2). Plain light lavender-grey background. No text, no labels.

HOW TO USE THE ATTACHED IMAGES:
- Images 1, 2, 3 = STYLE reference ONLY: copy their thin line art, flat two-tone cel
  shading, palette and film grain. Do NOT copy any characters.
- Image 4 (product render) = EXACT PRODUCT reference: reproduce its shape, proportions,
  parts and their positions precisely. Only the rendering style changes, not the design.

PRODUCT (must match the render exactly):
- A long, narrow vertical slab, about [width] x [height] x [thickness] mm
  (aspect ratio about 1 : 3.5), very thin, slightly rounded corners.
- Top section (about the top 1/7 of the front) is a dark charcoal panel.
- A round knurled rotary dial in vivid electric violet sits at the TOP-LEFT corner,
  slightly protruding past the edge.
- Below the dark panel, a large matte off-white screen fills the rest of the front,
  surrounded by a very thin dark bezel.
- Thin metallic grey side edges. A small port slot on the bottom edge.

VIEWS (same scale, aligned, evenly spaced):
front view, back view, left side view, right side view, top edge view,
three-quarter perspective view, plus one close-up of the violet dial.
On the screen in the front view: a few lines of loose handwriting drawn as simple
abstract scribble lines (not readable letters).

STYLE: flat 2D vector-like illustration, thin uniform dark-violet outlines,
two-tone hard cel shading with flat hard-edged shadow shapes, a few sharp white
highlight lines on the edges, no gradients, no reflections, no 3D rendering.
Palette: near-black aubergine, charcoal, dusty violet, lavender grey, off-white,
with the dial in vivid electric violet as the product accent. Fine film grain.

DO NOT: change the proportions, move the dial, round the slab into a phone shape,
add buttons or cameras, add logos or readable text, glossy 3D render, gradients,
perspective distortion in the orthographic views.
```

### SHEET 2: 펜
첨부: **원작 1~3번 + 펜 사진**

```
Product design sheet of a stylus pen, redrawn in a flat 2D animation style.
Landscape image (3:2). Plain light lavender-grey background. No text, no labels.

HOW TO USE THE ATTACHED IMAGES:
- Images 1, 2, 3 = STYLE reference ONLY: copy their thin line art, flat two-tone cel
  shading, palette and film grain. Do NOT copy any characters.
- Image 4 (product render) = EXACT PRODUCT reference: reproduce its shape and proportions
  precisely. Only the rendering style changes.

PRODUCT (must match the render exactly):
- A slim stylus about the size of a ballpoint pen, about [length] mm long.
- SQUARE cross-section body (four flat sides with slightly softened edges), not round.
- Flat square top end.
- The tip end is cut at an angle into a chisel/wedge-shaped point.
- Solid warm vivid orange (#FF8A3D) all over, matte.

VIEWS (same scale, aligned): side view laid horizontally, front face view,
three-quarter perspective view, close-up of the chisel tip, close-up of the flat top end,
and a cross-section diagram showing the square profile.

STYLE: flat 2D vector-like illustration, thin uniform dark-violet outlines,
two-tone hard cel shading (orange + a darker burnt-orange shadow on one side),
flat hard-edged shadow shapes, one sharp white highlight line along an edge,
no gradients, no 3D rendering. Fine film grain.

DO NOT: make it round or cylindrical, add a clip, add buttons, add a cone tip,
add text or logos, glossy 3D render, gradients.
```

### SHEET 3: 크기 기준 (손 + 캐릭터)
**이 시트가 영상에서 제일 쓸모 있어.** 제품 크기가 컷마다 달라지는 걸 막아줘.

첨부: **원작 1~3번 + SHEET 1 결과 + SHEET 2 결과 + 캐릭터 하나(아무나)**

```
Scale and usage reference sheet, flat 2D animation style. Landscape image (3:2).
Plain light lavender-grey background. No text, no labels.

Use the attached tablet sheet and pen sheet as the EXACT product designs — do not change
their shapes, proportions or colors. Use images 1, 2, 3 for the art style.
Use the attached character for the person.

Show 4 panels side by side:
1. Full body: the character standing, holding the tablet in one hand at chest height —
   the tablet is about [tablet length] long, roughly from fingertips to mid-forearm.
2. Close-up: a hand holding the pen like a ballpoint pen, writing on the tablet screen
   laid flat on a desk. The pen is the size of a normal ballpoint pen relative to the hand.
3. Close-up: one hand gripping the tablet vertically, thumb turning the violet dial
   at the top-left corner.
4. Top-down view: tablet and pen lying side by side on a desk, true relative scale.

Hands: long slender fingers with visible knuckles, drawn in the same style as the references.

STYLE: thin uniform dark-violet line art, two-tone hard cel shading, no gradients,
violet monochrome world with the orange pen and the electric violet dial as the
only vivid colors. Fine film grain.

DO NOT: change product sizes between panels, change product shapes, add text,
3D rendering, gradients.
```

---

## 한 가지 더: 시트가 있어도 영상에서 제품은 흔들려

시트를 만들어도 시댄스는 **제품이 크게 나오는 클로즈업에서 형태를 바꿔.** 그래서 이렇게 나눠 쓰는 게 안전해:

- **제품이 작게 나오거나 손에 들린 컷**: 시댄스 + 제품 시트 레퍼런스로 충분해
- **제품 히어로샷, 턴테이블, 다이얼 돌리는 클로즈업**: SHEET 1·2 이미지를 그대로 쓰거나, 갖고 있는 **CAD나 피그마 벡터를 이 스타일로 따라 그려서** 애펙으로 움직여. 원작 KREAM 광고도 신발 턴테이블은 생성이 아니라 각도별 그림을 갈아 끼우는 방식이었어
- **화면 속 손글씨**: 글자는 무조건 깨지니까, 화면은 비워서 생성하고 **실제 손글씨를 후반에 합성**해

색 결정(주황으로 갈지 빨강 유지할지)이랑 펜 모양만 알려줘. 그거에 맞춰 캐릭터 3명 일괄 수정 프롬프트까지 정리해줄게.

---

## 4. 캐릭터 3명 시트 (턴어라운드 / 표정·손) 프롬프트

좋아. 들어가기 전에 짧게 두 가지만 짚을게.

**① 캐릭터당 시트를 2장으로 나눠.** 턴어라운드(앞·3/4·옆·뒤) 1장, 표정·손·디테일 1장. 한 장에 다 넣으면 GPT가 얼굴을 컷마다 다르게 그려. 그래서 총 6장이야.

**② 아직 안 정한 거 두 개.**
- **포인트 색 (빨강 vs 주황)**: 시트 만든 다음에 바꾸면 6장을 다 다시 손봐야 해. 지금이 바꾸기 제일 싼 시점이야. 주황으로 갈 거면 각 프롬프트 맨 끝에 `Change every crimson red accent to warm vivid orange (#FF8A3D).` 한 줄만 붙여
- **3번 배경색이 혼자 더 진해.** 그래서 아래 프롬프트는 6장 전부 배경을 `#cdc5db`로 통일했어

**첨부 (매번 같은 방식):** 해당 캐릭터 전신 이미지 + 원작 레퍼런스 1~3번

---

## 1번: 흑발 (별 핀)

### 1-A 턴어라운드
```
Character turnaround sheet of the character in the FIRST attached image.
Landscape image (3:2). Plain flat background #cdc5db. No text, no labels, no grid lines.

HOW TO USE THE ATTACHED IMAGES:
- Image 1 = THE CHARACTER. Copy her design EXACTLY: face, proportions, hair, outfit,
  accessories, colors and line style. Do not redesign anything.
- Images 2, 3, 4 = STYLE reference only (line, shading, palette, grain).
  Do not copy those characters.

LAYOUT: 4 full-body views side by side, same scale, same height, feet on one shared
ground line, evenly spaced, nothing cropped:
front view, three-quarter front view, side profile, back view.
Neutral relaxed standing pose with arms slightly away from the body so the hands are visible.
In each view she looks straight ahead in the direction her head faces.

DESIGN LOCK (must stay identical in every view):
- Very long straight near-black violet hair reaching the hips, heavy blunt hime-cut bangs,
  drawn as one flat solid shape with a few thin strand lines.
- Two star hair clips on the same side: one white star and one crimson red star.
- Small crimson red star mark on the cheek, same side as the clips.
- Long narrow face, small wide-set dot eyes without catchlights, almost no nose,
  tiny low mouth, flat white skin, deadpan expression.
- Off-shoulder pale lavender long-sleeve top with thin white ribbon bows on both shoulders.
- White mini shorts with front pockets.
- Tall slouchy lavender-grey knee boots with a buckle strap and chunky lug platform soles.
- Long almond crimson red nails, thin silver rings.
- Back view: hair covers most of the back, ribbon bows visible on the shoulders.

STYLE: thin uniform dark-violet line art, two-tone hard cel shading with flat
hard-edged shadow shapes, no gradients, strict violet monochrome palette with crimson
red as the only accent, fine film grain.

DO NOT: change her face or proportions between views, add or remove accessories,
move the stars to the other side, gradients, 3D, thick outlines, text.
```

### 1-B 표정·손·디테일
```
Character model sheet of the character in the FIRST attached image.
Landscape image (3:2). Plain flat background #cdc5db. No text, no labels.

HOW TO USE THE ATTACHED IMAGES:
- Image 1 = THE CHARACTER. Keep her face and design EXACTLY the same.
- Images 2, 3, 4 = STYLE reference only.

TOP ROW — 5 head-and-shoulder shots, same size, same face construction:
1. neutral, looking straight into the camera (iris dots centered)
2. cold side glance
3. slight smug half-smile, looking at the camera
4. annoyed, eyes narrowed, tiny frown
5. shocked: small grey half-moon open mouth, one sweat drop, eyes slightly wider
Emotions shown with small manga symbols (sweat drop, short hatch lines on the cheek),
NOT with big facial deformation. Eyes always stay small dots without catchlights.

BOTTOM ROW:
- 3 hand close-ups: relaxed open hand, hand holding a slim object like a pen,
  hand pointing. Long slender fingers with visible knuckles, long almond crimson red
  nails, thin silver rings.
- Close-up of the white and red star hair clips.
- Close-up of the ribbon bow on the off-shoulder top.

STYLE: thin uniform dark-violet line art, two-tone hard cel shading, no gradients,
violet monochrome palette with crimson red accent, fine film grain.

DO NOT: big anime eyes, eye highlights, cute moe face, change the face shape,
gradients, 3D, text.
```

---

## 2번: 빨간 캡

### 2-A 턴어라운드
```
Character turnaround sheet of the character in the FIRST attached image.
Landscape image (3:2). Plain flat background #cdc5db. No text, no labels, no grid lines.

HOW TO USE THE ATTACHED IMAGES:
- Image 1 = THE CHARACTER. Copy his design EXACTLY: face, skin tone, proportions,
  outfit, accessories, colors and line style. Do not redesign anything.
- Images 2, 3, 4 = STYLE reference only (line, shading, palette, grain).
  Do not copy those characters.

LAYOUT: 4 full-body views side by side, same scale, same height, feet on one shared
ground line, evenly spaced, nothing cropped:
front view, three-quarter front view, side profile, back view.
Relaxed standing pose, both arms hanging loosely so the hands and rings are visible.
In each view he looks straight ahead in the direction his head faces.

DESIGN LOCK (must stay identical in every view):
- Natural dark brown skin, flat fill with one deeper brown hard-edged shadow.
  Never violet or grey.
- Crimson red baseball cap with white paisley bandana pattern, brim forward.
- Short braided hair tied at the back of the neck (clearly visible in side and back views).
- Long face with slightly angular jaw, thin mustache and short goatee,
  small dot eyes, calm deadpan expression.
- Thin silver chain necklace over a dark grey t-shirt.
- Oversized near-black aubergine leather bomber jacket with pointed collar, front zipper,
  ribbed cuffs and hem, small white crown-and-laurel crest on the left chest,
  leather shine as sharp white highlight lines.
- Extremely wide baggy dusty violet jeans pooling over the boots.
- Long silver wallet chain hanging from the waist on his right side.
- Chunky black lug-sole boots.
- Stacked silver rings and one crimson red ring on his right hand.

STYLE: thin uniform dark-violet line art, two-tone hard cel shading with flat
hard-edged shadow shapes, no gradients, violet monochrome clothing palette with
crimson red as the only accent, skin stays natural dark brown, fine film grain.

DO NOT: change his skin tone, change his face or proportions between views,
caricatured features, add or remove accessories, gradients, 3D, thick outlines, text.
```

### 2-B 표정·손·디테일
```
Character model sheet of the character in the FIRST attached image.
Landscape image (3:2). Plain flat background #cdc5db. No text, no labels.

HOW TO USE THE ATTACHED IMAGES:
- Image 1 = THE CHARACTER. Keep his face, skin tone and design EXACTLY the same.
- Images 2, 3, 4 = STYLE reference only.

TOP ROW — 5 head-and-shoulder shots with the cap, same size, same face construction:
1. neutral deadpan, looking straight into the camera (iris dots centered,
   half-lidded eyes, not wide open)
2. cool side glance
3. confident smirk, one corner of the mouth up
4. unimpressed, eyes narrowed, slight head tilt
5. surprised: small open mouth, one sweat drop, eyebrows raised
Emotions shown with small manga symbols, NOT with big facial deformation.
Skin stays natural dark brown in every shot.

BOTTOM ROW:
- 3 hand close-ups: relaxed hand with stacked silver rings and the crimson red ring,
  hand holding a slim object like a pen, hand doing a casual two-finger point.
  Long fingers with visible knuckles, natural dark brown skin.
- Close-up of the red paisley cap (front).
- Close-up of the crown-and-laurel crest and the wallet chain.

STYLE: thin uniform dark-violet line art, two-tone hard cel shading, no gradients,
violet monochrome palette with crimson red accent, fine film grain.

DO NOT: change skin tone, caricatured features, big anime eyes, eye highlights,
gradients, 3D, text.
```

---

## 3번: 금발 (사과)

### 3-A 턴어라운드
```
Character turnaround sheet of the character in the FIRST attached image.
Landscape image (3:2). Plain flat background #cdc5db. No text, no labels, no grid lines.

HOW TO USE THE ATTACHED IMAGES:
- Image 1 = THE CHARACTER. Copy her design EXACTLY: face, proportions, hair, outfit,
  accessories, colors and line style. Do not redesign anything.
  Only the background color changes to #cdc5db.
- Images 2, 3, 4 = STYLE reference only (line, shading, palette, grain).
  Do not copy those characters.

LAYOUT: 4 full-body views side by side, same scale, same height, feet on one shared
ground line, evenly spaced, nothing cropped:
front view, three-quarter front view, side profile, back view.
Relaxed slightly slouchy standing pose, hands half-hidden in the long sleeves.
In each view she looks straight ahead in the direction her head faces.

DESIGN LOCK (must stay identical in every view):
- Round, soft, mochi-like face with full cheeks and a blunt rounded chin, one cheek
  slightly puffed, small half-lidded dot eyes, tiny pouty mouth, flat white skin.
- Huge voluminous wavy champagne blonde hair reaching below the waist, center-parted
  wispy bangs, drawn as one big flat rounded shape with a scalloped outline and a few
  thin curl lines inside. Back view: the hair is a big round cloud covering the back.
- Oversized dark violet crew-neck knit sweater with ribbed cuffs and hem,
  three crimson red bitten apple-core prints in a vertical row on the front.
- Small round black crossbody bag with a white dot, thin strap crossing the chest.
- Short black pleated mini skirt peeking under the sweater.
- Thick slouchy bunched lavender leg warmers.
- White platform sneakers with crimson red laces.
- About 6 heads tall, soft round shapes everywhere.

STYLE: thin crisp uniform dark-violet line art (same thin line weight as the references),
two-tone hard cel shading with flat shadow shapes, no gradients, violet monochrome
palette with crimson red as the only accent, hair stays muted champagne blonde,
fine film grain.

DO NOT: make the face long or pointy, change her proportions between views,
thick outlines, detailed hair strands, hair shine, gradients, 3D, text.
```

### 3-B 표정·손·디테일
```
Character model sheet of the character in the FIRST attached image.
Landscape image (3:2). Plain flat background #cdc5db. No text, no labels.

HOW TO USE THE ATTACHED IMAGES:
- Image 1 = THE CHARACTER. Keep her round face and design EXACTLY the same.
- Images 2, 3, 4 = STYLE reference only.

TOP ROW — 5 head-and-shoulder shots with the full hair mass, same size,
same round face construction:
1. neutral dreamy, looking straight into the camera (iris dots centered,
   eyes half-open, clearly visible)
2. bored pout with one cheek puffed, side glance
3. small sleepy smile, eyes almost closed
4. sulky, tiny frown, looking slightly up at the camera
5. surprised: small round open mouth, one sweat drop, eyes a little more open
Emotions shown with small manga symbols, NOT with big facial deformation.
Eyes always stay small without catchlights.

BOTTOM ROW:
- 3 hand close-ups: fingertips peeking out of the long sweater sleeve,
  hand holding a slim object like a pen, hand resting on the round mini bag.
  Slender fingers, soft rounded shapes.
- Close-up of the apple-core print on the sweater.
- Close-up of the white platform sneaker with red laces and the leg warmer.

STYLE: thin crisp uniform dark-violet line art, two-tone hard cel shading, no gradients,
violet monochrome palette with crimson red accent, hair stays muted champagne blonde,
fine film grain.

DO NOT: long or pointy face, big anime eyes, eye highlights, chibi, detailed hair strands,
hair shine, gradients, 3D, thick outlines, text.
```

---

## 공통 팁
- **A 시트가 나오면 B 시트 만들 때 A 결과물도 같이 첨부해.** 얼굴이 훨씬 덜 흔들려
- 뷰마다 얼굴이 달라지면 같은 대화에서 `Make the face in every view match the front view exactly.`
- 3/4 뷰나 옆모습에서 소품 위치가 바뀌면 (별 핀, 체인, 가방끈) 바로 짚어줘: `The [item] must stay on the same side as in the front view.`

시트 나오면 6장 다 던져줘. 캐릭터끼리 일관성이랑 시댄스 레퍼런스로 쓸 만한지 같이 체크해줄게.

---

## 5. 배경: "힙한" 애니 뮤비 프레임 프롬프트

그거 내 프롬프트 탓도 커. 원작 배경이 왜 힙해 보였는지 다시 뜯어보니까, 내가 쓴 단어들이 거의 반대 방향을 가리키고 있었어.

## 왜 일러스트처럼 나왔냐

| 내가 쓴 것 | 그 결과 | 원작은 실제로 |
|---|---|---|
| "Location design sheet" | 깔끔한 **설정화나 동화책** 느낌 | 배경도 **영상의 한 프레임**처럼 그려져 있어 |
| 눈높이 정면 구도 | 얌전하고 평범함 | **광각, 로우앵글**, 앞쪽에 물체가 크게 걸쳐 있어 |
| 아늑한 소품 (요정 전구, 장미, 코르크판) | **아기자기한 동화 무드** | 소품은 적고 **크고 상징적이야** |
| 부드러운 그라데이션, 보케 | 포근하고 몽글몽글함 | 그라데이션 대신 **망점(하프톤)**, 빛은 **딱 끊긴 면**이야 |
| 은은한 조명 | 화면 전체가 고르게 밝음 | 화면 **절반 이상이 거의 검정**이고 강한 광원이 하나야 |

### 원작 배경의 "힙함"은 이 5가지에서 나와
1. **극단적인 명암**: 화면 대부분이 검보라고, 빛은 날카로운 면으로 떨어져 (창문 빛 사각형, 블라인드 줄무늬)
2. **반복 패턴**: 철망 마름모, 창문 격자, 블라인드 줄. 패턴이 화면을 그래픽으로 만들어
3. **망점과 인쇄 질감**: 매끈한 그라데이션 대신 하프톤 도트, 그레인, 살짝 어긋난 색번짐
4. **앞쪽에 크게 걸친 흐린 물체**: 화면 가장자리에 뭔가 크게 걸려 있어서 공간감이 생겨
5. **소품을 최소화**: 상징물 2~3개만 크고 대담하게

### 냉정하게 하나 정리할게
3분할 패널은 **세 칸 수평선이 맞아야** 하니까 기울어진 앵글(더치 틸트)은 못 써. 그래서 패널 배경의 힙함은 **앵글보다는 명암, 패턴, 질감**으로 내야 해. 과격한 앵글은 풀화면 임팩트 컷에서 쓰면 돼.

---

## 수정 프롬프트 (3개 전체)

구성도 바꿨어. **"시트"가 아니라 "애니메이션 뮤직비디오의 배경 프레임 3장"**으로 요청해. 와이드 설정샷은 제일 일러스트 같아지는 컷이라 뺐어.

**첨부:** 원작 레퍼런스 중 **농구장 철망 컷 + 메이 방 컷** (명암이랑 패턴이 제일 잘 보이는 컷) + 캐릭터 시트 (크기 참고용)
2·3번 만들 때는 **1번 결과물도 같이** 첨부해.

### 1. 흑발의 침실 (이별)
```
Three background frames from a stylish, edgy 2D animated music video, NOT an illustration.
Landscape image (3:2), three panels side by side. No characters, no text.

HOW TO USE THE ATTACHED IMAGES:
- Style reference images: copy their GRAPHIC treatment — very high contrast, large
  near-black areas, hard-edged light shapes, repeating graphic patterns, halftone dots
  instead of smooth gradients, film grain. Do not copy any characters.
- Character sheet: SCALE reference only. Do not draw the character.

LOCATION: a bedroom at night after a breakup. Only a few big iconic elements:
a bed with rumpled sheets, a tall window with rain drawn as straight diagonal graphic
lines, a phone-sized glowing rectangle of light on the sheets, one wilted crimson red rose
in a glass on the nightstand. Nothing else.

PANELS:
1. LEFT, tall vertical 9:16 frame (main framing): slightly low angle, wide lens.
   The top of the bed sits at 62% of the frame height from the top; the upper 35% is
   dark negative space for a character's head. Cold moonlight falls through the window
   as a sharp-edged parallelogram of light across the wall and bed, window-frame shadows
   cut through it as bold black bars. A large out-of-focus dark bed-frame silhouette
   crops into the bottom foreground corner. About 60% of the frame is near-black.
2. MIDDLE, tall vertical 9:16 frame: top-down close-up of the rumpled sheets, hard shadow
   folds, a halftone-dot light falloff, empty center for a tablet to be placed later.
3. RIGHT, tall vertical 9:16 frame: same framing as panel 1, but a strong white glow bursts
   from the center of the bed, light rays and halftone dots spreading outward,
   the room shapes bleaching toward white.

STYLE: graphic, poster-like, cinematic 2D animation background. Thin dark-violet line art,
flat hard-edged shapes, two-tone shading. All gradients rendered as halftone dot patterns.
Color mood: cold deep blue-violet, the darkest of the three locations.
Palette: near-black aubergine, blue-violet, dusty violet, lavender grey, white,
crimson red only on the rose. Film grain, slight color misregistration, vignette.

DO NOT: storybook, children's book, cozy, cute, watercolor, painterly, concept art,
soft pastel, smooth gradients, bokeh, evenly lit, cluttered props, many small details,
characters, text, 3D, realistic.
```

### 2. 캡의 새벽 사무실 (번아웃)
```
Three background frames from a stylish, edgy 2D animated music video, NOT an illustration.
Landscape image (3:2), three panels side by side. No characters, no text.

HOW TO USE THE ATTACHED IMAGES:
- Style reference images: copy their GRAPHIC treatment — very high contrast, large
  near-black areas, hard-edged light shapes, repeating graphic patterns, halftone dots
  instead of smooth gradients, film grain. Do not copy any characters.
- The bedroom background frames: SAME-SERIES reference. Match their rendering, contrast,
  panel format and composition rules exactly.
- Character sheet: SCALE reference only. Do not draw the character.

LOCATION: an office desk at 3 a.m. during burnout. Only a few big iconic elements:
a large monitor with a blank harsh glowing screen, a leaning tower of empty coffee cups,
crimson red sticky notes around the monitor (no writing), window blinds behind.
Nothing else.

PANELS:
1. LEFT, tall vertical 9:16 frame (main framing): slightly low angle, wide lens.
   The desk surface sits at 62% of the frame height from the top; the upper 35% is
   dark negative space for a character's head. The monitor is the only light: a hard cold
   glow with sharp-edged light shapes on the desk. The window blinds create a bold
   repeating pattern of horizontal black and grey stripes across the back wall.
   A large out-of-focus coffee cup silhouette crops into the bottom foreground corner.
   About 60% of the frame is near-black.
2. MIDDLE, tall vertical 9:16 frame: top-down close-up of the desk with the keyboard edge
   and coffee ring stains, hard shadows, halftone-dot light falloff, empty center for a
   tablet to be placed later.
3. RIGHT, tall vertical 9:16 frame: same framing as panel 1, but a strong white glow bursts
   from the center of the desk, light rays and halftone dots spreading outward,
   the office shapes bleaching toward white.

STYLE: graphic, poster-like, cinematic 2D animation background. Thin dark-violet line art,
flat hard-edged shapes, two-tone shading. All gradients rendered as halftone dot patterns.
Color mood: cold greyish violet, flat fluorescent feel.
Palette: near-black aubergine, grey-violet, dusty violet, lavender grey, white,
crimson red only on the sticky notes. Film grain, slight color misregistration, vignette.

DO NOT: storybook, children's book, cozy, cute, watercolor, painterly, concept art,
soft pastel, smooth gradients, bokeh, evenly lit, cluttered props, many small details,
characters, text, 3D, realistic.
```

### 3. 금발의 공부방 (학업 스트레스)
```
Three background frames from a stylish, edgy 2D animated music video, NOT an illustration.
Landscape image (3:2), three panels side by side. No characters, no text.

HOW TO USE THE ATTACHED IMAGES:
- Style reference images: copy their GRAPHIC treatment — very high contrast, large
  near-black areas, hard-edged light shapes, repeating graphic patterns, halftone dots
  instead of smooth gradients, film grain. Do not copy any characters.
- The bedroom and office background frames: SAME-SERIES reference. Match their rendering,
  contrast, panel format and composition rules exactly.
- Character sheet: SCALE reference only. Do not draw the character.

LOCATION: a study room late at night before exams. Only a few big iconic elements:
towering stacks of books whose spines form a bold repeating stripe pattern,
a desk lamp, scattered papers with crimson red correction marks (no readable writing),
a round wall clock. Nothing else.

PANELS:
1. LEFT, tall vertical 9:16 frame (main framing): slightly low angle, wide lens.
   The desk surface sits at 62% of the frame height from the top; the upper 35% is
   dark negative space for a character's head. The desk lamp throws a hard-edged cone
   of warm light onto the desk; everything outside the cone is near-black. The book
   stacks loom on both sides like walls, pressing inward.
   A large out-of-focus book-stack silhouette crops into the bottom foreground corner.
   About 60% of the frame is near-black.
2. MIDDLE, tall vertical 9:16 frame: top-down close-up of the desk with book edges and
   eraser crumbs, hard shadows, halftone-dot light falloff, empty center for a tablet to
   be placed later.
3. RIGHT, tall vertical 9:16 frame: same framing as panel 1, but a strong white glow bursts
   from the center of the desk, light rays and halftone dots spreading outward,
   the room shapes bleaching toward white.

STYLE: graphic, poster-like, cinematic 2D animation background. Thin dark-violet line art,
flat hard-edged shapes, two-tone shading. All gradients rendered as halftone dot patterns.
Color mood: warm magenta-violet, the warmest of the three locations.
Palette: near-black aubergine, magenta-violet, dusty violet, lavender grey, white,
crimson red only on the correction marks. Film grain, slight color misregistration, vignette.

DO NOT: storybook, children's book, cozy, cute, watercolor, painterly, concept art,
soft pastel, smooth gradients, bokeh, evenly lit, cluttered props, many small details,
characters, text, 3D, realistic.
```

---

이걸로도 여전히 일러스트 같으면 **지금 뽑은 결과를 한 장 보여줘.** 말로만 들어서는 "너무 밝은지, 소품이 많은지, 선이 귀여운지" 중 뭐가 문제인지 정확히 모르겠어. 이미지 보면 어디를 어떻게 틀어야 할지 콕 집어줄 수 있어.

---

## 6. 배경: 장소당 세로 1장으로 정리

응, 네 말이 맞아. 3칸으로 나눌 필요 없어. **장소당 기본 배경 1장**이면 돼. 냉정하게 보면 3칸짜리는 오히려 손해야.

## 왜 1장이 나은지
- **해상도 손해**: 1536×1024 이미지를 셋으로 나누니까 한 칸이 **512px 폭**밖에 안 돼. 키프레임 바탕으로 쓰기엔 너무 작아. 세로로 한 장 뽑으면 1024×1536 전체를 쓸 수 있어
- **가운데 칸(위에서 내려다본 책상)은 거의 안 써.** 손 클로즈업은 배경이 흐리게 날아가고, 펜촉 매크로는 그 컷 키프레임 만들 때 같이 그리면 돼
- **오른쪽 칸(빛 폭발)은 후반에서 하는 게 나아.** 빛줄기, 망점 퍼짐, 화이트아웃은 애펙이나 편집툴로 넣어야 박자에 맞게 조절할 수 있어

그래서 **세로 기본 배경 3장**(장소당 1장)으로 정리하자.

---

## 그리고 결과물 평가: 그림체는 이제 제대로 잡혔어
극단적인 명암, 망점, 블라인드 패턴, 앞쪽에 크게 걸친 흐린 물체까지 원하던 그래픽 느낌이 나왔어. **이 결과물을 그대로 스타일 기준으로 쓰면 돼.**

다만 **내용상 문제가 두 개** 있어:

1. **사무실: 모니터가 정중앙이라 캐릭터 얼굴을 가려.** 캐릭터는 모니터 뒤에 앉으니까 이 구도면 얼굴이 안 보이거나 뒷모습만 나와. 모니터를 **옆으로 돌려서 한쪽에 두고**, 모니터 빛이 얼굴 옆을 비추게 해야 해
2. **공부방: 빨간 표시가 체크(✓)랑 동그라미(O)야.** 이건 **"잘했다"는 표시**라서 학업 스트레스가 아니라 시험 잘 본 걸로 읽혀. **빨간 X랑 줄 그은 표시**로 바꿔야 해

침실은 문제없어. 빗줄기, 시든 장미, 침대 위 폰 불빛까지 의도대로야.

---

## 기본 배경 프롬프트 (세로 1장씩)

**첨부:** 방금 뽑은 해당 장소 3칸 이미지 (스타일·배치 기준) + 원작 레퍼런스 1장 + 캐릭터 시트 (크기 참고용)

### 1. 흑발의 침실
```
A single full-resolution background frame from a stylish, edgy 2D animated music video.
Vertical portrait image (2:3). No characters, no text.

HOW TO USE THE ATTACHED IMAGES:
- The 3-panel bedroom image = THE STYLE AND LAYOUT reference. Recreate its LEFT panel
  as one full-size frame: same room, same furniture positions, same high contrast,
  same halftone dots, same graphic light shapes, same color mood. Do not add the
  glow effect from its right panel.
- Original style reference: overall rendering and grain.
- Character sheet: SCALE reference only. Do not draw the character.

COMPOSITION:
- Slightly low angle, wide lens, facing the bed.
- The top of the bed sits at 62% of the frame height from the top.
- The upper 35% of the frame is dark negative space where a character's head will be;
  the center of the bed is left clear for a sitting character.
- Window on the left with rain drawn as straight diagonal graphic lines, moonlight
  falling as a sharp-edged parallelogram of light with bold black window-frame shadows.
- Nightstand on the right with one wilted crimson red rose in a glass.
- A phone-sized glowing rectangle of light on the sheets.
- A large out-of-focus dark bed-frame silhouette cropping into the bottom foreground.
- About 60% of the frame is near-black.

STYLE: graphic, poster-like 2D animation background, thin dark-violet line art, flat
hard-edged shapes, two-tone shading, all gradients as halftone dot patterns.
Cold deep blue-violet mood. Palette: near-black aubergine, blue-violet, dusty violet,
lavender grey, white, crimson red only on the rose. Film grain, slight color
misregistration, vignette.

DO NOT: multiple panels, borders, light rays, storybook, cozy, watercolor, painterly,
smooth gradients, bokeh, cluttered props, characters, text, 3D.
```

### 2. 캡의 새벽 사무실
```
A single full-resolution background frame from a stylish, edgy 2D animated music video.
Vertical portrait image (2:3). No characters, no text.

HOW TO USE THE ATTACHED IMAGES:
- The 3-panel office image = THE STYLE reference. Keep its high contrast, halftone dots,
  bold window-blind stripe pattern, red sticky notes, coffee cup tower and color mood,
  but CHANGE THE LAYOUT as described below. Do not add the glow effect from its right panel.
- Original style reference: overall rendering and grain.
- Character sheet: SCALE reference only. Do not draw the character.

COMPOSITION (important change):
- Slightly low angle, wide lens, facing the desk.
- The monitor is turned three-quarters and placed on the LEFT side of the desk,
  its screen facing the center of the frame, so a person sitting at the center of the
  desk is fully visible and their face is lit from the side by the monitor's harsh glow.
  The center of the frame must stay clear — nothing blocks where the character sits.
- The desk surface sits at 62% of the frame height from the top.
- The upper 35% of the frame is dark negative space where a character's head will be.
- Window blinds behind form a bold repeating pattern of horizontal black and grey stripes.
- Crimson red sticky notes on the monitor edge (no writing).
- A leaning tower of empty coffee cups on the RIGHT side of the desk.
- A large out-of-focus dark coffee cup silhouette cropping into the bottom foreground.
- About 60% of the frame is near-black.

STYLE: graphic, poster-like 2D animation background, thin dark-violet line art, flat
hard-edged shapes, two-tone shading, all gradients as halftone dot patterns.
Cold greyish violet mood with a flat fluorescent feel. Palette: near-black aubergine,
grey-violet, dusty violet, lavender grey, white, crimson red only on the sticky notes.
Film grain, slight color misregistration, vignette.

DO NOT: monitor in the center, anything blocking the center of the frame, multiple panels,
borders, light rays, storybook, cozy, watercolor, painterly, smooth gradients, bokeh,
cluttered props, characters, text, 3D.
```

### 3. 금발의 공부방
```
A single full-resolution background frame from a stylish, edgy 2D animated music video.
Vertical portrait image (2:3). No characters, no text.

HOW TO USE THE ATTACHED IMAGES:
- The 3-panel study room image = THE STYLE AND LAYOUT reference. Recreate its LEFT panel
  as one full-size frame: same room, same book towers, lamp and clock positions,
  same high contrast, same halftone dots, same color mood. Do not add the glow effect
  from its right panel.
- Original style reference: overall rendering and grain.
- Character sheet: SCALE reference only. Do not draw the character.

COMPOSITION:
- Slightly low angle, wide lens, facing the desk.
- The desk surface sits at 62% of the frame height from the top.
- The upper 35% of the frame is dark negative space where a character's head will be;
  the center of the desk is left clear for a sitting character.
- Towering stacks of books on both sides, their spines forming a bold repeating stripe
  pattern, leaning inward and pressing on the space.
- A desk lamp on the left throwing a hard-edged cone of warm light; everything outside
  the cone is near-black.
- A round wall clock in the upper right.
- Scattered papers on the desk covered with big crimson red X marks and harsh red
  strike-through lines, clearly showing failed work. NO check marks, NO circles.
- A large out-of-focus dark book-stack silhouette cropping into the bottom foreground.
- About 60% of the frame is near-black.

STYLE: graphic, poster-like 2D animation background, thin dark-violet line art, flat
hard-edged shapes, two-tone shading, all gradients as halftone dot patterns.
Warm magenta-violet mood. Palette: near-black aubergine, magenta-violet, dusty violet,
lavender grey, white, crimson red only on the X marks. Film grain, slight color
misregistration, vignette.

DO NOT: check marks, circles, good grades, multiple panels, borders, light rays,
storybook, cozy, watercolor, painterly, smooth gradients, bokeh, cluttered props,
characters, text, 3D.
```

---

**쓰는 법:** 2:3 세로로 나오면 편집에서 **양옆만 살짝 잘라 9:16**으로 맞춰. 그래도 864×1536이라 패널 한 칸(640px)보다 훨씬 커서 화질 여유가 있어.

세 장 나오면 보여줘. **나란히 붙여서 3분할 미리보기** 만들어서 높이 맞는지 같이 확인하자.

---

## 7. 토끼: 원본 디자인 유지, 그림체만 변환 (최종)

맞아, 그건 내 잘못이야. 사람 캐릭터 얼굴 규칙(작은 점 눈, 마디 드러난 손가락, 무표정)을 통통한 마스코트한테 그대로 씌우니까 징그럽게 나온 거야. **마스코트는 디자인을 그대로 두고 그리는 방식만 바꾸는 게** 맞아.

그래서 이번엔 **눈, 얼굴 패치, 손, 웃는 표정, 비율 전부 원본 그대로** 두고 **선, 채색, 색감, 질감만** 우리 그림체로 바꾸는 프롬프트로 다시 썼어.

---

## STEP 1: 전신 1장
**첨부:** ① 토끼 원본 3D 이미지 ② 흑발 턴어라운드 ③ 캡 턴어라운드
(레트로 시트는 넣지 마)

```
Redraw the rabbit in the FIRST attached image as a flat 2D animation character.
Keep its design 100% identical — change ONLY the rendering style.
Vertical portrait image (2:3). Plain flat background #cdc5db. No text.

HOW TO USE THE ATTACHED IMAGES:
- Image 1 (3D rabbit) = THE DESIGN. Copy everything exactly: proportions, head shape,
  ear shapes, eye shape, face patch shape, nose, smile, buck teeth, hands, feet, tail,
  and its friendly expression. Do not redesign or reinterpret anything.
- Images 2 and 3 (human character sheets) = RENDERING STYLE ONLY: copy their line weight,
  flat cel shading, color palette and film grain. Do NOT copy their face style or
  proportions onto the rabbit.

POSE: standing front view, relaxed, arms down, same as the original front view.

WHAT CHANGES (rendering only):
- 3D plush fur → flat 2D shapes with thin uniform dark-violet outlines.
- Soft 3D lighting → two-tone hard cel shading with flat hard-edged shadow shapes.
- A few thin white rim-light lines along the dark body so the silhouette reads clearly.
- Black body → near-black aubergine. Cream face patch, hands' palms and tail →
  soft warm cream. Mouth interior → muted red.
- Fine film grain over the whole image.

WHAT STAYS EXACTLY THE SAME: the original eyes, the original face patch, the original
smile and teeth, the original rounded hands, the original chubby proportions.

DO NOT: change the eyes, change the face, make it slimmer or taller, add fingers or
knuckles, add accessories, vintage 1930s cartoon look, cream paper background,
fur texture, 3D shading, gradients, thick outlines, text.
```

---

## STEP 2: 캐릭터 시트
**첨부:** ① STEP 1 결과물 ② 토끼 원본 3D 이미지 (뷰·표정 참고용) ③ 흑발 턴어라운드

```
Character sheet of the rabbit in the FIRST attached image.
Landscape image (3:2). Plain flat background #cdc5db. No text, no labels.

HOW TO USE THE ATTACHED IMAGES:
- Image 1 = THE CHARACTER in the final art style. Copy its design and rendering EXACTLY.
- Image 2 (3D rabbit) = reference for the layout: the three full-body views and the four
  expressions. Copy the poses and expressions, but draw them in the art style of image 1,
  not in 3D.
- Image 3 = rendering style reference (line weight, shading, palette, grain).

TOP ROW: 3 full-body views side by side, same scale, feet on one shared ground line:
front view, side profile, back view (round tail visible).

BOTTOM ROW: 4 head shots, same size, same design as the original:
1. laughing with eyes squeezed shut, big open mouth, tongue and buck teeth
2. unimpressed, half-lidded eyes, flat mouth
3. surprised, open mouth with tongue
4. angry, furrowed brow, frowning mouth

STYLE: thin uniform dark-violet line art, two-tone hard cel shading, thin white rim-light
lines on the dark body, near-black aubergine body, warm cream face patch, no gradients,
no fur texture, fine film grain.

DO NOT: change the design between views, change the eye shape, slimmer or taller body,
vintage cartoon look, 3D, fur texture, gradients, text.
```

---

이번에도 이상하게 나오면 결과 보여줘. 어디가 틀어졌는지 바로 짚어줄게.
---

## 8. KREAM식 인서트: 흑발 + 토끼 + 제품 발견 (키프레임 7장)

제품렌더 컷 뒤, MG 파트2 앞. **8박 = 100프레임 = 4.17초** (BGM3 115BPM, 마디가 안 밀리게).
레퍼런스(`kream/ref.mp4`)의 컷 구성·앵글·명암을 그대로 따르고 **포인트 컬러만 빨강 → 네온그린 #39ff14**.
KREAM 로고·글자는 절대 안 씀. 그래피티는 읽히지 않는 태그 모양만.

### 컷 구성 (박자)
| 박 | 컷 | 레퍼런스 | 만드는 법 |
|---|---|---|---|
| 0–1 | ① 엉덩이 높이 트래킹, 그래피티 벽 | 0–0.8s | 정지 1장 + 후반 패닝 |
| 1–3 | ② 로우앵글 발 (부츠 + 토끼 발) | 0.8–2.5s | Seedance (KF2) |
| 3–4 | ③ 정면 미디엄, 둘 다 선글라스 → 고개 돌림 | 3.9–4.6s 후드 컷 | Seedance (KF3a→3b) |
| 4–5 | ④ 골목 구석 제품 | 4.6–6.2s 붐박스 | 정지 1장 + 푸시인·림라이트 |
| 5–7 | ⑤ 얼굴 클로즈업, 선글라스 벗고 찡긋 | 2.5–3.9s 얼굴 | Seedance (KF5a→5b) |
| 7–8 | ⑥ 줄무늬 휩 + 스타버스트 글리치 → MG2 | 6.2–7.5s | 후반 (kit) |

### 공통 첨부
① 레퍼런스 캡처 (해당 컷) ② 흑발 턴어라운드 ③ 토끼 시트 ④ (제품 컷만) 제품 사진 + 태블릿 시트
두 번째 장부터는 **KF1 결과물도 같이** 첨부해서 톤을 맞춤.

### 공통 꼬리말 (모든 프롬프트 끝에 붙임)
```
STYLE: frame from an edgy 2D animated music video, NOT an illustration. Thin dark-violet
line art, flat hard-edged shapes, two-tone cel shading, halftone dots instead of gradients,
film grain, slight color misregistration, vignette. Palette: near-black aubergine,
desaturated purple-grey, lavender grey, white. The ONLY saturated accent color is neon
green #39ff14, used sparingly as outlines and light accents. No red anywhere except the
character's own red star pin, cheek star and nails.
DO NOT: text, letters, logos, brand names, watermark, readable graffiti words, cute
storybook look, soft pastel, smooth gradients, bokeh, 3D, realistic, extra characters.

### KF1. 엉덩이 높이 트래킹 (정지 1장, 후반에서 패닝)
```
Landscape 16:9 frame. Side view tracking shot at hip height: the black-haired girl from
the character sheet walks from left to right, framed only from her waist to her knees,
her off-shoulder top hem, denim shorts and swinging hand with red nails filling the right
half of the frame. A small crossbody bag strap across her hip is outlined with a thick
neon green #39ff14 line, exactly like the red-outlined strap in the reference.
Behind her: a long concrete wall covered in big bubbly graffiti tags (abstract shapes,
no readable letters) in white, black and neon green, sprayed drips, halftone shading.
Wide lens, slight motion blur streaks on the wall only. The wall is lit flat and pale;
the girl's clothes are near-white with violet cel shadows.
```

### KF2. 로우앵글 발 (Seedance 첫 프레임)
```
Landscape 16:9 frame. Extremely low angle, camera almost on the ground: the girl's
chunky lavender platform boots with buckles (from the character sheet) and, beside
them, the rabbit's round cartoon feet, both mid-stride walking toward the right.
Dark asphalt street, a single low hard light source from the back makes long sharp
black shadows stretch toward the camera. A thin neon green #39ff14 stripe runs along
the boot sole edge as the only accent, like the red tab on the reference sneakers.
Background: a dark wall base and a pale strip of pavement at the top of frame.
The boots fill the right half of the frame, rabbit feet slightly behind.
```
Seedance 프롬프트: `low angle tracking shot, the boots and the rabbit feet keep walking to the right in step, the camera tracks with them, long shadows move, no cuts`

### KF3a. 정면 미디엄, 선글라스 (Seedance 첫 프레임)
```
Landscape 16:9 frame. Slightly low angle front shot, night city alley: the black-haired
girl walks straight toward the camera, framed from the top of her head to her thighs,
expressionless, wearing narrow black rectangular sunglasses. Next to her, the rabbit
from the sheet walks beside her knee, wearing the same tiny black sunglasses, smiling
its original smile. Keep the rabbit design 100% unchanged apart from the sunglasses.
Behind them: dark tower blocks with a few lit square windows, a grey-violet sky,
exactly the framing and mood of the hooded figure shot in the reference.
A thin neon green #39ff14 rim light along the girl's hair and the rabbit's ears.
```

### KF3b. 같은 구도, 둘 다 고개를 오른쪽으로 (Seedance 끝 프레임)
**첨부:** KF3a 결과물 + 원래 첨부
```
The SAME frame as the first attached image: same camera, same background, same
characters, same sunglasses, same sizes. Only change: both the girl and the rabbit
have stopped walking and turned their heads sharply to the right (screen right),
as if they just noticed something in the corner. Their bodies still face the camera.
```
Seedance 프롬프트: `they walk toward the camera, then both stop and snap their heads to the right at the same moment, camera stays still`

### KF4. 골목 구석의 제품 (정지 1장, 후반 푸시인)
**첨부:** 제품 사진(원본) + 태블릿 시트 + KF1 결과물
```
Landscape 16:9 frame. Close-up of the product from the attached product photo,
REDRAWN as a flat 2D anime object in the same style as the other frames: keep its
exact shape, proportions, the round purple dial on the top corner and the screen layout,
but render it with thin dark-violet outlines, flat cel shading and hard-edged highlights.
It leans upright in the corner where a graffiti wall meets the dark asphalt, slightly
tilted, as the hero object of the shot, filling the center third of the frame.
A hard neon green #39ff14 rim light outlines its edges and a small neon green halftone
glow sits behind it on the wall. Everything else is near-black and violet.
Low angle, like the boombox close-up in the reference.
```

### KF5a. 얼굴 클로즈업, 선글라스 (Seedance 첫 프레임)
```
Landscape 16:9 frame. Extreme close-up, the girl crouched down so her face is level
with the rabbit's face: the two faces side by side filling the frame, cheek to cheek,
cropped at the forehead and the chin. Both wear the black sunglasses, girl
expressionless, rabbit with its original smile. Background is a soft dark purple
blur, like the extreme face close-up in the reference. Her red cheek star visible.
Thin neon green #39ff14 reflections in both sunglasses lenses (the product's light).
```

### KF5b. 선글라스 벗고 찡긋 (Seedance 끝 프레임)
**첨부:** KF5a 결과물 + 흑발 표정 시트 + 토끼 시트
```
The SAME frame as the first attached image: same camera, same crop, same background.
Only change: both have pulled their sunglasses down and are holding them in their
hands at the bottom of the frame. The girl winks with her left eye and gives a small
confident smirk. The rabbit winks too with its original eye design and its original
big smile. Keep both faces' designs exactly the same as the character sheets.
```
Seedance 프롬프트: `both pull their sunglasses down at the same time, then wink and smile at the camera, quick and snappy, camera still`

### 후반 메모
- ①→② 사이: 레퍼런스처럼 가로 스미어(휩) 4프레임
- ③ 고개 돌림 박자(3.5박)에 ④ 하드컷, ④는 1→1.08 느린 푸시인 + 림라이트 깜빡 1회
- ⑥: 네온그린/흰/검 사선 줄무늬 휩 2박 + 코믹 스타버스트 1프레임 + 가벼운 슬라이스 글리치 → MG2 첫 프레임
- 크레딧: Seedance 3클립(KF2, KF3a→b, KF5a→b) ≈ 350

### (추가) 인서트 전용 의상: 흑발 스트릿룩
인서트에서만 흑발 옷을 바꿈. 회색 링거 크롭티 "92", 허리에 묶은 체크셔츠, 와이드 워싱 블랙진, 체인 지갑, 흰 청키 스니커즈.
- 체크셔츠는 빨강·노랑 → **회보라·검정 + 네온그린 선** (포인트 컬러 하나 규칙)
- 얼굴·머리·별 핀·볼 별·손톱은 그대로라서 같은 캐릭터로 읽힘
- 스니커즈라 레퍼런스 발 컷(KF2)을 거의 1:1로 따라갈 수 있음. 레퍼런스의 빨간 벨트 → 체인 지갑에 네온그린 외곽선 (KF1)
- 순서: STEP 0 의상 시트(턴어라운드 + 표정 시트 + 의상 사진은 옷만 참고) → KF1 → 나머지. 키프레임 첨부는 새 의상 시트로.
