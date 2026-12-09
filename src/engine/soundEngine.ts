import { ElementType } from '../data/gameTypes';

export type MusicZoneMode = 'villa' | 'hunt';

// Helper MIDI -> Hz conversion
function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 1-minute (60s) Villa Brisa harmonic loop:
// 16 bars at 96 BPM -> 1 bar = 4 beats = 2.5s -> 16 bars = 40s? Wait:
// 24 bars at 96 BPM (625ms/beat, 2.5s/bar) = 60.0s exact!
// Or 160 eighth-note steps * 375ms = 60,000ms = 60.0s exact!
const VILLA_STEP_MS = 375;
const VILLA_TOTAL_STEPS = 160; // 160 * 0.375s = 60.0s exact

// 4-section harmonic progression (each chord lasts 8 eighth-notes = 3.0s; 20 chords = 60.0s)
const VILLA_CHORDS: number[][] = [
  // Section A (gentle sunrise arrival: C - G/B - Am - Fmaj7)
  [60, 64, 67, 71],
  [59, 62, 67, 71],
  [57, 60, 64, 69],
  [53, 60, 64, 69],
  // Section A' (C - Em - Dm7 - Gsus4/G)
  [60, 64, 67, 72],
  [52, 59, 64, 67],
  [50, 57, 60, 65],
  [55, 60, 62, 67],
  // Section B (bright breeze bridge: Fmaj7 - G6 - Em7 - Am7)
  [53, 57, 60, 64],
  [55, 59, 62, 64],
  [52, 55, 59, 62],
  [57, 60, 64, 67],
  // Section B' (Dm9 - G13 - Cmaj7 - Am9)
  [50, 57, 60, 64],
  [55, 59, 62, 69],
  [60, 64, 67, 71],
  [57, 60, 64, 71],
  // Section C (warm nostalgic coda: Fmaj7 - Fm6 - C/G - G7sus4)
  [53, 57, 60, 64],
  [53, 56, 60, 62],
  [55, 60, 64, 67],
  [55, 60, 62, 65],
];

// Gentle singing melody notes (MIDI, 0 = rest) across 160 steps (8 steps per chord)
const VILLA_MELODY: number[] = [
  // Cmaj7
  76, 0, 79, 0, 76, 74, 72, 0,
  // G/B
  74, 0, 79, 0, 76, 0, 74, 0,
  // Am
  72, 0, 76, 79, 81, 0, 79, 0,
  // Fmaj7
  76, 0, 74, 72, 69, 0, 72, 0,
  // C
  76, 0, 79, 84, 83, 0, 79, 0,
  // Em
  76, 0, 74, 71, 72, 0, 74, 0,
  // Dm7
  77, 0, 76, 74, 72, 0, 69, 0,
  // Gsus4
  74, 0, 76, 74, 72, 74, 79, 0,
  // Fmaj7
  81, 0, 79, 76, 72, 0, 74, 76,
  // G6
  79, 0, 76, 74, 71, 0, 74, 0,
  // Em7
  79, 0, 76, 74, 72, 0, 71, 0,
  // Am7
  72, 0, 76, 79, 76, 0, 72, 0,
  // Dm9
  74, 0, 76, 77, 81, 0, 79, 0,
  // G13
  79, 0, 77, 76, 74, 0, 72, 0,
  // Cmaj7
  76, 0, 79, 83, 84, 0, 79, 0,
  // Am9
  76, 0, 74, 72, 71, 0, 69, 0,
  // Fmaj7
  77, 0, 76, 74, 72, 0, 74, 76,
  // Fm6
  77, 0, 75, 74, 72, 0, 74, 0,
  // C/G
  76, 0, 79, 0, 84, 0, 79, 0,
  // G7sus4
  74, 0, 76, 74, 72, 0, 71, 0,
];

// 1-minute (60s) Active Hunt loop:
// 240 sixteenth/eighth-ish pulse steps * 250ms = 60,000ms = 60.0s exact (120 BPM 8th notes!)
const HUNT_STEP_MS = 250;
const HUNT_TOTAL_STEPS = 240; // 240 * 0.25s = 60.0s exact

// 30 chords * 8 steps = 240 steps (each chord = 2.0s; energetic D-minor / Dorian RPG hunt theme)
const HUNT_CHORDS: number[][] = [
  // A: Dm - Bb - C - Am (x2 = 16s)
  [50, 57, 62, 65],
  [46, 53, 58, 62],
  [48, 55, 60, 64],
  [45, 52, 57, 60],
  [50, 57, 62, 65],
  [46, 53, 58, 62],
  [48, 55, 60, 64],
  [45, 52, 57, 64],
  // B: Gm7 - C7 - Fmaj7 - Dm7 (x2 = 16s)
  [43, 50, 55, 58],
  [48, 55, 58, 64],
  [41, 48, 53, 57],
  [50, 57, 60, 65],
  [43, 50, 55, 58],
  [46, 53, 58, 62],
  [45, 52, 57, 61],
  [45, 52, 57, 64],
  // C: Epic Hunt Climax (Dm - C/E - F - G - Bb - C - Asus4 - A7) (16s)
  [50, 57, 62, 65],
  [52, 55, 60, 64],
  [53, 57, 60, 65],
  [55, 59, 62, 67],
  [46, 53, 58, 62],
  [48, 55, 60, 64],
  [45, 50, 57, 62],
  [45, 52, 57, 61],
  // D: Driving Return Riff (Dm - F - G - Bb - C - A) (12s -> total 60s)
  [50, 57, 62, 65],
  [53, 57, 60, 65],
  [55, 59, 62, 67],
  [46, 53, 58, 62],
  [48, 55, 60, 64],
  [45, 52, 57, 61],
];

// Active melodic motifs (8-step phrases indexed by chord section)
const HUNT_PHRASES: number[][] = [
  [74, 0, 77, 79, 81, 0, 79, 77],
  [74, 70, 74, 0, 77, 74, 70, 0],
  [72, 0, 76, 79, 81, 79, 76, 0],
  [74, 72, 69, 0, 72, 74, 76, 0],
  [79, 0, 81, 82, 81, 79, 77, 74],
  [76, 74, 72, 76, 79, 0, 76, 74],
];

class GameSoundEngine {
  private ctx: AudioContext | null = null;
  private musicVol = 45;
  private sfxVol = 65;
  private musicMode: MusicZoneMode = 'villa';
  private musicTimer: number | null = null;
  private stepIdx = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
    if (this.musicVol > 0) this.startAmbientLoop();
  }

  public setMusicMode(mode: MusicZoneMode) {
    if (this.musicMode === mode) return;
    this.musicMode = mode;
    this.stepIdx = 0;
    if (this.musicTimer !== null) {
      this.stopAmbientLoop();
      if (this.musicVol > 0 && this.ctx && this.ctx.state === 'running') {
        this.startAmbientLoop();
      }
    }
  }

  public setVolumes(music: number, sfx: number) {
    this.musicVol = Math.max(0, Math.min(100, Math.round(music)));
    this.sfxVol = Math.max(0, Math.min(100, Math.round(sfx)));
    if (this.musicVol <= 0) {
      this.stopAmbientLoop();
    } else if (this.ctx && this.ctx.state === 'running') {
      this.startAmbientLoop();
    }
  }

  private playSynthNote(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    attackSec = 0.02,
    filterHz = 2600
  ) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || volume <= 0.0002) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterHz, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attackSec);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.03);
  }

  private playSoftPerc(kind: 'kick' | 'hat' | 'snare', volume: number) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || volume <= 0.0002) return;
    const now = ctx.currentTime;

    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
      return;
    }

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(kind === 'snare' ? 240 : 1280, now);
    osc.frequency.exponentialRampToValueAtTime(kind === 'snare' ? 110 : 760, now + 0.05);
    filter.type = kind === 'snare' ? 'bandpass' : 'highpass';
    filter.frequency.setValueAtTime(kind === 'snare' ? 1100 : 3800, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (kind === 'snare' ? 0.08 : 0.035));
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  private tickVillaStep() {
    const step = this.stepIdx % VILLA_TOTAL_STEPS;
    this.stepIdx = (this.stepIdx + 1) % VILLA_TOTAL_STEPS;

    const chordIndex = Math.floor(step / 8) % VILLA_CHORDS.length;
    const subStep = step % 8;
    const chord = VILLA_CHORDS[chordIndex];
    const master = (this.musicVol / 100) * 0.042;

    // Warm sustained chord pad on bar downbeat
    if (subStep === 0) {
      this.playSynthNote(midiToFreq(chord[0] - 12), 2.75, 'sine', master * 0.85, 0.25, 900);
      chord.slice(1).forEach((note) => {
        this.playSynthNote(midiToFreq(note), 2.6, 'sine', master * 0.34, 0.35, 1400);
      });
    }

    // Harp-like gentle arpeggio on alternating eighth steps
    if (subStep % 2 === 0) {
      const arpNote = chord[(subStep / 2) % chord.length];
      this.playSynthNote(midiToFreq(arpNote), 0.72, 'triangle', master * 0.42, 0.02, 2200);
    } else if (subStep === 5) {
      const shimmerNote = chord[2] + 12;
      this.playSynthNote(midiToFreq(shimmerNote), 0.55, 'sine', master * 0.24, 0.03, 2800);
    }

    // Singing harmonic lead melody
    const melNote = VILLA_MELODY[step % VILLA_MELODY.length];
    if (melNote > 0) {
      this.playSynthNote(midiToFreq(melNote), 0.68, 'triangle', master * 0.58, 0.035, 2500);
    }
  }

  private tickHuntStep() {
    const step = this.stepIdx % HUNT_TOTAL_STEPS;
    this.stepIdx = (this.stepIdx + 1) % HUNT_TOTAL_STEPS;

    const chordIndex = Math.floor(step / 8) % HUNT_CHORDS.length;
    const subStep = step % 8;
    const chord = HUNT_CHORDS[chordIndex];
    const master = (this.musicVol / 100) * 0.044;

    // Clean energetic rhythmic pulse (soft kick / snare / hat)
    if (subStep === 0 || subStep === 4) {
      this.playSoftPerc('kick', master * 0.72);
    } else if (subStep === 2 || subStep === 6) {
      this.playSoftPerc('snare', master * 0.22);
    } else {
      this.playSoftPerc('hat', master * 0.14);
    }

    // Driving bass groove on 8th notes
    const bassMidi = subStep % 2 === 0 ? chord[0] : chord[0] + (subStep === 3 || subStep === 7 ? 7 : 12);
    this.playSynthNote(midiToFreq(bassMidi), 0.21, 'triangle', master * 0.65, 0.01, 950);

    // Fluid chord shimmer & upbeat arpeggio
    if (subStep === 0) {
      chord.slice(1).forEach((note) => {
        this.playSynthNote(midiToFreq(note), 1.65, 'sine', master * 0.28, 0.08, 1700);
      });
    }
    const arpIdx = [0, 1, 2, 3, 2, 1, 3, 2][subStep];
    this.playSynthNote(midiToFreq(chord[arpIdx] + 12), 0.22, 'triangle', master * 0.34, 0.01, 2600);

    // Expressive active lead line varying across 60s sections
    const phrase = HUNT_PHRASES[(chordIndex + Math.floor(chordIndex / 8)) % HUNT_PHRASES.length];
    const leadMidi = phrase[subStep];
    if (leadMidi > 0) {
      const transpose = chordIndex >= 16 && chordIndex < 24 ? 2 : 0;
      this.playSynthNote(
        midiToFreq(leadMidi + transpose),
        0.36,
        'triangle',
        master * 0.64,
        0.015,
        2900
      );
    }
  }

  private startAmbientLoop() {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    const intervalMs = this.musicMode === 'villa' ? VILLA_STEP_MS : HUNT_STEP_MS;
    const tick = () => {
      if (this.musicVol <= 0) return;
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (this.musicMode === 'villa') {
        this.tickVillaStep();
      } else {
        this.tickHuntStep();
      }
    };
    tick();
    this.musicTimer = window.setInterval(tick, intervalMs);
  }

  private stopAmbientLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playTone(
    freq: number,
    endFreq: number,
    durationSec: number,
    type: OscillatorType = 'triangle',
    gainScale = 0.12,
    delaySec = 0
  ) {
    if (this.sfxVol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const vol = (this.sfxVol / 100) * gainScale;
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    gain.gain.setValueAtTime(Math.max(0.001, vol), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playAttackSfx(element?: ElementType, isCrit = false) {
    const pitchMap: Partial<Record<ElementType, number>> = {
      ELÉCTRICO: 720,
      FUEGO: 420,
      AGUA: 510,
      HIELO: 820,
      PSÍQUICO: 660,
      DRAGÓN: 310,
      FANTASMA: 370,
      PLANTA: 540,
      ROCA: 210,
      TIERRA: 190,
      ACERO: 620,
    };
    const base = (element && pitchMap[element]) || 440;
    if (isCrit) {
      this.playTone(base * 1.15, base * 1.6, 0.11, 'sawtooth', 0.11, 0);
      this.playTone(base * 1.45, base * 0.85, 0.14, 'square', 0.08, 0.05);
    } else {
      this.playTone(base, base * 0.65, 0.1, 'triangle', 0.09, 0);
    }
  }

  public playHitSfx() {
    this.playTone(170, 80, 0.09, 'sawtooth', 0.075, 0);
  }

  public playCatchSfx(success: boolean) {
    if (success) {
      this.playTone(523.25, 523.25, 0.1, 'triangle', 0.12, 0);
      this.playTone(659.25, 659.25, 0.1, 'triangle', 0.12, 0.09);
      this.playTone(783.99, 1046.5, 0.22, 'triangle', 0.13, 0.18);
    } else {
      this.playTone(300, 180, 0.16, 'sawtooth', 0.08, 0);
    }
  }

  public playHealSfx() {
    this.playTone(523.25, 659.25, 0.12, 'sine', 0.11, 0);
    this.playTone(659.25, 783.99, 0.12, 'sine', 0.11, 0.1);
    this.playTone(783.99, 1046.5, 0.2, 'sine', 0.12, 0.2);
  }

  public playRewardSfx() {
    this.playTone(587.33, 880, 0.12, 'triangle', 0.1, 0);
    this.playTone(880, 1174.66, 0.18, 'triangle', 0.11, 0.08);
  }

  public playDeployBallSfx() {
    this.playTone(460, 740, 0.09, 'sine', 0.065, 0);
    this.playTone(740, 1046.5, 0.12, 'triangle', 0.055, 0.055);
  }

  public playLevelUpSfx() {
    this.playTone(440, 554.37, 0.1, 'triangle', 0.11, 0);
    this.playTone(554.37, 659.25, 0.1, 'triangle', 0.11, 0.09);
    this.playTone(659.25, 880, 0.24, 'triangle', 0.13, 0.18);
  }
}

export const soundEngine = new GameSoundEngine();
