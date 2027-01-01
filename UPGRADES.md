# The Hidden Path

## V17 · Focused Will

This release completes the Level 2 prototype with persistent sessions, follow-up checks and field practice. V15a is the rollback point at `cf7048b063c0d7820f01e3387c7517e3ce1c3c66`. The intermediate training prototype was never a separate live release.

- The Focus tab opens Level 2 after The Observer. Existing campaign credit stays in place. Players who already passed Level 2 can train without earning XP again.
- Three opening choices and three guided steps lead to 14 assessed cases. The first three assessments use 42 different cases. Later sets recycle the bank. A score of 12 or more opens Level 3. Confidence is recorded separately.
- Shown requires two passes on different days. Further checks come due 7, 30, 90 and 365 local calendar days after the first pass. Late checks remain available, with one milestone per day. An early practice run cannot fill a later check.
- Everyday, after-duty and family plans record a cue, action and fallback. Only submitted steps and saved plans persist. The history compares the first five and most recent five chances. Starts within ten minutes count. Late and missed starts stay in the denominator. Blocked opportunities are excluded.
- The application goal requires four on-time starts in five chances, with successful starts on at least three days. A 90-day pass and this goal are required for mastery. Results are self-reported.
- Use Progress to switch between lessons. Save links directly to Begin again and past lives. Before changing devices or versions, export everything including past lives. Use the same browser and origin to retain local progress.

## Verification

Run `node tests/focused-will.mjs` on Node 20 or newer. For the simulated interface suite install LinkeDOM 0.18.12 as a test-only dependency, then run `node tests/focused-will-ui.mjs`. No runtime dependency was added. The checks use synthetic data and exercise scoring, retention, field results, interrupted saves, duplicate submissions, archive restoration and old campaign progress.

The release also passed the original 17 save and recovery checks. The scripted assessment simulation had 1 passing run in 20,000 random attempts. This measures chance performance only. Actual phone layout, offline reopening on iOS and long-term learning outcomes still need device or field observation.

## Next · V18

Open research cards through their entrance puzzles while preserving existing records. Levels 3–30 still use the earlier mission flow until their scored lessons or combined cases are ready.
