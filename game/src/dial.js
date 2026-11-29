// The Moon Dial: three rings, each carrying one moonlight shard, turning
// slowly around the moon. A ring settles when its shard drifts into the
// moonbeam at the top; when all three shards stand in the beam, the
// moonlight path is complete and the session can wind down to breathing.

import { LULLOCK_CONFIG as C } from './config.js';

function wrapAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class MoonDial {
  constructor(seed = 1) {
    const rand = mulberry32(seed);
    // Shards start scattered, each at least a quarter turn from the beam,
    // so the first minutes are genuinely spent turning, never already done.
    this.rings = C.ringRadii.map((radius, i) => {
      let start = rand() * Math.PI * 2;
      while (Math.abs(wrapAngle(start - C.beamAngle)) < Math.PI / 2) {
        start = rand() * Math.PI * 2;
      }
      return {
        radius,
        index: i,
        angle: start,
        targetAngle: start,
        settled: false,
        settleGlow: 0,
      };
    });
  }

  get alignedCount() {
    return this.rings.filter((ring) => ring.settled).length;
  }

  get complete() {
    return this.alignedCount === this.rings.length;
  }

  nudgeRing(index, delta) {
    const ring = this.rings[index];
    if (!ring || ring.settled) return;
    ring.targetAngle = wrapAngle(ring.targetAngle + delta);
  }

  setRingTarget(index, angle) {
    const ring = this.rings[index];
    if (!ring || ring.settled) return;
    ring.targetAngle = wrapAngle(angle);
  }

  // The rings turn at a gentle pace: the shown angle eases toward the
  // target and can never jump, however fast the pointer moves.
  update(deltaSeconds) {
    for (const ring of this.rings) {
      const diff = wrapAngle(ring.targetAngle - ring.angle);
      const step = Math.max(-C.maxTurnRate * deltaSeconds, Math.min(C.maxTurnRate * deltaSeconds, diff));
      ring.angle = wrapAngle(ring.angle + step);
      if (!ring.settled && Math.abs(wrapAngle(ring.angle - C.beamAngle)) <= C.settleTolerance) {
        ring.settled = true;
        ring.angle = C.beamAngle;
        ring.targetAngle = C.beamAngle;
      }
      const glowTarget = ring.settled ? 1 : 0;
      ring.settleGlow += (glowTarget - ring.settleGlow) * Math.min(1, deltaSeconds * 0.8);
    }
  }
}
