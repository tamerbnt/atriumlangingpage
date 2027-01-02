/**
 * Atrium Who We Are — Clean Montage Foley & Sub-Pulse Engine.
 *
 * Zero continuous brown/pink noise beds — real recorded audio comes straight from
 * each curated video clip, framed by deliberate digital silence (mirroring the
 * reference videos' dynamic silence gaps). Procedural Web Audio handles strictly
 * the surgical transient cues and the restrained Part B low-passed heartbeat pulse.
 */

function dbfsToGain(dbfs: number): number {
  return Math.pow(10, dbfs / 20);
}

function createWhiteNoiseBuffer(ctx: AudioContext, seconds = 1.5): AudioBuffer {
  const sr = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sr * seconds));
  const buf = ctx.createBuffer(1, length, sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

export class FilmAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private hushGain: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private whiteNoise: AudioBuffer | null = null;
  private projGain: GainNode | null = null;
  private projActive = false;
  private memBedGain: GainNode | null = null;
  private memBedActive = false;
  private stressGain: GainNode | null = null;
  private stressOsc: OscillatorNode | null = null;
  private steamGain: GainNode | null = null;
  private steamFilter: BiquadFilterNode | null = null;
  private stressNextBeatAt = 0;
  private stressStep = 0;
  private hushTimeoutId: number | null = null;
  private activeOneShotNodes: Array<AudioScheduledSourceNode> = [];
  private sfxBuffers: Partial<Record<'lock' | 'buzz' | 'phonedrop' | 'espresso', AudioBuffer>> = {};
  private sfxLoadingStarted = false;
  private voBuffers = new Map<string, AudioBuffer>();
  private voLoading = new Set<string>();
  private voSource: AudioBufferSourceNode | null = null;
  private voActiveBeatId: string | null = null;
  private voEnabled = true;

  private muted = false;
  private lastPulseStep = -1;
  private firedCues = new Set<string>();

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
    this.masterGain.gain.setTargetAtTime(next ? 0 : 1, now, 0.02);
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

      this.hushGain = this.ctx.createGain();
      this.hushGain.gain.value = 1;

      this.limiter = this.ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -8;
      this.limiter.knee.value = 6;
      this.limiter.ratio.value = 6;
      this.limiter.attack.value = 0.002;
      this.limiter.release.value = 0.12;

      this.limiter.connect(this.hushGain);
      this.hushGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.whiteNoise = createWhiteNoiseBuffer(this.ctx, 1.5);
      this.initProjectorBed();
      this.initMemorialBed();
      this.initStressBed();
      void this.preloadSfxBuffers();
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

  private async preloadSfxBuffers(): Promise<void> {
    if (this.sfxLoadingStarted || !this.ctx || typeof fetch === 'undefined') return;
    this.sfxLoadingStarted = true;
    const entries: Array<['lock' | 'buzz' | 'phonedrop' | 'espresso', string]> = [
      ['lock', '/film/sfx/sfx_lock.mp3'],
      ['buzz', '/film/sfx/sfx_buzz.mp3'],
      ['phonedrop', '/film/sfx/sfx_phonedrop.mp3'],
      ['espresso', '/film/sfx/sfx_espresso.mp3'],
    ];
    await Promise.all(
      entries.map(async ([key, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok || !this.ctx) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          const decoded = await this.ctx.decodeAudioData(arr);
          this.sfxBuffers[key] = decoded;
        } catch {
          // Graceful fallback to procedural transients if sample fetch fails
        }
      })
    );
  }

  private stopScheduledOneShots(): void {
    if (this.hushTimeoutId !== null) {
      window.clearTimeout(this.hushTimeoutId);
      this.hushTimeoutId = null;
    }
    for (const node of this.activeOneShotNodes) {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeOneShotNodes = [];
    if (this.ctx && this.hushGain) {
      const now = this.ctx.currentTime;
      this.hushGain.gain.cancelScheduledValues(now);
      this.hushGain.gain.setTargetAtTime(1, now, 0.025);
    }
  }

  public resetTimeline(): void {
    this.firedCues.clear();
    this.lastPulseStep = -1;
    this.stressNextBeatAt = 0;
    this.stressStep = 0;
    this.stopScheduledOneShots();
    this.stopVo();
    this.setProjectorActive(false);
    this.setMemorialBedActive(false);
    this.updateStressRiser(false, 0);
  }

  public dispose(): void {
    this.firedCues.clear();
    this.lastPulseStep = -1;
    this.projActive = false;
    this.memBedActive = false;
    this.stressNextBeatAt = 0;
    this.stopScheduledOneShots();
    this.stopVo();
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
    }
    this.ctx = null;
    this.masterGain = null;
    this.hushGain = null;
    this.limiter = null;
    this.whiteNoise = null;
    this.projGain = null;
    this.memBedGain = null;
    this.stressGain = null;
    this.stressOsc = null;
    this.steamGain = null;
    this.steamFilter = null;
    this.sfxBuffers = {};
    this.voBuffers.clear();
    this.voLoading.clear();
    this.sfxLoadingStarted = false;
  }

  private initProjectorBed(): void {
    if (!this.ctx || !this.limiter || !this.whiteNoise || this.projGain) return;
    const ctx = this.ctx;
    this.projGain = ctx.createGain();
    this.projGain.gain.value = 0;

    // 24fps mechanical shutter/sprocket flutter
    const flutterNoise = ctx.createBufferSource();
    flutterNoise.buffer = this.whiteNoise;
    flutterNoise.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 115;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 820;
    const flutterGain = ctx.createGain();
    flutterGain.gain.value = 0.5;

    const shutterLfo = ctx.createOscillator();
    shutterLfo.type = 'square';
    shutterLfo.frequency.value = 24;
    const lfoSmooth = ctx.createBiquadFilter();
    lfoSmooth.type = 'lowpass';
    lfoSmooth.frequency.value = 52;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.42;
    shutterLfo.connect(lfoSmooth);
    lfoSmooth.connect(lfoDepth);
    lfoDepth.connect(flutterGain.gain);

    flutterNoise.connect(hp);
    hp.connect(lp);
    lp.connect(flutterGain);
    flutterGain.connect(this.projGain);

    // Faint warm booth motor hum (100 Hz / 200 Hz)
    [
      { freq: 100, gain: 0.085 },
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

    this.projGain.connect(this.limiter);
    flutterNoise.start();
    shutterLfo.start();
  }

  /** Low, taut Part A tension sub-drone that ramps smoothly under stress beats and drops dead silent on the bridge. */
  private initStressBed(): void {
    if (!this.ctx || !this.limiter || this.stressGain) return;
    const ctx = this.ctx;
    this.stressGain = ctx.createGain();
    this.stressGain.gain.value = 0;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 50;
    this.stressOsc = osc;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 96;
    lp.Q.value = 2.4;

    osc.connect(lp);
    lp.connect(this.stressGain);
    this.stressGain.connect(this.limiter);
    osc.start();

    // Pressurized Italian espresso steam bed (band-passed noise rising only in Part II stress)
    if (this.whiteNoise) {
      this.steamGain = ctx.createGain();
      this.steamGain.gain.value = 0;

      const steamSrc = ctx.createBufferSource();
      steamSrc.buffer = this.whiteNoise;
      steamSrc.loop = true;

      const steamBp = ctx.createBiquadFilter();
      steamBp.type = 'bandpass';
      steamBp.frequency.value = 1150;
      steamBp.Q.value = 1.1;
      this.steamFilter = steamBp;

      steamSrc.connect(steamBp);
      steamBp.connect(this.steamGain);
      this.steamGain.connect(this.limiter);
      steamSrc.start();
    }
  }

  /** Countdown-only 35mm projector bed — ramps immediately to dead silence once the film starts. */
  public setProjectorActive(active: boolean): void {
    if (this.projActive === active) return;
    this.projActive = active;
    if (!this.ctx || !this.projGain) return;
    const now = this.ctx.currentTime;
    const target = active && !this.muted ? dbfsToGain(-21.5) : 0;
    this.projGain.gain.cancelScheduledValues(now);
    this.projGain.gain.setTargetAtTime(target, now, active ? 0.06 : 0.035);
  }

  /** Warm, whisper-quiet Super-8 room tone & magnetic tape hiss exclusively under P2A Memorial. */
  private initMemorialBed(): void {
    if (!this.ctx || !this.limiter || !this.whiteNoise || this.memBedGain) return;
    const ctx = this.ctx;
    this.memBedGain = ctx.createGain();
    this.memBedGain.gain.value = 0;

    // Soft filtered analog tape hiss (zero harshness, pure warm presence)
    const hiss = ctx.createBufferSource();
    hiss.buffer = this.whiteNoise;
    hiss.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 180;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1150;
    const hissG = ctx.createGain();
    hissG.gain.value = 0.28;
    hiss.connect(hp);
    hp.connect(lp);
    lp.connect(hissG);
    hissG.connect(this.memBedGain);

    // Subtle warm 18fps home-movie projector whisper (gentle low hum + faint pulse)
    const hum = ctx.createOscillator();
    hum.type = 'sine';
    hum.frequency.value = 82;
    const humG = ctx.createGain();
    humG.gain.value = 0.14;
    const pulseLfo = ctx.createOscillator();
    pulseLfo.type = 'sine';
    pulseLfo.frequency.value = 18;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.05;
    pulseLfo.connect(lfoDepth);
    lfoDepth.connect(humG.gain);
    hum.connect(humG);
    humG.connect(this.memBedGain);

    this.memBedGain.connect(this.limiter);
    hiss.start();
    hum.start();
    pulseLfo.start();
  }

  public setMemorialBedActive(active: boolean): void {
    if (this.memBedActive === active) return;
    this.memBedActive = active;
    if (!this.ctx || !this.memBedGain) return;
    const now = this.ctx.currentTime;
    const target = active && !this.muted ? dbfsToGain(-27.5) : 0;
    this.memBedGain.gain.cancelScheduledValues(now);
    this.memBedGain.gain.setTargetAtTime(target, now, active ? 0.14 : 0.045);
  }

  /** Authentic Academy leader 1000 Hz optical pop + mechanical gate relay click. */
  public playLeaderTick(digit: number): void {
    if (!this.ready() || !this.ctx || !this.limiter || !this.whiteNoise) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const beep = ctx.createOscillator();
    beep.type = 'sine';
    beep.frequency.value = digit === 3 ? 980 : 1000;
    const harm = ctx.createOscillator();
    harm.type = 'sine';
    harm.frequency.value = beep.frequency.value * 2;
    const harmG = ctx.createGain();
    harmG.gain.value = 0.08;

    const env = ctx.createGain();
    const peak = dbfsToGain(digit === 1 ? -14.5 : -16.5);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.0025);
    env.gain.setValueAtTime(peak, now + 0.048);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);

    beep.connect(env);
    harm.connect(harmG);
    harmG.connect(env);
    env.connect(this.limiter);
    beep.start(now);
    harm.start(now);
    beep.stop(now + 0.075);
    harm.stop(now + 0.075);

    const click = ctx.createBufferSource();
    click.buffer = this.whiteNoise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1350;
    bp.Q.value = 2.6;
    const cG = ctx.createGain();
    cG.gain.setValueAtTime(0.0001, now);
    cG.gain.linearRampToValueAtTime(dbfsToGain(-18), now + 0.0015);
    cG.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
    click.connect(bp);
    bp.connect(cG);
    cG.connect(this.limiter);
    click.start(now, Math.random() * 0.3, 0.032);
  }

  /** Crisp mechanical film-leader end relay clunk onto the opening shot. */
  public playLeaderEnd(): void {
    if (!this.ready() || !this.ctx || !this.limiter) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const clunk = ctx.createOscillator();
    clunk.type = 'triangle';
    clunk.frequency.setValueAtTime(165, now);
    clunk.frequency.exponentialRampToValueAtTime(64, now + 0.07);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(dbfsToGain(-16.5), now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    clunk.connect(g);
    g.connect(this.limiter);
    clunk.start(now);
    clunk.stop(now + 0.1);
  }

  private ready(): boolean {
    return (
      this.ctx !== null &&
      this.ctx.state === 'running' &&
      !this.muted &&
      this.limiter !== null &&
      this.whiteNoise !== null
    );
  }

  public fireOnce(key: string, fn: () => void): void {
    if (this.firedCues.has(key)) return;
    this.firedCues.add(key);
    fn();
  }

  /** Crisp vintage mechanical key tick for cold-open typing. */
  public playKeyTick(): void {
    if (!this.ready() || !this.ctx || !this.limiter || !this.whiteNoise) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.whiteNoise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850 + Math.random() * 900;
    bp.Q.value = 2.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(dbfsToGain(-19), now + 0.0012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.limiter);
    src.start(now, Math.random() * 0.6, 0.024);
  }

  /** Tight 16mm shutter flash click for rapid burst cuts. */
  public playShutterClick(): void {
    if (!this.ready() || !this.ctx || !this.limiter || !this.whiteNoise) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.whiteNoise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1280 + Math.random() * 480;
    bp.Q.value = 1.9;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(dbfsToGain(-16), now + 0.0015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.limiter);
    src.start(now, Math.random() * 0.5, 0.04);

    const body = this.ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(160, now);
    body.frequency.exponentialRampToValueAtTime(64, now + 0.028);
    const bg = this.ctx.createGain();
    bg.gain.setValueAtTime(0.0001, now);
    bg.gain.linearRampToValueAtTime(dbfsToGain(-21), now + 0.002);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.034);
    body.connect(bg);
    bg.connect(this.limiter);
    body.start(now);
    body.stop(now + 0.04);
  }


  /** Dry felt-tip black marker aggressively crossing out `l'urgence`. */
  public playMarkerSlash(): void {
    if (!this.ready() || !this.ctx || !this.limiter || !this.whiteNoise) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const strokes = [
      { off: 0.0, dur: 0.14, freq: 1450 },
      { off: 0.18, dur: 0.12, freq: 1850 },
      { off: 0.34, dur: 0.15, freq: 1320 },
    ];
    strokes.forEach((st) => {
      const t = now + st.off;
      const src = ctx.createBufferSource();
      src.buffer = this.whiteNoise!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(st.freq, t);
      bp.frequency.linearRampToValueAtTime(st.freq * 0.72, t + st.dur);
      bp.Q.value = 1.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(dbfsToGain(-16), t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + st.dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.limiter!);
      src.start(t, Math.random() * 0.5, st.dur + 0.02);
    });
  }

  /** Short warm celluloid film-burn transient. */
  public playBurnWhoosh(): void {
    if (!this.ready() || !this.ctx || !this.limiter || !this.whiteNoise) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoise;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    lp.frequency.exponentialRampToValueAtTime(1900, now + 0.11);
    lp.frequency.exponentialRampToValueAtTime(260, now + 0.28);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(dbfsToGain(-17), now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.30);
    src.connect(lp);
    lp.connect(g);
    g.connect(this.limiter);
    src.start(now, Math.random() * 0.4, 0.32);
  }

  /** Subtle optical film-dust click during scratch leader bridge. */
  public playLeaderScratch(): void {
    if (!this.ready() || !this.ctx || !this.limiter || !this.whiteNoise) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [0, 0.14, 0.32, 0.55].forEach((off) => {
      const t = now + off;
      const src = ctx.createBufferSource();
      src.buffer = this.whiteNoise!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2600 + Math.random() * 1400;
      bp.Q.value = 3.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(dbfsToGain(-23), t + 0.001);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.015);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.limiter!);
      src.start(t, Math.random() * 0.6, 0.02);
    });
  }

  /** Soft, floating orbital breath chord opening the Space Crossing after the dead-stop silence. */
  public playSpaceBreath(): void {
    if (!this.ready() || !this.ctx || !this.limiter) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    [130.81, 196.0, 261.63].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(240, now);
      lp.frequency.exponentialRampToValueAtTime(520, now + 1.4);
      lp.frequency.exponentialRampToValueAtTime(220, now + 4.1);

      const g = ctx.createGain();
      const peak = dbfsToGain(idx === 0 ? -22 : idx === 1 ? -25.5 : -29.5);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 1.1);
      g.gain.setValueAtTime(peak * 0.85, now + 2.4);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.25);

      osc.connect(lp);
      lp.connect(g);
      g.connect(this.limiter!);
      osc.start(now);
      osc.stop(now + 4.35);
    });
  }

  /** Restrained low-end cinema impact hit for headline slams (`DE TRAVERS`, `VIVANT.`). */
  public playImpact(strength: 'soft' | 'hard'): void {
    if (!this.ready() || !this.ctx || !this.limiter) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const startF = strength === 'hard' ? 105 : 88;
    const endF = strength === 'hard' ? 36 : 42;
    const dur = strength === 'hard' ? 0.34 : 0.22;
    const db = strength === 'hard' ? -11 : -16;

    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(dbfsToGain(db), now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.04);

    osc.connect(g);
    g.connect(this.limiter);
    osc.start(now);
    osc.stop(now + dur + 0.06);
  }

  /**
   * Warm low-passed heartbeat/sub pulse (~112 BPM, strictly <= 140 Hz) ONLY active
   * during Part B's driving daylight cuts. Supports gentle ducking via volumeScale
   * so tender moments breathe cleanly, and drops straight to zero silence otherwise.
   */
  public updatePulse(active: boolean, elapsedMs: number, volumeScale = 1): void {
    if (!active || volumeScale <= 0.01) {
      this.lastPulseStep = -1;
      return;
    }
    if (!this.ready() || !this.ctx || !this.limiter) return;

    const beatMs = 536; // ~112 BPM driving editorial momentum
    const step = Math.floor(elapsedMs / beatMs);
    if (step === this.lastPulseStep || step < 0) return;
    this.lastPulseStep = step;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const isDownbeat = step % 2 === 0;
    const scale = Math.max(0.05, Math.min(1, volumeScale));

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isDownbeat ? 96 : 74, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 140;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(
      dbfsToGain(isDownbeat ? -16.5 : -21) * scale,
      now + 0.006
    );
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.limiter);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  private playSfxSample(
    key: 'lock' | 'buzz' | 'phonedrop' | 'espresso',
    db: number,
    playbackRate = 1.0
  ): void {
    if (!this.ready() || !this.ctx || !this.limiter) return;
    const buf = this.sfxBuffers[key];
    if (!buf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = playbackRate;
    const g = this.ctx.createGain();
    g.gain.value = dbfsToGain(db);
    src.connect(g);
    g.connect(this.limiter);
    src.start(now);
  }

  /**
   * Accelerating Part II diegetic sound loop: layers real extracted samples
   * (padlock key clack, phone table buzz, phone drop, espresso pour/hiss) with
   * a pressurized espresso steam swell and taut sub-drone/heartbeat accelerating
   * from ~74 BPM to ~154 BPM. Pass suppressHeartbeat=true when a clip carries
   * its own real recorded heartbeat (a13-ceiling-3am). Drops to dead silence
   * instantly on the dead-stop black cut before Space.
   */
  public updateStressRiser(active: boolean, progress01: number, suppressHeartbeat = false): void {
    const p = Math.max(0, Math.min(1, progress01));
    if (this.stressGain && this.ctx) {
      const now = this.ctx.currentTime;
      const target = active && !this.muted ? dbfsToGain(-34 + p * 15) : 0;
      this.stressGain.gain.cancelScheduledValues(now);
      this.stressGain.gain.setTargetAtTime(target, now, active ? 0.28 : 0.012);
      if (this.stressOsc && active) {
        this.stressOsc.frequency.setTargetAtTime(48 + p * 22, now, 0.22);
      }
    }

    if (this.steamGain && this.steamFilter && this.ctx) {
      const now = this.ctx.currentTime;
      // Espresso steam pressure creeps in after 25% of Part II and peaks right before the dead stop
      const steamAmt = Math.max(0, (p - 0.22) / 0.78);
      const targetSteam =
        active && !this.muted && steamAmt > 0 ? dbfsToGain(-38 + steamAmt * 17) : 0;
      this.steamGain.gain.cancelScheduledValues(now);
      this.steamGain.gain.setTargetAtTime(targetSteam, now, active ? 0.22 : 0.012);
      if (active) {
        this.steamFilter.frequency.setTargetAtTime(1150 + steamAmt * 2900, now, 0.24);
      }
    }

    if (!active) {
      this.stressNextBeatAt = 0;
      this.stressStep = 0;
      return;
    }
    if (suppressHeartbeat) {
      // Leave n_ceiling_3am's real recorded heartbeat completely un-crowded
      this.stressNextBeatAt = 0;
      return;
    }
    if (!this.ready() || !this.ctx || !this.limiter) return;

    const nowMs = performance.now();
    if (this.stressNextBeatAt === 0) {
      this.stressNextBeatAt = nowMs;
    }
    if (nowMs < this.stressNextBeatAt) return;

    // Accelerates relentlessly from ~74 BPM (810ms) to ~154 BPM (390ms)
    const intervalMs = 810 - p * 420;
    this.stressNextBeatAt = nowMs + intervalMs;

    const step = this.stressStep % 4;
    this.stressStep += 1;

    // Real diegetic 4-step rhythmic loop (intensifies as Part II closes in)
    if (step === 0) {
      this.playSfxSample('lock', -20 + p * 8, 0.96 + p * 0.14);
    } else if (step === 1) {
      this.playSfxSample('espresso', -21 + p * 8.5, 1.0 + p * 0.16);
      if (p > 0.62) this.playSfxSample('lock', -25 + p * 6, 1.12);
    } else if (step === 2) {
      this.playSfxSample('buzz', -23 + p * 8, 0.98 + p * 0.1);
    } else {
      this.playSfxSample('phonedrop', -21 + p * 7.5, 1.0 + p * 0.1);
      if (p > 0.5) this.playSfxSample('espresso', -25 + p * 6, 1.18);
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const fireThump = (offsetSec: number, startF: number, db: number) => {
      const t = now + offsetSec;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startF, t);
      osc.frequency.exponentialRampToValueAtTime(38, t + 0.12);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(dbfsToGain(db), t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      osc.connect(g);
      g.connect(this.limiter!);
      osc.start(t);
      osc.stop(t + 0.17);
    };

    // Sub heartbeat underneath the diegetic clacks & hiss
    const baseDb = -25 + p * 10;
    fireThump(0, 80 + p * 14, baseDb);
    if (p > 0.25) {
      fireThump(Math.max(0.11, 0.155 - p * 0.035), 64 + p * 10, baseDb - 5);
    }
  }

  /** Dry tactile film-gate slap/click locked to each S22–S26 layer entry (-15 to -18 dB feel). */
  public playStackSlap(layerIdx: number): void {
    if (!this.ready() || !this.ctx || !this.limiter || !this.whiteNoise) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 980 + layerIdx * 240;
    bp.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(dbfsToGain(-15.5 + layerIdx * 0.4), now + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.limiter);
    src.start(now, Math.random() * 0.5, 0.065);

    const punch = ctx.createOscillator();
    punch.type = 'triangle';
    punch.frequency.setValueAtTime(145 + layerIdx * 12, now);
    punch.frequency.exponentialRampToValueAtTime(48, now + 0.065);
    const pg = ctx.createGain();
    pg.gain.setValueAtTime(0.0001, now);
    pg.gain.linearRampToValueAtTime(dbfsToGain(-14.5), now + 0.0025);
    pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    punch.connect(pg);
    pg.connect(this.limiter);
    punch.start(now);
    punch.stop(now + 0.095);
  }

  /** Warm low-passed cinematic swell blooming into S27 (`It's` espresso reset) right after the 200ms silence drop. */
  public playResetSwell(): void {
    if (!this.ready() || !this.ctx || !this.limiter) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const freqs = [98, 147];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(180, now);
      lp.frequency.exponentialRampToValueAtTime(420, now + 0.85);
      lp.frequency.exponentialRampToValueAtTime(160, now + 1.95);

      const g = ctx.createGain();
      const peak = dbfsToGain(idx === 0 ? -15.5 : -22.5);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.28);
      g.gain.setValueAtTime(peak * 0.9, now + 1.15);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.02);

      osc.connect(lp);
      lp.connect(g);
      g.connect(this.limiter!);
      osc.start(now);
      osc.stop(now + 2.08);
    });
  }

  /** Crisp real key-turn + subtle shop-door bell harmonic for the 0.5s J-cut launching `Joy.` right after `Should it?`. */
  public playDoorOpenChime(): void {
    if (!this.ready() || !this.ctx || !this.limiter) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const lockBuf = this.sfxBuffers.lock;
    if (lockBuf) {
      const src = ctx.createBufferSource();
      src.buffer = lockBuf;
      const g = ctx.createGain();
      g.gain.setValueAtTime(dbfsToGain(-11), now);
      src.connect(g);
      g.connect(this.limiter);
      src.start(now, 0, Math.min(lockBuf.duration, 0.45));
    }

    // Subtle warm brass shop-door chime harmonic entering cleanly 120ms after the lock click
    [1046.5, 1568].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.12);
      const g = ctx.createGain();
      const peak = dbfsToGain(idx === 0 ? -19 : -27);
      g.gain.setValueAtTime(0.0001, now + 0.12);
      g.gain.linearRampToValueAtTime(peak, now + 0.135);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);
      osc.connect(g);
      g.connect(this.limiter!);
      osc.start(now + 0.12);
      osc.stop(now + 0.96);
    });
  }

  /** Close, punchy phone-buzz sting breaking the P4 Pass 2 rhythm before snapping into Pass 3. */
  public playBuzzSting(): void {
    if (!this.ready() || !this.ctx || !this.limiter) return;
    this.playSfxSample('buzz', -4, 1.04);
  }

  /** Intimate Super-8 splice/gate click as each P2A memory print lands into the stack. */
  public playMemorialGateTick(layerIdx: number): void {
    if (!this.ready() || !this.ctx || !this.limiter || !this.whiteNoise) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const idx = Math.max(0, Math.min(4, layerIdx));

    // Dry paper/celluloid micro-snap (warmer and softer than the harsh P4 shutter click)
    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1120 + idx * 145;
    bp.Q.value = 2.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(dbfsToGain(-18.5 + idx * 0.45), now + 0.0018);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.limiter);
    src.start(now, Math.random() * 0.5, 0.045);

    // Subtle wooden projector-gate body thump
    const body = ctx.createOscillator();
    body.type = 'sine';
    body.frequency.setValueAtTime(118 + idx * 8, now);
    body.frequency.exponentialRampToValueAtTime(48, now + 0.052);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.0001, now);
    bg.gain.linearRampToValueAtTime(dbfsToGain(-19.5 + idx * 0.5), now + 0.0025);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
    body.connect(bg);
    bg.connect(this.limiter);
    body.start(now);
    body.stop(now + 0.075);
  }

  /** Cold metal key/padlock J-cut creeping under the final tail of P2A L4 right before P2 pre-dawn lock. */
  public playColdLockJCut(): void {
    if (!this.ready() || !this.ctx || !this.limiter) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const lockBuf = this.sfxBuffers.lock;
    if (lockBuf) {
      const src = ctx.createBufferSource();
      src.buffer = lockBuf;
      src.playbackRate.value = 0.94;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 260;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(dbfsToGain(-12.5), now + 0.03);
      g.gain.setValueAtTime(dbfsToGain(-12.5), now + Math.min(lockBuf.duration, 0.34));
      g.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(lockBuf.duration, 0.52));
      src.connect(hp);
      hp.connect(g);
      g.connect(this.limiter);
      src.start(now, 0, Math.min(lockBuf.duration, 0.55));
      return;
    }
    // Clean metallic transient fallback if sample buffer isn't decoded yet
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.045);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(dbfsToGain(-18), now + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    osc.connect(g);
    g.connect(this.limiter);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  // ── Final Shot Bible Dynamic Cues ────────────────────────────────────────

  /** Tracks scheduled source nodes so resetTimeline()/dispose() stops long swells cleanly. */
  private trackOneShot(node: AudioScheduledSourceNode): void {
    this.activeOneShotNodes.push(node);
    node.onended = () => {
      const idx = this.activeOneShotNodes.indexOf(node);
      if (idx >= 0) this.activeOneShotNodes.splice(idx, 1);
    };
  }

  /**
   * 0.30s dynamic hush dip (-38 dB) on the SFX/bed bus right before key impacts
   * (23.8s EVERYTHING, 35.1s thermal-rage, 46.3s heart thump, 64.5s steady eyes).
   * Never touches masterGain mute state or the close-mic VO stream.
   */
  public playHush(durationSec = 0.3): void {
    if (!this.ready() || !this.ctx || !this.hushGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = Math.max(0.08, durationSec);
    this.hushGain.gain.cancelScheduledValues(now);
    this.hushGain.gain.setTargetAtTime(dbfsToGain(-38), now, 0.018);
    if (this.hushTimeoutId !== null) window.clearTimeout(this.hushTimeoutId);
    this.hushTimeoutId = window.setTimeout(() => {
      this.hushTimeoutId = null;
      if (!this.ctx || !this.hushGain) return;
      this.hushGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.hushGain.gain.setTargetAtTime(1, this.ctx.currentTime, 0.035);
    }, Math.round(dur * 1000));
  }

  /** Super-8 camera latch click -> short sprocketed whir -> firm gate lock synced to 000 -> 365. */
  public playCameraLoad(): void {
    if (!this.ready() || !this.ctx || !this.limiter || !this.whiteNoise) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Initial brass latch click
    const latch = ctx.createBufferSource();
    latch.buffer = this.whiteNoise;
    const lBp = ctx.createBiquadFilter();
    lBp.type = 'bandpass';
    lBp.frequency.value = 1650;
    lBp.Q.value = 2.8;
    const lGain = ctx.createGain();
    lGain.gain.setValueAtTime(0.0001, now);
    lGain.gain.linearRampToValueAtTime(dbfsToGain(-13.5), now + 0.002);
    lGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    latch.connect(lBp);
    lBp.connect(lGain);
    lGain.connect(this.limiter);
    latch.start(now, 0.1, 0.055);
    this.trackOneShot(latch);

    // 2. Short sprocketed whir across the counter roll (~1.9s)
    const whir = ctx.createBufferSource();
    whir.buffer = this.whiteNoise;
    whir.loop = true;
    const wBp = ctx.createBiquadFilter();
    wBp.type = 'bandpass';
    wBp.frequency.setValueAtTime(420, now + 0.06);
    wBp.frequency.linearRampToValueAtTime(760, now + 1.5);
    wBp.frequency.linearRampToValueAtTime(320, now + 2.02);
    wBp.Q.value = 2.1;

    const wGain = ctx.createGain();
    wGain.gain.setValueAtTime(0.0001, now + 0.06);
    wGain.gain.linearRampToValueAtTime(dbfsToGain(-21.5), now + 0.18);
    wGain.gain.setValueAtTime(dbfsToGain(-20), now + 1.65);
    wGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.04);

    const sprock = ctx.createOscillator();
    sprock.type = 'square';
    sprock.frequency.setValueAtTime(14, now + 0.06);
    sprock.frequency.linearRampToValueAtTime(24, now + 1.5);
    const spLp = ctx.createBiquadFilter();
    spLp.type = 'lowpass';
    spLp.frequency.value = 45;
    const spDepth = ctx.createGain();
    spDepth.gain.value = 0.032;
    sprock.connect(spLp);
    spLp.connect(spDepth);
    spDepth.connect(wGain.gain);

    whir.connect(wBp);
    wBp.connect(wGain);
    wGain.connect(this.limiter);
    whir.start(now + 0.06);
    whir.stop(now + 2.08);
    sprock.start(now + 0.06);
    sprock.stop(now + 2.08);
    this.trackOneShot(whir);
    this.trackOneShot(sprock);

    // 3. Firm gate lock clack at 365 (~2.02s)
    const tLock = now + 2.02;
    const lockOsc = ctx.createOscillator();
    lockOsc.type = 'triangle';
    lockOsc.frequency.setValueAtTime(210, tLock);
    lockOsc.frequency.exponentialRampToValueAtTime(58, tLock + 0.06);
    const lockG = ctx.createGain();
    lockG.gain.setValueAtTime(0.0001, tLock);
    lockG.gain.linearRampToValueAtTime(dbfsToGain(-12.5), tLock + 0.002);
    lockG.gain.exponentialRampToValueAtTime(0.0001, tLock + 0.085);
    lockOsc.connect(lockG);
    lockG.connect(this.limiter);
    lockOsc.start(tLock);
    lockOsc.stop(tLock + 0.095);
    this.trackOneShot(lockOsc);
  }

  /** Soft filtered rain hiss creeping in early as a J-cut before `p4-storm` (26.3s). */
  public playRainJCut(): void {
    if (!this.ready() || !this.ctx || !this.limiter || !this.whiteNoise) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoise;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(920, now);
    bp.frequency.linearRampToValueAtTime(1480, now + 0.9);
    bp.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(dbfsToGain(-23), now + 0.55);
    g.gain.setValueAtTime(dbfsToGain(-22), now + 1.8);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.9);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.limiter);
    src.start(now);
    src.stop(now + 2.95);
    this.trackOneShot(src);
  }

  /** Soft tactile parchment slide + subtle low tension string bed synced to the #F5F2EC `control` card (33.1s). */
  public playPaperSlide(): void {
    if (!this.ready() || !this.ctx || !this.limiter || !this.whiteNoise) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoise;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.exponentialRampToValueAtTime(720, now + 1.45);
    bp.Q.value = 1.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(dbfsToGain(-26), now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.limiter);
    src.start(now);
    src.stop(now + 1.56);
    this.trackOneShot(src);

    // Subtle low tension string underneath while `control` slips off the page (-24 -> -34 dB)
    const strOsc = ctx.createOscillator();
    strOsc.type = 'triangle';
    strOsc.frequency.setValueAtTime(110, now);
    strOsc.frequency.linearRampToValueAtTime(103.8, now + 1.9);
    const strLp = ctx.createBiquadFilter();
    strLp.type = 'lowpass';
    strLp.frequency.value = 340;
    const strG = ctx.createGain();
    strG.gain.setValueAtTime(0.0001, now);
    strG.gain.linearRampToValueAtTime(dbfsToGain(-24.5), now + 0.22);
    strG.gain.exponentialRampToValueAtTime(dbfsToGain(-38), now + 1.85);
    strG.gain.linearRampToValueAtTime(0.0001, now + 1.98);
    strOsc.connect(strLp);
    strLp.connect(strG);
    strG.connect(this.limiter);
    strOsc.start(now);
    strOsc.stop(now + 2.02);
    this.trackOneShot(strOsc);
  }

  /**
   * -13 dB sub-bass thump + low-pass EQ sweep (~1000Hz -> 220Hz) driving
   * `STILL AWAKE x4` on `b22_heart.mp4` (46.3s–47.5s).
   */
  public playLowPassHeart(durationSec = 1.2): void {
    if (!this.ready() || !this.ctx || !this.limiter) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1000, now);
    lp.frequency.exponentialRampToValueAtTime(220, now + Math.max(0.4, durationSec));
    lp.Q.value = 1.4;
    lp.connect(this.limiter);

    const beats = [0, 0.24, 0.56, 0.80];
    beats.forEach((off, i) => {
      const t = now + off;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i % 2 === 0 ? 112 : 84, t);
      osc.frequency.exponentialRampToValueAtTime(34, t + 0.22);
      const g = ctx.createGain();
      const db = i === 0 ? -11.5 : i % 2 === 0 ? -13 : -16.5;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(dbfsToGain(db), t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      osc.connect(g);
      g.connect(lp);
      osc.start(t);
      osc.stop(t + 0.28);
      this.trackOneShot(osc);
    });
  }

  /** 1.5s warm analog bass/guitar riser (-33 -> -15.8 dB) from 51.3s into 52.8s. */
  public playBassRiser(durationSec = 1.5): void {
    if (!this.ready() || !this.ctx || !this.limiter) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = Math.max(0.6, durationSec);

    [82.41, 123.47, 164.81].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(160, now);
      lp.frequency.exponentialRampToValueAtTime(680, now + dur);

      const g = ctx.createGain();
      const startG = dbfsToGain(-33 - idx * 3);
      const endG = dbfsToGain(-15.8 - idx * 3.5);
      g.gain.setValueAtTime(startG, now);
      g.gain.exponentialRampToValueAtTime(endG, now + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.08);

      osc.connect(lp);
      lp.connect(g);
      g.connect(this.limiter!);
      osc.start(now);
      osc.stop(now + dur + 0.1);
      this.trackOneShot(osc);
    });
  }

  /** 0.15s inhale dip -> crisp full-spectrum percussion snap returning on `p7-wall` (66.9s). */
  public playSnapGroove(): void {
    if (!this.ready() || !this.ctx || !this.limiter || !this.whiteNoise) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Crisp rim/snare transient
    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoise;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1400;
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.linearRampToValueAtTime(dbfsToGain(-14), now + 0.002);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    src.connect(hp);
    hp.connect(sg);
    sg.connect(this.limiter);
    src.start(now, 0.2, 0.12);
    this.trackOneShot(src);

    // Warm kick body underneath
    const kick = ctx.createOscillator();
    kick.type = 'sine';
    kick.frequency.setValueAtTime(128, now);
    kick.frequency.exponentialRampToValueAtTime(46, now + 0.14);
    const kg = ctx.createGain();
    kg.gain.setValueAtTime(0.0001, now);
    kg.gain.linearRampToValueAtTime(dbfsToGain(-11.5), now + 0.004);
    kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    kick.connect(kg);
    kg.connect(this.limiter);
    kick.start(now);
    kick.stop(now + 0.22);
    this.trackOneShot(kick);
  }

  /** One fading warm chord (-20 -> -50 dB -> silence) underneath Part 8 (75.8s). */
  public playEndingChord(durationSec = 9.4): void {
    if (!this.ready() || !this.ctx || !this.limiter) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = Math.max(2, durationSec);

    [110.0, 164.81, 220.0, 277.18].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(520, now);
      lp.frequency.exponentialRampToValueAtTime(190, now + dur);

      const g = ctx.createGain();
      const peak = dbfsToGain(-20 - idx * 3.5);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.35);
      g.gain.exponentialRampToValueAtTime(dbfsToGain(-50), now + dur * 0.92);
      g.gain.linearRampToValueAtTime(0.0001, now + dur);

      osc.connect(lp);
      lp.connect(g);
      g.connect(this.limiter!);
      osc.start(now);
      osc.stop(now + dur + 0.05);
      this.trackOneShot(osc);
    });
  }

  // ── English (UK) Narrator Voiceover Playback ─────────────────────────────

  public setVoEnabled(enabled: boolean): void {
    this.voEnabled = enabled;
    if (!enabled) this.stopVo();
  }

  public hasVoBuffer(beatId: string): boolean {
    return this.voBuffers.has(beatId);
  }

  public async loadVoClip(beatId: string, url: string, force = false): Promise<boolean> {
    if (!this.ctx || typeof fetch === 'undefined') return false;
    if (!force && this.voBuffers.has(beatId)) return true;
    if (this.voLoading.has(beatId)) return false;
    this.voLoading.add(beatId);
    try {
      const cacheBust = force ? `?t=${Date.now()}` : '';
      const res = await fetch(`${url}${cacheBust}`);
      if (!res.ok || !this.ctx) return false;
      const arr = await res.arrayBuffer();
      if (!this.ctx) return false;
      const decoded = await this.ctx.decodeAudioData(arr);
      this.voBuffers.set(beatId, decoded);
      return true;
    } catch {
      return false;
    } finally {
      this.voLoading.delete(beatId);
    }
  }

  public preloadVoClips(beatIds: ReadonlyArray<string>): void {
    if (!this.ctx) return;
    for (const beatId of beatIds) {
      if (!this.voBuffers.has(beatId) && !this.voLoading.has(beatId)) {
        void this.loadVoClip(beatId, `/film/vo/en/${encodeURIComponent(beatId)}.wav`);
      }
    }
  }

  public stopVo(): void {
    if (this.voSource) {
      const src = this.voSource;
      this.voSource = null;
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already-stopped source nodes
      }
    }
    this.voActiveBeatId = null;
  }

  public playVoClip(beatId: string, offsetSec = 0, gainDb = -1): boolean {
    if (!this.voEnabled || !this.ready() || !this.ctx || !this.masterGain) return false;
    const buf = this.voBuffers.get(beatId);
    if (!buf) return false;
    if (offsetSec >= buf.duration - 0.04) return false;

    if (this.voActiveBeatId === beatId && this.voSource) return true;
    this.stopVo();

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const g = ctx.createGain();
    const targetGain = dbfsToGain(gainDb);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(targetGain, now + 0.018);

    // Subtle close-mic warmth bypassing the aggressive SFX limiter.
    src.connect(g);
    g.connect(this.masterGain);

    src.onended = () => {
      if (this.voSource === src) {
        this.voSource = null;
        this.voActiveBeatId = null;
      }
      try {
        g.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    };

    const safeOffset = Math.max(0, Math.min(buf.duration - 0.04, offsetSec));
    src.start(now, safeOffset);
    this.voSource = src;
    this.voActiveBeatId = beatId;
    return true;
  }
}
