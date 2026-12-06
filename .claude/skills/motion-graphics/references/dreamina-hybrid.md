# Dreamina + MG kit — who does what

Read this before using Dreamina (dreamina-canvas CLI) for anything in an MG piece.
The rule in one line: **Dreamina makes pictures and footage, the kit makes everything
that has to be exact** (text, UI, timing, transitions, brand colours).

## Why split it this way

AI video (Seedance etc.) is good at photoreal or illustrated footage, light and material, and
organic motion. It is bad at exactly what these promos are made of: legible text, crisp
UI, pixel-stable layouts, and hitting a beat on a given frame. Generated letters wobble or
come out misspelled, and UI melts. So never ask Dreamina for text or UI. Ask it for
**plates** and composite them in the HTML scene.

## Best Dreamina job for the primary (Spider-Verse) look: real alternate universes

`verse.hop` makes universes with filters (duotone, halftone, starburst). The reference goes further:
some hops are genuine **redraws**, like the graffiti COLUMBIA, the collage PASCAL, or the ink-wash lady.
That is where Dreamina adds what code can't:

- **The rabbit or MEmE. logo redrawn in 4–6 universes.** Use image edit with the logo or rabbit as the reference. Prompts like "same character, same pose and framing, redrawn as a 1990s punk zine photocopy collage / risograph two-ink print (pink + teal) / black ink brush on paper / 3D clay / spray-paint graffiti on a wall; plain background, no extra text". Use each redraw as a 1–2 frame hop on top of the locked silhouette. Align it to the base frame by its mask bbox, and re-letter the logo text from the real logo if the AI garbled it.
- **Comic panel flashes:** 2-frame inserts, e.g. an anxious eye close-up or a hand on a tablet, in a halftone comic style. Then tint them with `verse.duotone`.
- **Collage scraps:** cut-out objects (stickers, pens, a tablet) for a PASCAL-style collage hop.

These need the reference **uploaded** (logo/rabbit image), which means the two upload hosts below must be allowed first.

## Other good Dreamina jobs

| need | Dreamina job | how it goes into the scene |
|---|---|---|
| hero photo (athlete, product, hands writing on a tablet) | image, no text | `<img>` layer; type in front of and behind it |
| depth sandwich (type behind the subject) | image of the subject on a flat chroma background (#00ff00 or pure white) | key it out into a PNG with alpha (numpy) and stack: bg → type → subject |
| living background (light rays, glass, bokeh, liquid gradient) | short video 4–5 s, "abstract, no text, no logo" | `ffmpeg -i clip.mp4 -vf fps=24 plates/x/%04d.jpg`, then `MG.seq` |
| material/colour swap (white bottle → blue bottle) | **first/last-frame video** between the two images | image sequence under a `flash` wash so the AI morph is only half visible |
| mascot 3D-ish moment | image or reference video using the rabbit sheet as reference | as a plate; keep its frames on 2s if it must match the comic parts |

Prompt habits: say "no text, no letters, no watermark, no UI" explicitly. Give the
palette ("deep violet #16042a, lavender, warm orange glow"), the lens and light, and the
**empty space** where the kit's type will go ("subject on the right third, clean negative
space on the left").

## Bad Dreamina jobs (do these in the kit)

Kinetic type, logo text, prompt bars and typing, dashboards and cards, the hop timing, halftone push-ins,
iris/wash/zoom-through transitions, glitch hits, anything that must land on a beat.

## Practical constraints (as of 2026-12, this cloud setup)

- **Credits:** every generation costs credits. Show the quote and get the user's OK before every run. This is a standing rule from the user.
- **Install:** the CLI lives at `~/.local/bin/dreamina-canvas` and is installed per container. A fresh cloud session needs the installer again (`curl -fsSL https://dreamina.capcut.com/canvas-cli/install.sh | bash`), plus the device-flow login (`auth login --no-browser`, send the link as a clickable markdown link, then `auth wait --device-code …`). Read the dreamina-canvas-cli skill for the exact flow.
- **Network:** login and generation already work through the allowed hosts dreamina.capcut.com, dreamina-api.us.capcut.com, login.us.capcut.com, login-row.www.capcut.com, mweb-api-sg.capcut.com and sf16-web-tos-buz.capcutcdn-us.com. Two more hosts are needed:
  - **Uploading a reference** (measured 2026-12-06; the imagex16/vod16 hosts were never used): allocation goes to `imagex-ap-singapore-1.bytevcloudapi.com`, then the file transfer goes to a **rotating** storage host (`tos-sg16-share.vodupload.com`, `tos-my16-up.byteoversea.com`, `tos-my16-share.vodupload.com`, `tos-my216-share.vodupload.com`, `tos-d-alisg16-up.byteoversea.com`, `tos-my319-share.tiktokcdn.com`, …). Allow the ones you see, then retry the upload until it lands on an allowed one. Find the host with `strace -f -e trace=write -s 200 dreamina-canvas resource upload … 2>&1 | grep CONNECT`.
  - The allocation step dials directly (DNS + the session's transparent path), which only knows hosts allowed at container start. A host added mid-session needs a local SNI forwarder on 127.0.0.1:443 that CONNECTs through `$HTTPS_PROXY`, plus an `/etc/hosts` line `127.0.0.1 <host>`.
  - **Downloading results** goes to `v16-cc.capcut.com`.
  - Seedance 2.5 first_last_frame, 4 s: ≈116 credits at 720p, ≈364 at 1080p (quote with `node quote` before every run).
- **Avoid uploads where you can.** Generate the keyframes inside the Dreamina canvas and reference them by node (`--ref node:<id>`), so nothing has to be uploaded.
- **Models:** video uses `seedance_2.5` (quality), `seedance_2.5_flash` or `seedance_2.5_draft` (cheap tests). They take 4–30 s at 480p–4k and multimodal refs (≤30 images, ≤10 videos). For images, use the briefing default (`dreamina-canvas briefing --format json`) or `model ls --type image`. Never guess model IDs.
- **Frame rate:** results come at the model's own fps. Always resample to 24 with ffmpeg before compositing.
