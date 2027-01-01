# Atrium — "Who We Are" Manifesto Film (Master Cut Bible)

- **Runtime**: `1:31.00` (`91.00s`)
- **Structure**: `6` Parts · `49` Beats
- **Speed rule**: **Native `1.0×` on every clip** (zero slow-motion stretching, zero freeze-frames; verified via `ffprobe`)
- **Voice rule**: **Only one `"we"` in the entire film** — reserved for `P6 · p6-return` (*"We built something you can always return to."*)
- **Signal colour**: **Atrium Terracotta `#B8471E`** (gate burn entering P3, thin hairline beneath `p3-carry-it`, and delicate hairline beneath `ATRIUM` on `end-black`)
- **Audio rule**: `stress: true` (the accelerating repetition storm) starts **strictly inside `P4 · Repeat` (LOCKED)**. `P3 · The Weight` stays quiet and heavy with natural foley + `n_ceiling_3am`'s real recorded heartbeat (`suppressSynthHeartbeat: true`).

---

## Locked Final Script, Cadre & Media Eras

### P1 · Open (`3` beats · `9.70s` — Raw Cinema Reality)
- `[Silent walk — book opens]` (`e1_library.mp4`, `5.50s` raw `filter: 'none'`, full-bleed)
- `[Silence]` (`open-book-breath`, `1.20s` black)
- `What’s in a business?` (`open-book-question`, `3.00s` void card)

### P2 · The Day (`8` beats · `17.90s` — Continuous Super-8 Sprocket Filmstrip → Full-Bleed Breakout)
- `[Pause]` (`question-pause`, `1.00s` black)
- `Second cup. Still cold.` (`n_cold_coffee.mp4`, `2.60s`, `memory-8mm`, `nostalgic-8mm` Super-8 gate w/ real peeking neighbor slices)
- `Missed dinner.` (`n_missed_dinner.mp4`, `2.40s`, `memory-8mm`, `nostalgic-8mm`)
- `Late again.` (`a05_switch.mp4`, `1.70s`, `memory-8mm`, `nostalgic-8mm` — tight punch)
- `Silent drive.` (`n_silent_car.mp4`, `2.60s`, `memory-8mm`, `nostalgic-8mm`)
- `Every night.` (`a06_parent.mp4`, `1.80s`, `memory-8mm`, `nostalgic-8mm` — tight punch, peeking padlock at bottom)
- `Still, you open it.` (`n_predawn_lock.mp4`, `3.60s`, `memory-8mm`, **full-bleed breakout**)
- `Don’t you?` (`a01_manager.mp4`, `2.20s`, `archive`, `tight-box` — snaps back tight)

### P3 · The Weight (`7` beats · `17.50s` — Circuit-Breaker, Live Z-Stack & False-Color Thermal Climax)
- `People wait on you.` (`p3_14_forearm_beam.mp4`, `3.10s`, `mono-high`, `wide-banner`, **`gateLeak: 'in'` + `burnFlash`**)
- `One call.` (`n_phone_buzz.mp4`, `1.70s`, `oxblood-push`, **`echo-sandwich` hard-edged Z-stack** over full-bleed `m07_trembling_hand.mp4` `0.0–1.7s`)
- `Whole week gone.` (`a12_phone_down.mp4`, `2.20s`, `oxblood-push`, **`echo-sandwich` hard-edged Z-stack** continuing `m07_trembling_hand.mp4` `1.7–3.9s`)
- `You don’t quit.` (`p3_15_rope_rain.mp4`, `2.50s`, `mono-high`, `soft-box` + `#B8471E` cut-line sweep)
- `2 AM. 3 AM.` (`n_ceiling_3am.mp4`, `2.20s`, `archive`, `wide-strip`, **real recorded heartbeat**, `suppressSynthHeartbeat: true`)
- `You don’t sleep.` (`a03_eye_blink.mp4`, `2.00s`, `mono-high`, **full-bleed**)
- `You just carry it.` (`m10_bare_shoulders.mp4`, `3.80s`, **`thermal-rage`** indigo → `#B8471E` Terracotta → amber, **full-bleed** + `#B8471E` hairline)

### P4 · Repeat (`21` beats · `12.30s` — **LOCKED**, zero words, `stress: true` starts here)
Fincher **3-pass geometric tightening loop** of the same 6 human moments (`n_cold_coffee → n_missed_dinner → a05_switch → n_silent_car → n_phone_buzz → n_ceiling_3am`) + **1 Tarantino loud phone-buzz sting**:
- **Pass 1 (`5.40s`):** `0.90s / 0.85s / 0.85s / 0.95s / 0.90s / 0.95s`
- **Pass 2 (`2.85s`):** `0.45s / 0.42s / 0.42s / 0.46s / 0.55s (STING: loud phone buzz + hard impact + white flash) / 0.55s`
- **Pass 3 (`1.25s`):** `0.20s / 0.18s / 0.18s / 0.21s / 0.22s / 0.26s`
- **Peak slam + flash + dead stop (`2.80s`):** `m10_bare_shoulders.mp4` (`0.65s`, `thermal-ember`, hard impact) → white flash (`0.15s`) → **`dead-stop-silence` (`2.00s` pure black, zero grain, zero sound)**

### P5 · Turn & Proof (`6` beats · `19.90s` — Clean Full-Bleed Daylight)
- `It doesn’t have to be just you.` (`b20_notebook.mp4`, `3.50s`, `daylight`, full-bleed, pulse `0.25`)
- `You started it. That doesn’t mean you carry it alone. And it shouldn’t fall apart the moment you let someone help. Should it?` (`b18_table_tail.mp4`, `5.50s`, `daylight`, full-bleed, pulse `0.25`)
- **`p5-should-it-hold`** (`1.40s` black, zero text, zero grain): **`0.90s` total quiet → `0.50s` key-turn + subtle brass shop-door chime J-cut** (`playDoorOpenChime()`)
- `Joy.` (`b14_shutter.mp4`, `3.00s`, `daylight`, full-bleed, crisp condensed snap)
- `Relief.` (`p5_04_shoulders_drop.mp4`, `3.00s`, `daylight`, full-bleed, crisp condensed snap)
- `Pride.` (`b16_runner_tape.mp4`, `3.50s`, `daylight`, full-bleed, crisp condensed snap)

### P6 · Return & Book (`4` beats · `13.70s`)
- `We built something you can always return to.` (`n_homecoming.mp4`, `4.00s`, `warm-glow`, full-bleed — sole `"we"`)
- `[Silence]` (`epilogue-exhale`, `1.20s` black)
- `Now… remember yourself.` (`e2_ledger.mp4`, `4.00s`, raw `filter: 'none'`, full-bleed mirroring `e1_library`)
- `ATRIUM` (`end-black`, **`4.50s`** pure black with quiet centered wordmark + `#B8471E` hairline)
