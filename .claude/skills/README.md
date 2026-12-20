# Agent skills

Skills that Claude Code loads automatically in this repository. They are third-party and kept as published, except for the changes listed here.

| Skill | Source | Licence | Changes |
|---|---|---|---|
| `find-skills` | [vercel-labs/skills](https://github.com/vercel-labs/skills) | see source | none |
| `ig-*` (13 skills) | [Jakeschincariol/instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill) | MIT, see `LICENSE-instagram-agent-skill` | `~/.claude/instagram/` changed to `.claude/instagram/`, so the voice file, plan, swipe file and log stay in this repository |
| `remotion-best-practices` | [remotion-dev/skills](https://github.com/remotion-dev/skills) | see source | none. It holds every Remotion skill (create, captions, render and more) |

## Instagram skills
Each one reads `.claude/instagram/voice.md`, which draws on `brand.json`, the positioning document and the content rules in `CLAUDE.md`. Where a skill's advice disagrees with those, the repository wins. The skills only draft: nothing is posted, commented or sent without a person doing it.

## Remotion
Remotion makes real videos from code, for example turning a reel plan from `05-design-templates/reel-templates/` into a video. It is free for individuals and companies of up to three people; larger companies need a [company licence](https://www.remotion.dev/license). No Remotion project exists in this repository yet.

## Updating
Re-download a skill from its source and re-apply the changes above. To find new skills, use `find-skills`.
