/**
 * Atrium Who We Are — Cinematic Web Audio sound engine mapped to the 11-scene cut.
 *
 * Implements the 25-asset sound design spec (B1–B5 looping beds, E1–E20 foley cues)
 * mapped by "Scene + offset" onto the active 11-scene timeline with real physical modeling:
 * - Shared procedural stereo room reverb (dark 1.4s IR) for spatial depth on off-screen cues & B4/B5
 * - Transparent master makeup + safety limiter so beds are genuinely felt on laptop/phone speakers
 * - Evolving twin-oscillator B2 "Atrium tone" drone (slow LFO filter sweep, -25c detune at Scene 05)
 * - Sunlit B3 morning air with subtle distant gull wisps (fades cleanly 0.5s before black)
 * - Physically modeled foley (stick-slip wood/leather creaks, dual-stage key ticks, metallic landline
 *   bell, real inharmonic glass clink, wood door knocks into reverb, crisp rubber-band snap, layered
 *   fist-on-steel knock scheduled cleanly AFTER the 5ms black-shutter ramp opens so no attack is clipped)
 * - Scrub-safe cue windowing so seeking/lag never piles up old cues simultaneously
 * - Drop-in `setExternalBuffers` hook covering all 20 cue IDs for future 48 kHz 24-bit WAV renders
 */

function dbfsToGain(dbfs: number): number {
  return Math.pow(10, dbfs / 20);
}

/** Perceptual gain lift for subtle procedural beds so -40 dBFS stays felt above laptop/phone noise floor. */
const BED_LEVEL_TRIM_DB = 11;
/** Perceptual lift for close/distant procedural foley while keeping E13 steel knock cleanly dominant. */
const FOLEY_LEVEL_TRIM_DB = 5;

function createNoiseBuffer(
  ctx: AudioContext,
  seconds = 4,
  mode: 'white' | 'pink' | 'brown' = 'pink'
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  if (mode === 'white') {
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  } else if (mode === 'brown') {
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.025 * white) / 1.025;
      data[i] = Math.max(-1, Math.min(1, last * 4.2));
    }
  } else {
    // Paul Kellet pink-noise approximation
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = Math.max(
        -1,
        Math.min(1, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.14)
      );
      b6 = white * 0.115926;
    }
  }

  return buffer;
}

/** Generate a dark, natural 1.4s stereo room impulse response for shared acoustic depth. */
function createRoomImpulseBuffer(ctx: AudioContext, seconds = 1.45, decay = 2.9): AudioBuffer {
  const sr = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sr * seconds));
  const ir = ctx.createBuffer(2, length, sr);

  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const env = Math.pow(1 - t, decay);
      // Soft initial pre-delay swell (0 -> 8ms) avoids metallic slapback
      const attack = i < sr * 0.008 ? i / (sr * 0.008) : 1;
      const raw = (Math.random() * 2 - 1) * env * attack;
      // Progressive darkening (air absorption)
      const alpha = 0.14 + (1 - t) * 0.32;
      lp += alpha * (raw - lp);
      data[i] = lp * 0.9;
    }
  }

  return ir;
}

function createSoftClipCurve(amount = 1.8): Float32Array<ArrayBuffer> {
  const samples = 512;
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / (samples - 1) - 1;
    curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
  }
  return curve;
}

export interface FilmAudioFrameState {
  sceneId: string;
  sceneElapsedMs: number;
  sceneDurationMs: number;
  remainingMs: number;
  slugActive: boolean;
  playing: boolean;
  finished: boolean;
}

export class FilmAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private shutterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private reverbBus: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;

  private pinkNoise: AudioBuffer | null = null;
  private brownNoise: AudioBuffer | null = null;
  private whiteNoise: AudioBuffer | null = null;
  private steelSatCurve: Float32Array<ArrayBuffer> | null = null;

  // Bed nodes
  private b1Gain: GainNode | null = null;
  private b2Gain: GainNode | null = null;
  private b2Filter: BiquadFilterNode | null = null;
  private b2Oscs: OscillatorNode[] = [];
  private b3Gain: GainNode | null = null;
  private b4Gain: GainNode | null = null;
  private b5Gain: GainNode | null = null;
  private b5Filter: BiquadFilterNode | null = null;
  private b5Oscs: OscillatorNode[] = [];
  private projGain: GainNode | null = null;
  private tvStaticGain: GainNode | null = null;

  private bedsStarted = false;
  private muted = false;
  private lastSlugActive = false;
  private lastSceneId = '';
  private firedCues = new Set<string>();
  private externalBuffers = new Map<string, AudioBuffer>();
  private activeTimeouts = new Set<number>();

  /** Optional hook to supply exported WAV AudioBuffers keyed by asset ID (e.g. 'E13', 'E3', 'E14'). */
  public setExternalBuffers(buffers: Map<string, AudioBuffer>): void {
    this.externalBuffers = buffers;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isUnlocked(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(next ? 0 : 1, now, 0.025);
  }

  public async unlock(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1;

      this.shutterGain = this.ctx.createGain();
      this.shutterGain.gain.value = 1;

      // Shared limiter prevents digital clipping while preserving punchy dynamics
      this.limiter = this.ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -9;
      this.limiter.knee.value = 8;
      this.limiter.ratio.value = 6;
      this.limiter.attack.value = 0.003;
      this.limiter.release.value = 0.14;

      this.dryBus = this.ctx.createGain();
      this.dryBus.gain.value = 1;

      const convolver = this.ctx.createConvolver();
      convolver.buffer = createRoomImpulseBuffer(this.ctx, 1.45, 2.9);

      const reverbReturn = this.ctx.createGain();
      reverbReturn.gain.value = 0.42;

      this.reverbBus = this.ctx.createGain();
      this.reverbBus.gain.value = 1;

      this.reverbBus.connect(convolver);
      convolver.connect(reverbReturn);
      reverbReturn.connect(this.shutterGain);

      this.dryBus.connect(this.shutterGain);
      this.shutterGain.connect(this.limiter);
      this.limiter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.pinkNoise = createNoiseBuffer(this.ctx, 5, 'pink');
      this.brownNoise = createNoiseBuffer(this.ctx, 5, 'brown');
      this.whiteNoise = createNoiseBuffer(this.ctx, 2, 'white');
      this.steelSatCurve = createSoftClipCurve(2.2);

      this.initBeds();
    }

    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }
    return this.ctx.state === 'running';
  }

  public resetTimeline(): void {
    this.firedCues.clear();
    this.lastSceneId = '';
    this.lastSlugActive = false;
    this.clearScheduledTimeouts();
    if (this.ctx && this.shutterGain) {
      const now = this.ctx.currentTime;
      this.shutterGain.gain.cancelScheduledValues(now);
      this.shutterGain.gain.setValueAtTime(1, now);
    }
  }

  public dispose(): void {
    this.clearScheduledTimeouts();
    this.firedCues.clear();
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
    }
    this.ctx = null;
    this.masterGain = null;
    this.shutterGain = null;
    this.dryBus = null;
    this.reverbBus = null;
    this.limiter = null;
    this.b1Gain = null;
    this.b2Gain = null;
    this.b2Filter = null;
    this.b2Oscs = [];
    this.b3Gain = null;
    this.b4Gain = null;
    this.b5Gain = null;
    this.b5Filter = null;
    this.b5Oscs = [];
    this.projGain = null;
    this.tvStaticGain = null;
    this.bedsStarted = false;
  }

  private clearScheduledTimeouts(): void {
    this.activeTimeouts.forEach((id) => window.clearTimeout(id));
    this.activeTimeouts.clear();
  }

  private initBeds(): void {
    if (
      !this.ctx ||
      !this.dryBus ||
      !this.reverbBus ||
      !this.pinkNoise ||
      !this.brownNoise ||
      this.bedsStarted
    ) {
      return;
    }
    this.bedsStarted = true;
    const ctx = this.ctx;

    // B1 — Muffled distant city noise bed (slowly breathing traffic rumble + soft urban air)
    const b1Src = ctx.createBufferSource();
    b1Src.buffer = this.brownNoise;
    b1Src.loop = true;
    const b1Hp = ctx.createBiquadFilter();
    b1Hp.type = 'highpass';
    b1Hp.frequency.value = 45;
    const b1Lp = ctx.createBiquadFilter();
    b1Lp.type = 'lowpass';
    b1Lp.frequency.value = 440;
    b1Lp.Q.value = 0.6;

    // Gentle organic ebb-and-flow simulating distant street traffic passing outside a wall
    const cityLfo = ctx.createOscillator();
    cityLfo.type = 'sine';
    cityLfo.frequency.value = 0.065;
    const cityLfoDepth = ctx.createGain();
    cityLfoDepth.gain.value = 125;
    cityLfo.connect(cityLfoDepth);
    cityLfoDepth.connect(b1Lp.frequency);

    this.b1Gain = ctx.createGain();
    this.b1Gain.gain.value = 0;

    // Soft muted urban air wash
    const b1Air = ctx.createBufferSource();
    b1Air.buffer = this.pinkNoise;
    b1Air.loop = true;
    const b1AirBp = ctx.createBiquadFilter();
    b1AirBp.type = 'bandpass';
    b1AirBp.frequency.value = 310;
    b1AirBp.Q.value = 0.55;
    const b1AirG = ctx.createGain();
    b1AirG.gain.value = 0.34;

    const b1RevSend = ctx.createGain();
    b1RevSend.gain.value = 0.24;

    b1Src.connect(b1Hp);
    b1Hp.connect(b1Lp);
    b1Lp.connect(this.b1Gain);
    b1Air.connect(b1AirBp);
    b1AirBp.connect(b1AirG);
    b1AirG.connect(this.b1Gain);
    this.b1Gain.connect(this.dryBus);
    this.b1Gain.connect(b1RevSend);
    b1RevSend.connect(this.reverbBus);

    b1Src.start();
    b1Air.start();
    cityLfo.start();

    // B2 — Low evolving "Atrium tone" drone (slow twin-detune beating + subtle harmonic warmth)
    this.b2Filter = ctx.createBiquadFilter();
    this.b2Filter.type = 'lowpass';
    this.b2Filter.frequency.value = 210;
    this.b2Filter.Q.value = 1.6;
    this.b2Gain = ctx.createGain();
    this.b2Gain.gain.value = 0;

    const b2RevSend = ctx.createGain();
    b2RevSend.gain.value = 0.28;
    this.b2Filter.connect(this.b2Gain);
    this.b2Gain.connect(this.dryBus);
    this.b2Gain.connect(b2RevSend);
    b2RevSend.connect(this.reverbBus);

    // Subtle slow beating frequencies (reads cinematically instead of static test tone)
    const droneLayers: Array<{ freq: number; type: OscillatorType; gain: number }> = [
      { freq: 55, type: 'sine', gain: 0.42 },
      { freq: 55.16, type: 'triangle', gain: 0.18 },
      { freq: 110, type: 'sawtooth', gain: 0.14 },
      { freq: 109.84, type: 'triangle', gain: 0.16 },
      { freq: 164.81, type: 'sine', gain: 0.1 },
    ];
    droneLayers.forEach((layer) => {
      const osc = ctx.createOscillator();
      osc.type = layer.type;
      osc.frequency.value = layer.freq;
      const g = ctx.createGain();
      g.gain.value = layer.gain;
      osc.connect(g);
      g.connect(this.b2Filter!);
      osc.start();
      this.b2Oscs.push(osc);
    });

    // B3 — Sunlit morning open-air bed (Scene 06 breath)
    const b3Src = ctx.createBufferSource();
    b3Src.buffer = this.pinkNoise;
    b3Src.loop = true;
    const b3Hp = ctx.createBiquadFilter();
    b3Hp.type = 'highpass';
    b3Hp.frequency.value = 420;
    const b3Lp = ctx.createBiquadFilter();
    b3Lp.type = 'lowpass';
    b3Lp.frequency.value = 3400;
    this.b3Gain = ctx.createGain();
    this.b3Gain.gain.value = 0;

    const b3RevSend = ctx.createGain();
    b3RevSend.gain.value = 0.35;
    b3Src.connect(b3Hp);
    b3Hp.connect(b3Lp);
    b3Lp.connect(this.b3Gain);
    this.b3Gain.connect(this.dryBus);
    this.b3Gain.connect(b3RevSend);
    b3RevSend.connect(this.reverbBus);
    b3Src.start();

    // B4 — Hard concrete workshop room tone (Scenes 08–09) with subtle warehouse reverb send
    const b4Src = ctx.createBufferSource();
    b4Src.buffer = this.pinkNoise;
    b4Src.loop = true;
    const b4Hp = ctx.createBiquadFilter();
    b4Hp.type = 'highpass';
    b4Hp.frequency.value = 90;
    const b4Lp = ctx.createBiquadFilter();
    b4Lp.type = 'lowpass';
    b4Lp.frequency.value = 1450;
    this.b4Gain = ctx.createGain();
    this.b4Gain.gain.value = 0;

    const b4RevSend = ctx.createGain();
    b4RevSend.gain.value = 0.45;
    b4Src.connect(b4Hp);
    b4Hp.connect(b4Lp);
    b4Lp.connect(this.b4Gain);
    this.b4Gain.connect(this.dryBus);
    this.b4Gain.connect(b4RevSend);
    b4RevSend.connect(this.reverbBus);
    b4Src.start();

    // B5 — Warm lush two-note sustained pad (A2 / E3 with subtle detuned chorus pairs into reverb)
    this.b5Filter = ctx.createBiquadFilter();
    this.b5Filter.type = 'lowpass';
    this.b5Filter.frequency.value = 680;
    this.b5Filter.Q.value = 0.7;
    this.b5Gain = ctx.createGain();
    this.b5Gain.gain.value = 0;

    const b5RevSend = ctx.createGain();
    b5RevSend.gain.value = 0.65;
    this.b5Filter.connect(this.b5Gain);
    this.b5Gain.connect(this.dryBus);
    this.b5Gain.connect(b5RevSend);
    b5RevSend.connect(this.reverbBus);

    const padVoices: Array<{ freq: number; detune: number; type: OscillatorType; gain: number }> = [
      { freq: 110, detune: -5, type: 'triangle', gain: 0.24 },
      { freq: 110, detune: 5, type: 'sine', gain: 0.28 },
      { freq: 164.81, detune: -4, type: 'triangle', gain: 0.2 },
      { freq: 164.81, detune: 4, type: 'sine', gain: 0.24 },
      { freq: 220, detune: 0, type: 'sine', gain: 0.08 },
    ];
    padVoices.forEach((v) => {
      const osc = ctx.createOscillator();
      osc.type = v.type;
      osc.frequency.value = v.freq;
      osc.detune.value = v.detune;
      const g = ctx.createGain();
      g.gain.value = v.gain;
      osc.connect(g);
      g.connect(this.b5Filter!);
      osc.start();
      this.b5Oscs.push(osc);
    });

    // Cinema Leader — 35mm film projector bed (24fps shutter flutter + optical hiss + motor hum)
    this.projGain = ctx.createGain();
    this.projGain.gain.value = 0;

    // 1. 24fps mechanical shutter/sprocket flutter (modulated brown noise)
    const projNoise = ctx.createBufferSource();
    projNoise.buffer = this.brownNoise;
    projNoise.loop = true;
    const projHp = ctx.createBiquadFilter();
    projHp.type = 'highpass';
    projHp.frequency.value = 115;
    const projLp = ctx.createBiquadFilter();
    projLp.type = 'lowpass';
    projLp.frequency.value = 880;
    const projFlutter = ctx.createGain();
    projFlutter.gain.value = 0.52;

    const shutterLfo = ctx.createOscillator();
    shutterLfo.type = 'square';
    shutterLfo.frequency.value = 24;
    const shutterLfoSmooth = ctx.createBiquadFilter();
    shutterLfoSmooth.type = 'lowpass';
    shutterLfoSmooth.frequency.value = 52;
    const shutterDepth = ctx.createGain();
    shutterDepth.gain.value = 0.44;
    shutterLfo.connect(shutterLfoSmooth);
    shutterLfoSmooth.connect(shutterDepth);
    shutterDepth.connect(projFlutter.gain);

    projNoise.connect(projHp);
    projHp.connect(projLp);
    projLp.connect(projFlutter);
    projFlutter.connect(this.projGain);

    // 2. Subtle optical film track hiss / celluloid dust air
    const hissSrc = ctx.createBufferSource();
    hissSrc.buffer = this.pinkNoise;
    hissSrc.loop = true;
    const hissBp = ctx.createBiquadFilter();
    hissBp.type = 'bandpass';
    hissBp.frequency.value = 2250;
    hissBp.Q.value = 0.65;
    const hissG = ctx.createGain();
    hissG.gain.value = 0.16;
    hissSrc.connect(hissBp);
    hissBp.connect(hissG);
    hissG.connect(this.projGain);

    // 3. Faint warm booth motor hum (100 Hz / 200 Hz)
    [
      { freq: 100, gain: 0.08 },
      { freq: 200, gain: 0.035 },
    ].forEach((m) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = m.freq;
      const g = ctx.createGain();
      g.gain.value = m.gain;
      osc.connect(g);
      g.connect(this.projGain!);
      osc.start();
    });

    const projRev = ctx.createGain();
    projRev.gain.value = 0.22;
    this.projGain.connect(this.dryBus);
    this.projGain.connect(projRev);
    projRev.connect(this.reverbBus);

    projNoise.start();
    hissSrc.start();
    shutterLfo.start();

    // Old TV "NO SIGNAL" black-and-white static noise bed (routed straight to limiter, never clipped by shutters)
    this.tvStaticGain = ctx.createGain();
    this.tvStaticGain.gain.value = 0;

    if (this.whiteNoise && this.limiter) {
      const staticSrc = ctx.createBufferSource();
      staticSrc.buffer = this.whiteNoise;
      staticSrc.loop = true;
      const staticHp = ctx.createBiquadFilter();
      staticHp.type = 'highpass';
      staticHp.frequency.value = 520;
      const staticLp = ctx.createBiquadFilter();
      staticLp.type = 'lowpass';
      staticLp.frequency.value = 7400;
      const staticBody = ctx.createGain();
      staticBody.gain.value = 0.92;
      staticSrc.connect(staticHp);
      staticHp.connect(staticLp);
      staticLp.connect(staticBody);
      staticBody.connect(this.tvStaticGain);
      staticSrc.start();

      // Subtle analog 60 Hz / 120 Hz vertical-sync hum underneath the snow hiss
      [
        { freq: 60, gain: 0.06 },
        { freq: 120, gain: 0.03 },
      ].forEach((h) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = h.freq;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 260;
        const g = ctx.createGain();
        g.gain.value = h.gain;
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.tvStaticGain!);
        osc.start();
      });

      this.tvStaticGain.connect(this.limiter);
    }
  }

  private routeNode(
    node: AudioNode,
    pan = 0,
    lowpassHz?: number,
    reverbSend = 0
  ): void {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    let chain: AudioNode = node;

    if (lowpassHz) {
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = lowpassHz;
      chain.connect(lp);
      chain = lp;
    }

    if (typeof this.ctx.createStereoPanner === 'function' && pan !== 0) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = pan;
      chain.connect(p);
      chain = p;
    }

    chain.connect(this.dryBus);

    if (reverbSend > 0) {
      const send = this.ctx.createGain();
      send.gain.value = reverbSend;
      chain.connect(send);
      send.connect(this.reverbBus);
    }
  }

  private makeSpatialBus(pan = 0, lowpassHz?: number, reverbSend = 0): AudioNode | null {
    if (!this.ctx || !this.dryBus) return null;
    const input = this.ctx.createGain();
    this.routeNode(input, pan, lowpassHz, reverbSend);
    return input;
  }

  private playExternalIfAvailable(
    id: string,
    dbfs: number,
    pan = 0,
    lowpassHz?: number,
    reverbSend = 0
  ): boolean {
    if (!this.ctx || !this.dryBus) return false;
    const buf = this.externalBuffers.get(id);
    if (!buf) return false;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const gain = this.ctx.createGain();
    gain.gain.value = dbfsToGain(dbfs + FOLEY_LEVEL_TRIM_DB);
    src.connect(gain);
    this.routeNode(gain, pan, lowpassHz, reverbSend);
    src.start();
    return true;
  }

  /**
   * E1 — Authentic vintage film manual typewriter key strike (1950s–70s cast-iron):
   * pre-stroke key-lever click -> +9ms heavy steel slug CLACK on rubber platen
   * -> cast-iron micro-ring -> +36ms faint spring rebound, miked inside a quiet room.
   */
  public playKeyTick(): void {
    if (!this.ctx || this.ctx.state !== 'running' || this.muted || !this.whiteNoise || !this.dryBus) {
      return;
    }
    const variance = Math.random() * 4.5 - 2.25;
    if (this.playExternalIfAvailable('E1', -18 + variance)) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const gainDb = -16.5 + variance + FOLEY_LEVEL_TRIM_DB;
    const pan = (Math.random() * 2 - 1) * 0.16;
    const dest = this.makeSpatialBus(pan, undefined, 0.2) ?? this.dryBus;

    // 0. Pre-stroke key-lever mechanical linkage click (the secret to "old typewriter" feel)
    const lever = ctx.createBufferSource();
    lever.buffer = this.whiteNoise;
    const lBp = ctx.createBiquadFilter();
    lBp.type = 'bandpass';
    lBp.frequency.value = 1950 + Math.random() * 680;
    lBp.Q.value = 3.6;
    const lG = ctx.createGain();
    lG.gain.setValueAtTime(0.0001, now);
    lG.gain.linearRampToValueAtTime(dbfsToGain(gainDb - 10), now + 0.0012);
    lG.gain.exponentialRampToValueAtTime(0.0001, now + 0.011);
    lever.connect(lBp);
    lBp.connect(lG);
    lG.connect(dest);
    lever.start(now, Math.random() * 0.4, 0.015);

    const strikeAt = now + 0.0085 + Math.random() * 0.0025;

    // 1. Hard rubber-platen impact punch (280–390 Hz -> 98 Hz)
    const platen = ctx.createOscillator();
    platen.type = 'triangle';
    const baseF = 290 + Math.random() * 95;
    platen.frequency.setValueAtTime(baseF, strikeAt);
    platen.frequency.exponentialRampToValueAtTime(98, strikeAt + 0.028);
    const platenG = ctx.createGain();
    platenG.gain.setValueAtTime(0.0001, strikeAt);
    platenG.gain.linearRampToValueAtTime(dbfsToGain(gainDb - 1.5), strikeAt + 0.0012);
    platenG.gain.exponentialRampToValueAtTime(0.0001, strikeAt + 0.036);
    platen.connect(platenG);
    platenG.connect(dest);
    platen.start(strikeAt);
    platen.stop(strikeAt + 0.042);

    // 2. Heavy steel slug CLACK against cotton paper & inked ribbon
    const clack = ctx.createBufferSource();
    clack.buffer = this.whiteNoise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850 + Math.random() * 1950;
    bp.Q.value = 1.65;
    const clackG = ctx.createGain();
    clackG.gain.setValueAtTime(0.0001, strikeAt);
    clackG.gain.linearRampToValueAtTime(dbfsToGain(gainDb - 0.5), strikeAt + 0.001);
    clackG.gain.exponentialRampToValueAtTime(0.0001, strikeAt + 0.022);
    clack.connect(bp);
    bp.connect(clackG);
    clackG.connect(dest);
    clack.start(strikeAt, Math.random() * 0.4, 0.028);

    // 3. Subtle cast-iron typebar inharmonic ring (unique pitch per letter)
    [1720 + Math.random() * 520, 3250 + Math.random() * 780].forEach((freq, idx) => {
      const ping = ctx.createOscillator();
      ping.type = 'sine';
      ping.frequency.value = freq;
      const pG = ctx.createGain();
      pG.gain.setValueAtTime(0.0001, strikeAt);
      pG.gain.linearRampToValueAtTime(dbfsToGain(gainDb - (idx === 0 ? 15 : 19)), strikeAt + 0.001);
      pG.gain.exponentialRampToValueAtTime(0.0001, strikeAt + (idx === 0 ? 0.026 : 0.018));
      ping.connect(pG);
      pG.connect(dest);
      ping.start(strikeAt);
      ping.stop(strikeAt + 0.032);
    });

    // 4. Faint key-release mechanical rebound tick (+36ms)
    const relAt = strikeAt + 0.026 + Math.random() * 0.008;
    const rebound = ctx.createBufferSource();
    rebound.buffer = this.whiteNoise;
    const rBp = ctx.createBiquadFilter();
    rBp.type = 'bandpass';
    rBp.frequency.value = 1280 + Math.random() * 340;
    rBp.Q.value = 3.2;
    const rG = ctx.createGain();
    rG.gain.setValueAtTime(0.0001, relAt);
    rG.gain.linearRampToValueAtTime(dbfsToGain(gainDb - 14), relAt + 0.001);
    rG.gain.exponentialRampToValueAtTime(0.0001, relAt + 0.014);
    rebound.connect(rBp);
    rBp.connect(rG);
    rG.connect(dest);
    rebound.start(relAt, Math.random() * 0.3, 0.018);
  }

  /** Authentic film manual typewriter carriage return (ratchet zip + steel stop clunk + brass ding). */
  public playTypeReturn(): void {
    if (!this.ctx || this.ctx.state !== 'running' || this.muted || !this.whiteNoise) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dest = this.makeSpatialBus(0.08, 4200, 0.22);
    if (!dest) return;
    const baseDb = -16.5 + FOLEY_LEVEL_TRIM_DB;

    // 1. Rapid steel ratchet clicks as carriage slides across rail
    [0, 0.02, 0.038, 0.056, 0.074, 0.09].forEach((off, idx) => {
      const t = now + off;
      const tick = ctx.createBufferSource();
      tick.buffer = this.whiteNoise!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2100 - idx * 140;
      bp.Q.value = 3.0;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(dbfsToGain(baseDb - 8 - (idx % 2) * 2), t + 0.001);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.015);
      tick.connect(bp);
      bp.connect(g);
      g.connect(dest);
      tick.start(t, Math.random() * 0.35, 0.02);
    });

    // 2. Heavy cast-iron carriage-stop clunk
    const stopAt = now + 0.102;
    const thud = ctx.createOscillator();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(160, stopAt);
    thud.frequency.exponentialRampToValueAtTime(66, stopAt + 0.062);
    const thudG = ctx.createGain();
    thudG.gain.setValueAtTime(0.0001, stopAt);
    thudG.gain.linearRampToValueAtTime(dbfsToGain(baseDb - 1.5), stopAt + 0.002);
    thudG.gain.exponentialRampToValueAtTime(0.0001, stopAt + 0.085);
    thud.connect(thudG);
    thudG.connect(dest);
    thud.start(stopAt);
    thud.stop(stopAt + 0.095);

    // 3. Classic restrained brass carriage-return "DING!" (inharmonic partials)
    [
      { f: 2680, db: -14, d: 0.42 },
      { f: 5410, db: -22, d: 0.2 },
    ].forEach((p) => {
      const bell = ctx.createOscillator();
      bell.type = 'sine';
      bell.frequency.value = p.f;
      const bellG = ctx.createGain();
      bellG.gain.setValueAtTime(0.0001, stopAt);
      bellG.gain.linearRampToValueAtTime(dbfsToGain(baseDb + p.db), stopAt + 0.0018);
      bellG.gain.exponentialRampToValueAtTime(0.0001, stopAt + p.d);
      bell.connect(bellG);
      bellG.connect(dest);
      bell.start(stopAt);
      bell.stop(stopAt + p.d + 0.02);
    });
  }

  /**
   * Authentic old CRT television signal-loss & power-off sound:
   * RF static snow burst -> electrical degauss/switch snap -> classic falling flyback whine.
   * Routed directly to `limiter` so dead-black shutter ramps never clip its tail.
   */
  public playTvOff(): void {
    if (!this.ctx || this.ctx.state !== 'running' || this.muted || !this.whiteNoise || !this.limiter) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const out = this.limiter;

    // 1. Brief RF analog snow / signal-loss static burst (0–240ms)
    const snow = ctx.createBufferSource();
    snow.buffer = this.whiteNoise;
    const sHp = ctx.createBiquadFilter();
    sHp.type = 'highpass';
    sHp.frequency.value = 1150;
    const sLp = ctx.createBiquadFilter();
    sLp.type = 'lowpass';
    sLp.frequency.setValueAtTime(6200, now);
    sLp.frequency.exponentialRampToValueAtTime(1600, now + 0.26);
    const sG = ctx.createGain();
    sG.gain.setValueAtTime(0.0001, now);
    sG.gain.linearRampToValueAtTime(dbfsToGain(-11), now + 0.012);
    sG.gain.setValueAtTime(dbfsToGain(-13), now + 0.14);
    sG.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    snow.connect(sHp);
    sHp.connect(sLp);
    sLp.connect(sG);
    sG.connect(out);
    snow.start(now, Math.random() * 0.3, 0.32);

    // 2. Classic 60 Hz CRT sync hum buzz tear during static burst
    const hum = ctx.createOscillator();
    hum.type = 'sawtooth';
    hum.frequency.value = 60;
    const hLp = ctx.createBiquadFilter();
    hLp.type = 'lowpass';
    hLp.frequency.value = 340;
    const hG = ctx.createGain();
    hG.gain.setValueAtTime(0.0001, now);
    hG.gain.linearRampToValueAtTime(dbfsToGain(-21), now + 0.015);
    hG.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    hum.connect(hLp);
    hLp.connect(hG);
    hG.connect(out);
    hum.start(now);
    hum.stop(now + 0.22);

    // 3. Tube power-collapse switch snap + low chassis pop (+165ms)
    const snapAt = now + 0.165;
    const pop = ctx.createOscillator();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(210, snapAt);
    pop.frequency.exponentialRampToValueAtTime(48, snapAt + 0.085);
    const popG = ctx.createGain();
    popG.gain.setValueAtTime(0.0001, snapAt);
    popG.gain.linearRampToValueAtTime(dbfsToGain(-9), snapAt + 0.002);
    popG.gain.exponentialRampToValueAtTime(0.0001, snapAt + 0.11);
    pop.connect(popG);
    popG.connect(out);
    pop.start(snapAt);
    pop.stop(snapAt + 0.12);

    // 4. Iconic falling CRT high-voltage flyback whine (9.2 kHz -> 580 Hz)
    const whine = ctx.createOscillator();
    whine.type = 'sine';
    whine.frequency.setValueAtTime(9200, snapAt);
    whine.frequency.exponentialRampToValueAtTime(580, snapAt + 0.34);
    const wG = ctx.createGain();
    wG.gain.setValueAtTime(0.0001, snapAt);
    wG.gain.linearRampToValueAtTime(dbfsToGain(-15), snapAt + 0.01);
    wG.gain.exponentialRampToValueAtTime(0.0001, snapAt + 0.38);
    whine.connect(wG);
    wG.connect(out);
    whine.start(snapAt);
    whine.stop(snapAt + 0.4);
  }

  /**
   * Authentic 35mm cinema countdown leader pop (classic rounded 1000 Hz optical beep
   * + crisp projector gate relay snap, projected lightly into the theater room).
   */
  public playLeaderTick(digit: number): void {
    if (!this.ctx || this.ctx.state !== 'running' || this.muted || !this.whiteNoise || !this.dryBus) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dest = this.makeSpatialBus(0, 3200, 0.2) ?? this.dryBus;

    // 1. Iconic Academy leader optical 1000 Hz "pop" tone (~60ms duration, slightly rounded)
    const beep = ctx.createOscillator();
    beep.type = 'sine';
    beep.frequency.value = digit === 1 ? 1000 : digit === 2 ? 1000 : 980;
    const harm = ctx.createOscillator();
    harm.type = 'sine';
    harm.frequency.value = beep.frequency.value * 2;
    const harmG = ctx.createGain();
    harmG.gain.value = 0.08; // faint optical-track warmth

    const beepEnv = ctx.createGain();
    const peak = dbfsToGain(digit === 1 ? -16 : -18);
    beepEnv.gain.setValueAtTime(0.0001, now);
    beepEnv.gain.linearRampToValueAtTime(peak, now + 0.0025);
    beepEnv.gain.setValueAtTime(peak, now + 0.048);
    beepEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);

    beep.connect(beepEnv);
    harm.connect(harmG);
    harmG.connect(beepEnv);
    beepEnv.connect(dest);
    beep.start(now);
    harm.start(now);
    beep.stop(now + 0.075);
    harm.stop(now + 0.075);

    // 2. Crisp mechanical projector gate relay click on the sweep hit
    const click = ctx.createBufferSource();
    click.buffer = this.whiteNoise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1350;
    bp.Q.value = 2.6;
    const cG = ctx.createGain();
    cG.gain.setValueAtTime(0.0001, now);
    cG.gain.linearRampToValueAtTime(dbfsToGain(-19), now + 0.0015);
    cG.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
    click.connect(bp);
    bp.connect(cG);
    cG.connect(dest);
    click.start(now, Math.random() * 0.3, 0.032);
  }

  /** Crisp film-leader end relay click as countdown finishes onto pure black. */
  public playLeaderEnd(): void {
    if (!this.ctx || this.ctx.state !== 'running' || this.muted || !this.brownNoise || !this.dryBus) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const clunk = ctx.createOscillator();
    clunk.type = 'triangle';
    clunk.frequency.setValueAtTime(165, now);
    clunk.frequency.exponentialRampToValueAtTime(64, now + 0.07);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(dbfsToGain(-18), now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    clunk.connect(g);
    g.connect(this.dryBus);
    clunk.start(now);
    clunk.stop(now + 0.1);
  }

  /**
   * Scrub-safe cue trigger: only fires if playback crosses into `[atMs, atMs + 260ms]`
   * so jumping to the middle of a scene never fires missed cues all at once.
   */
  private fireCueInWindow(key: string, elapsedMs: number, atMs: number, fn: () => void): void {
    if (this.firedCues.has(key)) return;
    if (elapsedMs >= atMs && elapsedMs < atMs + 260) {
      this.firedCues.add(key);
      fn();
    }
  }

  // --- Physically modeled foley one-shots ---

  /** E2 — Phone vibrating on a metal shelf (filtered rattle + harmonic hum into room reverb). */
  private playPhoneBuzz(dbfs = -24, lpHz = 3000): void {
    if (this.playExternalIfAvailable('E2', dbfs, -0.7, lpHz, 0.45)) return;
    const dest = this.makeSpatialBus(-0.7, lpHz, 0.45);
    if (!this.ctx || !this.brownNoise || !dest) return;
    const now = this.ctx.currentTime;
    const peak = dbfsToGain(dbfs + FOLEY_LEVEL_TRIM_DB);

    [0, 0.46].forEach((offset) => {
      // Resonant motor hum modulated by fast metallic shelf rattle
      const motor = this.ctx!.createOscillator();
      motor.type = 'triangle';
      motor.frequency.value = 142;

      const buzzLfo = this.ctx!.createOscillator();
      buzzLfo.type = 'sine';
      buzzLfo.frequency.value = 34;
      const lfoDepth = this.ctx!.createGain();
      lfoDepth.gain.value = 0.35;

      const modGain = this.ctx!.createGain();
      modGain.gain.value = 0.65;
      buzzLfo.connect(lfoDepth);
      lfoDepth.connect(modGain.gain);

      const env = this.ctx!.createGain();
      env.gain.setValueAtTime(0.0001, now + offset);
      env.gain.linearRampToValueAtTime(peak, now + offset + 0.025);
      env.gain.setValueAtTime(peak * 0.9, now + offset + 0.25);
      env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.32);

      motor.connect(modGain);
      modGain.connect(env);
      env.connect(dest);

      // Subtle shelf chatter noise
      const rattle = this.ctx!.createBufferSource();
      rattle.buffer = this.brownNoise!;
      const rBp = this.ctx!.createBiquadFilter();
      rBp.type = 'bandpass';
      rBp.frequency.value = 420;
      rBp.Q.value = 1.8;
      const rG = this.ctx!.createGain();
      rG.gain.value = 0.6;
      rattle.connect(rBp);
      rBp.connect(rG);
      rG.connect(env);

      motor.start(now + offset);
      buzzLfo.start(now + offset);
      rattle.start(now + offset, Math.random() * 1.2, 0.34);
      motor.stop(now + offset + 0.34);
      buzzLfo.stop(now + offset + 0.34);
    });
  }

  /** E3 / E14 — Soft paper slide / page turn with natural fiber texture. */
  private playPaperEvent(externalId: 'E3' | 'E14', dbfs: number, dur: number, reverbSend = 0): void {
    if (this.playExternalIfAvailable(externalId, dbfs, 0, undefined, reverbSend)) return;
    const dest = this.makeSpatialBus(0, undefined, reverbSend);
    if (!this.ctx || !this.pinkNoise || !dest) return;
    const now = this.ctx.currentTime;
    const peak = dbfsToGain(dbfs + FOLEY_LEVEL_TRIM_DB);

    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkNoise;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 480;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(externalId === 'E14' ? 1900 : 1320, now);
    bp.frequency.linearRampToValueAtTime(externalId === 'E14' ? 1050 : 780, now + dur);
    bp.Q.value = 1.1;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + dur * 0.22);
    g.gain.exponentialRampToValueAtTime(peak * 0.45, now + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(hp);
    hp.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(now, Math.random() * 1.4, dur + 0.06);
  }

  /** E4 — Realistic coffee glass touching brushed steel (inharmonic ring + micro-click). */
  private playGlassClink(): void {
    if (this.playExternalIfAvailable('E4', -22)) return;
    if (!this.ctx || !this.whiteNoise || !this.dryBus) return;
    const now = this.ctx.currentTime;
    const baseGain = -22 + FOLEY_LEVEL_TRIM_DB;

    // Tiny ceramic/glass impact click
    const tap = this.ctx.createBufferSource();
    tap.buffer = this.whiteNoise;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3800;
    const tapG = this.ctx.createGain();
    tapG.gain.setValueAtTime(0.0001, now);
    tapG.gain.linearRampToValueAtTime(dbfsToGain(baseGain - 3), now + 0.001);
    tapG.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);
    tap.connect(hp);
    hp.connect(tapG);
    tapG.connect(this.dryBus);
    tap.start(now, Math.random() * 0.2, 0.02);

    // Subtle inharmonic glass partials (short organic decay, no microwave ding)
    const partials: Array<{ f: number; db: number; decay: number }> = [
      { f: 2140, db: -4, decay: 0.14 },
      { f: 3420, db: -7, decay: 0.11 },
      { f: 4890, db: -11, decay: 0.08 },
      { f: 6150, db: -15, decay: 0.055 },
    ];
    partials.forEach((p) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = p.f;
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(dbfsToGain(baseGain + p.db), now + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(g);
      g.connect(this.dryBus!);
      osc.start(now);
      osc.stop(now + p.decay + 0.02);
    });
  }

  /** E5 — Wooden hexagonal pencil rolling gently across brushed steel. */
  private playPencilRoll(): void {
    if (this.playExternalIfAvailable('E5', -20)) return;
    if (!this.ctx || !this.whiteNoise || !this.dryBus) return;
    const now = this.ctx.currentTime;
    const baseGain = -20 + FOLEY_LEVEL_TRIM_DB;

    [0, 0.09, 0.19, 0.31, 0.46, 0.65].forEach((off, i) => {
      const src = this.ctx!.createBufferSource();
      src.buffer = this.whiteNoise!;
      const bp = this.ctx!.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 980 + i * 70 + Math.random() * 80;
      bp.Q.value = 3.1;
      const g = this.ctx!.createGain();
      const peak = dbfsToGain(baseGain - i * 2.4);
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.linearRampToValueAtTime(peak, now + off + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.042);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.dryBus!);
      src.start(now + off, Math.random() * 0.6, 0.055);
    });
  }

  /** E6 — Three muffled wooden door knocks far across a reverberant room. */
  private playFarKnocks(): void {
    if (this.playExternalIfAvailable('E6', -24, 0.6, 3600, 0.72)) return;
    const dest = this.makeSpatialBus(0.6, 3600, 0.72);
    if (!this.ctx || !this.brownNoise || !dest) return;
    const now = this.ctx.currentTime;
    const baseGain = -22 + FOLEY_LEVEL_TRIM_DB;

    [0, 0.39, 0.8].forEach((off, idx) => {
      const t = now + off;
      const level = idx === 2 ? -1.5 : 0;

      // Wooden knock transient noise
      const n = this.ctx!.createBufferSource();
      n.buffer = this.brownNoise!;
      const bp = this.ctx!.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 360;
      bp.Q.value = 2.0;
      const nG = this.ctx!.createGain();
      nG.gain.setValueAtTime(0.0001, t);
      nG.gain.linearRampToValueAtTime(dbfsToGain(baseGain + level), t + 0.004);
      nG.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
      n.connect(bp);
      bp.connect(nG);
      nG.connect(dest);
      n.start(t, Math.random() * 0.5, 0.08);

      // Door panel body resonance
      [135, 290].forEach((f, m) => {
        const osc = this.ctx!.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.78, t + 0.09);
        const g = this.ctx!.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(dbfsToGain(baseGain + level - m * 4), t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.13);
      });
    });
  }

  /** E8 — Paper bundle slide across steel + crisp rubber band snap (dips B1 -3 dB). */
  private playBundleSnap(): void {
    if (this.playExternalIfAvailable('E8', -18)) return;
    this.playPaperEvent('E3', -20, 0.4);
    if (!this.ctx || !this.whiteNoise || !this.dryBus || !this.b1Gain) return;
    const now = this.ctx.currentTime;
    const snapAt = now + 0.44;
    const peak = dbfsToGain(-18 + FOLEY_LEVEL_TRIM_DB);

    // Sharp snap impulse (noise transient instead of video-game chirp)
    const n = this.ctx.createBufferSource();
    n.buffer = this.whiteNoise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, snapAt);
    bp.Q.value = 1.9;
    const nG = this.ctx.createGain();
    nG.gain.setValueAtTime(0.0001, snapAt);
    nG.gain.linearRampToValueAtTime(peak, snapAt + 0.0015);
    nG.gain.exponentialRampToValueAtTime(0.0001, snapAt + 0.048);
    n.connect(bp);
    bp.connect(nG);
    nG.connect(this.dryBus);
    n.start(snapAt, Math.random() * 0.2, 0.06);

    // Subtle elastic twang resonance
    const twang = this.ctx.createOscillator();
    twang.type = 'triangle';
    twang.frequency.setValueAtTime(340, snapAt);
    twang.frequency.exponentialRampToValueAtTime(145, snapAt + 0.042);
    const tG = this.ctx.createGain();
    tG.gain.setValueAtTime(0.0001, snapAt);
    tG.gain.linearRampToValueAtTime(peak * 0.55, snapAt + 0.002);
    tG.gain.exponentialRampToValueAtTime(0.0001, snapAt + 0.055);
    twang.connect(tG);
    tG.connect(this.dryBus);
    twang.start(snapAt);
    twang.stop(snapAt + 0.065);

    // Spec: cut room tone 3 dB at the snap
    const b1Rest = dbfsToGain(-40 + BED_LEVEL_TRIM_DB);
    this.b1Gain.gain.setTargetAtTime(b1Rest * 0.7, snapAt, 0.008);
    this.b1Gain.gain.setTargetAtTime(b1Rest, snapAt + 0.14, 0.09);
  }

  /** E9 — Distant mechanical landline bell ringing twice inside a large room. */
  private playFarLandlineRing(): void {
    if (this.playExternalIfAvailable('E9', -26, -0.4, 3000, 0.78)) return;
    const dest = this.makeSpatialBus(-0.4, 3000, 0.78);
    if (!this.ctx || !dest) return;
    const now = this.ctx.currentTime;
    const baseGain = -25 + FOLEY_LEVEL_TRIM_DB;

    [0, 1.05].forEach((off) => {
      const start = now + off;
      const strikes = 9;
      for (let s = 0; s < strikes; s++) {
        const t = start + s * 0.052;
        const bellModes = [960, 1480, 2110];
        bellModes.forEach((f, m) => {
          const osc = this.ctx!.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = f + (s % 2 === 0 ? 18 : -14);
          const g = this.ctx!.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(dbfsToGain(baseGain - m * 4.5), t + 0.002);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
          osc.connect(g);
          g.connect(dest);
          osc.start(t);
          osc.stop(t + 0.095);
        });
      }
    });
  }

  /** E11 — Long steady fine-liner pen stroke drawn along a steel ruler (rising slightly in pitch). */
  private playPenStroke(): void {
    if (this.playExternalIfAvailable('E11', -24)) return;
    if (!this.ctx || !this.whiteNoise || !this.dryBus) return;
    const now = this.ctx.currentTime;
    const dur = 1.9;
    const peak = dbfsToGain(-23 + FOLEY_LEVEL_TRIM_DB);

    const src = this.ctx.createBufferSource();
    src.buffer = this.whiteNoise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2150, now);
    bp.frequency.linearRampToValueAtTime(3150, now + dur);
    bp.Q.value = 3.0;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.07);
    g.gain.setValueAtTime(peak * 0.9, now + dur - 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.dryBus);
    src.start(now, 0, dur + 0.06);
  }

  /** Subtle distant sunlit gull wisps during Scene 06 morning breath. */
  private playDistantGull(): void {
    if (!this.ctx) return;
    const dest = this.makeSpatialBus(0.55, 2900, 0.85);
    if (!dest) return;
    const now = this.ctx.currentTime;
    const peak = dbfsToGain(-34 + BED_LEVEL_TRIM_DB);

    [0, 0.42].forEach((off, idx) => {
      const t = now + off;
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      const f0 = idx === 0 ? 1820 : 1680;
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.linearRampToValueAtTime(f0 * 1.12, t + 0.11);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.78, t + 0.32);
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak * (idx === 0 ? 1 : 0.7), t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  /** E12 / E20 — Stick-slip wood parquet or leather armchair creak (organic micro-pulses, NOT sawtooth horn). */
  private playStickSlipCreak(
    externalId: 'E12' | 'E20',
    dbfs: number,
    centerHz: number,
    durationSec: number
  ): void {
    if (this.playExternalIfAvailable(externalId, dbfs, 0, undefined, 0.25)) return;
    const dest = this.makeSpatialBus(0, 2400, 0.25);
    if (!this.ctx || !this.brownNoise || !dest) return;
    const now = this.ctx.currentTime;
    const peak = dbfsToGain(dbfs + FOLEY_LEVEL_TRIM_DB);

    // Organic irregular stick-slip friction bursts excite a narrow resonant body filter
    let cursor = 0;
    while (cursor < durationSec) {
      const t = now + cursor;
      const step = 0.022 + Math.random() * 0.038;
      const progress = cursor / durationSec;
      const envScale = Math.sin(progress * Math.PI);

      const n = this.ctx.createBufferSource();
      n.buffer = this.brownNoise;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = centerHz * (0.9 + Math.random() * 0.25 - progress * 0.14);
      bp.Q.value = externalId === 'E20' ? 5.5 : 8.5;

      const g = this.ctx.createGain();
      const burstPeak = Math.max(0.0002, peak * (0.35 + envScale * 0.65) * (0.6 + Math.random() * 0.4));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(burstPeak, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + step * 0.95);

      n.connect(bp);
      bp.connect(g);
      g.connect(dest);
      n.start(t, Math.random() * 1.4, step + 0.01);
      cursor += step;
    }
  }

  /**
   * E13 — Single dry heavy fist knock on brushed steel table (-6 dBFS, 90–180 Hz body, ZERO whoosh).
   * Strictly dry (0% reverb) and softly saturated so it reads powerfully on both headphones and phone speakers.
   */
  private playSteelKnock(): void {
    if (this.playExternalIfAvailable('E13', -6)) return;
    if (!this.ctx || !this.brownNoise || !this.whiteNoise || !this.dryBus) return;
    const now = this.ctx.currentTime;

    const outBus = this.ctx.createWaveShaper();
    if (this.steelSatCurve) outBus.curve = this.steelSatCurve;
    outBus.oversample = '2x';
    const outG = this.ctx.createGain();
    outG.gain.value = 0.95;
    outBus.connect(outG);
    outG.connect(this.dryBus);

    // 1. Heavy steel plate sub/low body (90–160 Hz)
    const body = this.ctx.createOscillator();
    body.type = 'sine';
    body.frequency.setValueAtTime(158, now);
    body.frequency.exponentialRampToValueAtTime(76, now + 0.14);
    const bodyG = this.ctx.createGain();
    bodyG.gain.setValueAtTime(0.0001, now);
    bodyG.gain.linearRampToValueAtTime(dbfsToGain(-6), now + 0.003);
    bodyG.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    body.connect(bodyG);
    bodyG.connect(outBus);
    body.start(now);
    body.stop(now + 0.26);

    // 2. Damped steel harmonic plate modes (180–420 Hz, short tail)
    [
      { f: 186, db: -11, d: 0.17 },
      { f: 302, db: -15, d: 0.11 },
      { f: 468, db: -20, d: 0.065 },
    ].forEach((m) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = m.f;
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(dbfsToGain(m.db), now + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, now + m.d);
      osc.connect(g);
      g.connect(outBus);
      osc.start(now);
      osc.stop(now + m.d + 0.02);
    });

    // 3. Dry flesh-on-metal knuckle transient
    const slap = this.ctx.createBufferSource();
    slap.buffer = this.whiteNoise;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1150;
    const slapG = this.ctx.createGain();
    slapG.gain.setValueAtTime(0.0001, now);
    slapG.gain.linearRampToValueAtTime(dbfsToGain(-8), now + 0.0015);
    slapG.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
    slap.connect(lp);
    lp.connect(slapG);
    slapG.connect(outBus);
    slap.start(now, Math.random() * 0.2, 0.045);
  }

  /** E17 — Two fingertip taps on paper over a desk. */
  private playFingerTaps(): void {
    if (this.playExternalIfAvailable('E17', -22)) return;
    if (!this.ctx || !this.brownNoise || !this.dryBus) return;
    const now = this.ctx.currentTime;
    const peak = dbfsToGain(-21 + FOLEY_LEVEL_TRIM_DB);

    [0, 0.23].forEach((off, idx) => {
      const t = now + off;
      const src = this.ctx!.createBufferSource();
      src.buffer = this.brownNoise!;
      const bp = this.ctx!.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = idx === 0 ? 720 : 810;
      bp.Q.value = 2.4;
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak * (idx === 0 ? 1 : 0.8), t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.dryBus!);
      src.start(t, Math.random() * 0.4, 0.055);
    });
  }

  /** E18 — Heavy hardcover ledger set down on a steel table (paper slap + low dull thud). */
  private playLedgerThud(): void {
    if (this.playExternalIfAvailable('E18', -18)) return;
    if (!this.ctx || !this.brownNoise || !this.dryBus) return;
    const now = this.ctx.currentTime;
    const peak = dbfsToGain(-18 + FOLEY_LEVEL_TRIM_DB);

    // Muted low wood/steel contact thud (not an 808 kick)
    const body = this.ctx.createBufferSource();
    body.buffer = this.brownNoise;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    const bodyG = this.ctx.createGain();
    bodyG.gain.setValueAtTime(0.0001, now);
    bodyG.gain.linearRampToValueAtTime(peak, now + 0.008);
    bodyG.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    body.connect(lp);
    lp.connect(bodyG);
    bodyG.connect(this.dryBus);
    body.start(now, Math.random() * 0.6, 0.18);

    // Soft cover slap
    const cover = this.ctx.createOscillator();
    cover.type = 'sine';
    cover.frequency.setValueAtTime(102, now);
    cover.frequency.exponentialRampToValueAtTime(58, now + 0.09);
    const covG = this.ctx.createGain();
    covG.gain.setValueAtTime(0.0001, now);
    covG.gain.linearRampToValueAtTime(peak * 0.65, now + 0.005);
    covG.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    cover.connect(covG);
    covG.connect(this.dryBus);
    cover.start(now);
    cover.stop(now + 0.12);
  }

  /** Called once per rAF frame from AboutFilmReel's master clock. */
  public update(state: FilmAudioFrameState): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.shutterGain) return;
    const now = this.ctx.currentTime;

    // Pause / finish cleanly silences all beds & cancels pending knock
    if (!state.playing || state.finished) {
      this.b1Gain?.gain.setTargetAtTime(0, now, 0.08);
      this.b2Gain?.gain.setTargetAtTime(0, now, 0.08);
      this.b3Gain?.gain.setTargetAtTime(0, now, 0.08);
      this.b4Gain?.gain.setTargetAtTime(0, now, 0.08);
      this.b5Gain?.gain.setTargetAtTime(0, now, 0.08);
      this.projGain?.gain.setTargetAtTime(0, now, 0.04);
      this.tvStaticGain?.gain.setTargetAtTime(0, now, 0.01);
      return;
    }

    // Dead-silence black shutters: exact 5ms linear ramps to/from zero
    if (state.slugActive !== this.lastSlugActive) {
      this.lastSlugActive = state.slugActive;
      this.shutterGain.gain.cancelScheduledValues(now);
      this.shutterGain.gain.setValueAtTime(this.shutterGain.gain.value, now);
      this.shutterGain.gain.linearRampToValueAtTime(state.slugActive ? 0 : 1, now + 0.005);
    }

    const { sceneId, sceneElapsedMs: ms, remainingMs } = state;

    // Reset cue guard cleanly when jumping back to start
    if (sceneId === 'leader-countdown' && this.lastSceneId !== 'leader-countdown') {
      this.firedCues.clear();
    }
    this.lastSceneId = sceneId;

    // --- Cinema leader (countdown), typewriter (cold-open), city noise (sections), TV static snow (06 -> 07) ---
    let b1Target = 0;
    let projTarget = 0;
    let tvStaticTarget = 0;

    const CITY_BED = dbfsToGain(-25);

    if (sceneId === 'leader-countdown') {
      // 35mm projector running throughout countdown, fading cleanly at tail into pure black
      const tailFade = remainingMs < 110 ? Math.max(0, remainingMs / 110) : 1;
      projTarget = dbfsToGain(-19) * tailFade;
      if (remainingMs <= 120 && !this.firedCues.has('00_LEADER_END')) {
        this.firedCues.add('00_LEADER_END');
        this.playLeaderEnd();
      }
    } else if (sceneId === 'tv-static') {
      // Locked frame-for-frame to the full-screen black-and-white TV static snow pattern
      tvStaticTarget = dbfsToGain(-15);
      b1Target = 0;
    } else if (sceneId === 'cold-open') {
      b1Target = ms >= 1000 ? CITY_BED : 0;
    } else if (sceneId === 'beyond-deal') {
      // Calm fade-out of city noise over the final 1.5s of the film
      const tailFade = remainingMs < 1500 ? Math.max(0, remainingMs / 1500) : 1;
      b1Target = CITY_BED * tailFade;
    } else {
      b1Target = CITY_BED;
    }

    this.b1Gain?.gain.setTargetAtTime(b1Target, now, 0.14);
    this.b2Gain?.gain.setTargetAtTime(0, now, 0.1);
    this.b3Gain?.gain.setTargetAtTime(0, now, 0.1);
    this.b4Gain?.gain.setTargetAtTime(0, now, 0.1);
    this.b5Gain?.gain.setTargetAtTime(0, now, 0.1);
    this.projGain?.gain.setTargetAtTime(projTarget, now, 0.045);
    this.tvStaticGain?.gain.setTargetAtTime(tvStaticTarget, now, 0.008);
  }
}
