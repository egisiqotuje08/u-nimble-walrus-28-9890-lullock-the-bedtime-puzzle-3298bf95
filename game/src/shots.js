// Screenshot presets: ?shot=start | play | dim | breath opens the game at
// a fixed point of one real session, with fixed ring angles, so the pictures
// a maker takes show the session as it goes — bright opening, mid-play, the
// deep dim, and the breathing cue. Nothing here is a mockup: the presets
// only set the same state a player reaches by turning the rings.

import { LULLOCK_CONFIG as C } from './config.js';
import { BreathingCue } from './breath.js';
import { dimLevelFor } from './dim.js';

export function applyShotPreset(session, name) {
  const dial = session.dial;
  if (name === 'start') {
    session.phase = 'title';
    session.dimLevel = 0;
    return true;
  }
  if (name === 'play') {
    session.phase = 'playing';
    session.elapsedSeconds = 150;
    dial.rings[0].angle = C.beamAngle;
    dial.rings[0].targetAngle = C.beamAngle;
    dial.rings[0].settled = true;
    dial.rings[0].settleGlow = 1;
    dial.rings[1].angle = C.beamAngle + 1.1;
    dial.rings[1].targetAngle = C.beamAngle + 1.1;
    dial.rings[2].angle = C.beamAngle - 1.7;
    dial.rings[2].targetAngle = C.beamAngle - 1.7;
    session.dimLevel = dimLevelFor(dial.alignedCount, session.elapsedSeconds);
    session.selectedRing = 1;
    return true;
  }
  if (name === 'dim') {
    session.phase = 'settling';
    session.elapsedSeconds = 420;
    for (const ring of dial.rings) {
      ring.angle = C.beamAngle;
      ring.targetAngle = C.beamAngle;
      ring.settled = true;
      ring.settleGlow = 1;
    }
    session.dimLevel = dimLevelFor(dial.alignedCount, session.elapsedSeconds);
    return true;
  }
  if (name === 'breath') {
    session.phase = 'breathing';
    session.elapsedSeconds = 460;
    for (const ring of dial.rings) {
      ring.angle = C.beamAngle;
      ring.targetAngle = C.beamAngle;
      ring.settled = true;
      ring.settleGlow = 1;
    }
    session.dimLevel = dimLevelFor(dial.alignedCount, session.elapsedSeconds);
    session.cue = new BreathingCue();
    session.cue.phase = 'in';
    session.cue.phaseElapsed = 1.2;
    return true;
  }
  return false;
}
