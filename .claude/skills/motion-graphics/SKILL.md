---
name: motion-graphics
description: Make motion graphics (모션그래픽 / 모그 / MG) in the user's chosen style — MAIN look since 2026-12-07 is a light, clean lifestyle/UI promo (white page, UI card built element by element, usage scenes with UI tags, mosaic burst, grey→black two-line copy; see references/r8-light-lifestyle.md). The older look, now an accent, is the Spider-Verse "multiverse" print look (a calm logo or title that keeps getting hijacked for 1–3 frames by other universes — comic starburst, punk zine collage, risograph, ink, acid, spider-punk rings — plus halftone dots, misregistered colour plates, extreme type crops, a push-in through the halftone into a white bloom, and Spider-Verse title glitches). It also covers a secondary soft glass-UI promo look for product-demo moments. Frames are rendered at 24 fps from Python/numpy (verse.py, glitch.py) and HTML/CSS + Playwright (mg.js) and synced to the music's beat grid. Use this whenever the user asks for 모션그래픽, MG, 모그, a logo reveal or logo animation, title or text animation, kinetic typography, 글리치, 할프톤, "스파이더버스 느낌", transitions "like the references", or the MG section of the ad, even if they don't name the skill. Also covers when to bring in Dreamina-generated plates.
---

# Motion graphics

> **2026-12-07 — direction changed.** The MAIN look is now **R8, the light lifestyle "tag" promo**: a white page, a UI card built element by element, live-action/usage scenes with clean UI tags, a mosaic burst on the drop, and short two-line copy that reveals grey → black. Read `references/r8-light-lifestyle.md` first.
> - The user wants "UI와 제품을 최대한 핵심만, 과도한 연출 없이 깔끔하게" and asked to remove almost all Spider-Verse effects. The multiverse look below is now an occasional accent at most.
> - `references/reference-inventory.md` lists every reference the user sent, with contact sheets in `references/sheets/`.
> - `references/anime-style-bible.md` holds the 2D character style (KREAM-style flat cel, violet monochrome + crimson red) and the original prompts for the character, product, rabbit and background sheets, plus the Seedance MOTION block. The sheet images are in `references/sheets/characters/`. Use it for any character or usage scene.
> - `references/user-motion-specs.md` has the user's own motion specs (springs, through-line object, element-by-element UI, banned list).

## Earlier main look (accent only now): the Spider-Verse multiverse

The user picked the direction outright: **"이런 그래픽적인 느낌을 원해 — 얘랑 스파이더맨 로고 같은 그래픽 중심으로."** That points at two references:
- **R4:** the Across-the-Spider-Verse studio-logo intro.
- **R3:** the Spider-Verse title glitch.

Two soft SaaS promos (R1 zelios, R2 Snowfire) are secondary. Use their look only for product/UI-demo moments.

`references/style-dna.md` has shot-by-shot breakdowns with timings. Read section 0 (R4) before planning anything.

**The idea in one breath:** a calm, stable logo or line of type keeps getting hijacked by *other universes* for 1–3 frames, then snaps back. In each universe the whole world changes (palette, texture, sometimes the font) while the silhouette stays locked in place. Everything looks *printed*: halftone dots, misregistered plates, riso inks, duotone, ink on paper, spray and collage. Exits push into the halftone dots and bloom white, sink into a red/blue ghost, or cut hard to black.

## The rules that make it read

1. **Hold → hit → hold.**
   - Clean holds are 0.3–2.5 s.
   - Hits are 1–3 frames at 24 fps, clustered on music accents (a cluster is at most ~8 frames).
   - Constant flicker is noise. The stillness between hits is what makes the hits land.
2. **Lock the silhouette.** In a hop, the logo stays in exactly the same place and size. Only the world around it and its material change. The audience must read "same thing, other universe", not "a different shot".
3. **Change the whole world per hop.** Background, ink pair and texture all change. A hue shift alone looks like a cheap filter. Use a different universe for each consecutive hop.
4. **Print, not digital.** Prefer halftone, misregistration, duotone, riso, ink and spray. RGB-slice glitch (`glitch.py`) is one flavour among many, mainly for seams and exits.
5. **Punctuate with extreme type crops** (3–8 frames), the way the reference does with "MAT", "IMATI" and "PASCALCAL".
6. **No camera shake. No zoom punches on cuts.** The user has rejected both in this ad. The halftone push-in is a deliberate graphic transition, not a camera punch. Flag it when you use it.

## Kit

```
kit/verse.py     ★ multiverse print FX on PNG frames (numpy/PIL)
                   hop(a, 'comic|punk|riso|ink|acid|rings|meme', seed)   — universe variant, auto subject mask
                   push_in(a, u, cx, cy)        — push into halftone dots → colour → white bloom (u 0→1)
                   type_crop(a, cx, cy, scale)  — giant letter crop, grey halftone fill, RGB edge fringe
                   ghost(a, k)                  — dim red/blue double image
                   halftone / halftone_rgb / duotone / tritone / posterize / misregister / fringe /
                   grain / speckle / smear / starburst / rings / scribble / torn_rects / auto_mask
                   CLI:  python3 -I verse.py demo logo.png out/        (3.5 s showcase)
                         python3 -I verse.py apply frames/ plan.txt   (hop/crop/push/ghost plan, in place)
kit/glitch.py    Spider-Verse title glitch: slices, RGB split, acid bands, hatch tape bars, datamosh
kit/mg.js|.css   HTML/CSS scene kit (typography, layout, glass UI, blur-in, typewriter, iris…) — base frames
kit/render.cjs   node render.cjs scene.html --out frames/ [--jobs 4] [--frames 0,40-48] [--mp4 o.mp4 --audio a.wav --light]
kit/template.html  example HTML scene (secondary soft-UI look)
kit/fonts/       Pretendard 500/600/700 (Korean + Latin)
kit/esr_numpy.py Real-ESRGAN anime upscaler (realesr-animevideov3, x4) in pure numpy — no torch needed
                   (download.pytorch.org is blocked here). ESR_PTH=path/to/.pth; run_tiled(uint8 HxWx3) → 4x float.
                   ~13 s per 380x680 crop on CPU: upscale only the character box, not the whole frame.
```

**Seedance 720p clips look soft and milky** once scaled to 1080p (lines blur, blacks lift, colours wash). Fix without new credits:
ESRGAN the character box (`esr_numpy.py`), then quantile-map each channel back to the source still it was generated from
(fit on frame 0 vs the uploaded first frame, character pixels only), see the project's `usage/comp2.py`.

**On the light (white) look, Spider-Verse accents stay light:** `fringe d=8–14` on 1–2 frames at content hits, plus a
colour-keeping halftone frame (same hue, darker dots — not `halftone`, which shifts hue, and not `ghost`/`blk`/full-colour
hops, which read as flashes on white).

Plan file for `verse.py apply` (frames are 1-based PNG numbers, applied top to bottom, in place):

```
# frames  op        options
10-11     comic     seed=3
15-17     punk
26-31     crop      cx=760 cy=600 scale=3.4 grow=0.08    # scale grows per frame
40        riso
44-46     ghost     k=0.7
60-85     push      cx=960 cy=520                         # source frozen at frame 60
```

## Workflow

1. **Lock the inputs.** You need:
   - what is on screen: the logo or copy for each beat
   - the slot length
   - the music and beat grid
   - the base colour

   If the content is unclear, ask. Don't invent extra scenes or effects; this user calls that out fast.
2. **Make the base frames clean.** Render the stable logo/type/scene first: PIL, an HTML scene through `render.cjs`, or existing frames from the edit.
   - Base frames are pure holds and simple moves, with no FX.
   - If the logo should hop, put it on a plain background so `auto_mask` can find it. Otherwise pass a mask.
3. **Write the hit plan on the beat grid.** List the holds, which beats get a hit cluster, which universe each hop gets, where the type crops go, and the exit. Use `MG.beat(k)`, or `0.122 + 0.52174·k` s for BGM3, then × 24 for frames. Clusters go on accents; downbeats get the bigger moves.
4. **Check stills first.** Render the hit frames plus their neighbours into a contact sheet and look at them before rendering everything. Check:
   - the silhouette is locked
   - each hop is a different universe
   - the logo is still legible
   - there are no leftover specks
5. **Apply and encode.** Run `verse.py apply`, then `glitch.py` on seams if wanted, then ffmpeg with the audio. Deliver normal (crf 18) and light (1280×720, crf 27) via SendUserFile with `display: "render"`. Add a short 반말 note covering what happens on which beat and one honest weak spot.

## Secondary look: soft glass UI (R1/R2)

Use this only for product-demo beats (an app screen, a prompt that types, a UI card). It has its own grammar:
- ≤ 4 words per card
- letters arrive out of blur
- one gradient word
- drifting mesh gradients
- glass cards
- iris, wash and zoom-through transitions

Build it with `mg.js` (cheat sheet in the comment at the top of `kit/mg.js`) and see `references/style-dna.md` §1–2, 4. To stop it reading as a different ad, push it toward the primary look:
- Print the UI's colours as a riso/duotone pair.
- Cut into and out of it with a universe hop or a `glitch.py` seam.

`mg.js` quick reference: `MG.scene/beat/p/set/tween/keys/split/blurIn/blurOut/scatter/type/count/mesh/flash/iris/blurSwap/orbit/drawOn/seq`. Scenes are pure functions of t: no CSS transitions, `Date.now()` or `Math.random()`. Split text in `setup()`. Use `MG.seq` image sequences, not `<video>`.

## This project (Sticard ad: "불안 → 태블릿 손글씨 → AI 스티커", rabbit mascot, MEmE.)

- **Colours:**
  - The intro is comic purple: deep #16042a, violet #7b5cff, orange #f08a30, lavender #d6c4ec.
  - The ending logo is **lime ≈ #c6ff1a on black**, with the rabbit.
  - `verse.INK` has `deep/violet/orange/lavender/lime`, and the `meme` hop style uses the intro palette.
- **The MEmE. logo** (e.g. `edit/join_typo15_B/0230.png` in the scratchpad) is the natural star of the multiverse treatment. The verse demo was tested on it.
- **Handwriting is the product.** A stroke being written can be the "stable" element that hops universes.
- **The service UI (for the MG section):** read `references/sticard-ui.md` first. It has the 6-step flow (pen diary → AI keywords → comic story → cheer the character → AI sticker → mood-board lobby), every screen's Figma node ID, colours, and how the app's own halftone loaders tie into the dot-matrix look.
- **Timing (edit B, 24 fps, BGM3 115 BPM):**
  - Beat k sits at 0.122 + 0.52174·k s, and bars start on k ≡ 1 (mod 4).
  - The MG slot is the black gap from frame 316 to 1268 (13.17 → 52.83 s, 39.67 s). That runs from k25, a phrase start, to k101, which is 19 bars.
  - If the real MG length differs, recompute the edit; don't stretch.
  - **Edit C (current, under 1 minute):** the MG slot is 852 frames (35.49 s, 13.17 → 48.67 s, 17 bars); the music jumps from beat 61 to beat 69 inside the quiet breakdown (`music/build_bgm3_C.py`). Total 59.54 s. The assignment requires under 1 minute.
- **Dot matrix is this ad's signature.** Halftone/screentone dots run through everything made so far, and the user called it out when flat fills crept in ("도트매트릭스 느낌 적극 활용… 어느순간 다 사라진 느낌"). Every graphic element should carry dots:
  - two-tone hits → `verse.halftone` reprints
  - shards and bars → flat colour + screentone dots (see `toned()` in `edit/build_k7_hit4.py`)
  - backgrounds → `dots_alpha` textures
- **Triptych rules (S6→S7 feedback):**
  - Treat the three panels as ONE picture. Never single out the centre panel (red cap): no dimming the sides, no bursts from behind it.
  - Never let anything crack or burst out of the gutters between panels ("이음새에서 나오는게 어색", "가운데 금 밤티").
  - Thin vertical zigzags read as cracks, so slash diagonally.
- **History:**
  - An earlier Spider-Verse-style transition in this ad was rolled back. Show a short test (contact sheet or 3–4 s clip) before committing a whole section.
  - The lightning-shard S6→S7 transition (`edit/build_k7_hit2.py`) is the house version of the comic-burst hop.

## Dreamina

Use it for **art plates the code can't fake**:
- true alternate-universe redraws of the rabbit or logo (punk zine, riso, ink, 3D)
- comic panel close-ups for 2-frame flashes
- collage objects

Never use it for clean type or timing. Show the credit cost and get an OK before every run. Reference uploads need two more network hosts. Read `references/dreamina-hybrid.md` first.
