# Rubric — mapped to the order's acceptance criteria

1. Complete danmaku/Three.js task (requirement, starter, runtime,
   reference): task.md + workspace/ + solution/workspace/ present,
   reference plays in browser. Blocking: any part missing.
2. Reference runs in the stated environment, game playable and
   assessable: `npx serve` in solution/workspace (Three.js CDN) and
   `node verifier/verify.mjs solution/workspace` exits 0.
3. Assessment material, both kinds: executable tests
   (verifier/verify.mjs, 29 checks) AND agent playtest guide with
   rubric (playtest/PLAYTEST.md).
4. Every check maps to the requirement with a clear pass bar: check
   names in verify.mjs mirror task.md rules 1-9; starter fails 18/29,
   reference passes 29/29 (verification/run-log.txt).
5. Source/licence: SOURCE_AND_LICENSE.md + LICENSE (MIT); original
   code, Three.js credited, no real data or credentials.
