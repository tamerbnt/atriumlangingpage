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
  private limiter: DynamicsCompressorNode | null = null;
  private whiteNoise: AudioBuffer | null = null;
  private projGain: GainNode | null = null;
  private projActive = false;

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

      this.limiter = this.ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -8;
      this.limiter.knee.value = 6;
      this.limiter.ratio.value = 6;
      this.limiter.attack.value = 0.002;
      this.limiter.release.value = 0.12;

      this.limiter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.whiteNoise = createWhiteNoiseBuffer(this.ctx, 1.5);
      this.initProjectorBed();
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
    this.lastPulseStep = -1;
    this.setProjectorActive(false);
  }

  public dispose(): void {
    this.firedCues.clear();
    this.lastPulseStep = -1;
    this.projActive = false;
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
    }
    this.ctx = null;
    this.masterGain = null;
    this.limiter = null;
    this.whiteNoise = null;
    this.projGain = null;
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

  /** Old CRT static burst + 44ms chassis power-collapse snap leaving clean silence. */
  public playTvCollapse(): void {
    if (!this.ready() || !this.ctx || !this.limiter || !this.whiteNoise) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const snow = ctx.createBufferSource();
    snow.buffer = this.whiteNoise;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 620;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(4800, now);
    lp.frequency.exponentialRampToValueAtTime(1400, now + 0.28);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(dbfsToGain(-15), now + 0.015);
    g.gain.setValueAtTime(dbfsToGain(-16.5), now + 0.22);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.30);
    snow.connect(hp);
    hp.connect(lp);
    lp.connect(g);
    g.connect(this.limiter);
    snow.start(now, 0, 0.33);

    const snapAt = now + 0.26;
    const pop = ctx.createOscillator();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(185, snapAt);
    pop.frequency.exponentialRampToValueAtTime(46, snapAt + 0.038);
    const popG = ctx.createGain();
    popG.gain.setValueAtTime(0.0001, snapAt);
    popG.gain.linearRampToValueAtTime(dbfsToGain(-11.5), snapAt + 0.0015);
    popG.gain.exponentialRampToValueAtTime(0.0001, snapAt + 0.044);
    pop.connect(popG);
    popG.connect(this.limiter);
    pop.start(snapAt);
    pop.stop(snapAt + 0.05);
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
   * during Part B's fast daylight cuts. Drops straight to zero silence otherwise.
   */
  public updatePulse(active: boolean, elapsedMs: number): void {
    if (!active) {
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

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isDownbeat ? 96 : 74, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 140;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(dbfsToGain(isDownbeat ? -16.5 : -21), now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.limiter);
    osc.start(now);
    osc.stop(now + 0.19);
  }
}
