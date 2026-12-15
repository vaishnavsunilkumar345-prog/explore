import { InstrumentId, INSTRUMENTS_DATA } from '../data/instrumentsData';

const wavUrlCache = new Map<InstrumentId, string>();
const pendingRenders = new Map<InstrumentId, Promise<string>>();

let sharedAudioEl: HTMLAudioElement | null = null;
let activeEndHandler: (() => void) | null = null;
let activeFallbackTimer: number | null = null;
let sharedLiveCtx: AudioContext | null = null;
let activeLiveMaster: GainNode | null = null;

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 2.5): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

function createRoomReverb(
  ctx: BaseAudioContext,
  duration = 1.15,
  decay = 2.8
): ConvolverNode {
  const len = Math.floor(ctx.sampleRate * duration);
  const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = impulse.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
  }
  const conv = ctx.createConvolver();
  conv.buffer = impulse;
  return conv;
}

function scheduleInstrumentGraph(
  ctx: BaseAudioContext,
  master: GainNode,
  instrumentId: InstrumentId,
  startAt: number
): number {
  const noiseBuf = createNoiseBuffer(ctx, 2.5);
  let totalDuration = 3.8;

  // 1. ACCORDION — Musette detuned reeds + warm oom-pah bass
  if (instrumentId === 'accordion') {
    const melody: [number, number, number][] = [
      [72, 0.0, 0.40], [74, 0.40, 0.22], [76, 0.62, 0.40],
      [79, 1.02, 0.36], [77, 1.38, 0.24], [76, 1.62, 0.40],
      [74, 2.02, 0.42], [72, 2.44, 0.40], [71, 2.84, 0.34],
      [72, 3.18, 0.85],
    ];
    const bass: [number[], number][] = [
      [[48], 0.0], [[60, 64, 67], 0.36], [[55], 0.72], [[60, 64, 67], 1.08],
      [[53], 1.44], [[60, 65, 69], 1.80], [[55], 2.16], [[59, 62, 67], 2.52],
      [[48, 60, 64, 67], 3.18],
    ];

    melody.forEach(([m, t, d]) => {
      const f = midiToFreq(m);
      [-10, 0, 10].forEach((cents, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 1 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, startAt + t);
        osc.detune.setValueAtTime(cents, startAt + t);

        const filt = ctx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(2800, startAt + t);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, startAt + t);
        g.gain.linearRampToValueAtTime(idx === 1 ? 0.22 : 0.16, startAt + t + 0.035);
        g.gain.setValueAtTime(idx === 1 ? 0.20 : 0.14, startAt + t + d * 0.75);
        g.gain.exponentialRampToValueAtTime(0.0001, startAt + t + d);

        osc.connect(filt);
        filt.connect(g);
        g.connect(master);
        osc.start(startAt + t);
        osc.stop(startAt + t + d + 0.03);
      });
    });

    bass.forEach(([notes, t]) => {
      const dur = notes.length > 3 ? 0.80 : 0.28;
      notes.forEach((m) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(midiToFreq(m), startAt + t);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(900, startAt + t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, startAt + t);
        g.gain.linearRampToValueAtTime(0.14, startAt + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, startAt + t + dur);
        osc.connect(lp);
        lp.connect(g);
        g.connect(master);
        osc.start(startAt + t);
        osc.stop(startAt + t + dur + 0.02);
      });
    });
    totalDuration = 4.15;
  }

  // 2. BANJO — Bright, snappy bluegrass 3-finger Scruggs roll
  else if (instrumentId === 'banjo') {
    const roll = [
      67, 62, 67, 71, 79, 67, 71, 74,
      79, 74, 71, 67, 71, 74, 76, 74,
      72, 67, 64, 72, 79, 74, 71, 67,
      79,
    ];
    const step = 0.135;
    roll.forEach((m, i) => {
      const t = i * step;
      const dur = i === roll.length - 1 ? 0.95 : 0.24;
      const f = midiToFreq(m);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(f, startAt + t);
      osc2.frequency.setValueAtTime(f * 2, startAt + t);

      const body = ctx.createBiquadFilter();
      body.type = 'bandpass';
      body.frequency.setValueAtTime(1850, startAt + t);
      body.Q.setValueAtTime(1.0, startAt + t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, startAt + t);
      g.gain.linearRampToValueAtTime(0.42, startAt + t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + t + dur);

      const snap = ctx.createBufferSource();
      snap.buffer = noiseBuf;
      const snapFilter = ctx.createBiquadFilter();
      snapFilter.type = 'highpass';
      snapFilter.frequency.setValueAtTime(2200, startAt + t);
      const snapG = ctx.createGain();
      snapG.gain.setValueAtTime(0.20, startAt + t);
      snapG.gain.exponentialRampToValueAtTime(0.0001, startAt + t + 0.025);

      osc1.connect(body);
      osc2.connect(body);
      body.connect(g);
      g.connect(master);

      snap.connect(snapFilter);
      snapFilter.connect(snapG);
      snapG.connect(master);

      osc1.start(startAt + t);
      osc2.start(startAt + t);
      snap.start(startAt + t);
      osc1.stop(startAt + t + dur + 0.03);
      osc2.stop(startAt + t + dur + 0.03);
      snap.stop(startAt + t + 0.035);
    });
    totalDuration = roll.length * step + 0.85;
  }

  // 3. BASS GUITAR — Punchy fingerstyle groove with rich overtones audible on any speaker
  else if (instrumentId === 'bass-guitar') {
    const groove: [number, number, number][] = [
      [40, 0.0, 0.34], [40, 0.36, 0.20], [47, 0.58, 0.24], [50, 0.84, 0.26],
      [52, 1.12, 0.38], [50, 1.54, 0.22], [47, 1.78, 0.24], [45, 2.04, 0.34],
      [45, 2.42, 0.22], [48, 2.66, 0.24], [50, 2.92, 0.26], [52, 3.20, 0.72],
    ];
    groove.forEach(([m, t, d]) => {
      const f = midiToFreq(m);
      const sub = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const oct = ctx.createOscillator();
      sub.type = 'triangle';
      harm.type = 'sawtooth';
      oct.type = 'triangle';
      sub.frequency.setValueAtTime(f * 0.5, startAt + t); // true bass octave E1 (41Hz)
      harm.frequency.setValueAtTime(f, startAt + t); // strong 2nd harmonic E2 (82Hz)
      oct.frequency.setValueAtTime(f * 2, startAt + t); // finger pluck presence (164Hz+)

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2100, startAt + t);
      lp.frequency.exponentialRampToValueAtTime(520, startAt + t + Math.min(d, 0.28));
      lp.Q.setValueAtTime(2.0, startAt + t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, startAt + t);
      g.gain.linearRampToValueAtTime(0.55, startAt + t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + t + d);

      const octGain = ctx.createGain();
      octGain.gain.setValueAtTime(0.35, startAt + t);

      sub.connect(lp);
      harm.connect(lp);
      oct.connect(octGain);
      octGain.connect(lp);
      lp.connect(g);
      g.connect(master);

      sub.start(startAt + t);
      harm.start(startAt + t);
      oct.start(startAt + t);
      sub.stop(startAt + t + d + 0.04);
      harm.stop(startAt + t + d + 0.04);
      oct.stop(startAt + t + d + 0.04);
    });
    totalDuration = 4.05;
  }

  // 4. CLARINET — Hollow odd-harmonic cylindrical woodwind melody
  else if (instrumentId === 'clarinet') {
    const notes: [number, number, number][] = [
      [58, 0.0, 0.42], [62, 0.44, 0.34], [65, 0.80, 0.46],
      [69, 1.28, 0.38], [72, 1.68, 0.56], [70, 2.26, 0.28],
      [69, 2.56, 0.28], [67, 2.86, 0.36], [70, 3.24, 0.78],
    ];
    notes.forEach(([m, t, d]) => {
      const f = midiToFreq(m);
      const sq = ctx.createOscillator();
      sq.type = 'square';
      sq.frequency.setValueAtTime(f, startAt + t);

      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      vib.frequency.setValueAtTime(5.2, startAt + t);
      vibG.gain.setValueAtTime(3.2, startAt + t);
      vib.connect(vibG);
      vibG.connect(sq.frequency);

      const woody = ctx.createBiquadFilter();
      woody.type = 'lowpass';
      woody.frequency.setValueAtTime(2100, startAt + t);
      woody.Q.setValueAtTime(1.5, startAt + t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, startAt + t);
      g.gain.linearRampToValueAtTime(0.32, startAt + t + 0.05);
      g.gain.setValueAtTime(0.28, startAt + t + d * 0.78);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + t + d);

      sq.connect(woody);
      woody.connect(g);
      g.connect(master);

      sq.start(startAt + t);
      vib.start(startAt + t);
      sq.stop(startAt + t + d + 0.04);
      vib.stop(startAt + t + d + 0.04);
    });
    totalDuration = 4.15;
  }

  // 5. EUPHONIUM — Warm velvety conical low-brass solo
  else if (instrumentId === 'euphonium') {
    const phrase: [number, number, number][] = [
      [53, 0.0, 0.54], [57, 0.56, 0.40], [60, 0.98, 0.56],
      [65, 1.56, 0.60], [64, 2.18, 0.36], [62, 2.56, 0.38],
      [60, 2.96, 0.96],
    ];
    phrase.forEach(([m, t, d]) => {
      const f = midiToFreq(m);
      const brass1 = ctx.createOscillator();
      const brass2 = ctx.createOscillator();
      brass1.type = 'sawtooth';
      brass2.type = 'triangle';
      brass1.frequency.setValueAtTime(f, startAt + t);
      brass2.frequency.setValueAtTime(f * 0.5, startAt + t); // deep conical sub warmth

      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      vib.frequency.setValueAtTime(4.8, startAt + t);
      vibG.gain.setValueAtTime(2.0, startAt + t);
      vib.connect(vibG);
      vibG.connect(brass1.frequency);

      const bell = ctx.createBiquadFilter();
      bell.type = 'lowpass';
      bell.frequency.setValueAtTime(520, startAt + t);
      bell.frequency.linearRampToValueAtTime(1450, startAt + t + 0.14);
      bell.frequency.linearRampToValueAtTime(920, startAt + t + d);
      bell.Q.setValueAtTime(1.2, startAt + t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, startAt + t);
      g.gain.linearRampToValueAtTime(0.42, startAt + t + 0.07);
      g.gain.setValueAtTime(0.36, startAt + t + d * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + t + d);

      brass1.connect(bell);
      brass2.connect(bell);
      bell.connect(g);
      g.connect(master);

      brass1.start(startAt + t);
      brass2.start(startAt + t);
      vib.start(startAt + t);
      brass1.stop(startAt + t + d + 0.05);
      brass2.stop(startAt + t + d + 0.05);
      vib.stop(startAt + t + d + 0.05);
    });
    totalDuration = 4.05;
  }

  // 6. BONGO — Afro-Cuban Martillo hand-drum groove
  else if (instrumentId === 'bongo') {
    const pattern: [number, 'low' | 'high' | 'slap'][] = [
      [0.00, 'high'], [0.22, 'low'], [0.44, 'slap'], [0.66, 'low'],
      [0.88, 'high'], [1.10, 'high'], [1.32, 'low'], [1.54, 'low'],
      [1.76, 'high'], [1.98, 'low'], [2.20, 'slap'], [2.42, 'low'],
      [2.64, 'high'], [2.82, 'slap'], [3.00, 'high'], [3.22, 'low'],
    ];
    pattern.forEach(([t, kind]) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const startFreq = kind === 'low' ? 245 : kind === 'high' ? 430 : 540;
      const endFreq = kind === 'low' ? 150 : kind === 'high' ? 285 : 330;
      osc.frequency.setValueAtTime(startFreq, startAt + t);
      osc.frequency.exponentialRampToValueAtTime(endFreq, startAt + t + 0.085);

      const g = ctx.createGain();
      const dur = kind === 'low' ? 0.24 : 0.16;
      g.gain.setValueAtTime(0.0001, startAt + t);
      g.gain.linearRampToValueAtTime(kind === 'slap' ? 0.45 : 0.56, startAt + t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + t + dur);

      osc.connect(g);
      g.connect(master);
      osc.start(startAt + t);
      osc.stop(startAt + t + dur + 0.02);

      const slap = ctx.createBufferSource();
      slap.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(kind === 'slap' ? 2200 : 1250, startAt + t);
      bp.Q.setValueAtTime(1.5, startAt + t);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(kind === 'slap' ? 0.42 : 0.18, startAt + t);
      sg.gain.exponentialRampToValueAtTime(0.0001, startAt + t + 0.045);

      slap.connect(bp);
      bp.connect(sg);
      sg.connect(master);
      slap.start(startAt + t);
      slap.stop(startAt + t + 0.06);
    });
    totalDuration = 3.6;
  }

  // 7. CELLO — Lyrical Bach-inspired bowed cello arpeggio
  else if (instrumentId === 'cello') {
    const celloNotes: [number, number, number][] = [
      [48, 0.0, 0.44], [55, 0.42, 0.40], [64, 0.82, 0.44],
      [62, 1.26, 0.36], [64, 1.62, 0.42], [55, 2.04, 0.38],
      [64, 2.42, 0.42], [55, 2.84, 0.40], [60, 3.24, 0.92],
    ];
    celloNotes.forEach(([m, t, d]) => {
      const f = midiToFreq(m);
      [-5, 0, 5].forEach((det, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        // Include warm octave below on root voice so it sounds deeply resonant
        osc.frequency.setValueAtTime(idx === 0 ? f * 0.5 : f, startAt + t);
        osc.detune.setValueAtTime(det, startAt + t);

        const vib = ctx.createOscillator();
        const vibG = ctx.createGain();
        vib.frequency.setValueAtTime(5.4, startAt + t);
        vibG.gain.setValueAtTime(f * 0.008, startAt + t);
        vib.connect(vibG);
        vibG.connect(osc.frequency);

        const bodyRes = ctx.createBiquadFilter();
        bodyRes.type = 'lowpass';
        bodyRes.frequency.setValueAtTime(1650, startAt + t);
        bodyRes.Q.setValueAtTime(1.8, startAt + t);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, startAt + t);
        g.gain.linearRampToValueAtTime(0.20, startAt + t + 0.08);
        g.gain.setValueAtTime(0.17, startAt + t + d * 0.72);
        g.gain.exponentialRampToValueAtTime(0.0001, startAt + t + d);

        osc.connect(bodyRes);
        bodyRes.connect(g);
        g.connect(master);

        osc.start(startAt + t);
        vib.start(startAt + t);
        osc.stop(startAt + t + d + 0.06);
        vib.stop(startAt + t + d + 0.06);
      });
    });
    totalDuration = 4.25;
  }

  // 8. CYMBAL — Crisp bronze crash + orchestral swell & shimmering crash
  else if (instrumentId === 'cymbal') {
    const triggerCrash = (t0: number, peakGain: number, tail: number, attack: number) => {
      const ratios = [205.3, 304.4, 369.6, 522.7, 540.5, 800.0];
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1900, t0);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(peakGain, t0 + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + tail);

      ratios.forEach((r) => {
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(r * 2.1, t0);
        osc.connect(hp);
        osc.start(t0);
        osc.stop(t0 + tail + 0.05);
      });

      const shimmer = ctx.createBufferSource();
      shimmer.buffer = noiseBuf;
      shimmer.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(5400, t0);
      bp.Q.setValueAtTime(0.65, t0);
      shimmer.connect(bp);
      bp.connect(g);

      hp.connect(g);
      g.connect(master);
      shimmer.start(t0);
      shimmer.stop(t0 + tail + 0.05);
    };

    // Immediate crisp crash + dramatic swell + final crash
    triggerCrash(startAt, 0.36, 1.05, 0.006);
    triggerCrash(startAt + 0.65, 0.28, 1.25, 0.72);
    triggerCrash(startAt + 1.50, 0.45, 2.25, 0.006);
    totalDuration = 3.85;
  }

  // 9. FLUTE — Serene breath-driven bamboo/concert flute melody
  else if (instrumentId === 'flute') {
    const fluteNotes: [number, number, number][] = [
      [74, 0.0, 0.52], [76, 0.52, 0.40], [79, 0.92, 0.58],
      [81, 1.50, 0.46], [79, 1.96, 0.38], [76, 2.34, 0.44],
      [74, 2.78, 1.02],
    ];
    fluteNotes.forEach(([m, t, d]) => {
      const f = midiToFreq(m);
      const tone = ctx.createOscillator();
      tone.type = 'sine';
      tone.frequency.setValueAtTime(f, startAt + t);

      const overtone = ctx.createOscillator();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(f * 2, startAt + t);
      const otGain = ctx.createGain();
      otGain.gain.setValueAtTime(0.09, startAt + t);

      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      vib.frequency.setValueAtTime(5.6, startAt + t);
      vibG.gain.setValueAtTime(f * 0.008, startAt + t);
      vib.connect(vibG);
      vibG.connect(tone.frequency);

      const breath = ctx.createBufferSource();
      breath.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(f * 1.8, startAt + t);
      bp.Q.setValueAtTime(2.5, startAt + t);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0001, startAt + t);
      bg.gain.linearRampToValueAtTime(0.11, startAt + t + 0.05);
      bg.gain.exponentialRampToValueAtTime(0.012, startAt + t + d);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, startAt + t);
      g.gain.linearRampToValueAtTime(0.42, startAt + t + 0.075);
      g.gain.setValueAtTime(0.36, startAt + t + d * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + t + d);

      tone.connect(g);
      overtone.connect(otGain);
      otGain.connect(g);
      breath.connect(bp);
      bp.connect(bg);
      bg.connect(master);
      g.connect(master);

      tone.start(startAt + t);
      overtone.start(startAt + t);
      vib.start(startAt + t);
      breath.start(startAt + t);
      tone.stop(startAt + t + d + 0.05);
      overtone.stop(startAt + t + d + 0.05);
      vib.stop(startAt + t + d + 0.05);
      breath.stop(startAt + t + d + 0.05);
    });
    totalDuration = 3.9;
  }

  // 10. DRUM KIT — Full acoustic groove (kick + snare + hi-hat + toms + crash)
  else if (instrumentId === 'drum-kit') {
    const hitKick = (t: number) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(155, startAt + t);
      osc.frequency.exponentialRampToValueAtTime(52, startAt + t + 0.14);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.75, startAt + t);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + t + 0.28);
      osc.connect(g);
      g.connect(master);
      osc.start(startAt + t);
      osc.stop(startAt + t + 0.3);
    };

    const hitSnare = (t: number) => {
      const tone = ctx.createOscillator();
      tone.type = 'triangle';
      tone.frequency.setValueAtTime(210, startAt + t);
      tone.frequency.exponentialRampToValueAtTime(125, startAt + t + 0.08);
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.38, startAt + t);
      tg.gain.exponentialRampToValueAtTime(0.0001, startAt + t + 0.14);
      tone.connect(tg);
      tg.connect(master);
      tone.start(startAt + t);
      tone.stop(startAt + t + 0.15);

      const wires = ctx.createBufferSource();
      wires.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1400, startAt + t);
      const wg = ctx.createGain();
      wg.gain.setValueAtTime(0.42, startAt + t);
      wg.gain.exponentialRampToValueAtTime(0.0001, startAt + t + 0.18);
      wires.connect(hp);
      hp.connect(wg);
      wg.connect(master);
      wires.start(startAt + t);
      wires.stop(startAt + t + 0.2);
    };

    const hitHat = (t: number, open = false) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(6200, startAt + t);
      const g = ctx.createGain();
      const dur = open ? 0.34 : 0.065;
      g.gain.setValueAtTime(open ? 0.24 : 0.18, startAt + t);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + t + dur);
      src.connect(hp);
      hp.connect(g);
      g.connect(master);
      src.start(startAt + t);
      src.stop(startAt + t + dur + 0.02);
    };

    const hitTom = (t: number, freq: number) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 1.45, startAt + t);
      osc.frequency.exponentialRampToValueAtTime(freq, startAt + t + 0.11);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.48, startAt + t);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + t + 0.28);
      osc.connect(g);
      g.connect(master);
      osc.start(startAt + t);
      osc.stop(startAt + t + 0.3);
    };

    const hitCrash = (t: number) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(3000, startAt + t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.36, startAt + t);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + t + 1.35);
      src.connect(hp);
      hp.connect(g);
      g.connect(master);
      src.start(startAt + t);
      src.stop(startAt + t + 1.4);
    };

    const eighth = 0.21;
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach((step) => hitHat(step * eighth, step === 7));
    [0, 3, 8, 10].forEach((step) => hitKick(step * eighth));
    [2, 6, 10].forEach((step) => hitSnare(step * eighth));
    hitTom(12 * eighth, 185);
    hitTom(13 * eighth, 150);
    hitTom(14 * eighth, 115);
    hitKick(15 * eighth);
    hitCrash(15 * eighth);
    totalDuration = 15 * eighth + 1.45;
  }

  return totalDuration;
}

function encodeNormalizedWavBlob(buffer: AudioBuffer): string {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;

  let peak = 0;
  for (let ch = 0; ch < numChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const a = Math.abs(data[i]);
      if (a > peak) peak = a;
    }
  }
  const scale = peak > 0.001 ? Math.min(4.5, 0.88 / peak) : 1;

  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const wavBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(wavBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const raw = buffer.getChannelData(ch)[i] * scale;
      const soft = Math.tanh(raw * 1.15);
      const clamped = Math.max(-1, Math.min(1, soft));
      view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
      offset += 2;
    }
  }

  const blob = new Blob([wavBuffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

async function renderInstrumentWavUrl(instrumentId: InstrumentId): Promise<string> {
  const cached = wavUrlCache.get(instrumentId);
  if (cached) return cached;

  const existing = pendingRenders.get(instrumentId);
  if (existing) return existing;

  const promise = (async () => {
    const sampleRate = 44100;
    const durationSec = 4.6;
    const OfflineCtor =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
        .webkitOfflineAudioContext;

    const offline = new OfflineCtor(2, Math.ceil(sampleRate * durationSec), sampleRate);
    const master = offline.createGain();
    master.gain.setValueAtTime(0.95, 0);

    const reverb = createRoomReverb(offline, 1.1, 2.8);
    const reverbSend = offline.createGain();
    reverbSend.gain.setValueAtTime(0.22, 0);

    master.connect(offline.destination);
    master.connect(reverbSend);
    reverbSend.connect(reverb);
    reverb.connect(offline.destination);

    const actualDuration = scheduleInstrumentGraph(offline, master, instrumentId, 0.02);
    const rendered = await offline.startRendering();

    // Trim buffer tightly to actualDuration + short tail
    const trimmedFrames = Math.min(
      rendered.length,
      Math.ceil((actualDuration + 0.15) * sampleRate)
    );
    const trimmed = offline.createBuffer(2, trimmedFrames, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      trimmed.getChannelData(ch).set(rendered.getChannelData(ch).subarray(0, trimmedFrames));
    }

    const url = encodeNormalizedWavBlob(trimmed);
    wavUrlCache.set(instrumentId, url);
    pendingRenders.delete(instrumentId);
    return url;
  })();

  pendingRenders.set(instrumentId, promise);
  return promise;
}

export function prewarmInstrumentAudio(): void {
  if (typeof window === 'undefined') return;
  // Render sequentially in idle micro-chunks so UI stays 60fps
  let idx = 0;
  const next = () => {
    if (idx >= INSTRUMENTS_DATA.length) return;
    const id = INSTRUMENTS_DATA[idx++].id;
    void renderInstrumentWavUrl(id)
      .catch(() => {})
      .finally(() => {
        window.setTimeout(next, 25);
      });
  };
  next();
}

function getSharedAudioElement(): HTMLAudioElement {
  if (!sharedAudioEl) {
    sharedAudioEl = new Audio();
    sharedAudioEl.preload = 'auto';
  }
  return sharedAudioEl;
}

function playViaLiveAudioContext(instrumentId: InstrumentId, onEnded?: () => void): void {
  try {
    if (!sharedLiveCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      sharedLiveCtx = new Ctor();
    }
    const ctx = sharedLiveCtx;
    const startPlayback = () => {
      const now = ctx.currentTime + 0.04;
      const master = ctx.createGain();
      master.gain.setValueAtTime(1.1, now);
      master.connect(ctx.destination);
      activeLiveMaster = master;

      const dur = scheduleInstrumentGraph(ctx, master, instrumentId, now);
      activeFallbackTimer = window.setTimeout(() => {
        activeLiveMaster = null;
        activeFallbackTimer = null;
        activeEndHandler?.();
      }, Math.round((dur + 0.1) * 1000));
    };

    activeEndHandler = onEnded ?? null;
    if (ctx.state === 'suspended') {
      void ctx.resume().then(startPlayback);
    } else {
      startPlayback();
    }
  } catch {
    onEnded?.();
  }
}

export function stopInstrumentSound(): void {
  if (activeFallbackTimer !== null) {
    window.clearTimeout(activeFallbackTimer);
    activeFallbackTimer = null;
  }
  if (sharedAudioEl) {
    try {
      sharedAudioEl.pause();
      if (sharedAudioEl.readyState > 0) {
        sharedAudioEl.currentTime = 0;
      }
      sharedAudioEl.onended = null;
      sharedAudioEl.onerror = null;
    } catch {
      // Ignore
    }
  }
  if (activeLiveMaster && sharedLiveCtx) {
    try {
      const now = sharedLiveCtx.currentTime;
      activeLiveMaster.gain.cancelScheduledValues(now);
      activeLiveMaster.gain.setTargetAtTime(0.0001, now, 0.02);
      const m = activeLiveMaster;
      activeLiveMaster = null;
      window.setTimeout(() => m.disconnect(), 80);
    } catch {
      activeLiveMaster = null;
    }
  }
  activeEndHandler = null;
}

export function playInstrumentSample(
  instrumentId: InstrumentId,
  onEnded?: () => void
): void {
  stopInstrumentSound();
  activeEndHandler = onEnded ?? null;

  const cachedUrl = wavUrlCache.get(instrumentId);
  if (cachedUrl) {
    const audio = getSharedAudioElement();
    audio.volume = 1.0;
    audio.src = cachedUrl;
    audio.currentTime = 0;
    audio.onended = () => {
      if (activeEndHandler) {
        const fn = activeEndHandler;
        activeEndHandler = null;
        fn();
      }
    };
    audio.onerror = () => {
      playViaLiveAudioContext(instrumentId, onEnded);
    };
    void audio.play().catch(() => {
      playViaLiveAudioContext(instrumentId, onEnded);
    });
    return;
  }

  // Synchronously unlock AudioContext during user gesture in case fallback is needed
  try {
    if (!sharedLiveCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      sharedLiveCtx = new Ctor();
    }
    if (sharedLiveCtx.state === 'suspended') {
      void sharedLiveCtx.resume();
    }
  } catch {
    // Ignore
  }

  // Fallback/first-click fast path: unlock Audio element synchronously & render WAV
  const audio = getSharedAudioElement();
  audio.volume = 1.0;

  void renderInstrumentWavUrl(instrumentId)
    .then((url) => {
      // Guard if user stopped or switched instruments while rendering (~15ms)
      if (activeEndHandler !== (onEnded ?? null)) return;
      audio.src = url;
      audio.currentTime = 0;
      audio.onended = () => {
        if (activeEndHandler) {
          const fn = activeEndHandler;
          activeEndHandler = null;
          fn();
        }
      };
      audio.onerror = () => {
        playViaLiveAudioContext(instrumentId, onEnded);
      };
      void audio.play().catch(() => {
        playViaLiveAudioContext(instrumentId, onEnded);
      });
    })
    .catch(() => {
      playViaLiveAudioContext(instrumentId, onEnded);
    });
}
