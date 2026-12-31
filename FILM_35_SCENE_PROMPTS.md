# Atrium Film — 35 Audited Scene Prompts (Reference-Matched, Zero-Slop Edition)

Audited directly against `public/assets/aistudio/202612300814_de35c547.mp4` (`29.1s`) and locked to `public/assets/aistudio/film_script_77adf236.txt`.

### Prompt Rules Applied (Why This Beats AI Slop)
1. **One shot, one motion, one light state:** No chained multi-beat transitions inside a single clip (prevents morphing and warping).
2. **Zero negations inside positive prompts:** Words like *"no text"*, *"no phone"*, or *"no logos"* are stripped out of every positive prompt so generators never accidentally summon them.
3. **Reference color purity, not muddy grey:** Replaced vague *"muted/slate/crushed"* wording with the real reference palette — vivid emerald green, pure vermilion crimson, sunlit skin tones, crisp sky blue, warm Kodachrome amber, clean high-contrast monochrome, and chalk-white infrared.
4. **Physical camera optics instead of emotional buzzwords:** Replaced abstract fluff (*"poetic"*, *"haunting"*, *"vulnerable"*) with real focal lengths (`24mm`, `35mm`, `50mm`, `85mm`, `100mm macro`), shutter feel (`1/12s drag`, `1/48s`, `1/200s`), exact surface detail (pores, droplets, brass grain, dust, fibers), and locked/handheld camera behavior.
5. **Duration headroom:** Generate every clip at least `0.5s–1.0s` **longer** than its timeline slot so clips never freeze or overrun.

---

## Global Negative Prompt (Paste Separately Only Into the Negative Field)

```text
text, subtitles, captions, letters, watermark, logo, UI overlay, phone screen UI, black letterbox bars, white borders, split screen, corporate office, suit and tie, glossy commercial sheen, plastic skin, airbrushed face, CGI glow, 3D render, anime, neon cyberpunk, teal and orange grade, warped fingers, extra limbs, morphing objects, forced grinning, melodramatic crying
```

**Important:** Do **not** bake black bars, soft-box feathers, or frame borders into generated files. `AboutFilmReel.tsx` applies all exact cadre masks (`wide-banner`, `tall-pillar`, `soft-box`, `tiny-center`, `full-bleed`) dynamically.

---

## P2 · Memory — 10 Scenes
**Script section:** `OPENING — Entering the Memory`  
**Color & optics:** Authentic faded Super-8 & 16mm Kodak tungsten/daylight color, natural halation, slight gate weave, honest grain, clean skin & surface warmth.

### 01. `mem-money-dark`
- **Slot:** `5.5s` · **Generate:** `6s–8s` · **Cadre:** `wide-banner` · **File:** `public/film/m01_scale_dark.mp4`
- **Script (L12):** *"It’s not just the money you count twice in the dark."*
- **Prompt:**
  ```text
  16mm analog film, 85mm macro lens, f/2.0, locked tripod. Antique tarnished brass apothecary balance scale centered in frame against deep pitch darkness. The horizontal brass beam rocks slowly back and forth by two centimeters with tiny metallic inertia, dust particles drifting upward through a narrow warm golden tungsten spotlight hitting the worn metal rim. Visible oxidation flecks, fine film grain, organic lens halation, 24fps, 1/48s shutter.
  ```

### 02. `mem-promises`
- **Slot:** `5.0s` · **Generate:** `6s` · **Cadre:** `tall-pillar` · **File:** `public/film/m02_child_hand_s8.mp4`
- **Script (L13):** *"The promises you made to people who believed in you."*
- **Prompt:**
  ```text
  Vintage Super-8 home movie footage, 25mm lens, subtle handheld sway. Close-up of a small young child's hand resting inside an adult's weathered sun-tanned palm beside a warm painted wooden doorway. The adult thumb gently strokes the back of the child's knuckles in one slow calm movement. Bright golden late-afternoon sunlight, saturated Kodachrome warmth, soft halation around wood edges, faint vertical celluloid scratch and dust specks, genuine soft vintage focus, 24fps.
  ```

### 03. `mem-cold-coffee`
- **Slot:** `4.2s` · **Generate:** `5s–6s` · **Cadre:** `soft-box` · **File:** `public/film/m03_frost_glass.mp4`
- **Script (L14):** *"The coffee that went cold three hours ago."*
- **Prompt:**
  ```text
  16mm film, 100mm macro lens, locked camera. Dark glass windowpane backlit by crisp pale cobalt-blue pre-dawn sky. Crystalline white ice fern patterns creep steadily inward across tiny condensation beads covering the cold glass surface. Sharp geometric frost crystals glowing translucent silver against deep steel-blue glass, fine organic film grain, real optical depth, subtle time-lapse speed, 24fps.
  ```

### 04. `mem-afraid-calls`
- **Slot:** `3.6s` · **Generate:** `5s` · **Cadre:** `wide-banner` · **File:** `public/film/m04_eye_flash.mp4`
- **Script (L15):** *"The calls you’re afraid to miss."*
- **Prompt:**
  ```text
  16mm film, 100mm macro lens, locked tripod with tiny breathing drift. Tight close-up of a single tired hazel human eye wide open in dark ambient room shadow. A small crisp rectangular cool blue-white reflection glows steadily inside the wet cornea and slightly contracts the pupil. Natural skin pores, eyelashes, tiny red sclera vessels visible, sharp specular eye catchlight, authentic analog grain, 24fps, 1/48s shutter.
  ```

### 05. `mem-missed-dinner`
- **Slot:** `4.5s` · **Generate:** `5s–6s` · **Cadre:** `tall-pillar` · **File:** `public/film/m05_candle_memory.mp4`
- **Script (L16):** *"The dinners you watched happen through a photograph."*
- **Prompt:**
  ```text
  Archival Super-8 film, 35mm lens pulled heavily out of focus, handheld sway. Distant warm glowing table scene with golden candle flames blooming into large round amber bokeh circles behind soft laughing family silhouettes leaning across a wooden table. Warm honey tungsten saturation, rhythmic natural exposure flicker, vintage emulsion grain, authentic celluloid edge warmth, 24fps.
  ```

### 06. `mem-waiting`
- **Slot:** `3.6s` · **Generate:** `5s` · **Cadre:** `wide-banner` · **File:** `public/film/m06_tide_recede.mp4`
- **Script (L18–19):** *"The waiting."* / *"The second-guessing."*
- **Prompt:**
  ```text
  16mm film, 28mm wide lens, locked tripod, flat horizon centered vertically. Overcast ocean shoreline where pale silver-grey seawater retreats rapidly backward across dark slick volcanic pebbles and wet black sand, leaving glossy wet kelp ribbons exposed. Thin bright white foam line pulling steadily away toward open sea under low dense grey clouds, crisp natural film grain, real coastal wind texture, 24fps, 1/48s shutter.
  ```

### 07. `mem-smile-hands`
- **Slot:** `5.5s` · **Generate:** `6s–7s` · **Cadre:** `tall-pillar` · **File:** `public/film/m07_trembling_hand.mp4`
- **Script (L20):** *"The smile you put on so nobody sees your hands shaking."*
- **Prompt:**
  ```text
  16mm documentary film, 50mm lens, f/1.8, handheld low angle. Close-up of a bare weathered adult hand gripping a dark worn varnished wooden railing in the lower center of frame. Fingers vibrate with subtle fine tremor before tightening slowly into the wood knuckles. Upper background melts into rich warm glowing golden bokeh of distant indoor lamps and casual evening silhouettes. Natural skin texture, genuine film grain, 24fps, 1/48s shutter.
  ```

### 08. `mem-late-nights`
- **Slot:** `2.6s` · **Generate:** `4s` · **Cadre:** `soft-box` · **File:** `public/film/m08_moth_bulb.mp4`
- **Script (L21):** *"The late nights."*
- **Prompt:**
  ```text
  16mm film, 85mm lens, f/2.0, locked camera. Single bare tungsten filament bulb hanging dead center in pure pitch-black night darkness, radiating a crisp bright warm amber-orange glow with soft natural halation ring. A single dusty pale brown moth flutters frantically in tight erratic loops slamming gently against the hot glass envelope, wings streaking with 1/24s motion blur against black air. Gritty fine grain, real practical light falloff, 24fps.
  ```

### 09. `mem-silent-car`
- **Slot:** `6.5s` · **Generate:** `7s–8s` · **Cadre:** `wide-banner` · **File:** `public/film/m09_dark_asphalt.mp4`
- **Script (L22):** *"The quiet car ride home where you don’t even turn the radio on."*
- **Prompt:**
  ```text
  16mm film, 24mm wide lens mounted low near bumper height, steady forward tracking shot. Wet black country asphalt road sliding continuously straight under dual warm halogen headlight beams revealing coarse sparkling tarmac grain and faded white dashed center line. Dense black pine tree trunks pass rhythmically along both outer frame edges against deep midnight blue-black sky. Authentic lens flare moisture specs, organic film grain, 24fps, 1/48s shutter.
  ```

### 10. `mem-weight-room`
- **Slot:** `6.0s` · **Generate:** `7s` · **Cadre:** `tall-pillar` · **File:** `public/film/m10_bare_shoulders.mp4`
- **Script (L23):** *"The weight you carry into every room — and never put down."*
- **Prompt:**
  ```text
  16mm film, 50mm lens, f/2.0, locked camera with tiny subtle breathing drift. Rear medium close-up of a person's bare shoulders and upper back centered beneath a single hard overhead warm-white practical bulb inside a dark matte plaster room. Shoulder blades remain clenched tight as the ribcage expands on one long heavy held inhale while fine white dust motes drift straight downward through the crisp top rim light. Natural warm skin tone, sharp shadow sculpt, authentic grain, 24fps.
  ```

---

## P3 · Truth — 16 Scenes
**Script section:** `PART 2 — The Stress`  
**Color & optics:** High-saturation vermilion crimson, wet biological macro, stark chalk-white infrared, inverted B&W negative, crisp daylight realism with fast shutter drag. Zero softness.

### 11. `p3-raw-black`
- **Slot:** `1.6s` · **Generate:** `4s` · **Cadre:** `wide-banner` · **File:** `public/film/p3_01_crimson_cells.mp4`
- **Script (L30):** *"Raw."*
- **Prompt:**
  ```text
  100mm macro scientific cinema plate, overhead locked lens. Vibrant high-saturation pure crimson-vermilion and bright scarlet glossy marbled liquid pigment swirling rapidly with translucent cellular membranes and glowing dark burgundy vein ridges filling the entire frame edge to edge. Sharp wet specular sheen catching overhead studio light, rich organic fluid turbulence pulsing continuously, crisp analog 16mm grain, 24fps, 1/48s shutter.
  ```

### 12. `p3-no-hiding`
- **Slot:** `2.8s` · **Generate:** `4s` · **Cadre:** `tall-pillar` · **File:** `public/film/p3_02_door_blast.mp4`
- **Script (L31):** *"No hiding behind the front door."*
- **Prompt:**
  ```text
  16mm film, 35mm lens, locked camera inside a dark narrow corridor. A solid weathered wooden front door centered in frame swings rapidly inward toward camera, flooding bright overexposed pure white midday sunlight across the floorboards and lifting fine bright dust swirls through the open doorway frame. Crisp geometric shadow lines, intense natural dynamic range blow-out, raw documentary grain, 24fps, 1/48s shutter.
  ```

### 13. `p3-no-pretending`
- **Slot:** `3.4s` · **Generate:** `5s` · **Cadre:** `wide-banner` · **File:** `public/film/p3_03_face_water.mp4`
- **Script (L32):** *"No pretending you have it all figured out."*
- **Prompt:**
  ```text
  16mm film, 50mm lens, f/2.8, locked overhead camera straight down. Real unretouched human face fully submerged just beneath clear cold dark water, eyes wide open staring steadily upward through slight liquid ripples. Crisp silver air bubbles cling to eyebrows and eyelashes while two small bubbles drift steadily up to the surface under a sharp bright overhead white spotlight. Rich natural skin under clear cool aqua-blue water, fine analog grain, 24fps, 1/48s shutter.
  ```

### 14. `p3-morning-chest`
- **Slot:** `6.0s` · **Generate:** `7s` · **Cadre:** `soft-box` · **File:** `public/film/p3_04_dawn_gasp.mp4`
- **Script (L33):** *"Every morning, the same weight hits your chest before your feet even touch the floor."*
- **Prompt:**
  ```text
  16mm film, 85mm macro lens, f/2.0, locked camera. Bare human collarbones, neck tendons, and upper chest lit diagonally by one sharp horizontal stripe of crisp cool pale morning window light cutting across dark shadow. The ribcage lifts abruptly on a sharp tense inhale pulling tendons taut beneath natural skin pores and fine hairs, holding rigid against the light beam. Real unretouched skin texture, clean high-contrast daylight-to-shadow falloff, organic grain, 24fps.
  ```

### 15. `p3-eyes-waiting`
- **Slot:** `4.2s` · **Generate:** `5s–6s` · **Cadre:** `tall-pillar` · **File:** `public/film/p3_05_crows_snap.mp4`
- **Script (L34):** *"Every pair of eyes in that room is waiting on you."*
- **Prompt:**
  ```text
  High-contrast black-and-white silver gelatin 16mm film, 85mm lens, locked tripod. Dense cluster of glossy black crows perched across jagged bare winter tree branches centered against a bright flat overcast pure white sky. Every bird holds rigid sideways silhouette before snapping its head sharply forward to stare directly into the lens. Crisp ink-black feathers against bright paper-white sky, rich analog grain, 24fps, 1/100s crisp shutter.
  ```

### 16. `p3-one-call`
- **Slot:** `2.8s` · **Generate:** `4s` · **Cadre:** `wide-banner` · **File:** `public/film/p3_06_lightning_crack.mp4`
- **Script (L35):** *"One call breaks your whole week."*
- **Prompt:**
  ```text
  16mm high-speed night sky footage, 24mm wide lens, locked camera. Solid pitch-black stormy night sky split cleanly top-to-bottom by one jagged brilliant electric white-violet lightning bolt branching starkly across the center, instantaneously illuminating sculpted dark charcoal thunderhead edges in pure silver flare. Crisp raw film exposure flash, authentic grain, 24fps.
  ```

### 17. `p3-one-mistake`
- **Slot:** `3.6s` · **Generate:** `5s` · **Cadre:** `soft-box` · **File:** `public/film/p3_07_hot_iron.mp4`
- **Script (L36):** *"One mistake stays in your stomach for days."*
- **Prompt:**
  ```text
  16mm film, 100mm macro lens, f/2.8, locked camera. Glowing bright tangerine-red forged flat iron edge pressed firmly down onto damp dark oak wood. Dense bright white steam and sharp curls of thick grey smoke erupt rapidly straight upward through crisp directional side sunlight, charring the wet wood grain instant black around a glowing orange seam. High-saturation heat glow against dark wood, fine analog film grain, 24fps, 1/60s shutter.
  ```

### 18. `p3-doesnt-ask`
- **Slot:** `3.4s` · **Generate:** `5s` · **Cadre:** `soft-box` · **File:** `public/film/p3_08_ir_storm_pines.mp4`
- **Script (L39):** *"Sometimes it doesn’t ask how tired you are."*
- **Prompt:**
  ```text
  Vintage monochrome infrared 16mm film, 35mm wide lens, locked camera. Dense grove of tall pine and birch trees with luminous chalk-white foliage glowing against stark pitch-black trunks and deep smoky charcoal rolling storm fog behind. Fierce gale wind bends every tree canopy sharply sideways right-to-left sweeping thick pale mist horizontally across the entire frame. Crisp grainy silver-gelatin texture, authentic infrared luminescence, 24fps, 1/48s shutter.
  ```

### 19. `p3-faster-louder`
- **Slot:** `1.9s` · **Generate:** `4s` · **Cadre:** `full-bleed` · **File:** `public/film/p3_09_pupil_drag.mp4`
- **Script (L44):** *"Faster. Louder. Closer."*
- **Prompt:**
  ```text
  16mm film, 100mm macro lens, handheld urgent push-in. Full-frame tight close-up of a vibrant amber-green human iris and black pupil rapidly contracting and reacting sharply as bright warm sunlit reflections streak sideways past the glistening wet cornea. Crisp fine fibrous iris rings, slight 1/24s shutter streak on eyelashes, raw natural skin color, authentic tactile emulsion grain, 24fps.
  ```

### 20. `p3-rings-again`
- **Slot:** `2.8s` · **Generate:** `4s` · **Cadre:** `tall-pillar` · **File:** `public/film/p3_10_jaw_swallow.mp4`
- **Script (L46):** *"It rings again — you answer."*
- **Prompt:**
  ```text
  16mm film, 85mm macro lens, f/2.0, tight side profile, locked camera. Exhausted adult jawline, short stubble, and bare neck against deep dark shadow, edge-lit by crisp pale cool blue-white practical light from off-frame left. The masseter jaw muscle clenches tight once and the Adam's apple rises and drops sharply in one hard dry swallow. Natural skin pores and fine sweat sheen, crisp analog film grain, 24fps, 1/48s shutter.
  ```

### 21. `p3-lie-down`
- **Slot:** `5.8s` · **Generate:** `7s` · **Cadre:** `wide-banner` · **File:** `public/film/p3_11_negative_branch_eyes.mp4`
- **Script (L48):** *"You lie down to sleep — and your mind won’t let you leave the room."*
- **Prompt:**
  ```text
  Inverted black-and-white photographic negative 16mm film, 50mm lens, locked overhead camera straight down. Wide-open sleepless adult eyes centered on a pale pillow while crisp stark reversed shadows of spinning ceiling fan blades sweep continuously in steady circular rhythm across the forehead, brow, and open unblinking pupils. Authentic silver-halide film negative tonal reversal, high contrast crisp white and deep black, organic fine grain, 24fps, 1/48s shutter.
  ```

### 22. `p3-every-voice`
- **Slot:** `5.2s` · **Generate:** `6s–7s` · **Cadre:** `soft-box` · **File:** `public/film/p3_12_starling_compress.mp4`
- **Script (L51):** *"Every voice, every worry, every face, pressing on your ribs at once."*
- **Prompt:**
  ```text
  High-contrast black-and-white 16mm film, 50mm lens, locked tripod. Vast dense murmuration of thousands of ink-black starlings swirling furiously against a clean bright white overcast sky, tightening violently inward into a single pulsing spherical dark cloud at the exact center of frame. Crisp bird silhouettes with rapid wing motion blur, stark graphic density, fine analog film grain, 24fps, 1/120s shutter.
  ```

### 23. `p3-nobody-asks`
- **Slot:** `3.8s` · **Generate:** `5s` · **Cadre:** `tall-pillar` · **File:** `public/film/p3_13_lone_tree_snow.mp4`
- **Script (L52):** *"And nobody asks how long you can hold it."*
- **Prompt:**
  ```text
  High-contrast monochrome 16mm film, 35mm lens, locked tripod. Single gnarled jet-black leafless tree standing centered in an immense smooth pure bright white snowfield blending seamlessly into dense white winter sky fog. Fine wind-blown snow drifts lightly left-to-right across the stark black silhouette branches. Clean expansive negative white space, sharp organic grain, 24fps, 1/48s shutter.
  ```

### 24. `p3-holding-everyone`
- **Slot:** `3.2s` · **Generate:** `4s–5s` · **Cadre:** `wide-banner` · **File:** `public/film/p3_14_forearm_beam.mp4`
- **Script (L53):** *"Because you’re the one holding everyone else."*
- **Prompt:**
  ```text
  16mm documentary film, 50mm lens, f/2.8, locked low angle. Bare muscular adult forearm and splayed weathered hand pushing flat upward against a heavy dark rough-hewn timber ceiling beam. Forearm veins and wrist tendons bulge taut under natural daylight raking hard from the side while pale dry wood dust and tiny splinters trickle steadily downward past rigid fingertips. Rich warm brown timber against dark interior, crisp film grain, 24fps, 1/48s shutter.
  ```

### 25. `p3-cant-drop`
- **Slot:** `3.8s` · **Generate:** `5s` · **Cadre:** `tall-pillar` · **File:** `public/film/p3_15_rope_rain.mp4`
- **Script (L55–56):** *"You can’t drop it."* / *"You can’t walk away."*
- **Prompt:**
  ```text
  16mm film, 85mm close-up, f/2.8, handheld tension. Weathered wet adult hands clamped white-knuckle tight around a thick soaked golden-brown hemp rope under heavy driving rain outdoors against dark emerald-grey trees. Sheets of glossy bright raindrops stream across straining knuckles and coarse twisting fibers as the taut line pulls downward with intense steady vibration. Crisp 1/200s rain streaks, vivid raw daylight realism, authentic film grain, 24fps.
  ```

### 26. `p3-cant-lose`
- **Slot:** `5.0s` · **Generate:** `6s` · **Cadre:** `full-bleed` · **File:** `public/film/p3_16_ember_rain.mp4`
- **Script (L57–58):** *"Like something deep inside your chest knows…"* / *"you can’t lose this."*
- **Prompt:**
  ```text
  16mm film, 100mm macro lens, locked tripod, night exterior. Single fiercely glowing vibrant terracotta-orange wood ember centered inside dark wet charred black ash under light falling rain. Tiny silver water droplets hiss into thin curling bright white steam wisps as the intense molten orange core breathes steadily brighter with warm red glow pulsing across wet ash texture. High color purity, crisp analog film grain, 24fps, 1/48s shutter.
  ```

---

## SPACE · Crossing — 1 Scene
**Script section:** `THE CROSSING — Space`  
**Color & optics:** Luminous glacial turquoise, crystalline air, pure weightless drift.

### 27. `space-without-breaking`
- **Slot:** `3.4s` · **Generate:** `5s` · **Cadre:** `tiny-center` · **File:** `public/film/s01_glacial_ice.mp4`
- **Script (L65):** *"Without letting it break you."*
- **Prompt:**
  ```text
  16mm nature documentary film, 35mm lens, slow steady downward glide. Deep clean ancient glacial ice crevasse glowing pure vivid translucent turquoise and crisp snowy white beneath silent fine falling snowflakes. Smooth sculpted icy walls curving deep into bright crystalline azure depth under soft diffused polar sky light. High color clarity, subtle organic film grain, 24fps, 1/48s shutter.
  ```

---

## P5 · Momentum — 8 Scenes
**Script section:** `PART 3 — The Momentum`  
**Color & optics:** Direct visual match to the bright second half of your reference video (`00:11`, `00:15`, `00:19`, `00:26`) — **vivid blue sky, lush emerald green, crisp daylight sun on real unretouched skin pores, honey oak, zero gloom.**

### 28. `p5-breathing-in`
- **Slot:** `2.8s` · **Generate:** `4s` · **Cadre:** `soft-box` · **File:** `public/film/p5_01_collarbone_sun.mp4`
- **Script (L76):** *"It’s breathing all the way in."*
- **Prompt:**
  ```text
  16mm film, 85mm close-up, f/2.8, soft handheld breathing sway. Sun-warmed bare human collarbone, shoulder, and jawline angled softly toward crisp bright pure sky blue outdoors in direct golden morning sunlight. The chest expands fully on one long calm unhurried inhale while warm breeze stirs fine hairs and a loose white cotton shirt edge. Vivid sunlit skin texture, pores and warm highlights glowing naturally, authentic analog grain, 24fps, 1/48s shutter.
  ```

### 29. `p5-not-louder`
- **Slot:** `3.9s` · **Generate:** `5s` · **Cadre:** `tall-pillar` · **File:** `public/film/p5_02_mirror_lake.mp4`
- **Script (L79–80):** *"Not louder."* / *"Not bigger just to impress strangers."*
- **Prompt:**
  ```text
  16mm film, 50mm lens, locked tripod. Mirror-flat clear alpine lake at crisp golden sunrise reflecting pure pale amber-peach sky and dark granite ridge directly centered. One narrow quiet ribbon of morning breeze ripples smoothly from left to right across the glass-like water turning its edge shimmering bright gold. Clean serene color clarity, authentic organic film grain, 24fps, 1/48s shutter.
  ```

### 30. `p5-weight-lifts`
- **Slot:** `4.3s` · **Generate:** `5s–6s` · **Cadre:** `soft-box` · **File:** `public/film/p5_03_curtain_sky.mp4`
- **Script (L84):** *"Because when the weight finally lifts, you feel it."*
- **Prompt:**
  ```text
  16mm film, 35mm lens, locked tripod facing open tall wooden window. A heavy woven dark navy-linen curtain catches a strong bright morning breeze and billows steadily upward and outward away from the window frame, flooding the view with crisp vivid cerulean sky blue and warm direct golden sunshine streaming across pale sunlit oak floorboards. Crisp translucent fabric weave backlit cleanly, rich analog color and fine grain, 24fps, 1/60s shutter.
  ```

### 31. `p5-shoulders-house`
- **Slot:** `3.4s` · **Generate:** `5s` · **Cadre:** `tall-pillar` · **File:** `public/film/p5_04_shoulders_drop.mp4`
- **Script (L85–86):** *"In your shoulders."* / *"In your house."*
- **Prompt:**
  ```text
  16mm documentary film, 50mm lens, f/2.0, subtle handheld breath. Rear shot of a person in a soft light-grey cotton tee standing inside a bright sunlit kitchen doorway during warm golden hour. Both tense shoulders settle downward slowly into relaxed natural alignment on one calm exhale as rich direct amber sun beams illuminate wooden table grain ahead. Clean bright indoor daylight, honest lived-in warmth, natural analog film grain, 24fps, 1/48s shutter.
  ```

### 32. `p5-people-look`
- **Slot:** `4.1s` · **Generate:** `5s–6s` · **Cadre:** `wide-banner` · **File:** `public/film/p5_05_steady_eyes.mp4`
- **Script (L87):** *"In the way your people look at you —"*
- **Prompt:**
  ```text
  16mm documentary film, 85mm close-up, f/2.8, soft handheld presence. Extreme natural sunlit portrait of an ordinary real woman or man angled in crisp bright outdoor morning light with vivid pale blue sky filling the background. Steady calm dark eyes look straight into the lens with quiet grounded warmth and slight relaxed micro-smile resting naturally on lips. Sharp honest skin pores, tiny fine sun freckles, stray windblown hairs, radiant true-to-life color, authentic Kodak daylight grain, 24fps, 1/48s shutter.
  ```

### 33. `p5-not-saving`
- **Slot:** `3.9s` · **Generate:** `5s` · **Cadre:** `soft-box` · **File:** `public/film/p5_06_two_shadows.mp4`
- **Script (L88):** *"not waiting for you to save the day…"*
- **Prompt:**
  ```text
  16mm film, 35mm lens, gentle steady forward tracking shot tilted down. Two long soft-edged human shadows walking calmly side by side at identical unhurried pace across bright warm sun-bleached pale cream limestone pavement during golden late afternoon. Crisp warm sunlight highlights textured stone grain and tiny dry dust between the parallel footsteps. Vivid bright natural daylight, honest analog color and fine grain, 24fps, 1/48s shutter.
  ```

### 34. `p5-holding-together`
- **Slot:** `3.8s` · **Generate:** `5s` · **Cadre:** `tall-pillar` · **File:** `public/film/p5_07_hands_oak.mp4`
- **Script (L94):** *"From carrying it alone, to holding it together."*
- **Prompt:**
  ```text
  16mm film, 50mm lens, f/2.8, locked overhead slight angle. An older weathered adult hand and a younger adult hand resting open and relaxed side by side on a sunlit warm honey-oak wooden table. Fingers lie soft and still across visible golden wood grain under bright diagonal natural window sunbeams casting clean gentle shadows. Rich warm true skin tones, sharp organic detail, natural analog film grain, 24fps, 1/48s shutter.
  ```

### 35. `p5-life-breathes`
- **Slot:** `2.4s` · **Generate:** `4s` · **Cadre:** `soft-box` · **File:** `public/film/p5_08_sun_palm_leaves.mp4`
- **Script (L95):** *"A life that breathes."*
- **Prompt:**
  ```text
  16mm film, 85mm macro lens, f/2.0, subtle handheld sway. Dry relaxed open human palm held upward centered against lush vivid emerald-green blurred summer tree leaves. Bright warm golden afternoon sunlight filters through fluttering branches, casting dancing luminous bokeh spots across natural skin creases and warm fingertips. Ultra-pure vivid emerald green and sunny warm skin contrast, honest crisp film grain, 24fps, 1/48s shutter.
  ```

---

## Optional Quick Check Before Generating
- **Match reference framing:** On `01–35`, keep key eyes/hands/objects centered inside the middle ~55% of frame so `tall-pillar` (`58%` wide) and `soft-box` (`48% × 68%`) never clip the focal point.
- **Audio:** Generate muted or keep natural foley only — `AboutFilmReel.tsx` mixes all clip audio, heartbeat, and voiceover levels directly.
- **Reference shot inspiration:**
  - `00:04` & `00:28` glossy crimson cellular macro → applied directly to **`#11 p3-raw-black`**.
  - `00:11` emerald green rain-hand → mirrored directly in **`#35 p5-life-breathes`**.
  - `00:12`–`00:14` warm Super-8 documentary human bond → mirrored in **`#02 mem-promises`** & **`#05 mem-missed-dinner`**.
  - `00:17` infrared white-foliage smoke trees → mirrored directly in **`#18 p3-doesnt-ask`**.
  - `00:19`–`00:21` fast crisp daylight motion → applied to shutter realism across **`#19`**, **`#25`**, **`#30`**.
  - `00:26`–`00:27` crisp sunlit pores against bright blue sky → applied directly to **`#28 p5-breathing-in`** & **`#32 p5-people-look`**.
