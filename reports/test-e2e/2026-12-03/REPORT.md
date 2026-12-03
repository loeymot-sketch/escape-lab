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

## Third round and content change (same day)

Round 3 re-ran the earlier captures and added the screens never reviewed (editor, preview, results of every room, student exam and review). It was **not clean**: 7 blocking findings. All were then fixed:

| Defect | Regression test |
|---|---|
| Demo exam accepted a click on small colonies around the three large ones | `be/test/studio.test.ts` |
| Room list and results page showed different average scores | `be/test/studio.test.ts` |
| Picture description printed under the picture, giving answers away | `web/e2e/audit-2026-12-03-editor.spec.ts` |
| Number fields rewrote typed values ("-2" stored as 2) | same file |
| Typo-tolerance rule misstated to teachers | same file |
| Selected answer nearly invisible in the teacher preview | same file |
| Unsaved edits lost through the app menu or a reload | same file |

Biochemistry missions 1 and 2 were replaced with the owner's written liver questions (mission 3 unchanged). The two-observation exercise on the chemistry panel, its keyboard text version and its browser tests (`point-text.spec.ts` and the related cases) went with the old mission 2. Screenshot references for the biochemistry hero, trophy and penalized result were updated after visual comparison.

Final run on the resulting code: backend 318/318, web unit 405/405, browser 610/610, build within budget. **No adversarial review round has been run since these fixes and the new questions**, so the skill's convergence is still not reached.

Still open (P2/P3, among others): the attempt view says "Your answer" to the teacher; the French CSV export keeps English values; the preview does not behave exactly like a student attempt; "Delete this question" has no confirmation.
