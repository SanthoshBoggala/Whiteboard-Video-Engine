# Blueprint Talks story pattern (use for every script)

Goal: a 6-7 minute narrated video that people finish. About 950-1,050 words (our edge voice runs ~145-160 words a minute).
One idea per sentence group, 10-25 words per scene so it splits cleanly into scenes. Plain speech, second person ("you"), concrete numbers.

## Shape (timing for a 6.5 minute video)

| beat | time | words | what it does |
|---|---|---|---|
| 1. Cold open | 0:00-0:25 | ~70 | THE NUMBER FIRST: the very first sentence is 15 words or fewer and holds the shocking number ("Forty-nine percent. That is how often your portfolio is red on a normal day."). Then the question. No greeting, no channel intro, no "in this video". |
| 2. Open loop + promise | 0:25-0:50 | ~60 | Start the first story or example within 20 seconds of the number; never spend a long sentence promising ("by the end of this video you will see..."): viewers leave during promises. Name the second, bigger question in one short line. Plant a withheld reveal ("the last idea explains the boxer"). Plant a number to come back to. |
| 3. Acts (3-5 of them) | 0:50-5:30 | ~700 | Each act = mini story: setup (a person, a place), a turn (the twist), the lesson in one line. Start an act with a question or a contrast, end it with a bridge line that raises the next question. |
| 4. Mid re-hook | ~3:00 | ~40 | Pattern break: "Quick check...", "Now it gets stranger...", a guess to hold. Resets attention. |
| 5. Climax | 5:30-6:10 | ~120 | The biggest idea last. "Everything so far leads here." Short sentences. Pay off the cold open (call back the image and the number). The reveal answers the opening question. |
| 6. Resolution + CTA | 6:10-6:30 | ~80 | One-line recap, ONE small action for this week, education disclaimer, subscribe, a specific comment question. |

## Retention rules (from our own analytics: a video lost 28% of viewers in the first 16 s and over half by 1:18)
- The first sentence has the number and is 15 words or fewer. Never open with a question alone or a promise.
- Nothing slower than a new example, number or twist every 20 seconds in the first 80 seconds. Keep model/method explanations under 15 seconds.
- Save the strongest number for the first 30 seconds, not minute one.
- Ask for the subscribe once, right after the first payoff (about 1:30-2:30), in one short line tied to a promise ("If you want the next one in this series, subscribe."). Repeat in the outro.
- The post-render checker (pipeline/7_check_video.py) flags breaks of these rules.

## Suspense tools (use at least 6 per video)
- Open a loop early and close it only at the climax. Never answer the headline question in the first minute.
- Ask a question, give one beat of silence (a short sentence), then answer: "How much do you think he left? About eight million dollars."
- Contrast pairs: same start, different outcome ("Same talent. Same dream. Different luck.").
- Withhold one detail per act until the end of the act.
- Bridge lines at act ends: "But if luck is that unpredictable, what do you do with the money? That leads back to..."
- A number to remember and call back ("twenty-three million").
- A guess prompt for the viewer ("If you had to guess the fifth idea, what would it be?").
- Escalation: each act is a little more surprising or personal than the last, the strongest goes last.

## Style rules
- Short sentences. Vary rhythm: two long, one very short. Fragments are fine for punch ("Different luck.").
- Concrete over abstract: a named person or a number in every act. No filler ("let's dive in", "without further ado", "as you know").
- Every claim about real people comes from public reports; say "by reports" or "about" when unsure; no accusations.
- Our own numbers: compute them with a script, state the assumptions, say they are examples.
- Credit books and sources by name. Never reuse another video's wording (run the 5-word-overlap check against any reference transcript).
- End scenes on a turn, so each scene's caption has something to show.

## Checklist before saving the script
1. 950-1,050 words, 6-7 minutes. 2. The first sentence is 15 words or fewer and contains the number, followed by a question. 3. An open loop closes only at the climax.
4. At least one mid re-hook and an early subscribe line (before 2:30). 5. The climax calls back to the opening. 6. One small action step. 7. Disclaimer line. 8. CTA with a specific question.
9. Overlap check against references is 0-2 harmless phrases. 10. Facts about people and numbers are marked "by reports"/"about" and flagged to the user to verify.
