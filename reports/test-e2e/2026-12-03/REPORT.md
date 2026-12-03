# E2E audit before the Teacher Studio deploy (2026-12-03)

Local validation only (Node 22, macOS, Playwright Chromium and WebKit engines). Reviews were run by AI agents of the same team; no human review. Biomedical content is not validated.

## Result

- Browser suite on the final code: 609/609 passed (one run).
- Backend tests: 315/315, typecheck clean. Web unit tests: 405/405. Production build within budget.
- 76 screen captures (desktop and phone, EN and FR): no console error, failed request, horizontal overflow or broken image.
- Visual review, two read-only reviewers: round 1 found 1 P0 and the P1 below; round 2, after the fixes, found no open P0 or P1.
- The skill's second consecutive clean round was not run, so convergence in its strict sense is not claimed.

## Fixed

| Severity | Defect | Cause |
|---|---|---|
| P0 | Teacher Studio "learners reached" counted a student once per room | the page added per-room distinct counts |
| P1 | Studio results widened the phone page (662 px on 390 px) | visually hidden header text escaped the table scroller |
| P1 | Teacher room countdown struck through by the progress bar on phones | the global `header` height applied to the player header |
| P1 | Three laboratory names in English on the French map | missing short-name translations |
| P1 | Student profile summary, "Mark reviewed" and the back links barely readable | light-theme colours left on the dark theme |

Regression tests: `web/e2e/audit-2026-12-03.spec.ts`, `web/e2e/mobile.spec.ts` (Teacher Studio on the phone), `be/test/studio.test.ts`.

## Open (not fixed)

- P2, owner decision: on phones the three dashboard statistics clip their detail line to one line (deliberate compact layout, guarded by height tests).
- By design: every visitor shares one demo student and one demo teacher, including a running exam and the teacher's uploads (`docs/DEPLOY.md`, `docs/KNOWN_LIMITATIONS.md`).
- P2: the demo exam's visible picture caption largely gives away the answer of its click question.
- P2: faint small text in the home "How it works" note and in Lab results.
- P2: "1 tries on average"; the studio summary repeats the room count; the phone editor hides the "Quality check" tab off screen; French vault titles are capitalised word by word; "LabEscape" appears beside "Escape Lab".
- P3: French typography details, small wrapping issues, demo exam figures differ from one seed to the next.

## Not covered by the captures

Studio editor Settings and Quality tabs, preview, per-attempt answers, class filter, CSV export, results pages of the two other showcase rooms (parts of these are exercised by the browser suite).
