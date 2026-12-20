# Agent skills

Skills that Claude Code loads automatically in this repository. They are third-party and kept as published, except for the changes listed here.

| Skill | Source | Licence | Changes |
|---|---|---|---|
| `find-skills` | [vercel-labs/skills](https://github.com/vercel-labs/skills) | see source | none |
| `ig-*` (13 skills) | [Jakeschincariol/instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill) | MIT, see `LICENSE-instagram-agent-skill` | `~/.claude/instagram/` changed to `.claude/instagram/`, so the voice file, plan, swipe file and log stay in this repository |
| `gsap-*` (6 skills) | [greensock/gsap-skills](https://github.com/greensock/gsap-skills), official | MIT | none. Core, timeline, plugins, utils, performance, ScrollTrigger: eases, timing and motion |
| `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Apache 2.0 | none. Design direction, critique, typesetting and polish |
| `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `motion-doctrine`, `cut-the-curve`, `seam-craft` | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | Apache 2.0 | none. Motion: HTML and GSAP rendered frame by frame to video, with the motion rules for seams, eases and continuity |
| `gemini-api-dev`, `gemini-api-cli` | [google-gemini/gemini-skills](https://github.com/google-gemini/gemini-skills), official | Apache 2.0 | none. Lets Claude send a film to Gemini to watch it with sound and report what's off |
| `elevenlabs-*` (text-to-speech, sound-effects, music, speech-to-text, voice-isolator) | [elevenlabs/skills](https://github.com/elevenlabs/skills), official | MIT | folders prefixed `elevenlabs-`; their setup skill left out, because it stores the key in a `.env` file |
| `remotion-best-practices` | [remotion-dev/skills](https://github.com/remotion-dev/skills) | see source | none. It holds every Remotion skill (create, captions, render and more) |

## Plugins
`.claude/settings.json` turns on [Ponytail](https://github.com/DietrichGebert/ponytail) (MIT) for sessions in this repository: a coding-style plugin that keeps the Studio's code short and simple. Its optional webhook is off, so nothing leaves the machine. The writing plugin unslop and Anthropic's claude-code-setup are installed per account from the plugin directory.

## Instagram skills
Each one reads `.claude/instagram/voice.md`, which draws on `brand.json`, the positioning document and the content rules in `CLAUDE.md`. Where a skill's advice disagrees with those, the repository wins. The skills only draft: nothing is posted, commented or sent without a person doing it.

## Remotion
Remotion makes real videos from code, for example turning a reel plan from `05-design-templates/reel-templates/` into a video. It is free for individuals and companies of up to three people; larger companies need a [company licence](https://www.remotion.dev/license). No Remotion project exists in this repository yet.

## Motion, design and review
- **GSAP and HyperFrames:** reels and animated posts are built in HTML and animated with GSAP, then rendered frame by frame to MP4. All motion follows the brand: slow, eased, never bouncy or hurried unless a piece calls for it.
- **HyperFrames usage notes:** its CLI offers to send HeyGen a usage note and to read a sign-in file for plan usage. Say no to both; nothing in this repository needs them.
- **Impeccable:** its optional command-line engine downloads a binary; the skill's design guidance works without it. The brand rules in `STYLE.md`, `brand.json` and the pilot's standing rules always win over its suggestions.
- **Gemini:** needs a Gemini API key, saved as a network secret for `generativelanguage.googleapis.com`, never in the repository. Films are uploaded to Google for analysis, so only send footage the owner has approved.

- **ElevenLabs:** voiceovers, sound effects, music beds, transcription and cleaning up voices in footage. The key is saved as a network secret for `api.elevenlabs.io`, never in a file in this repository. Never use it to imitate or reproduce icaros, or to clone anyone's voice without their written consent. Generated music and voices are labelled as such.

## Updating
Re-download a skill from its source and re-apply the changes above. To find new skills, use `find-skills`.
