# ATRIUM — Final Master Shot Bible (English Only · Locked)

- **Language**: **English ONLY** (single voice, single typographic system — no multilingual variants in the film).
- **Total Runtime**: **`85.6s`** (`00:00.0 → 01:25.6`) — every beat verified against exact `public/film/*.mp4` durations (`4.03s–8.04s`, native **`1.0×` speed**, zero freeze-frames, zero loops).
- **Status**: **LOCKED & UNIFIED** (combines `ATRIUM_MASTER_SCRIPT.md`, the Shot Bible direction, and the measured `LAST_FILM_ANALYSIS.md` color/grain/audio telemetry).
- **Sole `"we"` rule**: Strictly reserved for **Part 7** (*"That’s what **we** fight for."*).
- **Accent color**: **Atrium Terracotta `#B8471E`** (used strictly on L4 `first yes` accent, `EVERYTHING`, thermal rage peak, `STILL AWAKE`, `YOUR OWN NAME BACK.`, progress bar, and final hairline beneath `ATRIUM`).
- **Safety standard**: **Minimum `0.36s` per cut** (`≤ 2.78` cuts/sec, intended to stay below the 3 flashes/sec limit), **zero `whiteFlash` strobing**, full `prefers-reduced-motion` calm fallback. *(Final rendered output should still pass a PEAT luminance/red-flash check before formal WCAG 2.3.1 certification.)*

---

## 1. Global Stage, Motifs, Controls & Typography (Locked)

- **Stage**: Pure `#000000` full-viewport background containing one centered `16:9` cinema stage (responsive cleanly to phone width).
- **Bookends**: Part 1 (`e1_library.mp4`) and Part 8 (`e2_ledger.mp4`) are **raw** (`filter: none`, zero grain, zero vignette, zero overlay).
- **Recurring visual motifs**: **Hands**, **eyes**, and **the door** (hands building at `13.72s` → resting on work at `52.8s`; steady eyes looking directly at camera **only once** at `64.5s`).
- **Only one growing frame in the entire film**: `64.5s` (`p5_05_steady_eyes.mp4` expanding smoothly from `WINDOW 60%` → `FULL`).
- **Cinema-minimal player controls**: Progress bar (`#B8471E`), Play/Pause, Sound toggle, Fullscreen, Close. Sound unlocks on `"Watch with sound"` click; **all words stay legible muted**.
- **Texture rule**: **All grain, dust, scratches, paper, black-floor lifts, and color grades are applied in code** (never baked into generated videos).
- **Typography system (English only)**:
  1. **Small Editorial Serif** — questions, intimate narration, quiet lines (`What’s in a business?`, `It’s never just numbers.`, `Some days it’s quiet.`, `Now… remember yourself.`)
  2. **Clean Tracked Sans (tiny caps)** — stark structural labels & whispers (`STOP FOR A SECOND.`, `THAT’S WHAT WE FIGHT FOR`, `HOLD · HOLD · HOLD`)
  3. **Heavy Condensed Sans** — single punch words (`EVERYTHING`, `HOME`, `STILL AWAKE ×4`, `YOUR OWN NAME BACK.`, `STAY`)
  4. **Calligraphic Script (used ONCE)** — `Look at you.` (`48.5–52.8s`)
  5. **Monospace** — `000 → 365` analog film reel counter (`09.7–12.5s`)
- **Word reveal rule**: Words either **type on softly** (questions/hinge), **split wide left/right** (`Some days it’s` · `quiet.`), or **arrive on the exact spoken cue** — never dump a multi-sentence paragraph on one shot.

---

## 2. Locked Cadre Library (Exact Geometry — `left / top / width / height`)

All boxes are **dead-center `(50%, 50%)`** inside the `16:9` stage. On **mobile (`< 640px`)**, `WINDOW` shots gently expand wider (`min-width: 86%`) and Part 6C keeps clips `FULL` with text moving left/center/right so small words never vanish.

| Cadre Name | Exact Geometry (Desktop 16:9) | Edge Treatment |
| :--- | :--- | :--- |
| **`FULL`** | `left: 0% · top: 0% · width: 100% · height: 100%` | Clean edge |
| **`BLACK`** | Pure `#000000` stage | None (5% dust when noted) |
| **`BAND`** | `left: 6% · top: 18% · width: 88% · height: 64%` | `1–2px` soft optical feather |
| **`WIN-70`** | `left: 15% · top: 11% · width: 70% · height: 78%` | `6–10px` feathered vignette border |
| **`WIN-60`** | `left: 20% · top: 14% · width: 60% · height: 72%` | `4–8px` feathered border (crisp in P6) |
| **`WIN-52`** | `left: 24% · top: 15% · width: 52% · height: 70%` | `4–8px` soft edge |
| **`WIN-44`** | `left: 28% · top: 17% · width: 44% · height: 66%` | `2–4px` tight dark frame |
| **`CARD`** | `left: 0% · top: 0% · width: 100% · height: 100%` (`#F5F2EC` warm paper + SVG grain) | Clean full stage |
| **`WALL`** | 7 floating simultaneous tiles across `left: 4%..96% · top: 6%..94%` on `#000000` | `1–2px` soft edge, subtle forward drift |

### Locked Part 3 Memorial Stack Geometry (`L0 → L4` — Every Layer Visibly Peeks!)

| Layer | Exact Box (`left / top / width / height`) | `zIndex` | Edge / Sprocket |
| :--- | :--- | :---: | :--- |
| **L0** | `left: 24% · top: 6% · width: 52% · height: 88%` | `10` | Organic torn Super-8 gate + custom rounded left sprocket ear (`left: 16.5%`) + peeking top/bottom strips locked to `52%` width |
| **L1** | `left: 18% · top: 8% · width: 64% · height: 84%` | `12` | Clean print edge (overlaps right rim of sprocket; L0 strips peek top/bottom) |
| **L2** | `left: 15% · top: 19% · width: 70% · height: 62%` | `14` | **`1–2px` soft optical edge** (L1 clearly peeks top/bottom; L0 strips peek at outer edges) |
| **L3** | `left: 22% · top: 9% · width: 56% · height: 82%` | `16` | Clean warm print edge (L2 & L1 clearly peek left/right) |
| **L4** | `left: 14% · top: 23% · width: 72% · height: 54%` | `18` | **`1–2px` soft optical edge** (L3 clearly peeks top/bottom; L0 strips remain visible at top/bottom edge) |

---

## 3. Locked Color, Black-Floor & Grain Recipes (SVG + CSS — NO Muddy Blur/Sepia Wash)

> **Critical law from reference telemetry**: Outer stage stays pure **`#000000` (`Y=0`)**. Inside every graded clip, **lift the shadow toe via SVG `<feComponentTransfer>`** (`0.09–0.20` charcoal) while **keeping highlights alive (`0.90–0.98`)**. **NO flat beige haze veil (`rgba(224,206,184,…)` removed).** **Grain MUST use `mix-blend-mode: soft-light` (or `overlay`)**, never `multiply`!

| Look Preset | Code Implementation (`SVG <feComponentTransfer>` + CSS) | Grain (`soft-light`) | Faded Floor (`YMIN`) |
| :--- | :--- | :---: | :---: |
| **`raw`** | `filter: none` | `0%` | Native (`0%`) |
| **`s8-gold`** *(L0)* | Warm golden Kodak matrix + shadow toe `R:0.15 G:0.12 B:0.10 → R:0.96 G:0.89 B:0.78` + subtle edge halation | **`28%`** | `~15%` |
| **`rev-70s`** *(L1)* | Faded green-pine shadows & coral warmth + toe `R:0.16 G:0.19 B:0.17 → R:0.94 G:0.93 B:0.87` | **`26%`** | `~18%` |
| **`crisp-35mm`** *(L2)* | Clean tungsten-vs-sky, **no haze, no blur** + toe `R:0.12 G:0.13 B:0.15 → R:0.98 G:0.97 B:0.96` | **`10%`** | `~13%` |
| **`amber-print`** *(L3)* | Rich warm amber/terracotta **film stock (NOT thermal heat!)** + toe `R:0.14 G:0.09 B:0.07 → R:0.96 G:0.85 B:0.70` | **`18%`** | `~14%` |
| **`macro-pop`** *(L4)* | Crisp natural texture + punchy `#B8471E` terracotta saturation boost + toe `R:0.14 G:0.12 B:0.11 → R:0.95 G:0.92 B:0.88` | **`14%`** | `~14%` |
| **`mono-matte`** | `grayscale(1)` + toe `0.11 → 0.94` | **`18%`** | `~11%` |
| **`cold-slate`** | `saturate(0.58) brightness(0.92)` + cool toe `R:0.10 G:0.13 B:0.16 → R:0.92 G:0.94 B:0.96` | **`12%`** | `~12%` |
| **`heat-ember`** *(P4)* | Charcoal shadows → glowing amber/terracotta metal heat (not full rage yet) | **`15%`** | `~14%` |
| **`neg-ir`** | `grayscale(1) invert(1) contrast(1.08)` + toe `0.12 → 0.95` | **`24%`** | `~12%` |
| **`thermal-rage`** *(35.1s FIRST reveal)* | Deep lifted indigo-charcoal (`R:0.08 G:0.04 B:0.14`) → `#B8471E` Terracotta → hot amber-gold (`R:1.0 G:0.90 B:0.62`) | **`15%`** | `~12%` |
| **`dark-press`** *(P5)* | Muted dark contrast + steady luminance across cuts (prevents flash spikes) | **`20%`** | `~11%` |
| **`clean-day`** *(P6/P7)* | `saturate(0.96) contrast(1.04)` + crisp toe `0.06 → 0.98` | **`8%`** | `~6%` |

---

## 4. Locked Audio Dynamic Curve (Exact Engine Rules)

- **Dynamic hush rule**: **`0.30s` audio hush (`-30 to -45 dB`)** immediately before **`23.8s` (`EVERYTHING`)**, **`35.1s` (`thermal-rage`)**, **`46.3s` (`b22_heart` thump)**, and **`64.5s` (`steady eyes` J-cut expansion)**.
- **Part 1–2**: Natural footsteps, room air, book cover (`-38 → -48 dB`), **Super-8 camera latch click → whir → gate lock** synced to `000 → 365` (`09.7–12.5s`).
- **Part 3**: Projector shutter ticks on each of the 4 layer slams (`12.50 / 12.90 / 13.32 / 13.72s`) + soft analog pad (`-24 → -19 dB`).
- **Part 4**: Dark tension drone (`-28 dB`) · `-14 dB` low slam on `EVERYTHING` (`23.8s`) · rain J-cut heard slightly before `26.3s` · soft paper slide on `control` (`33.1s`) · deep swell on `35.1s`.
- **Part 5**: Pulse rises (`-22 → -15 dB`) → **`-13 dB` sub-bass thump at `46.3s`** → **low-pass EQ filter sweeps highs down** (`~1000Hz → 220Hz`) so only the thick underwater heartbeat drives `STILL AWAKE ×4` → smooth dim (`47.5–47.65s`) → **`-48 dB` dead vacuum (`47.65–48.5s`)**.
- **Part 6**: Pure `-45 dB` stillness → **`51.3s` starts `1.5s` warm bass/guitar riser** (`-33 → -15.8 dB`) → **locked groove enters (`-17 dB`) at `52.8s`** → **`playDoorOpenChime()` brass chime J-cut at `60.0s`** → **VO J-cut `"...and your own name back."` starts early at `64.0s`**!
- **Part 7**: **`0.15s` inhale dip (`-24 dB`) at `66.75s` → crisp full-spectrum percussion snaps back at `66.9s`** over the `WALL` proof collage → gentle taper on `73.2–75.8s`.
- **Part 8**: Strips to one fading warm chord (`-20 → -32 dB`) → natural raw wood book-close thud (`e2_ledger.mp4`) → chord fades `-28 → -50 dB → silence`.

---

## 5. Frame-Accurate Shot-by-Shot Bible (`00:00.0 → 01:25.6`)

### PART 1 · The Walk (`00:00.0 → 00:06.7` · `6.7s`)
*Idea: opening the book is opening the past. No music, no text, no grain.*

| Time | Dur | Clip | Show | Look & Grain | Cadre & Cut | Screen Text / VO |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| `00:00.0 – 00:05.5` | `5.5s` | `e1_library.mp4` | Owner from behind walks, opens book | `raw` · `0%` | `FULL`, fade up | *(none)* |
| `00:05.5 – 00:06.7` | `1.2s` | Pure black | Footsteps fade to silence | `raw` · `0%` | `BLACK`, fade out | *(none)* |

### PART 2 · The Hook & Camera Load (`00:06.7 → 00:12.5` · `5.8s`)
*Idea: time winding back. One mechanical sound triggers memory.*

| Time | Dur | Clip | Show | Look & Grain | Cadre & Cut | Screen Text / VO |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| `00:06.7 – 00:09.7` | `3.0s` | Black + faint dust | Question types softly on | Dust · `5%` | `BLACK`, hard cut | `What’s in a business?` *(serif)* · VO `[0.9s breath]` |
| `00:09.7 – 00:12.5` | `2.8s` | Black + counter | Monospace rolls **`000 → 365`**, locks on camera click | Dust · `5%` | `BLACK`, hard cut on latch click | `It’s never just numbers.` *(serif below)* · VO |

### PART 3 · Memory — The Good Part (`00:12.5 → 00:17.9` · `5.4s`)
*Idea: memories piling up in 5 real film stocks. People: owner, first team, first customer. **Zero captions on any layer.** (12 spoken words, `2.22 w/s`.)*

| Time | Dur | Clip | Layer & Show | Look & Grain | Exact Box | Cut / Sound |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| `00:12.50 – 00:12.90` | `0.40s` | `m_mem0_spark.mp4` | **L0** · Spark / ignition moment | `s8-gold` · `28%` | `24/6/52/88%` + custom left sprocket | Click #1 · VO: *"It’s the spark."* |
| `00:12.90 – 00:13.32` | `0.42s` | `m_mem1_people.mp4` | **L1** · First small team laughing | `rev-70s` · `26%` | `18/8/64/84%` | Click #2 |
| `00:13.32 – 00:13.72` | `0.40s` | `m_mem2_win.mp4` | **L2** · Quiet first win / counter smile | `crisp-35mm` · `10%` | `15/19/70/62%` (`1–2px` soft) | Click #3 · VO: *"The hands that built it."* |
| `00:13.72 – 00:14.14` | `0.42s` | `m_mem3_hands.mp4` | **L3** · Hands building *(NO heat!)* | `amber-print` · `18%` | `22/9/56/82%` | Click #4 |
| `00:14.14 – 00:17.90` | **`3.76s`** | `m_mem4_firstyes.mp4` | **L4** · First handshake / yes | `macro-pop` · `14%` | `14/23/72/54%` (`1–2px` soft) | Holds calm · VO: *"And the first yes."* · **Warm leak `17.5–17.9s`** |

### PART 4 · The Weight (`00:17.9 → 00:37.9` · `20.0s`)
*Idea: the room literally shrinks around the owner, alone (`88% → 70% → 60% → 52% → 44%`), then erupts `FULL` on the first true thermal reveal at `35.1s`.*

| Time | Dur | Clip | Show (Metaphor) | Look & Grain | Cadre & Cut | Screen Text / VO |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| `00:17.9 – 00:21.6` | `3.7s` | `p3_14_forearm_beam.mp4` | Arm holding heavy beam | `mono-matte` · `18%` | `BAND`, out of amber glow | *(no text)* · VO: *"Then it grew. And nobody warned you."* |
| `00:21.6 – 00:23.8` | `2.2s` | `m06_tide_recede.mp4` | Water pulling away | `cold-slate` · `12%` | `WIN-70`, dissolve | `Some days it’s` *(L)* · `quiet.` *(R)* · VO *(hush last `0.3s`)* |
| `00:23.8 – 00:26.3` | `2.5s` | `p3_07_hot_iron.mp4` | Glowing metal | `heat-ember` · `15%` | `WIN-60`, **smash cut** | `Some days it takes` · **`EVERYTHING`** (`#B8471E`) · VO |
| `00:26.3 – 00:28.9` | `2.6s` | `p3_08_ir_storm_pines.mp4` | Storm that follows | `neg-ir` · `24%` | `WIN-52`, hard cut (rain J-cut) | `Some days it follows you` **`HOME`** · VO |
| `00:28.9 – 00:33.1` | `4.2s` | `p3_03_face_water.mp4` | Water that won’t wash off | `cold-slate` · `12%` | `WIN-44`, dissolve | *(no text)* · VO: *"— even when you swear you left it at the door."* |
| `00:33.1 – 00:35.1` | `2.0s` | **CSS/SVG `#F5F2EC` paper** *(no video file)* | `control` **slips off bottom edge** | Paper grain · `12%` | `CARD`, smash cut | `control` *(serif)* · *[silence, hush last `0.3s`]* |
| `00:35.1 – 00:37.9` | `2.8s` | `m10_bare_shoulders.mp4` | Back carrying unseen weight | **`thermal-rage` (1st!)** · `15%` | **`FULL`**, hard cut | **`You just carry it.`** · VO *(low, heavy)* |

### PART 5 · Repetition (`00:37.9 → 00:48.5` · `10.6s` · Zero VO)
*Idea: same night, less room (`FULL → WIN-70 → WIN-44`). Safe `≥ 0.36s` floor, zero white flash, calm `0.85s` crossfades for `prefers-reduced-motion`.*

| Time | Dur | Clips | Look & Grain | Cadre & Cut | Screen Text / Audio |
| :--- | :---: | :--- | :--- | :--- | :--- |
| `00:37.90 – 00:42.46` | `4.56s` | `m07_trembling_hand` · `p3_01_crimson_cells` · `p3_06_lightning_crack` · `p3_10_jaw_swallow` · `p3_09_pupil_drag` · `a03_eye_blink` | `dark-press` · `20%` | `FULL`, **`0.76s`** hard cuts | *(none)* · pulse builds |
| `00:42.46 – 00:44.86` | `2.40s` | Same 6 clips, tighter crops | `dark-press` · `20%` | `WIN-70`, **`0.40s`** cuts | *(none)* · pulse tightens |
| `00:44.86 – 00:46.30` | `1.44s` | `m07_trembling_hand` · `p3_06_lightning_crack` · `p3_10_jaw_swallow` · `a03_eye_blink` | `dark-press` · `20%` | `WIN-44`, **`0.36s`** cuts | *(none)* · hush last `0.3s` |
| `00:46.30 – 00:47.50` | `1.20s` | `b22_heart.mp4` | `mono-matte` · `16%` | `WIN-44`, cut on thump | **`STILL AWAKE ×4`** (`#B8471E`) · `-13 dB` thump + **low-pass heartbeat** |
| `00:47.50 – 00:47.65` | `0.15s` | Smooth dim to black | None | Fade out (**no white flash**) | Heartbeat drops |
| `00:47.65 – 00:48.50` | `0.85s` | Pure black | None | `BLACK` | `-48 dB` dead silence |

### PART 6 · Help & Turn (`00:48.5 → 01:06.9` · `18.4s`)
*Idea: breathing returns. Same hands that built now rest. **Only one growing frame (`64.5s`).***

| Time | Dur | Clip | Show | Look & Grain | Cadre & Cut | Screen Text / VO |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| `00:48.5 – 00:52.8` | `4.3s` | Black + faint dust | Quiet hinge (`1.5s` riser at `51.3s`) | Dust · `5%` | `BLACK`, still | `STOP FOR A SECOND.` → script **`Look at you.`** · VO |
| `00:52.8 – 00:54.4` | `1.6s` | `p5_07_hands_oak.mp4` | **Same hands**, resting on work | `clean-day` · `8%` | `WIN-60`, hard cut (beat drops) | `You built it.` · VO |
| `00:54.4 – 00:57.4` | `3.0s` | `p5_02_mirror_lake.mp4` | Calm water reflection | `clean-day` · `8%` | `WIN-60`, hard cut | `You don’t have to disappear inside it.` · VO |
| `00:57.4 – 01:00.0` | `2.6s` | `p5_03_curtain_sky.mp4` | Curtain moving in air | `clean-day` · `8%` | `WIN-60`, hard cut | `It shouldn’t break when you rest.` · VO |
| `01:00.0 – 01:00.9` | `0.9s` | Pure black | **Brass door chime (`playDoorOpenChime()`)** | None | `BLACK` | `Should it?` · VO *(quiet smile)* |
| `01:00.9 – 01:02.1` | `1.2s` | `p5_08_sun_palm_leaves.mp4` | Sun through leaves | `clean-day` · `8%` | `WIN` left *(mobile: `FULL`)*, beat cut | `Joy.` *(left)* · VO |
| `01:02.1 – 01:03.3` | `1.2s` | `p5_04_shoulders_drop.mp4` | Shoulders relax | `clean-day` · `8%` | `WIN` center *(mobile: `FULL`)* | `Relief.` *(center)* · VO |
| `01:03.3 – 01:04.5` | `1.2s` | `b16_runner_tape.mp4` | Chest breaks tape | `clean-day` · `8%` | `WIN` right *(mobile: `FULL`)* | `Pride.` *(right)* · VO *(**VO J-cut starts `64.0s`** + hush `64.2s`)* |
| `01:04.5 – 01:06.9` | **`2.4s`** | `p5_05_steady_eyes.mp4` | **Owner looks directly at us** | `clean-day` · `8%` | **ONLY growing frame** (`WIN-60 → FULL`, faint warm leak) | **`YOUR OWN NAME BACK.`** (`#B8471E`) · VO *(`64.0–66.9s`)* |

### PART 7 · We — Sole `"we"` (`01:06.9 → 01:15.8` · `8.9s`)
*Idea: many hands now. **`0.15s` inhale dip (`66.75s`) → crisp full drums snap back (`66.9s`).***

| Time | Dur | Clip | Show | Look & Grain | Cadre & Cut | Screen Text / VO |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| `01:06.9 – 01:09.0` | `2.1s` | **Simultaneous 7-tile wall**: `b20_notebook`, `b18_table_tail`, `b14_shutter`, `b24_embrace`, `b25_huddle`, `p5_06_two_shadows`, `b19_forge` | All 7 play together (gentle drift forward; optional tile swaps `≥ 0.42s`) | `clean-day` · `8%` | `WALL`, smash cut | `THAT’S WHAT WE FIGHT FOR` · VO *(sole `"we"`)* |
| `01:09.0 – 01:11.1` | `2.1s` | `p5_01_collarbone_sun.mp4` | Sun on skin, slow breath | `clean-day` · `8%` | `FULL`, hard cut | `HOLD · HOLD · HOLD` / `Systems that hold.` · VO |
| `01:11.1 – 01:13.2` | `2.1s` | `b25_huddle.mp4` | Team close together | `clean-day` · `8%` | `FULL`, outline **`STAY`** fills | `STAY` / `Teams that stay.` · VO |
| `01:13.2 – 01:15.8` | **`2.6s`** | `p5_06_two_shadows.mp4` | Two long shadows walking | `clean-day` · `8%` | `FULL`, hard cut | **`A life that’s yours.`** · VO *(calm exhale)* |

### PART 8 · The End (`01:15.8 → 01:25.6` · `9.8s`)
*Idea: close the book, keep yourself. Raw, silent, dignified.*

| Time | Dur | Clip | Show | Look & Grain | Cadre & Cut | Screen Text / VO |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| `01:15.8 – 01:17.1` | `1.3s` | Pure black | Music thins to fading chord | `raw` · `0%` | `BLACK`, long fade | *(none)* |
| `01:17.1 – 01:21.1` | `4.0s` | `e2_ledger.mp4` | Same room & book, closed by older hand | **`raw` · `0%`** | `FULL`, fade up | `Now… remember yourself.` *(after book thud)* · VO whisper |
| `01:21.1 – 01:25.6` | `4.5s` | Pure black | Wordmark + thin `#B8471E` line | `raw` · `0%` | `BLACK`, fade on thud | **`ATRIUM`** + terracotta hairline |

---

## 6. Final Pre-Build Audit Check
- [x] **English ONLY** — all FR/AR film copy removed from this bible.
- [x] **All `35/35` clips verified on disk** (`public/film/*.mp4`, each `4.03s–8.04s`, native `1.0×`).
- [x] **`playDoorOpenChime()` verified** (`src/lib/filmAudio.ts:836`).
- [x] **Exact width + height + `zIndex` locked** for every cadre & all 5 stacked memorial layers (`L0–L4`).
- [x] **Real SVG black-floor lift + `soft-light` grain** (replaces muddy `blur()+sepia()` and `multiply`).
- [x] **Complete audio dynamic curve locked** (`0.3s` hush rules, `1.5s` riser, low-pass heartbeat filter, J-cuts at `26.3s / 60.0s / 64.0s`, `0.15s` inhale dip).
- [x] **Zero broken references**, **`000 → 365`** locked, **`2.4s`** on `p5_05_steady_eyes`, **no heat on L3 hands**.
