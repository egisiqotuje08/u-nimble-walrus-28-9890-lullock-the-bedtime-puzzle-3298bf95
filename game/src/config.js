// Lullock's constants: one place for the palette, the dial's geometry and
// the session's slow timings, so every module winds down at the same pace.

export const LULLOCK_CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 800,

  // The dial sits a little above centre, under the moon.
  dialCenterX: 640,
  dialCenterY: 440,
  ringRadii: [280, 212, 146],
  ringWidth: 26,

  // Each ring carries one moonlight shard; the beam waits at the top.
  beamAngle: -Math.PI / 2,
  settleTolerance: 0.16,
  // A ring never snaps: it drifts toward its target no faster than this.
  maxTurnRate: 0.55,
  keyboardTurnRate: 0.5,

  // Dimming: progress carries most of it, time only a slow drift.
  dimPerAlignedRing: 0.26,
  dimTimeDriftPerSecond: 0.0009,
  dimTimeDriftCap: 0.08,
  // The breathing cue: three slow breaths, in for four seconds, out for six.
  breathInSeconds: 4,
  breathOutSeconds: 6,
  breathCount: 3,

  palette: {
    skyTop: '#2a3560',
    skyBottom: '#141a2e',
    star: '#dfe6f5',
    moon: '#f2e6c9',
    moonGlow: 'rgba(242, 230, 201, 0.35)',
    ring: '#4a5878',
    ringSettled: '#a08e5f',
    shard: '#f2e6c9',
    shardGlow: 'rgba(242, 230, 201, 0.5)',
    beam: 'rgba(242, 230, 201, 0.10)',
    text: '#dfe6f5',
    textSoft: '#9aa6c4',
    night: '#070a16',
  },
};
