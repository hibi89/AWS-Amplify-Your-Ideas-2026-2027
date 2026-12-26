# Build record · AWS Agent Toolkit / aws-amplify

2026-12-26 · Amplify Your Ideas · KEEPWORD

Official source: [AWS Agent Toolkit, core aws-amplify skill](https://github.com/aws/agent-toolkit-for-aws/tree/554ab0a7d67c5f12181c09873c1cf19afa3b270a/skills/core-skills/aws-amplify). Installed before implementing this prototype with the Codex skill installer using Git sparse checkout. The archive route hit a long Windows path and the earlier specialized-skills location was obsolete. Local SKILL.md after LF normalization matched upstream Git blob `23b005773deeeb1f9aa28e418687003275ea2734` (metadata version 3). See [redacted local evidence](installed.txt).

Install arguments for the bundled installer:

```sh
python install-skill-from-github.py --repo aws/agent-toolkit-for-aws --method git --ref main --path skills/core-skills/aws-amplify
```

How the skill changed the build:

1. Applied the generation decision in SKILL.md. New project, no legacy Amplify files. Chose Gen 3. A single-page drill needs no identity provider, cloud database or backend.
2. Followed [getting-started.md](https://github.com/aws/agent-toolkit-for-aws/blob/554ab0a7d67c5f12181c09873c1cf19afa3b270a/skills/core-skills/aws-amplify/references/getting-started.md) for plain HTML. Browser modules are native. No package manifest, bundling step or runtime secrets. The deployable directory contains exactly index.html, style.css, engine.mjs and app.mjs.
3. Applied deployment-deploy.md isolation to the artifact. Tests, documentation and raw observations are outside the web root. The HTML CSP prevents outgoing application connections and external scripts. The browser test checks requests and failures.
4. The local build is reproducible separately from any hosting claim. Use a verified free Basic account only. Never opt into paid plans or overages.

## Production verification · 2026-12-26

[KEEPWORD](https://keepword-studio.amplify.app/) was deployed through the Amplify Gen 3 console in ap-southeast-2 using a prebuilt ZIP of the four files from public/ at commit a685999. The console reported Succeeded. No remote build, database, authentication, Git integration or paid upgrade was selected. This is a manual deployment. Git pushes do not update it.

Unauthenticated HTTPS requests returned 200 and identical bytes for all four files. The deployed site passed the Chromium checks at 320, 390, 768, 1024 and 1440 CSS pixels, including the saved replay URL, repair, valid cancellation, missed notification and export. The three-engine matrix in browser.txt is local.

Reproduce with `python browser_test.py https://keepword-studio.amplify.app/ chromium`.

## Alternative CLI route for a fresh authorized workspace

Run from the project root with a current AWS CLI v2 and Node 22+. Use the same supported region throughout. Authenticate if required. Check that the name is unused, or confirm ownership before reusing an existing app. Do not overwrite another app.

```sh
aws amplifygen3 app list
aws amplifygen3 app get --app sovia-keepword
aws amplifygen3 create --name sovia-keepword
aws amplifygen3 deploy --prebuilt public
```

The final command uploads only the four public files to preview. Check the returned Visit URL without credentials on desktop and mobile, including a deep link with a fragment, and keep the public endpoint available throughout judging. A local test does not establish live access.
