// Lullock's sound, generated in code with WebAudio — no audio files, no
// borrowed music. A low two-note drone hums underneath everything, and each
// ring that settles answers with one soft chime, lower and quieter as the
// night deepens. The gain follows the dimming curve, so the room quiets
// gradually and never jumps in volume.

import { LULLOCK_CONFIG as C } from './config.js';

const CHIME_NOTES = [523.25, 440.0, 329.63];

export class NightSound {
  constructor() {
    this.context = null;
    this.master = null;
    this.droneGain = null;
    this.started = false;
  }

  start() {
    if (this.started) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.context.destination);

    // Two detuned low sines, through a lowpass, barely there.
    this.droneGain = this.context.createGain();
    this.droneGain.gain.value = 0.05;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    this.droneGain.connect(filter);
    filter.connect(this.master);
    for (const freq of [110, 164.81]) {
      const osc = this.context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(this.droneGain);
      osc.start();
    }
    this.started = true;
  }

  // quietLevel 0 is the opening hum, 1 is nearly silent: the gain glides.
  setQuiet(quietLevel) {
    if (!this.context || !this.master) return;
    const target = 0.5 * (1 - 0.78 * quietLevel);
    this.master.gain.setTargetAtTime(target, this.context.currentTime, 1.2);
  }

  chime(step) {
    if (!this.context || !this.master) return;
    const freq = CHIME_NOTES[Math.min(step, CHIME_NOTES.length - 1)];
    const osc = this.context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = this.context.createGain();
    const now = this.context.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 2.6);
  }

  // A breath's soft hush: filtered noise, in on the inhale, out on the exhale.
  hush(fullness) {
    if (!this.context || !this.master) return;
    const duration = 0.9;
    const buffer = this.context.createBuffer(1, this.context.sampleRate * duration, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.12;
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 480 + fullness * 320;
    filter.Q.value = 0.6;
    const gain = this.context.createGain();
    const now = this.context.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.05, now + duration * 0.5);
    gain.gain.linearRampToValueAtTime(0.0001, now + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(now);
  }
}
