# One seat, two stories: the booking bug that passes a screen check

[Try KEEPWORD on AWS Amplify](https://keepword-studio.amplify.app/)

Imagine Sam standing outside a dark ceramics studio, phone in hand. A message says a place has opened up. The instructor called off the entire class an hour ago. Both the instructor and the booking software believe they did the right thing.

That is the fictional incident behind KEEPWORD, my entry for Amplify Your Ideas in workplace efficiency. I built it for the person who owns the rule but rarely owns the release process. A small studio owner can explain exactly what should happen when a class closes. Turning that sentence into something a developer can reproduce after every change takes more work.

## What a vacancy cannot tell you

Start with a tiny class. It has one seat, one booking and one person waiting. When the booking is cancelled, Sam should receive one offer within five minutes. When the entire class closes, Sam should receive none. Either way the seat looks vacant.

KEEPWORD opens at the moment of failure. A ticket describes the class. Two inboxes show what changed between software versions. The owner can rewind, change one event, or shorten the reproduction. An invitation in this exercise does not reserve the seat. That distinction makes it possible for both versions to show the same vacancy while treating Sam differently.

The most revealing experiment was the silent fix. Turn off all invitations and the closure looks perfect. Then cancel just one booking. Sam gets nothing. I used that counterexample to change how the app presents results. It now keeps a separate set of starter checks visible below the selected replay, including the legitimate invitation. A clean result on one tape no longer has to carry the meaning of a whole release.

## Building a test someone else can repeat

A small parser accepts supported English statements and shows the owner a structured interpretation. Change the cancellation deadline to ten minutes and compare it with the slow queue. Try nine minutes next. The boundary changes the verdict. Unclear wording pauses the process. The app never sends a customer message or executes a pasted script.

The two versions receive separate state and the same action list. An independent rule checks their scheduled offers. If both break the rule, the result identifies a pre-existing problem. If the versions reach incomparable queue states, the app reports that difference instead of awarding a pass.

To reduce a failure I search shorter subsequences, preserving the event order, both relevant starting states, delivery offsets and verdicts. With a limit of twelve events, an exhaustive search is practical. The starter shrinks from five steps to three. A link captures the structured test in a URL fragment, so a colleague can reproduce the issue without an account. A separate worksheet accepts manually observed delivery times. Missing evidence has its own symbol, a question mark.

## What I measured

I checked 147 combinations of baseline, candidate and trigger against an explicit expectation table. A second exercise varied harmless steps across 288 synthetic runs. A comparator looking only at class status and vacancy missed all 64 planted delivery violations. The promise checks found all 64, reproduced each on a shorter or already minimal tape, and flagged none of the 224 clean cases.

That result says something narrow. The planted faults affect delivery, a field the screen comparator cannot see. The exercise does not measure real-world accuracy or staff time saved. Next time I would ask studio owners to bring de-identified test traces before deciding which sentences to support. I would also time how long it takes another person to reproduce a failure from a link versus a written ticket.

## The deployment decision

The [Amplify skill in the AWS Agent Toolkit](https://github.com/aws/agent-toolkit-for-aws/tree/main/skills/core-skills/aws-amplify) gave me a useful constraint. For plain HTML, isolate the files the visitor needs and deploy that folder as a prebuilt site. I put the page, stylesheet and two browser modules in public. Tests, development notes and evaluation records stay outside. A content security policy blocks connections from the application code.

The target is AWS Amplify Gen 3 Basic at zero dollars per month. Local simulation has no per-test model, database or messaging bill. There are no paid integrations. That cost estimate assumes the free plan and no paid upgrades. A real booking integration would need a new estimate and a privacy review.

The question I want owners to ask before accepting a change is simple. If our fix protects one customer, who else might it quietly let down?
