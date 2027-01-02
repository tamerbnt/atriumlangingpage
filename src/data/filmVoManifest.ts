/**
 * Atrium Manifesto Film — English (UK) Narrator Voiceover Manifest.
 *
 * Single consistent voice persona locked across all 25 spoken beats:
 * Warm, restrained British (UK RP / soft London) male narrator, early 40s,
 * close-mic studio intimacy, quiet lived-in weariness, zero hype.
 *
 * Audio files are generated server-side via Gemini 3.8 Flash TTS and cached
 * under `/film/vo/en/<beatId>.wav` for instant zero-latency playback.
 */

export const FILM_VO_VOICE_NAME = 'Charon';
export const FILM_VO_ACCENT_LABEL = 'British (UK) · Close-mic Male';

export const FILM_VO_BASE_PERSONA =
  'Speak in a natural, understated British English (UK RP, soft London edge) accent. ' +
  'Male narrator in his early forties, warm low-mid timbre, intimate close-mic proximity, ' +
  'subtle lived-in tiredness, completely unhurried, deeply human and truthful. ' +
  'Zero corporate polish, zero advertising energy, zero theatrical melodrama.';

export interface FilmVoCueSpec {
  beatId: string;
  /** Exact spoken line passed to Gemini TTS (may include subtle breath/pause punctuation). */
  spokenText: string;
  /** Tone label matching SCRIPT_VO_CUES. */
  tone: string;
  /** Per-beat director note merged with FILM_VO_BASE_PERSONA. */
  direction: string;
  /** Relative start offset inside the beat (ms) for dramatic timing alignment. */
  delayMs: number;
  /** Subtle playback gain offset in dBFS to match whisper vs resolve energy. */
  gainDb: number;
}

export function getFilmVoUrl(beatId: string): string {
  return `/film/vo/en/${encodeURIComponent(beatId)}.wav`;
}

export const FILM_VO_BEATS_EN: ReadonlyArray<FilmVoCueSpec> = [
  // ── P2 · HOOK & CAMERA LOAD ──────────────────────────────────────────────
  {
    beatId: 'p2-question',
    spokenText: 'What’s in a business?',
    tone: 'WHISPER',
    direction:
      'Barely above a whisper, intimate and genuinely curious, soft breathy close-mic stillness.',
    delayMs: 260,
    gainDb: -2.0,
  },
  {
    beatId: 'p2-counter',
    spokenText: 'It’s never just numbers.',
    tone: 'HOOK',
    direction:
      'Calm, quiet certainty landing right as the analog film counter locks onto 365.',
    delayMs: 180,
    gainDb: -1.5,
  },

  // ── P3 · MEMORY (12 words across 5.4s = 2.22 w/s) ────────────────────────
  {
    beatId: 'p3-mem-0',
    spokenText: 'It’s the spark.',
    tone: 'WARM',
    direction: 'Warm half-smile in the voice, crisp and intimate over Super-8 film.',
    delayMs: 20,
    gainDb: -1.5,
  },
  {
    beatId: 'p3-mem-2',
    spokenText: 'The hands that built it.',
    tone: 'WARM',
    direction: 'Quietly proud, unhurried warmth flowing smoothly over the memory stack.',
    delayMs: 380,
    gainDb: -1.2,
  },
  {
    beatId: 'p3-mem-4',
    spokenText: 'And the first yes.',
    tone: 'BRIGHT',
    direction: 'Lightest, warmest exhale before the film turns heavy.',
    delayMs: 1660,
    gainDb: -1.0,
  },

  // ── P4 · THE WEIGHT ──────────────────────────────────────────────────────
  {
    beatId: 'p4-beam',
    spokenText: 'Then it grew. <breath> And nobody warned you.',
    tone: 'HEAVY',
    direction: 'Dead flat, startlingly calm after the warm memories. Heavy drop on "nobody warned you."',
    delayMs: 180,
    gainDb: -0.5,
  },
  {
    beatId: 'p4-tide',
    spokenText: 'Some days it’s quiet.',
    tone: 'COLD',
    direction: 'Cool, still, understated.',
    delayMs: 120,
    gainDb: -1.2,
  },
  {
    beatId: 'p4-iron',
    spokenText: 'Some days it takes everything.',
    tone: 'IMPACT',
    direction: 'Tight, grounded weight on "everything." Zero shouting.',
    delayMs: 100,
    gainDb: -0.5,
  },
  {
    beatId: 'p4-storm',
    spokenText: 'Some days it follows you home —',
    tone: 'TIGHT',
    direction: 'Low, relentless, hanging on the dash into the water shot.',
    delayMs: 120,
    gainDb: -0.8,
  },
  {
    beatId: 'p4-water',
    spokenText: 'even when you swear you left it at the door.',
    tone: 'HOLLOW',
    direction: 'Tired honesty, quiet close-mic ache, unhurried.',
    delayMs: 140,
    gainDb: -1.0,
  },
  {
    beatId: 'p4-carry',
    spokenText: 'You just carry it.',
    tone: 'PEAK',
    direction: 'Deepest gravity of the first half — quiet, steady, devastating.',
    delayMs: 160,
    gainDb: 0.0,
  },

  // ── P6 · HELP & TURN ─────────────────────────────────────────────────────
  {
    beatId: 'p6-hinge',
    spokenText: 'Stop for a second. <breath> Look at you.',
    tone: 'HINGE',
    direction: 'Tender, direct, like a trusted friend speaking across a quiet table.',
    delayMs: 420,
    gainDb: -1.0,
  },
  {
    beatId: 'p6-hands',
    spokenText: 'You built it.',
    tone: 'WARM',
    direction: 'Grounded warmth and quiet respect.',
    delayMs: 100,
    gainDb: -0.8,
  },
  {
    beatId: 'p6-lake',
    spokenText: 'You don’t have to disappear inside it.',
    tone: 'OPEN',
    direction: 'Clear daylight relief entering the voice.',
    delayMs: 140,
    gainDb: -0.5,
  },
  {
    beatId: 'p6-curtain',
    spokenText: 'It shouldn’t break when you rest.',
    tone: 'HONEST',
    direction: 'Candid, calm, deeply reassuring.',
    delayMs: 120,
    gainDb: -0.5,
  },
  {
    beatId: 'p6-should-it',
    spokenText: 'Should it?',
    tone: 'SMILE',
    direction: 'Soft knowing smile right before the door chime.',
    delayMs: 40,
    gainDb: -1.2,
  },
  {
    beatId: 'p6-joy',
    spokenText: 'Joy.',
    tone: 'OPEN',
    direction: 'Simple, open, luminous single word.',
    delayMs: 100,
    gainDb: -0.5,
  },
  {
    beatId: 'p6-relief',
    spokenText: 'Relief.',
    tone: 'OPEN',
    direction: 'An audible exhale — shoulders dropping.',
    delayMs: 100,
    gainDb: -0.5,
  },
  {
    beatId: 'p6-pride',
    spokenText: 'Pride.',
    tone: 'OPEN',
    direction: 'Grounded, earned dignity.',
    delayMs: 100,
    gainDb: -0.5,
  },
  {
    beatId: 'p6-eyes',
    spokenText: '…and your own name back.',
    tone: 'RESOLVE',
    direction: 'Intimate, eye-to-eye stillness starting slightly early as a J-cut.',
    delayMs: 0,
    gainDb: -0.2,
  },

  // ── P7 · WE (sole "we") ──────────────────────────────────────────────────
  {
    beatId: 'p7-wall',
    spokenText: 'That’s what we fight for.',
    tone: 'SNAP',
    direction: 'Crisp, humble resolve — the sole "we" in the entire film.',
    delayMs: 100,
    gainDb: 0.0,
  },
  {
    beatId: 'p7-hold',
    spokenText: 'Systems that hold.',
    tone: 'STEADY',
    direction: 'Calm, dependable strength.',
    delayMs: 140,
    gainDb: -0.5,
  },
  {
    beatId: 'p7-stay',
    spokenText: 'Teams that stay.',
    tone: 'WARM',
    direction: 'Warm, loyal clarity.',
    delayMs: 140,
    gainDb: -0.5,
  },
  {
    beatId: 'p7-life',
    spokenText: 'A life that’s yours.',
    tone: 'EXHALE',
    direction: 'Soft, spacious, quiet completion.',
    delayMs: 180,
    gainDb: -0.8,
  },

  // ── P8 · END ─────────────────────────────────────────────────────────────
  {
    beatId: 'e2-ledger-finale',
    spokenText: 'Now… <breath> remember yourself.',
    tone: 'WHISPER',
    direction: 'Intimate closing whisper echoing the opening stillness before pure silence.',
    delayMs: 1500,
    gainDb: -1.5,
  },
];

export const FILM_VO_MAP_EN: Record<string, FilmVoCueSpec> = Object.fromEntries(
  FILM_VO_BEATS_EN.map((cue) => [cue.beatId, cue])
);
