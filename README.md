# Lullock — the bedtime puzzle that dims you to sleep

![Competition](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)
![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/egisiqotuje08/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)
![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/egisiqotuje08/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)

[View the bounty on make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

## What this is

Lullock is one slow rotating puzzle for the end of the day. Three rings turn
around the moon, each carrying a shard of moonlight. Drag a ring — or press
1, 2, 3 and the arrow keys — to guide each shard into the beam above. Every
shard that settles darkens the room a little and quiets the low hum a little,
until the moon is full, the night is deep, and the session closes on three
slow breaths: in for four seconds, out for six. Then a single quiet
goodnight.

There is no score, no timer, no fail state and no fast action. The whole
point is winding down.

## How to play

Serve `game/` with any static server and open `index.html` in desktop
Chrome — no install, no network:

```sh
node serve.ts
# then open http://localhost:8080
```

Drag a ring to turn it, use the mouse wheel over a ring for fine turns, or
press 1 / 2 / 3 to choose a ring and the arrow keys to turn it slowly. Click
anywhere to begin; click again at the end to turn the dial once more.

## How it is built

Plain static files, no library, no network request. The source is split by
job, one file per task:

- `game/src/main.js` — the session: title, playing, settling, breathing, goodnight
- `game/src/dial.js` — the Moon Dial: three rings, gentle turning, settling into the beam
- `game/src/render.js` — the night scene on one canvas: sky, moon, rings, breath
- `game/src/dim.js` — the dimming curve: brightness and quiet falling together
- `game/src/sound.js` — the hum and the chimes, generated with WebAudio
- `game/src/input.js` — pointer drag, wheel and keyboard, all deliberately slow
- `game/src/breath.js` — the closing breathing cue: three breaths, in 4s, out 6s
- `game/src/shots.js` — screenshot presets for the four stages of a session
- `game/src/config.js` — the palette, geometry and slow timings in one place

Sound is generated in code; there are no audio files and nothing is
downloaded. The entry is handed in by `main.ts`, which copies `game/` and
`screenshots/` and writes `dossier.json` with the vendored make.fun library.
