// Input: pointer and keyboard, both slow on purpose. Dragging a ring turns
// it, but the dial itself caps how fast a ring can turn, so even a quick
// flick settles into a gentle drift. Arrow keys turn the selected ring a
// little at a time; 1, 2 and 3 choose which ring the keys turn.

import { LULLOCK_CONFIG as C } from './config.js';

function pointerAngle(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * C.canvasWidth - C.dialCenterX;
  const y = ((event.clientY - rect.top) / rect.height) * C.canvasHeight - C.dialCenterY;
  return Math.atan2(y, x);
}

function ringAt(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * C.canvasWidth - C.dialCenterX;
  const y = ((event.clientY - rect.top) / rect.height) * C.canvasHeight - C.dialCenterY;
  const distance = Math.hypot(x, y);
  let best = -1;
  let bestGap = Infinity;
  C.ringRadii.forEach((radius, i) => {
    const gap = Math.abs(distance - radius);
    if (gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  });
  return bestGap <= C.ringWidth + 14 ? best : -1;
}

function wrapAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

export function attachDialInput(canvas, session, hooks) {
  let dragRing = -1;
  let lastAngle = 0;
  const keysHeld = new Set();

  canvas.addEventListener('pointerdown', (event) => {
    hooks.onFirstGesture();
    if (session.phase === 'title') {
      hooks.onBegin();
      return;
    }
    if (session.phase === 'goodnight') {
      hooks.onRestart();
      return;
    }
    if (session.phase !== 'playing') return;
    const ring = ringAt(canvas, event);
    if (ring === -1) return;
    dragRing = ring;
    session.selectedRing = ring;
    lastAngle = pointerAngle(canvas, event);
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (dragRing === -1 || session.phase !== 'playing') return;
    const angle = pointerAngle(canvas, event);
    session.dial.nudgeRing(dragRing, wrapAngle(angle - lastAngle));
    lastAngle = angle;
  });

  const endDrag = () => {
    dragRing = -1;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    hooks.onFirstGesture();
    if (session.phase !== 'playing') return;
    const ring = ringAt(canvas, event);
    if (ring === -1) return;
    session.selectedRing = ring;
    session.dial.nudgeRing(ring, Math.sign(event.deltaY) * 0.06);
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    hooks.onFirstGesture();
    if (session.phase === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      hooks.onBegin();
      return;
    }
    if (session.phase === 'goodnight' && (event.key === 'Enter' || event.key === ' ')) {
      hooks.onRestart();
      return;
    }
    if (session.phase !== 'playing') return;
    if (event.key === '1' || event.key === '2' || event.key === '3') {
      session.selectedRing = Number(event.key) - 1;
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      keysHeld.add(event.key);
    }
  });

  window.addEventListener('keyup', (event) => {
    keysHeld.delete(event.key);
  });

  // Held arrow keys turn the selected ring in small steps, a few times a
  // second — the keyboard is as unhurried as the pointer.
  setInterval(() => {
    if (session.phase !== 'playing') return;
    if (keysHeld.has('ArrowLeft')) session.dial.nudgeRing(session.selectedRing, -0.05);
    if (keysHeld.has('ArrowRight')) session.dial.nudgeRing(session.selectedRing, 0.05);
  }, 90);
}
