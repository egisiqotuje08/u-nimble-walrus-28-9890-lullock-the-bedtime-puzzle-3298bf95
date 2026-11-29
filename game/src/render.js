// The scene, drawn on one canvas: a night sky that deepens as the session
// goes, the moon overhead, and the dial below it. Everything is drawn from
// the session's own numbers — dim level, ring angles, breath fullness — so
// the picture always shows exactly where the player is in winding down.

import { LULLOCK_CONFIG as C } from './config.js';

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

const STARS = (() => {
  const rand = mulberry32(20261129);
  return Array.from({ length: 90 }, () => ({
    x: rand() * C.canvasWidth,
    y: rand() * 560,
    r: 0.6 + rand() * 1.3,
    twinkle: rand() * Math.PI * 2,
  }));
})();

function drawSky(ctx, dimLevel, timeSeconds) {
  const gradient = ctx.createLinearGradient(0, 0, 0, C.canvasHeight);
  gradient.addColorStop(0, C.palette.skyTop);
  gradient.addColorStop(1, C.palette.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, C.canvasWidth, C.canvasHeight);
  // Stars emerge as the room darkens: faint at first, clearer later.
  for (const star of STARS) {
    const alpha = (0.25 + 0.6 * dimLevel) * (0.7 + 0.3 * Math.sin(timeSeconds * 0.25 + star.twinkle));
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = C.palette.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, dimLevel) {
  const x = C.dialCenterX;
  const y = 108;
  const glow = ctx.createRadialGradient(x, y, 10, x, y, 120);
  glow.addColorStop(0, C.palette.moonGlow);
  glow.addColorStop(1, 'rgba(242, 230, 201, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.palette.moon;
  ctx.beginPath();
  ctx.arc(x, y, 44, 0, Math.PI * 2);
  ctx.fill();
  // The moon's dark side: a soft crescent shadow that thins as rings settle.
  ctx.fillStyle = `rgba(23, 30, 54, ${0.85 * (1 - dimLevel)})`;
  ctx.beginPath();
  ctx.arc(x - 22, y - 8, 36, 0, Math.PI * 2);
  ctx.fill();
}

function drawBeam(ctx, dimLevel) {
  const x = C.dialCenterX;
  ctx.fillStyle = C.palette.beam;
  ctx.beginPath();
  ctx.moveTo(x - 26, 152);
  ctx.lineTo(x + 26, 152);
  ctx.lineTo(x + 90, C.dialCenterY - C.ringRadii[0] - 30);
  ctx.lineTo(x - 90, C.dialCenterY - C.ringRadii[0] - 30);
  ctx.closePath();
  ctx.fill();
  // The beam's guide mark: a small open circle where a shard belongs.
  ctx.strokeStyle = `rgba(242, 230, 201, ${0.35 + 0.3 * dimLevel})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, C.dialCenterY - C.ringRadii[0], 16, 0, Math.PI * 2);
  ctx.stroke();
}

function drawRing(ctx, ring, selected) {
  const { dialCenterX: x, dialCenterY: y } = C;
  const settled = ring.settled;
  ctx.lineWidth = C.ringWidth;
  ctx.strokeStyle = settled ? C.palette.ringSettled : C.palette.ring;
  ctx.globalAlpha = settled ? 0.95 : 0.75;
  ctx.beginPath();
  ctx.arc(x, y, ring.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // The moonlight shard: a bright arc riding on the ring.
  const shardSpan = 0.5;
  ctx.lineWidth = C.ringWidth - 6;
  ctx.strokeStyle = C.palette.shard;
  ctx.shadowColor = C.palette.shardGlow;
  ctx.shadowBlur = 18 + ring.settleGlow * 22;
  ctx.beginPath();
  ctx.arc(x, y, ring.radius, ring.angle - shardSpan / 2, ring.angle + shardSpan / 2);
  ctx.stroke();
  ctx.shadowBlur = 0;

  if (selected) {
    ctx.strokeStyle = 'rgba(223, 230, 245, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(x, y, ring.radius + C.ringWidth / 2 + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawTitle(ctx, timeSeconds) {
  ctx.textAlign = 'center';
  ctx.fillStyle = C.palette.text;
  ctx.font = 'italic 64px Georgia, serif';
  ctx.fillText('Lullock', C.dialCenterX, 210);
  ctx.fillStyle = C.palette.textSoft;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('the bedtime puzzle that dims you to sleep', C.dialCenterX, 248);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Turn the rings. Guide each shard of moonlight into the beam above,', C.dialCenterX, 660);
  ctx.fillText('and the night will deepen around you, one soft ring at a time.', C.dialCenterX, 688);
  const pulse = 0.55 + 0.3 * Math.sin(timeSeconds * 0.8);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = C.palette.moon;
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('drag a ring, or press 1 2 3 and the arrow keys — click anywhere to begin', C.dialCenterX, 736);
  ctx.globalAlpha = 1;
}

function drawProgress(ctx, alignedCount, dimLevel) {
  ctx.textAlign = 'center';
  ctx.fillStyle = C.palette.textSoft;
  ctx.font = 'italic 17px Georgia, serif';
  const words = ['the night is still young', 'one shard home — the room softens', 'two shards home — the light is low', 'all three shards home — the moon is full'][alignedCount];
  ctx.fillText(words, C.dialCenterX, 36);
  ctx.fillStyle = `rgba(242, 230, 201, ${0.35 + 0.45 * dimLevel})`;
  ctx.font = '15px Georgia, serif';
  ctx.fillText('no score · no timer · nothing to lose', C.dialCenterX, 758);
}

function drawBreathing(ctx, cue, dimLevel) {
  const x = C.dialCenterX;
  const y = 400;
  const radius = 70 + cue.fullness * 110;
  const glow = ctx.createRadialGradient(x, y, 10, x, y, radius + 60);
  glow.addColorStop(0, 'rgba(242, 230, 201, 0.28)');
  glow.addColorStop(1, 'rgba(242, 230, 201, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius + 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C.palette.moon;
  ctx.globalAlpha = 0.65 + 0.3 * cue.fullness;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.fillStyle = C.palette.text;
  ctx.font = 'italic 34px Georgia, serif';
  ctx.fillText(cue.words, x, y + 12);
  ctx.fillStyle = C.palette.textSoft;
  ctx.font = '17px Georgia, serif';
  ctx.fillText(cue.breathLabel, x, y + radius + 52);
  ctx.fillText('the puzzle is done — just breathe', x, 758);
}

function drawGoodnight(ctx) {
  ctx.textAlign = 'center';
  ctx.fillStyle = C.palette.text;
  ctx.font = 'italic 52px Georgia, serif';
  ctx.fillText('Goodnight.', C.dialCenterX, 380);
  ctx.fillStyle = C.palette.textSoft;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('the moon is home, and so are you', C.dialCenterX, 424);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('click anywhere to turn the dial again', C.dialCenterX, 758);
}

function drawDimVeil(ctx, dimLevel) {
  if (dimLevel <= 0) return;
  ctx.fillStyle = C.palette.night;
  ctx.globalAlpha = dimLevel * 0.55;
  ctx.fillRect(0, 0, C.canvasWidth, C.canvasHeight);
  ctx.globalAlpha = 1;
}

export function drawScene(ctx, session, timeSeconds) {
  const { dial, dimLevel, phase, cue, selectedRing } = session;
  ctx.clearRect(0, 0, C.canvasWidth, C.canvasHeight);
  drawSky(ctx, dimLevel, timeSeconds);
  drawMoon(ctx, dimLevel);
  drawBeam(ctx, dimLevel);
  for (const ring of dial.rings) drawRing(ctx, ring, phase === 'playing' && selectedRing === ring.index);
  if (phase === 'title') drawTitle(ctx, timeSeconds);
  if (phase === 'playing' || phase === 'settling') drawProgress(ctx, dial.alignedCount, dimLevel);
  // The veil darkens the room, but the breathing cue and the goodnight are
  // drawn after it: they must stay clear and readable even at full dim.
  drawDimVeil(ctx, dimLevel);
  if (phase === 'breathing') drawBreathing(ctx, cue, dimLevel);
  if (phase === 'goodnight') drawGoodnight(ctx);
}
