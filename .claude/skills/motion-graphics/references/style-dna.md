# Style DNA — the reference videos, broken down

**Primary (the user: "이런 그래픽적인 느낌을 원해 — 얘랑 스파이더맨 로고 같은 그래픽 중심으로"):**
- **R4** Across-the-Spider-Verse studio logos (43.6 s screen recording)
- **R3** Spider-Verse title glitch (1.8 s)

**Secondary (only for UI/product-demo moments):**
- **R1** "zelios" AI-site-builder promo (20.7 s)
- **R2** "Snowfire AI" SaaS promo (30.3 s)
- **R5** data-UI cut reel (13.4 s, square, 2026-12-06): the user's pick for how UI/data beats should move ("이런 연출스킬도 학습해두렴")

Times are seconds into each recording. Read this when you need a concrete move to copy,
or to check how long something should take.

## Contents
0. R4 shot list + what makes it work (primary)
1. R1 shot list
2. R2 shot list
3. R3 glitch anatomy
4. Shared grammar of R1/R2
5. Transition vocabulary with durations
6. Typography & colour
7. R5 data-UI cut reel

---

## 0. R4 — Spider-Verse studio logos (PRIMARY)

The whole piece is one idea repeated: **a calm, stable logo that keeps getting hijacked by other
universes for a frame or three, then snaps back.** It isn't chaos for its own sake: the stable holds
are what make the hits read.

| t | what happens | move (`kit/verse.py`) |
|---|---|---|
| 0.0–2.6 | SONY, silver, centred on black. Dead calm hold. | hold |
| 2.6–4.4 | push toward the letters; the O and N grow past frame; the surface turns out to be **halftone dots** (mono, slightly green) | `push_in` u 0→0.5 |
| 4.4–5.0 | dots fill the frame, go **colour** (green/magenta/blue RGB screen dots), a moiré cross pattern | `push_in` u 0.5→0.75 |
| 5.0–5.3 | dots balloon into soft pink/blue/yellow bubbles → **white bloom** | `push_in` u 0.75→1 |
| 5.3–7.0 | out of the white: Columbia lady and clouds (next logo) | bloom = transition |
| 7–11.5 | calm hold; a tiny wobble of the title letters | hold |
| 11.75–12.25 | 1-frame hops: lady recoloured green/blue; a **B&W ink universe** frame; a big silver COLUMBIA in a different font | `hop ink`, recolour |
| 12.5–16.0 | hold, but the lady keeps changing costume colour every ~0.3 s (a small local hop: only the subject changes) | subject-only recolour |
| 16.27–16.53 | **punk universe**: magenta/blue duotone landscape, red graffiti COLUMBIA, 8 frames | `hop punk` |
| 16.6–16.7 | lady in spider costume, red/black **slash streaks** fly across | streak overlay |
| 16.73–16.9 | **comic universe**: purple bg, white starburst lines, halftone, flat COLUMBIA | `hop comic` |
| 17.4–18.1 | dark stormy variant, chalky COLUMBIA; colours **misregistered** (RGB fringe on the statue); arched "Columbia Pictures Corporation" pink script | `fringe`, `misregister` |
| 18.2–18.3 | paper-white ink-wash variant (2 frames) | `hop ink` |
| 18.67 | sticker-collage variant: halftone, pink paint, hand-lettered "Mbia" | `hop comic` |
| 18.87–19.27 | **diagonal split** frames: two universes cut by a slanted line (magenta/yellow), hot-pink clouds, yellow-cream world | diagonal split of two hops |
| 19.3–20.3 | black, then dark blue city ink wash | ghost / dark |
| 20.33–21.13 | MARVEL every 2 frames a different print: pink+cyan **halftone pop-art**, cyan/teal, orange on teal, magenta street duotone, blue ice, orange/pink **risograph** | `hop riso/comic/duotone` chain |
| 21.2–21.5 | logo sinks into dark purple/red, fades out | `ghost` |
| 22.1–23.1 | comic panels (eye close-up, explosion, hero leg) flash under a pink/yellow-orange print tint, ~2 frames each; MARVEL rainbow-misprinted | panel flashes |
| 23.17–23.57 | MARVEL blue on red, letters **torn/sliced** and slid; magenta duotone | slices |
| 23.63–23.8 | 3 black frames | hard black |
| 23.83–24.63 | **extreme crop "MAT"**: giant letters fill the frame, grey **halftone fill**, green/red edge fringe; a white starburst frame at 24.43 | `type_crop`, `starburst` |
| 25.03–25.6 | SONY PICTURES ANIMATION assembles **letter by letter in random order**, cyan glow | random letter build |
| 25.9 | jagged white **zigzag scribbles** with RGB split around the logo, 1 frame | `scribble` + `fringe` |
| 25.97–26.03 | logo gets a rainbow-yellow outline (2 frames) | outline hop |
| 26.1–26.83 | **dims to a dark red/blue ghost**, holds dark | `ghost` |
| 27.97–28.6 | magenta / red-white-blue repaint; a yellow lightning-bolt shape + beige starburst behind; a small sticker tag | `hop`, starburst |
| 28.77–29.03 | huge **pink starburst** behind the logo, then the whole frame pink | `hop comic` |
| 29.17–29.9 | yellow outline version, then red **grunge/paint-drip**, then purple spray, then a rainbow scanline smear | grunge, `smear` |
| 30.03–30.23 | **concentric green/blue rings** (spider-punk), logo spray-painted | `hop rings` |
| 30.3–31.0 | clean cyan hold | hold |
| 31.03–31.17 | **"IMATI" giant crop**, blue with red fringe, 3 frames | `type_crop` |
| 31.23–32.2 | logo shrinks, RGB-split, fades to black | `fringe` + fade |
| 32.3–35.3 | noisy B&W camera footage flash, then near-black with tiny cyan marks building | dark build |
| 35.43 | giant grey **halftone-dot type** "PASCALCAL" filling frame, 1 frame | `type_crop` |
| 35.63–35.77 | "PICTURES PASCAL" — the two words **swap order** each frame | word swap |
| 36.03–36.6 | logo replaced by a cut-out **collage of objects** (city, toys), red/blue tinted | collage |
| 36.63–36.9 | graffiti/spray version, colourful | `hop punk` |
| 37.03–37.7 | clean white logo grows bigger in steps (2 frames per size) with a pixel-block "skyline" bar | stepped scale |
| 37.83–38.2 | logo split and offset, words swapped, Mondrian red/blue/yellow blocks | swap + blocks |
| 38.23–38.63 | **white paper** universe, glitched bottom slice | `hop ink` + slice |
| 38.7 | white halftone noise frame | halftone |
| 38.77–40 | final clean logo hold, then black | hold → out |

**What makes it work**

1. **Hold → hit → hold.** Most of the time the logo is still, held 0.3–2.5 s. A hit lasts 1–3 frames (rarely 8). Hits come in **clusters** on music accents, never as constant noise.
2. **A hop replaces the whole world, not just a filter.** Background, palette, texture and sometimes the font all change, while the logo's position and silhouette stay locked. That lock is what sells "same thing, different universe".
3. **Print materials, not digital FX:**
   - halftone dots
   - misregistered plates
   - risograph two-ink
   - duotone
   - ink on paper
   - spray, drips, grunge
   - torn collage
   - comic starbursts and speed streaks

   Even the glitch looks printed.
4. **Extreme type crops** (MAT, IMATI, PASCALCAL) punctuate, as 3–8-frame inserts.
5. **Exits:**
   - dim to a red/blue ghost
   - shrink and split
   - push into the halftone dots and bloom white
   - hard black frames
6. **Colour pairs** per universe:
   - magenta + cyan
   - red + blue
   - orange + teal
   - pink + teal (riso)
   - black + white
   - green + blue (rings)

   Clean holds sit on black or the logo's own colour.
7. **Timing (30 fps source):** single hit frames are ~33 ms, so at 24 fps use 1–2 frames. A push-in takes about 2.7 s. A letter-by-letter build takes about 0.6 s.

## 1. R1 — zelios (prompt → website, over and over)

| t | what happens | move |
|---|---|---|
| 0.0–1.0 | deep navy → periwinkle gradient, centred glass prompt bar "Build me a CRM", cursor clicks send at 0.6 | glass bar, cursor click |
| 1.0–1.5 | frame washes into a pastel frosted gradient (blue/pink/peach + halftone dots); glass dashboard cards fade/slide in **behind** the bar, out-of-focus ones blurred | blur wash, depth of field |
| 2.0–3.0 | cards resolve into a full site; next site ("VISION") arrives by blur dissolve — **the prompt bar never moves** | continuity anchor |
| 3.0–4.0 | headline builds line by line out of blur | blurIn per line |
| 4.5–6.0 | "NATURE" site: giant type sits **behind** the tree | depth sandwich |
| 6.0–8.5 | train-window site; headline blurs in word by word; slow push into the window until the landscape fills frame | slow push, matte |
| 8.8–9.6 | "This isn't" letters blur in over the landscape | blurIn |
| 9.7 | **hard cut to white**: "a" … "prototype" — trailing letters still blurred, ~40 ms stagger | contrast cut + blurIn |
| 11.0–12.3 | "It's live" in a white pill with a soft rainbow halo; pill swells slightly | `.pill-glow` |
| 12.4–12.8 | white wash → lilac → sky blue: athlete photo appears through the colour wash | flash/wash |
| 12.6–13.7 | "FIND YOUR FAST" in a heavy wide font; "F" and "T" at the frame edges, "AS" **behind** the athlete; small photo cards pop | depth sandwich, kinetic type |
| 15.1–16.0 | hard cut to grey-lilac: "Refresh" / "Daily" letters at random heights & sizes **scatter-assemble**; counter 42% → 93% bottom-left | scatter, count |
| 17.5–18.2 | cursor types "Change the layout" in a small glass chip, clicks | type + click |
| 18.3–18.7 | warm peach wash: bottle goes white → peach → blue while the layout swaps | material swap through wash |
| 18.7–19.5 | blue layout; script "Daily" is **written on** stroke by stroke | drawOn |
| 20.0 | the whole site shrinks into a card on black, white text "Entire startups / SaaS products" around it | pull-back to frame |

## 2. R2 — Snowfire AI (problem → product → payoff)

| t | what happens | move |
|---|---|---|
| 0.0–0.5 | white; "Your business [app icons] data" — icons sit **inline in the sentence**; "business"/"data" gradient | inline icons, gradient words |
| 1.0–3.0 | "is in chaos" (pink→orange gradient); UI cards and sheets float around it, foreground ones blurred | DOF cards |
| 3.5–8.0 | cyan pastel collage "From spreadsheet sprawl" → split screen, flowchart with dashed connectors drawing on, "To frozen data warehouses" | drawOn connectors |
| 8.5–9.0 | purple radial glow swells from the bottom; "All" and "siloed" arrive offset, then align | glow pulse |
| 9.5–9.7 | "All" and "siloed" **drift apart** diagonally | split words |
| 9.8 | **hard cut to black**: small "All separate", blue glow in a corner | contrast cut |
| 11.0–12.3 | white/cyan mesh with sweeping light rays; "Enter" then typewriter "Snowfire AI|" with caret | type + caret |
| 12.4–13.5 | **cut to black**: logo builds from facets (12.4–12.9, slight overshoot), then settles smaller | facet build |
| 14.0–16.0 | white: logo + wordmark lockup | lockup |
| 16.0–18.8 | dashboard; "The Operating System / for your entire business" types; connector line draws | type, drawOn |
| 19.3–20.1 | logo pops in a thin circle → **scales up to fill the frame** → lands inside a white disc on dark | zoom-through + iris |
| 20.1–22.3 | "Unify EVERY System" types over the logo; app icons **orbit** inside the disc | type, orbit |
| 22.3–22.9 | disc shrinks to a dot and fades into a dark purple/orange bokeh glow | iris close |
| 23.0–25.0 | integrations panel flies in in **3D** (rotateY ≈ −25°, from depth), settles slightly tilted | tilt fly-in |
| 25.5–29.0 | glass card "Snowfire is your Data Brain" with a glowing logo ring; app icons stream in from the left along a path; glass side menus | particle stream, glass dark |
| 29.5–30.3 | huge "Sno|" typing in orange→purple gradient, blurs and shrinks into "Snowfire Brain keeps working 24/7" | type, blur scale-down |

## 3. R3 — Spider-Verse title glitch (≈8 frames @30 fps ≈ 0.27 s)

- f0–2: acid multicolour collage (cyan/green/pink/blue), heavy.
- f3–5: title on dark, colour-fringed (RGB offset outlines).
- f6: title squashed/smeared horizontally.
- f7–8: horizontal slices displaced, **diagonal hatch "tape" bars** (yellow/green), posterised acid colours.
- f9: datamosh mush of title + next shot.
- f10+: cut to the scene, still slightly chroma-split for a few frames.
→ `kit/glitch.py` reproduces slices + RGB split + acid slices + hatch bars + datamosh.

## 4. Shared grammar of R1/R2 (secondary: the soft UI look)

1. **One idea per card.** ≤ 4 words on screen, held 0.6–1.2 s, a new card every 1–2 beats.
2. **Nothing moves linearly.** Arrivals: fast in, long settle (outExpo/outCubic, 0.4–0.7 s). Exits: short ease-in (0.25–0.4 s). Overlap the exit of A with the entrance of B.
3. **Blur is the material.** Letters, cards and whole scenes enter from blur and leave into blur. Floating cards have depth of field. Blur also stands in for motion blur.
4. **Highlight exactly one word** with a gradient fill (chaos, siloed, Snowfire AI, data).
5. **Continuity anchors.** Something survives the cut (prompt bar, logo, circle), so cuts feel like transformations, not edits.
6. **Contrast cuts** on the story turn: light pastel → hard cut to black for the problem word ("All separate"), back to light for the answer. A sound hit lands on that cut.
7. **Backgrounds are alive.** Drifting mesh gradients, halftone dots, light rays, bokeh. Never a dead flat fill.
8. **The UI is the hero.** Glass cards, dashboards, a cursor that clicks, a prompt that types. The demo is the story.
9. **Depth sandwich.** Big type behind the subject, small UI in front.
10. **Vary the text build per card**: blur-in, typewriter + caret, scatter-assemble, split apart, script write-on, number count-up. Never the same build twice in a row.

## 5. Transition vocabulary (24 fps)

| transition | frames | kit | use it for |
|---|---|---|---|
| blur dissolve | 6–10 | `blurSwap` | scene → scene, same mood |
| white / pastel wash | 6–8 | `flash` on a `.layer` | mood change, material swap |
| hard cut | 0 | — | the story turn (light ↔ black), on a downbeat |
| iris open / close | 10–14 | `iris` | from a button/logo into a new world |
| zoom-through | 10–12 | `keys` scale 1 → 12 + `iris` | logo becomes the next frame |
| 3D tilt fly-in | 12–18 | `keys` rx/ry/z inside `.mg-3d` | bringing in a UI panel |
| pull-back to card | 12 | `keys` scale 1 → 0.55 + rounded mask | ending / "and it's real" |
| glitch hit | 6–8 | `glitch.py` | seams to the hip/comic parts of the ad, impacts |
| universe hop | 1–3 (cluster ≤ 8) | `verse.hop` | the primary look: logo/type gets hijacked by another print style |
| halftone push-in → white bloom | 40–65 | `verse.push_in` | exit of a logo/title into the next world |
| extreme type crop | 3–8 | `verse.type_crop` | punctuation between holds |
| ghost out | 4–16 | `verse.ghost` | soft exit into black |

## 6. Typography & colour

- **Grotesk, sentence case, medium weight**, big and centred (R1/R2 use Inter/SF-like; for Korean use Pretendard 500–700, letter-spacing −0.02 to −0.04em).
- One **heavy wide display** moment for energy (R1 "FIND YOUR FAST").
- One **script** moment written on (R1 "Daily") — for this project that is the user's handwriting.
- Light scenes: off-white base + cyan / lilac / peach blobs. Dark scenes: near-black purple + violet / orange glow.
- Gradient words: pink → orange, violet → orange, lilac → peach.

---

## 7. R5 — data-UI cut reel (13.4 s, 30 fps, 1114×1134)

**What it is:** 16 shots, one hard cut every **0.83 s** (cuts at 0.13, 0.93, 1.77, 2.63, 3.43, 4.27, 5.13, 5.97, 6.80, 7.60, 8.43, 9.30, 10.10, 10.97, 11.80, 12.60). The cuts land on the beat, and the screen is never still between them. In our music (115 BPM) that is one cut every 2 beats = 1.04 s, or every beat for a faster passage.

**Shot recipe.** Every shot is a flat colour field plus 1–3 floating UI cards (or a cut-out photo) in the middle third:
- **Background colour changes on every cut.** The palette is small: lavender #a99bc9, acid yellow #f0f56a, light grey #d8d8d8, black. No gradients and no texture. The colour swap does the transition work, so there are no wipes and no fades.
- **Cards:** black cards with white/green text, yellow cards with black text, white cards. Big bold numerals (grotesk), tiny labels, small coloured pills (+434% CVR, +45%). Soft drop shadow only, so they feel physical.
- **Something always counts or draws:**
  - numbers tick up the whole shot (131.7K → 132.8K, 761 → 804, 27.5K → 38.4K, ring 40% → 82%)
  - a line chart's scrubber dot slides along the curve
  - bars rise
  - a progress ring fills
  It is continuous linear-ish motion, not a one-shot ease that stops. Every frame differs.
- **Slow drift:** the camera creeps (a small push or a tiny rotation) through the shot, and cards parallax slightly against each other. Nothing ever comes to a dead hold.
- **Layered depth:** cards overlap and stack in z, a 3D product (a sneaker) slowly turns inside a card, and cut-out people sit on top of or behind cards.
- **Cursor and taps:** a small cursor clicks a button (the "AirForce 1 +" pill); avatars stack and a counter goes +394 → +400.

**Sticker moment (5.97–7.6 s) — use this for our sticker rush:** a cut-out photo of a person with ~10 🔥 emoji stickers scattered around him and a yellow pill label "Low Kicks 🔥". The stickers **boil**: each one jitters position, rotation and scale a little on every 2nd frame (stop-motion "on twos"). The pill bobs. The photo itself holds. That boil reads as hand-made and alive without big moves.

**Why it works:**
1. **Cut on the beat, move between beats.** The cut is the hit; the count-up and drift fill the gap.
2. **One idea per shot.** Each shot shows one metric or one feature, never a whole dashboard.
3. **Colour field = scene ID.** You know a new scene started because the whole field changed colour, so the UI itself can stay small and simple.
4. **Data never sits still.** If a number is on screen, it is counting.

**How to use it in this ad (black base, lime/orange/pink accents):**
- **UI beats** (keyword analysis, questions, loader): a cut per 1–2 beats. Swap the field between black, lime #c6ff1a and white, cards sit in the centre third, and numbers/bars/rings always run (12회 count, 40% loader, chart bars).
- **Sticker rush (bars 15–17):** stickers slap on per 8th note, then boil on twos (±3 px, ±2°, ±2% scale, seeded per sticker so frames are deterministic). Label pills bob.
- **Keep the Spider-Verse print hops for chapter titles only.** R5 has none; R5 is the UI grammar, R4 is the title grammar.
- Implementation: `boil(t, seed)` = noise sampled at `floor(t*12)` (on twos at 24 fps). Count-ups use `MG.count` with a linear or outQuad ease over the **whole** shot, not the first half.
