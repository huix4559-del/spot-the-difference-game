# The Twin Postcards

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/huix4559-del/spot-the-difference-game/rank.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/huix4559-del/spot-the-difference-game/reward.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

![Harbour at Dawn mid-game: three differences ringed, four still to find](screenshots/2-harbour.jpg)

A spot-the-difference game in three hand-painted scenes, built for the make.fun
"best spot the difference game" bounty. Every picture is drawn procedurally on
canvas and every sound is synthesised with WebAudio — no image, audio or font
files, and no network requests. It plays offline from `game/index.html`.

## The game

Three postcards, each shown as a pair of near-identical pictures side by side
("ORIGINAL" and "THE TWIN"), with a big counter of how many differences remain:

1. **Harbour at Dawn** — 7 differences (lighthouse stripes, a shrunken sun, a
   repainted roof, a dark window, a changed sail stripe, a missing harbour
   cat, a gull that flew away). 4:00 on the clock.
2. **Lantern Market** — 8 differences (awning, clock-tower time, balloon,
   pigeon, fruit, hanging sign, a dead festoon bulb, the roof cat). 3:30.
3. **Moonlit Garden** — 8 differences (full moon to crescent, the owl, a pink
   lantern, a duckling, a toadstool, flower-bed colours, gazebo roof, a bench
   cushion). 3:00.

Click either picture where it differs from its twin: both spots are ringed
with a tick badge, star particles burst, and a music-box chime rises with your
streak (100 points, +25 per consecutive find). A wrong click flashes a red
cross, shakes the pictures and costs 50 points and 5 seconds. Hints (button
or `H`) make a glimmer pulse on both pictures for 75 points. Finishing a
postcard pays a time bonus of 2 points per second to spare and awards 1–3
stars; solving all three brings up the final card with your score, wrong
clicks and best streak. Best score is kept in `localStorage`.

Keyboard play: arrow keys move a magnifier over the original, Enter/Space
marks the spot, `H` hint, `R` restart, `N` next postcard, `1`–`3` choose a
postcard from the menu, `M` mute, `Esc` back to the menu. A gentle music-box
waltz plays once you first click or press a key.

## How it works

Each scene in `game/src/scenes.js` is drawn from a parameter object; the twin
is the same drawing with a handful of parameters changed (colour, missing,
moved-in-spirit, resized), and those changed spots are the differences. All
scatter decoration (waves, cobbles, stars, fireflies, grain) comes from fixed
seeds, so the two pictures are identical everywhere else. `game/src/art.js`
is the shared hand-drawn toolkit, `game/src/audio.js` the WebAudio synth, and
`game/src/main.js` the game state, HUD, markers, particles and input.
`?shot=menu|play|market|garden|win` stages the deterministic frames used for
`screenshots/` (see `shots.json`).

## Run it

Serve `game/` with any static server, or from this directory:

    node serve.ts          # then open http://localhost:8080

Handing in (validates the scenes, differences, offline index and screenshots,
then copies `game/` and `screenshots/` out and writes `dossier.json`):

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
