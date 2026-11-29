// The closing breathing cue: three slow breaths, in for four seconds and
// out for six, a soft circle growing and shrinking with the words. Nothing
// else happens here — the puzzle is done, the room is dark, and the session
// ends on the last out-breath with a single quiet goodnight.

import { LULLOCK_CONFIG as C } from './config.js';

export class BreathingCue {
  constructor() {
    this.breathIndex = 0;
    this.phase = 'in';
    this.phaseElapsed = 0;
    this.done = false;
  }

  get phaseSeconds() {
    return this.phase === 'in' ? C.breathInSeconds : C.breathOutSeconds;
  }

  // 0 at the start of an in-breath, 1 at its fullest; runs back down on out.
  get fullness() {
    const t = Math.min(1, this.phaseElapsed / this.phaseSeconds);
    const eased = t * t * (3 - 2 * t);
    return this.phase === 'in' ? eased : 1 - eased;
  }

  get words() {
    return this.phase === 'in' ? 'breathe in…' : 'breathe out…';
  }

  get breathLabel() {
    return `breath ${Math.min(C.breathCount, this.breathIndex + 1)} of ${C.breathCount}`;
  }

  update(deltaSeconds) {
    if (this.done) return;
    this.phaseElapsed += deltaSeconds;
    if (this.phaseElapsed < this.phaseSeconds) return;
    this.phaseElapsed = 0;
    if (this.phase === 'in') {
      this.phase = 'out';
    } else {
      this.phase = 'in';
      this.breathIndex += 1;
      if (this.breathIndex >= C.breathCount) this.done = true;
    }
  }
}
