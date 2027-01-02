/**
 * Atrium Manifesto Film — English (UK) Narrator Voiceover Manifest.
 *
 * Single consistent voice persona locked across all 27 spoken beats:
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
  // ── P1 · OPEN ────────────────────────────────────────────────────────────
  {
    beatId: 'open-book-question',
    spokenText: 'What’s in a business?',
    tone: 'WHISPER',
    direction:
      'Barely above a whisper, intimate and genuinely curious, soft breathy close-mic stillness as if asking yourself in a quiet room.',
    delayMs: 320,
    gainDb: -2.0,
  },

  // ── P2A · MEMORIAL (short, warm super-8 flashes) ─────────────────────────
  {
    beatId: 'p2-second-cup',
    spokenText: 'A first spark.',
    tone: 'WARM',
    direction:
      'Gentle, warm half-smile in the voice, crisp and concise to fit a brief glowing memory frame.',
    delayMs: 40,
    gainDb: -1.5,
  },
  {
    beatId: 'p2-missed-dinner',
    spokenText: 'The people who stayed.',
    tone: 'WARM',
    direction:
      'Tender, appreciative, slightly quicker but unforced, grounded warmth.',
    delayMs: 30,
    gainDb: -1.5,
  },
  {
    beatId: 'p2-late-again',
    spokenText: 'One quiet win.',
    tone: 'SOFT',
    direction:
      'Soft, understated, brief and fond, zero triumphalism.',
    delayMs: 20,
    gainDb: -2.0,
  },
  {
    beatId: 'p2-silent-drive',
    spokenText: 'Hands that built it.',
    tone: 'PROUD',
    direction:
      'Quietly proud, respectful, steady warmth, concise cadence.',
    delayMs: 30,
    gainDb: -1.0,
  },
  {
    beatId: 'p2-every-night',
    spokenText: 'The first yes.',
    tone: 'BRIGHT',
    direction:
      'Lightest, warmest moment in the opening half, gentle lift on "yes", quick and clean.',
    delayMs: 20,
    gainDb: -1.0,
  },

  // ── P2 · THE DAY (shock hinge + tightening vice + hollow car) ────────────
  {
    beatId: 'p2-then-it-grew',
    spokenText: 'Then... <breath> it grew.',
    tone: 'SHOCK',
    direction:
      'Dead flat, startlingly calm after the warm memories. Deliver "Then" quietly, pause briefly, then drop lower and heavier on "it grew." like a sobering fact.',
    delayMs: 40,
    gainDb: -0.5,
  },
  {
    beatId: 'p2-late-nights',
    spokenText: 'Late nights.',
    tone: 'COLD',
    direction:
      'Cooler, drier, clipped and matter-of-fact, stripped of nostalgia.',
    delayMs: 40,
    gainDb: -1.5,
  },
  {
    beatId: 'p2-cold-coffee',
    spokenText: 'Cold coffee.',
    tone: 'COLD',
    direction:
      'Flat, brisk, exhausted understatement, exact quiet cadence.',
    delayMs: 30,
    gainDb: -1.5,
  },
  {
    beatId: 'p2-missed-dinners',
    spokenText: 'Missed dinners.',
    tone: 'COLD',
    direction:
      'Slightly slower, quiet sting beneath the flat tone, holding back emotion.',
    delayMs: 60,
    gainDb: -1.0,
  },
  {
    beatId: 'p2-forgot-yourself',
    spokenText: 'And somewhere along the way… <breath> you forgot yourself.',
    tone: 'HOLLOW',
    direction:
      'Hollow, deeply tired, reflective quiet ache. Let a small silent beat sit at the ellipsis, then whisper "you forgot yourself" gently with zero self-pity.',
    delayMs: 420,
    gainDb: -1.0,
  },
  {
    beatId: 'p2-still-open',
    spokenText: 'Still, you open it.',
    tone: 'QUIET',
    direction:
      'Quiet stubborn honesty, soft recognition, warm gravel in the throat.',
    delayMs: 180,
    gainDb: -1.0,
  },
  {
    beatId: 'p2-dont-you',
    spokenText: 'Don’t you?',
    tone: 'WHISPER',
    direction:
      'Intimate close-mic half-whisper, tender knowing question—like a friend looking straight into your eyes.',
    delayMs: 160,
    gainDb: -2.0,
  },

  // ── P3 · THE WEIGHT ──────────────────────────────────────────────────────
  {
    beatId: 'p3-people-wait',
    spokenText: 'People wait on you.',
    tone: 'HEAVY',
    direction:
      'Low, heavy, steady weight on every syllable. No rush, no anger—pure responsibility.',
    delayMs: 140,
    gainDb: -0.5,
  },
  {
    beatId: 'p3-one-call',
    spokenText: 'One call.',
    tone: 'TIGHT',
    direction:
      'Tight, low, crisp, controlled tension.',
    delayMs: 60,
    gainDb: -0.5,
  },
  {
    beatId: 'p3-whole-week',
    spokenText: 'Whole week gone.',
    tone: 'TIGHT',
    direction:
      'Clipped, weary disbelief, descending pitch on "gone."',
    delayMs: 60,
    gainDb: -0.5,
  },
  {
    beatId: 'p3-dont-quit',
    spokenText: 'You don’t quit.',
    tone: 'STEADY',
    direction:
      'Calm, immovable grit, quiet respect.',
    delayMs: 120,
    gainDb: -0.5,
  },
  {
    beatId: 'p3-2am-3am',
    spokenText: 'Two A.M. ... Three A.M.',
    tone: 'TIGHT',
    direction:
      'Bleary, hushed, close to the ear, flat sleepless cadence.',
    delayMs: 80,
    gainDb: -1.5,
  },
  {
    beatId: 'p3-dont-sleep',
    spokenText: 'You don’t sleep.',
    tone: 'HEAVY',
    direction:
      'Heavy exhale beneath the words, quiet, numb exhaustion.',
    delayMs: 100,
    gainDb: -1.0,
  },
  {
    beatId: 'p3-carry-it',
    spokenText: 'You just carry it.',
    tone: 'PEAK',
    direction:
      'Deepest emotional gravity in the first half—quietly devastating, firm, never shouted, raw stillness.',
    delayMs: 180,
    gainDb: 0.0,
  },

  // ── P5 · TURN & PROOF ────────────────────────────────────────────────────
  {
    beatId: 'p5-not-just-you-a',
    spokenText: 'It doesn’t have to be just you.',
    tone: 'WARM',
    direction:
      'Warm daylight relief entering the room after total silence. Gentle, clear, deeply reassuring.',
    delayMs: 260,
    gainDb: -0.5,
  },
  {
    beatId: 'p5-not-just-you-b',
    spokenText:
      'You started it. That doesn’t mean you carry it alone. And it shouldn’t fall apart the moment you let someone help. <breath> Should it?',
    tone: 'HONEST',
    direction:
      'Conversational, calm, candid British honesty. Let each short sentence breathe naturally, slight knowing smile before a soft "Should it?"',
    delayMs: 160,
    gainDb: -0.5,
  },
  {
    beatId: 'p5-joy',
    spokenText: 'Joy.',
    tone: 'OPEN',
    direction:
      'Simple, open, luminous single word—genuine breath behind it, zero hype.',
    delayMs: 220,
    gainDb: -0.5,
  },
  {
    beatId: 'p5-relief',
    spokenText: 'Relief.',
    tone: 'OPEN',
    direction:
      'An exhale made audible—shoulders dropping, soft warmth.',
    delayMs: 220,
    gainDb: -0.5,
  },
  {
    beatId: 'p5-pride',
    spokenText: 'Pride.',
    tone: 'OPEN',
    direction:
      'Grounded, calm, earned dignity—warm and sure.',
    delayMs: 220,
    gainDb: -0.5,
  },

  // ── P6 · RETURN & BOOK ───────────────────────────────────────────────────
  {
    beatId: 'p6-return',
    spokenText: 'We built something you can always return to.',
    tone: 'RESOLVE',
    direction:
      'Warmest, clearest resolve in the entire film—the sole "we" spoken humbly, like handing someone their own keys back.',
    delayMs: 260,
    gainDb: 0.0,
  },
  {
    beatId: 'e2-ledger-finale',
    spokenText: 'Now… <breath> remember yourself.',
    tone: 'WHISPER',
    direction:
      'Intimate closing whisper, tender and unhurried, echoing the opening stillness before fading into pure silence.',
    delayMs: 260,
    gainDb: -1.5,
  },
];

export const FILM_VO_MAP_EN: Record<string, FilmVoCueSpec> = Object.fromEntries(
  FILM_VO_BEATS_EN.map((cue) => [cue.beatId, cue])
);
