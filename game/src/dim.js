// The dimming curve: brightness and quiet fall together, gradually and
// smoothly, with no sudden jump. Progress carries the dimming — each ring
// that settles darkens the scene a little — and the session's own slow
// passing time adds only a faint drift on top of that.

import { LULLOCK_CONFIG as C } from './config.js';

export function dimLevelFor(alignedCount, elapsedSeconds) {
  const fromProgress = alignedCount * C.dimPerAlignedRing;
  const fromTime = Math.min(C.dimTimeDriftCap, elapsedSeconds * C.dimTimeDriftPerSecond);
  return Math.min(0.86, fromProgress + fromTime);
}

// The sound's loudness follows the same curve, a little ahead of the light,
// so the room is already quieter by the time it looks darker.
export function quietLevelFor(dimLevel) {
  return Math.min(1, dimLevel * 1.15);
}
