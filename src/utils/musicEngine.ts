// Studio-Quality Web Audio API Nusantara Pop-Gamelan Music Sequencer
// Menggunakan Lookahead Audio Clock Scheduler, Master Compressor, Stereo Delay,
// Angklung Shimmer, Marimba/Bonang Harmonics, Groovy Bassline, dan Perkusi Kendang + Hi-Hat.

export type MusicTheme = 'lobby' | 'battle';

class NusantaraMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private delaySend: DelayNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private schedulerTimer: number | null = null;
  private nextNoteTime: number = 0;
  private currentStep: number = 0;

  private theme: MusicTheme = 'lobby';
  private urgent: boolean = false;
  private enabled: boolean = true;
  private unlocked: boolean = false;

  // 64 langkah (4 bar x 16 sixteenth-notes) agar melodi terasa luas, hidup, dan tidak cepat membosankan
  private readonly TOTAL_STEPS = 64;

  // Frekuensi nada Pelog & Pentatonis Nusantara (Hz)
  private readonly N = {
    D2: 73.42,
    F2: 87.31,
    G2: 98.0,
    A2: 110.0,
    Bb2: 116.54,
    C3: 130.81,
    D3: 146.83,
    F3: 174.61,
    G3: 196.0,
    A3: 220.0,
    Bb3: 233.08,
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.0,
    A4: 440.0,
    Bb4: 466.16,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
    G5: 783.99,
    A5: 880.0,
    Bb5: 932.33,
  };

  // Tema LOBBY: Nusantara Adventure Groove (ceria, hangat, penuh rasa ingin tahu)
  private readonly LOBBY_LEAD: Array<number | null> = [
    // Bar 1 (D minor pentatonic / Pelog)
    587.33, null, 698.46, null, 880.0, null, 698.46, 587.33,
    440.0, null, 587.33, null, 698.46, null, null, null,
    // Bar 2 (Bb major warmth)
    466.16, null, 587.33, null, 698.46, null, 932.33, null,
    880.0, null, 698.46, null, 587.33, null, null, null,
    // Bar 3 (G minor playful bounce)
    783.99, null, 698.46, 587.33, 466.16, null, 587.33, null,
    698.46, null, 587.33, null, 440.0, null, 349.23, null,
    // Bar 4 (A7 turnaround)
    440.0, null, 523.25, null, 587.33, null, 698.46, 880.0,
    659.25, null, 587.33, null, 440.0, null, null, null,
  ];

  private readonly LOBBY_BASS: Array<number | null> = [
    146.83, null, null, 146.83, null, null, 220.0, null, 146.83, null, null, null, 220.0, null, 130.81, null,
    116.54, null, null, 116.54, null, null, 174.61, null, 116.54, null, null, null, 174.61, null, 130.81, null,
    98.0, null, null, 98.0, null, null, 146.83, null, 98.0, null, null, null, 174.61, null, 146.83, null,
    110.0, null, null, 110.0, null, null, 164.81, null, 110.0, null, 130.81, null, 146.83, null, null, null,
  ];

  // Tema BATTLE: Festival Tarik Tambang (enerjik, sinkopasi gamelan + bas nge-groove)
  private readonly BATTLE_LEAD: Array<number | null> = [
    // Bar 1: Hook utama enerjik
    587.33, null, 587.33, 698.46, 880.0, null, 698.46, 587.33,
    440.0, 587.33, null, 698.46, 587.33, null, 440.0, null,
    // Bar 2: Jawaban melodi naik
    466.16, null, 587.33, 698.46, 932.33, null, 880.0, 698.46,
    587.33, null, 698.46, null, 880.0, null, 698.46, null,
    // Bar 3: Call & response Saron-Bonang
    783.99, null, 880.0, 783.99, 698.46, null, 587.33, null,
    466.16, 587.33, 698.46, null, 880.0, null, 698.46, 587.33,
    // Bar 4: Klimaks turnaround menuju Gong!
    659.25, null, 698.46, null, 880.0, null, 1046.5, null,
    880.0, 698.46, 587.33, 440.0, 587.33, null, 880.0, null,
  ];

  private readonly BATTLE_BASS: Array<number | null> = [
    146.83, null, 146.83, null, null, 146.83, 220.0, null, 146.83, null, 146.83, null, 220.0, null, 130.81, null,
    116.54, null, 116.54, null, null, 116.54, 174.61, null, 116.54, null, 174.61, null, 130.81, null, 146.83, null,
    98.0, null, 98.0, null, null, 98.0, 146.83, null, 116.54, null, 174.61, null, 146.83, null, 130.81, null,
    110.0, null, 110.0, null, 130.81, null, 146.83, null, 164.81, null, 146.83, null, 110.0, null, 130.81, null,
  ];

  // Akord Angklung shimmer tiap awal bar (0, 16, 32, 48)
  private readonly CHORDS: Record<number, number[]> = {
    0: [293.66, 349.23, 440.0], // Dm
    16: [233.08, 293.66, 349.23], // Bb
    32: [196.0, 233.08, 293.66], // Gm
    48: [220.0, 261.63, 329.63], // Am
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Master compressor agar suara padat, seimbang, dan tidak pecah
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(4, ctx.currentTime);
      compressor.attack.setValueAtTime(0.005, ctx.currentTime);
      compressor.release.setValueAtTime(0.18, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.setValueAtTime(this.enabled ? 0.42 : 0.0001, ctx.currentTime);
      master.connect(compressor);
      compressor.connect(ctx.destination);
      this.masterGain = master;

      // Dry bus
      const dry = ctx.createGain();
      dry.gain.setValueAtTime(0.88, ctx.currentTime);
      dry.connect(master);
      this.dryBus = dry;

      // Warm rhythmic delay bus (efek gema studio Nusantara)
      const delay = ctx.createDelay(1.0);
      delay.delayTime.setValueAtTime(0.24, ctx.currentTime);
      const feedback = ctx.createGain();
      feedback.gain.setValueAtTime(0.28, ctx.currentTime);
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.setValueAtTime(2200, ctx.currentTime);

      const wetGain = ctx.createGain();
      wetGain.gain.setValueAtTime(0.32, ctx.currentTime);

      delay.connect(delayFilter);
      delayFilter.connect(feedback);
      feedback.connect(delay);
      delayFilter.connect(wetGain);
      wetGain.connect(master);

      this.delaySend = delay;

      // Pre-build noise buffer untuk hi-hat / shaker / kendang snap
      const len = Math.floor(ctx.sampleRate * 0.25);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlockAndStart() {
    this.unlocked = true;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.enabled && this.schedulerTimer === null) {
      this.startLoop();
    }
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(enabled ? 0.42 : 0.0001, ctx.currentTime, 0.06);
    }
    if (!enabled) {
      this.stopLoop();
    } else if (this.unlocked) {
      this.startLoop();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setTheme(theme: MusicTheme, urgent: boolean = false) {
    const changed = this.theme !== theme || this.urgent !== urgent;
    this.theme = theme;
    this.urgent = urgent;
    if (changed && this.enabled && this.unlocked && this.schedulerTimer === null) {
      this.startLoop();
    }
  }

  /** Saron / Bonang Marimba Pluck yang kaya harmonik + sentuhan gema */
  private scheduleGamelanPluck(time: number, freq: number, duration: number, vol: number) {
    const ctx = this.ctx;
    const dry = this.dryBus;
    const wet = this.delaySend;
    if (!ctx || !dry || !wet) return;

    // Nada utama (triangle) + overtone harmonik (sine 2x) + ombak halus (1.004x)
    const oscMain = ctx.createOscillator();
    const oscOmbak = ctx.createOscillator();
    const oscHarm = ctx.createOscillator();
    const gain = ctx.createGain();

    oscMain.type = 'triangle';
    oscMain.frequency.setValueAtTime(freq, time);

    oscOmbak.type = 'sine';
    oscOmbak.frequency.setValueAtTime(freq * 1.0045, time);

    oscHarm.type = 'sine';
    oscHarm.frequency.setValueAtTime(freq * 2.0, time);

    const gMain = ctx.createGain();
    gMain.gain.setValueAtTime(0.65, time);
    const gOmbak = ctx.createGain();
    gOmbak.gain.setValueAtTime(0.45, time);
    const gHarm = ctx.createGain();
    gHarm.gain.setValueAtTime(0.18, time);

    oscMain.connect(gMain).connect(gain);
    oscOmbak.connect(gOmbak).connect(gain);
    oscHarm.connect(gHarm).connect(gain);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(vol, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    gain.connect(dry);
    gain.connect(wet);

    oscMain.start(time);
    oscOmbak.start(time);
    oscHarm.start(time);

    oscMain.stop(time + duration + 0.03);
    oscOmbak.stop(time + duration + 0.03);
    oscHarm.stop(time + duration + 0.03);
  }

  /** Angklung Shimmer Chord (getaran bambu khas Nusantara) */
  private scheduleAngklungChord(time: number, notes: number[], vol: number) {
    notes.forEach((freq, idx) => {
      // 2 pukulan cepat bergantian untuk rasa getaran bambu
      this.scheduleGamelanPluck(time + idx * 0.028, freq * 2, 0.36, vol);
      this.scheduleGamelanPluck(time + idx * 0.028 + 0.085, freq * 2, 0.28, vol * 0.55);
    });
  }

  /** Bassline Groovy (warm filtered sawtooth + sub sine) */
  private scheduleGroovyBass(time: number, freq: number, duration: number, vol: number) {
    const ctx = this.ctx;
    const dry = this.dryBus;
    if (!ctx || !dry) return;

    const oscSub = ctx.createOscillator();
    const oscWarm = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    oscSub.type = 'sine';
    oscSub.frequency.setValueAtTime(freq, time);

    oscWarm.type = 'sawtooth';
    oscWarm.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(540, time);
    filter.frequency.exponentialRampToValueAtTime(190, time + duration);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(vol, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    oscSub.connect(filter);
    oscWarm.connect(filter);
    filter.connect(gain);
    gain.connect(dry);

    oscSub.start(time);
    oscWarm.start(time);
    oscSub.stop(time + duration + 0.03);
    oscWarm.stop(time + duration + 0.03);
  }

  /** Perkusi Kendang & Shaker/Hi-Hat agar irama terasa hidup */
  private schedulePercussion(time: number, kind: 'kick' | 'tak' | 'hat' | 'gong') {
    const ctx = this.ctx;
    const dry = this.dryBus;
    if (!ctx || !dry) return;

    if (kind === 'gong') {
      const gOsc = ctx.createOscillator();
      const g2 = ctx.createOscillator();
      const gain = ctx.createGain();
      gOsc.type = 'sine';
      gOsc.frequency.setValueAtTime(73.42, time);
      g2.type = 'triangle';
      g2.frequency.setValueAtTime(110.0, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.24, time + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 2.1);

      gOsc.connect(gain);
      g2.connect(gain);
      gain.connect(dry);
      gOsc.start(time);
      g2.start(time);
      gOsc.stop(time + 2.2);
      g2.stop(time + 2.2);
      return;
    }

    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, time);
      osc.frequency.exponentialRampToValueAtTime(48, time + 0.14);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.28, time + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.17);

      osc.connect(gain);
      gain.connect(dry);
      osc.start(time);
      osc.stop(time + 0.19);
      return;
    }

    if (kind === 'tak') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, time);
      osc.frequency.exponentialRampToValueAtTime(185, time + 0.06);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.14, time + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.08);

      osc.connect(gain);
      gain.connect(dry);
      osc.start(time);
      osc.stop(time + 0.09);
      return;
    }

    if (kind === 'hat' && this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(6500, time);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.055, time + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

      src.connect(hp).connect(gain).connect(dry);
      src.start(time);
      src.stop(time + 0.055);
    }
  }

  private scheduleStep(step: number, time: number) {
    const isLobby = this.theme === 'lobby';
    const leadArr = isLobby ? this.LOBBY_LEAD : this.BATTLE_LEAD;
    const bassArr = isLobby ? this.LOBBY_BASS : this.BATTLE_BASS;

    const lead = leadArr[step];
    const bass = bassArr[step];

    if (lead) {
      this.scheduleGamelanPluck(time, lead, isLobby ? 0.42 : 0.28, isLobby ? 0.13 : 0.15);
    }
    if (bass) {
      this.scheduleGroovyBass(time, bass, isLobby ? 0.34 : 0.24, isLobby ? 0.18 : 0.22);
    }

    // Angklung shimmer chord tiap pergantian bar
    if (step in this.CHORDS) {
      this.scheduleAngklungChord(time, this.CHORDS[step], isLobby ? 0.055 : 0.065);
    }

    if (isLobby) {
      // Groove santai tapi ceria
      if (step % 8 === 0) this.schedulePercussion(time, 'kick');
      if (step % 8 === 4) this.schedulePercussion(time, 'tak');
      if (step % 2 === 0) this.schedulePercussion(time, 'hat');
    } else {
      // Battle Festival Groove
      if (step === 0) this.schedulePercussion(time, 'gong');
      if (step % 4 === 0) this.schedulePercussion(time, 'kick');
      if (step % 8 === 4 || (this.urgent && step % 4 === 2)) {
        this.schedulePercussion(time, 'tak');
      }
      if (step % 2 === 1 || this.urgent) {
        this.schedulePercussion(time, 'hat');
      }
    }
  }

  private schedulerTick = () => {
    const ctx = this.ctx;
    if (!ctx || !this.enabled) return;

    const bpm =
      this.theme === 'lobby' ? 106 : this.urgent ? 148 : 130;
    const secondsPer16th = 60 / bpm / 4;
    const scheduleAheadTime = 0.14;

    while (this.nextNoteTime < ctx.currentTime + scheduleAheadTime) {
      this.scheduleStep(this.currentStep, this.nextNoteTime);
      this.nextNoteTime += secondsPer16th;
      this.currentStep = (this.currentStep + 1) % this.TOTAL_STEPS;
    }
  };

  private startLoop() {
    this.stopLoop();
    if (!this.enabled || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.nextNoteTime = ctx.currentTime + 0.05;
    this.schedulerTimer = window.setInterval(this.schedulerTick, 25);
  }

  public stopLoop() {
    if (this.schedulerTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }
}

export const musicEngine = new NusantaraMusicEngine();
