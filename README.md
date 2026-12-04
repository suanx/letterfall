# letterfall

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/suanx/letterfall/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/suanx/letterfall/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Letterfall — Catch the Word. A small, complete, original word game that runs in any desktop browser from static files, with no install and no network.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=0g1hb653&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>

## The game

Letters rain down from the top of the screen. A target word is shown at
the top — catch its letters, **in order**, in the tray at the bottom to
spell it.

## The twist

The rain is a storm of letters, but only one letter at a time is gold:
the **next** letter of the word. Catch the gold letters in order and the
word fills in. Grey letters are decoys. Finish a word and a golden
**Echo star** drops: catch it before it lands for a bonus — miss it and
nothing is lost.

## Rules

- Catching the next gold letter scores 10 points, multiplied by your
  combo (every 3 correct catches in a row raises the multiplier, up to ×3).
- Finishing a word scores 100 points and starts a longer word on a
  faster wave.
- Catching a grey decoy costs 1 life. Letting a gold letter splash past
  the tray costs 1 life. You have 3 lives.
- Game over at 0 lives. Your best score is kept in this browser.

## Controls

- Move the tray: **← →** or **A / D**, or move the mouse.
- Start / play again: **click** or press **Enter**.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Screenshot scenes (deterministic, seed 1):

- `?shot=start&seed=1` — title screen with the rules
- `?shot=play&seed=1` — mid-game, score, lives and wave on screen
- `?shot=end&seed=1` — game over with the final score
