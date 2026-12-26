# KEEPWORD · SOVIA Release Lab

[Try KEEPWORD on AWS Amplify](https://keepword-studio.amplify.app/)

**One seat. Two stories.** A ceramics studio closes a class. Its booking system reports a vacancy and invites Sam to a class that no longer exists. KEEPWORD lets the owner catch this before accepting an update.

[Amplify Your Ideas](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas) · #workplace-efficiency · [Blueprint](DESIGN.md) · [한국어](DESIGN.ko.md) · [Toolkit evidence](evidence/toolkit.md) · [Article draft](ARTICLE.md)

## Try it in a minute

Use Node 22+ for the checks. No package installation or API credentials are needed for the app. From this directory run `python -m http.server 8080 --bind 127.0.0.1 --directory public` and open http://127.0.0.1:8080/. Serve over HTTP so ES modules load.

1. Look at Sam’s two mock inboxes. A stays quiet. B schedules a forbidden invite. Scrub the tape.
2. Click **Find shortest replay → Use these steps**. The five actions reduce to book, join, close. Share this exact scenario via its URL fragment or export evidence to JSON.
3. Click **Test the fix**. Check **Compare cancellation**. One legitimate invitation remains. In the editor choose **Mute all** for B and confirm. A silent inbox now fails. Try **Slow queue** with deadlines of 9 and 10 minutes.
4. Click **Check my results** for independent, manually observed test runs. Try `close - 1`, `cancel 1 1` and `join - ?` on separate lines. Each row is one drill with two logs in whole minutes. A hyphen confirms no delivery, a question mark means unknown. No integrations or outbound messages. An exported manual report is self-reported evidence.

## What runs

- [engine.mjs](public/engine.mjs) implements a constrained English parser, explicit owner confirmation, seven synthetic builds, a separate expectation evaluator and a bounded exhaustive search. The search returns a shortest **subsequence** preserving the chosen verdict, pre-states and both delivery traces, up to 12 steps. It cannot invent actions.
- The fixture has one seat and one waiting student. An invitation clears the queue but reserves nothing. Each event is scored on its own scheduled effects, in simulated minutes. A closure drill needs a booked seat and a waiting student. A cancellation drill requires both plus an open class. A join drill tests entry into a full class. Mismatched states or invalid actions need review. A passing starter suite covers only three named scenarios. The custom tape is scored separately.
- [app.mjs](public/app.mjs) renders a per-action audit trail, separate starter suite, structured URL sharing and downloadable reports. Switching to a different starter loads its default steps and deadline. No local storage, tracking scripts, cookies, application server, external assets or inference. Manual rows and free text stay out of share links. Use synthetic data. The host can still receive ordinary web requests.
- SOVIA CARE inspired the owner workflow, RuleLens the exception boundary, QE the comparison and ORBIT the evidence layout. All logic is original here. No external engines, standalone ML, live calendars, or real delivery systems are connected.

## Reproduce

`node test.mjs` checks all 147 ordered build/trigger pairs, parser boundaries, invalid steps, malformed links, manual observations and 288 additional deterministic variants. See [measured output](evidence/benchmark.json). The screen comparator reads vacancy and class status only. All 64 planted violations were invisible to that comparator by construction. The contract caught and minimized all 64 with zero false alarms on the remaining 224 variants. These cases repeat a small set of faults with different inert UI actions. No field accuracy, customer time savings or independent trial is claimed. Timing is a warm local loop measurement.

For browser QA install Python Playwright and its browsers, then run `python browser_test.py`. Optionally append a hosted URL ending with a slash. Check for SKIP lines before claiming browser coverage.

## Hosting

Amplify Gen 3 prebuilt static site. Serve only `public/` with index.html at its root. See [release guide](evidence/toolkit.md). The console reported a successful production deployment. Contest submission is separate.

[MIT](LICENSE) · IL LABS · 2026
