import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  FILM_VO_ACCENT_LABEL,
  FILM_VO_BASE_PERSONA,
  FILM_VO_BEATS_EN,
  FILM_VO_MAP_EN,
  FILM_VO_VOICE_NAME,
} from '../data/filmVoManifest.ts';

const VO_DIR = path.resolve(process.cwd(), 'public', 'film', 'vo', 'en');

// Dedicated v1beta client for Gemini 3.8 Flash TTS (SDK 3.0+ defaults to v1).
const audioAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

function getAudioClient(): GoogleGenAI | null {
  if (audioAi) return audioAi;
  if (!process.env.GEMINI_API_KEY) return null;
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getBeatFilePath(beatId: string): string {
  return path.join(VO_DIR, `${beatId}.wav`);
}

export function getFilmVoStatus() {
  const configured = Boolean(process.env.GEMINI_API_KEY?.trim());
  const generated: string[] = [];
  const missing: string[] = [];

  for (const cue of FILM_VO_BEATS_EN) {
    const filePath = getBeatFilePath(cue.beatId);
    if (fs.existsSync(filePath) && fs.statSync(filePath).size > 100) {
      generated.push(cue.beatId);
    } else {
      missing.push(cue.beatId);
    }
  }

  return {
    configured,
    total: FILM_VO_BEATS_EN.length,
    generated,
    missing,
    voice: FILM_VO_VOICE_NAME,
    accent: FILM_VO_ACCENT_LABEL,
  };
}

export async function generateFilmVoBeat(
  beatId: string,
  force = false
): Promise<{
  ok: true;
  beatId: string;
  url: string;
  cached: boolean;
  bytes: number;
}> {
  const cue = FILM_VO_MAP_EN[beatId];
  if (!cue) {
    throw Object.assign(new Error('Unknown voiceover beat ID.'), { status: 400, code: 'INVALID_BEAT_ID' });
  }

  fs.mkdirSync(VO_DIR, { recursive: true });
  const filePath = getBeatFilePath(cue.beatId);

  if (!force && fs.existsSync(filePath)) {
    const stat = fs.statSync(filePath);
    if (stat.size > 100) {
      return {
        ok: true,
        beatId: cue.beatId,
        url: `/film/vo/en/${encodeURIComponent(cue.beatId)}.wav`,
        cached: true,
        bytes: stat.size,
      };
    }
  }

  const client = getAudioClient();
  if (!client) {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured. Add it in Settings > Secrets to generate the UK narrator voiceover.'),
      { status: 503, code: 'GEMINI_KEY_MISSING' }
    );
  }

  const stylePrompt = `${FILM_VO_BASE_PERSONA} Beat tone (${cue.tone}): ${cue.direction}`;

  const interaction = await client.interactions.create({
    model: 'gemini-3.8-flash-tts',
    input: [
      {
        type: 'text',
        text: `Narrator: ${cue.spokenText}`,
        annotations: [
          {
            type: 'speech_metadata',
            speaker: 'Narrator',
            style: stylePrompt,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: {
        speakers: [
          {
            speaker: 'Narrator',
            voice: FILM_VO_VOICE_NAME,
          },
        ],
      },
    },
    store: false,
  });

  const audio = interaction.output_audio;
  if (!audio?.data) {
    throw Object.assign(new Error('TTS response returned no audio data.'), {
      status: 502,
      code: 'EMPTY_AUDIO_RESPONSE',
    });
  }

  // Unary Gemini 3.8 TTS returns a complete RIFF WAV file (24kHz mono 16-bit).
  const wavBuffer = Buffer.from(audio.data, 'base64');
  fs.writeFileSync(filePath, wavBuffer);

  return {
    ok: true,
    beatId: cue.beatId,
    url: `/film/vo/en/${encodeURIComponent(cue.beatId)}.wav`,
    cached: false,
    bytes: wavBuffer.byteLength,
  };
}
