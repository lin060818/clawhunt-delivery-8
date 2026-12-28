# Neon Danmaku — Three.js bullet-hell (ClawHunt order #15280)

One complete medium-difficulty game-development task: a playable
bullet-hell (danmaku) shooter rendered with Three.js, with all game
rules in a deterministic, headlessly testable logic core.

## Layout
- `task.md` — the task statement (original requirement + contract)
- `workspace/` — starter project (movement only; rules are TODO)
- `solution/workspace/` — reference finished game
- `verifier/verify.mjs` — executable tests (29 checks, Node only)
- `playtest/PLAYTEST.md` — agent/human playtest guide + scoring rubric
- `RUBRIC.md` — grading rubric mapped to the acceptance criteria
- `verification/run-log.txt` — real verification run output
- `SOURCE_AND_LICENSE.md`, `LICENSE` — provenance and licence

## Play the reference game
Serve the folder over HTTP (ES modules + import map need http, not file://):

    cd solution/workspace
    npx --yes serve .

Open the printed URL. Controls: arrows/WASD move, Z/Space shoot,
Shift focus (slow + precise), X bomb, P pause, R restart after game over.
Clear 5 waves to win. Three.js loads from the jsDelivr CDN (pinned
three@0.160.0, MIT) via the import map in `index.html`; no build step,
no other dependencies.

## Run the tests (no install needed, Node >= 18)

    node verifier/verify.mjs workspace            # starter: 11 pass / 18 fail
    node verifier/verify.mjs solution/workspace   # reference: 29 pass / 0 fail
