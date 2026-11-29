// Lullock's session: one slow rotating puzzle, from a bright opening to a
// short breathing cue. Phases: title → playing → settling → breathing →
// goodnight. There is no score, no timer and no fail state anywhere in the
// session; the only thing that changes is how dim and quiet the room gets.

import { LULLOCK_CONFIG as C } from './config.js';
import { MoonDial } from './dial.js';
import { dimLevelFor, quietLevelFor } from './dim.js';
import { BreathingCue } from './breath.js';
import { NightSound } from './sound.js';
import { drawScene } from './render.js';
import { attachDialInput } from './input.js';
import { applyShotPreset } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');

const canvas = document.getElementById('lullock-canvas');
const ctx = canvas.getContext('2d');

const session = {
  phase: 'title',
  dial: new MoonDial(seed),
  cue: null,
  selectedRing: 0,
  elapsedSeconds: 0,
  dimLevel: 0,
  startedAt: performance.now(),
};

const sound = new NightSound();
let settlingTimer = 0;

function beginSession() {
  if (session.phase !== 'title') return;
  session.phase = 'playing';
  session.startedAt = performance.now();
  session.elapsedSeconds = 0;
}

function restartSession() {
  session.dial = new MoonDial((Math.random() * 1e9) | 0);
  session.cue = null;
  session.phase = 'title';
  session.selectedRing = 0;
  session.elapsedSeconds = 0;
  session.dimLevel = 0;
}

attachDialInput(canvas, session, {
  onFirstGesture: () => sound.start(),
  onBegin: beginSession,
  onRestart: restartSession,
});

// A small window into the session for local testing and screenshots.
window.__lullock = session;

if (shot) applyShotPreset(session, shot);

let lastFrame = performance.now();
function frame(now) {
  const deltaSeconds = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  const timeSeconds = now / 1000;

  if (session.phase === 'playing' || session.phase === 'settling') {
    session.elapsedSeconds += deltaSeconds;
    const before = session.dial.alignedCount;
    session.dial.update(deltaSeconds);
    const after = session.dial.alignedCount;
    if (after > before) sound.chime(after - 1);
    session.dimLevel = dimLevelFor(after, session.elapsedSeconds);
    sound.setQuiet(quietLevelFor(session.dimLevel));
    if (session.dial.complete && session.phase === 'playing') {
      session.phase = 'settling';
      settlingTimer = 0;
    }
    if (session.phase === 'settling') {
      settlingTimer += deltaSeconds;
      if (settlingTimer > 2.2) {
        session.phase = 'breathing';
        session.cue = new BreathingCue();
        sound.hush(0);
      }
    }
  }

  if (session.phase === 'breathing' && session.cue) {
    const wasPhase = session.cue.phase;
    session.cue.update(deltaSeconds);
    if (session.cue.phase !== wasPhase) sound.hush(session.cue.fullness);
    if (session.cue.done) session.phase = 'goodnight';
  }

  drawScene(ctx, session, timeSeconds);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
