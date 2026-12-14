// Web Audio API Synthesizer untuk efek suara animasi NUSA-ART
// Mencakup: Gamelan Pelog/Slendro (harmonik logam), Kendang, Ketuk, Gesekan Tali Tambang, Gong Agung, dan Astra AI

class SoundEffectsEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private pulseTimer: number | null = null;
  private pulseStep: number = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMatchPulse();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType = 'sine',
    peakGain: number = 0.16
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  /** Harmonik logam khas bilah Gamelan (Saron / Bonang / Kenong) dengan efek ombak halus */
  private playGamelanMetallic(freq: number, startTime: number, duration: number, peakGain: number = 0.14) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Nada dasar + shimmer detuned (ombak gamelan) + overtone logam 2.75x
    this.playTone(freq, startTime, duration, 'triangle', peakGain);
    this.playTone(freq * 1.006, startTime, duration * 0.9, 'sine', peakGain * 0.55);
    this.playTone(freq * 2.756, startTime, duration * 0.35, 'sine', peakGain * 0.22);
  }

  /** Efek suara gesekan tali tambang (filtered white-noise burst) */
  private playRopeFrictionNoise(startTime: number, duration: number, sweepUp: boolean, peakGain: number = 0.13) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.8, startTime);
    filter.frequency.setValueAtTime(sweepUp ? 320 : 900, startTime);
    filter.frequency.exponentialRampToValueAtTime(sweepUp ? 1150 : 240, startTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(startTime);
    noise.stop(startTime + duration + 0.02);
  }

  /** Hentakan Kendang Nusantara (low-mid punch) */
  private playKendangHit(startTime: number, pitch: 'tak' | 'dung', peakGain: number = 0.18) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = pitch === 'dung' ? 'sine' : 'triangle';

    if (pitch === 'dung') {
      osc.frequency.setValueAtTime(145, startTime);
      osc.frequency.exponentialRampToValueAtTime(58, startTime + 0.16);
    } else {
      osc.frequency.setValueAtTime(360, startTime);
      osc.frequency.exponentialRampToValueAtTime(175, startTime + 0.08);
    }

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + (pitch === 'dung' ? 0.2 : 0.1));

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.22);
  }

  /** Bunyi klik antarmuka ala bilah saron */
  public playClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playGamelanMetallic(784, ctx.currentTime, 0.1, 0.08);
  }

  /** Hitung mundur 3-2-1-TARIK dengan pukulan kendang & peluit pembuka */
  public playCountdownTick(finalGo: boolean = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (finalGo) {
      // Peluit pertandingan + akord pelog + pukulan kendang mantap
      this.playKendangHit(now, 'dung', 0.22);
      this.playGamelanMetallic(587.33, now, 0.35, 0.16);
      this.playGamelanMetallic(880.0, now + 0.05, 0.4, 0.16);
      this.playGamelanMetallic(1174.66, now + 0.1, 0.5, 0.14);
      this.playRopeFrictionNoise(now + 0.04, 0.18, true, 0.1);
    } else {
      this.playKendangHit(now, 'tak', 0.16);
      this.playGamelanMetallic(523.25, now, 0.15, 0.12);
    }
  }

  /**
   * Efek suara animasi saat jawaban BENAR & tarikan tali tambang:
   * Menggabungkan gesekan tali tambang, hentakan kendang, dan tangga nada Gamelan Pelog
   * yang makin megah sesuai kombo (1/5 s.d. 4/5 Match Point).
   */
  public playRopePull(streak: number = 1) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Gesekan tali tambang + hentakan kaki/kendang
    this.playRopeFrictionNoise(now, 0.24, true, streak >= 3 ? 0.17 : 0.12);
    this.playKendangHit(now, 'dung', 0.2);
    this.playKendangHit(now + 0.07, 'tak', 0.12);

    // 2. Melodi Gamelan Pelog naik
    const pelogScale =
      streak >= 4
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : streak >= 3
          ? [523.25, 659.25, 783.99, 1046.5]
          : streak === 2
            ? [523.25, 659.25, 880.0]
            : [523.25, 659.25, 783.99];

    pelogScale.forEach((freq, idx) => {
      this.playGamelanMetallic(freq, now + idx * 0.048, 0.28, 0.13);
    });

    // 3. Resonansi Kenong / Gong Kempul pada Kombo 3x+ atau Match Point 4/5
    if (streak >= 3) {
      this.playTone(146.83, now + 0.06, 0.75, 'sine', 0.2);
      this.playTone(220.0, now + 0.06, 0.55, 'triangle', 0.1);
    }

    // 4. Sinyal tegangan tinggi khusus Match Point (4/5 berturut-turut)
    if (streak === 4) {
      this.playGamelanMetallic(1567.98, now + 0.22, 0.45, 0.12);
    }
  }

  /** Efek suara animasi saat jawaban SALAH (tali selip + kendang rendah) */
  public playWrongStumble() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    this.playRopeFrictionNoise(now, 0.22, false, 0.11);
    this.playKendangHit(now, 'dung', 0.16);
    this.playTone(220, now, 0.16, 'triangle', 0.12);
    this.playTone(155.56, now + 0.09, 0.22, 'sawtooth', 0.08);
  }

  /** Ketukan kentongan halus untuk 10 detik terakhir pertandingan */
  public playTensionTick(urgent: boolean = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(urgent ? 980 : 760, now, 0.055, 'triangle', urgent ? 0.1 : 0.06);
  }

  /** Fanfare kemenangan Nusantara (Gong Agung + Rangkaian Nada Gamelan) */
  public playVictoryFanfare() {
    this.stopMatchPulse();
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const melody = [392.0, 523.25, 587.33, 659.25, 783.99, 1046.5, 1318.51];
    melody.forEach((freq, i) => {
      this.playGamelanMetallic(freq, now + i * 0.085, 0.55, 0.16);
    });

    // Pukulan kendang kemenangan + Gong Agung beresonansi dalam
    this.playKendangHit(now, 'dung', 0.24);
    this.playKendangHit(now + 0.14, 'tak', 0.16);
    this.playKendangHit(now + 0.28, 'dung', 0.24);

    this.playTone(98.0, now + 0.16, 1.6, 'sine', 0.28);
    this.playTone(146.83, now + 0.16, 1.3, 'triangle', 0.14);
    this.playTone(196.0, now + 0.16, 1.1, 'sine', 0.12);
  }

  /** Bunyi khas saat mengaktifkan Astra AI Mentor */
  public playAstraChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    this.playGamelanMetallic(587.33, now, 0.22, 0.1);
    this.playGamelanMetallic(880.0, now + 0.07, 0.28, 0.12);
    this.playGamelanMetallic(1174.66, now + 0.14, 0.38, 0.11);
  }

  /** Ritme pengiring kendang & ketuk halus selama pertandingan berlangsung */
  public startMatchPulse(fastMode: boolean = false) {
    if (this.muted || typeof window === 'undefined') return;
    this.stopMatchPulse();

    const intervalMs = fastMode ? 360 : 500;
    this.pulseStep = 0;

    this.pulseTimer = window.setInterval(() => {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const step = this.pulseStep % 4;

      if (step === 0) {
        this.playKendangHit(now, 'dung', 0.065);
      } else if (step === 2) {
        this.playKendangHit(now, 'tak', 0.045);
      } else {
        this.playTone(step === 1 ? 523.25 : 659.25, now, 0.09, 'sine', 0.025);
      }
      this.pulseStep += 1;
    }, intervalMs);
  }

  public stopMatchPulse() {
    if (this.pulseTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.pulseTimer);
      this.pulseTimer = null;
    }
  }
}

export const soundFX = new SoundEffectsEngine();
