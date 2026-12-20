# 03 · Content strategy

The thinking behind every post, as data the Studio reads directly.

| Folder | What it holds | Used by |
|---|---|---|
| `content-pillars/` | `pillars.json` (7 pillars, targets, guardrails), `series.json` (8 recurring series) | Planner, Dashboard pillar mix, Reel plans |
| `content-ideas/` | `ideas.json`: the idea bank (80+ ideas) | Planner → Idea bank |
| `audience-and-positioning/` | Who we speak to and how we are different | Everyone |
| `marketing-strategy/` | Goals, KPIs, funnel, rhythm | Planning |
| `campaigns/` | `campaigns.json` | Planner → Campaigns, calendar bands |
| `caption-library/` | `captions.json`: frameworks and rules | Planner caption editor |
| `hashtag-research/` | `hashtags.json`: sets and research notes | Planner, Reel publishing |
| `calls-to-action/` | `ctas.json` | Ideas, Planner, Reel publishing |

Edit the JSON, then run `npm test`: the content tests check that every idea, series and template still lines up.
