# Workflows

How work moves through the system. Each step names the Studio module and the repository folder involved.

## 1. From idea to published post

```
Idea bank ──► Planned ──► In production ──► Ready for review ──► Approved ──► Published
(ideas.json)  (date set)  (design/shoot)    (export linked)      (Thursday)   (results in 7 days)
```

1. **Idea.** Planner → Idea bank → *Plan this* (or New item). Stage: *Ideas*.
2. **Plan.** Give it a date (drag onto the calendar). Choose pillar, series, campaign, CTA. Stage moves to *Planned* automatically when dated.
3. **Produce.** "Create design" opens the series template in the Post Designer, Carousel Creator or Story Designer, or plan a reel in Reel Production. Move to *In production*.
4. **Review.** Export, linking to the calendar item: the export is added to the item's media and the item moves to *Ready for review*. Write the caption and hashtags in the item.
5. **Approve.** At Thursday's review, move approved items to *Approved*. Copy final files into `04-content-production/finished-exports/`.
6. **Publish.** Schedule in Meta Business Suite (set Publishing to *Scheduled in Meta*). After it goes out, move to *Published*.
7. **Measure.** Seven days later, enter results in the item's Performance fields. The Dashboard reminds you.

## 2. New media intake
1. Copy web-friendly files into `02-media-library/<category>/` with the naming convention; RAW to `_raw/` or shared storage.
2. `npm run media:manifest`, then write descriptions, credits and consent in `manifest.json`.
3. Commit and push. Everyone's Studio now shows the files.
4. Quick alternative: upload in the Studio library (stays in that browser until someone adds it to the repository).

## 3. Consent
1. Before filming anyone identifiable, get a signed release (kept in the team's secure storage, not in git).
2. Set *Consent and rights* to "Signed release on file" in the library (or `consent: "release-on-file"` in the manifest).
3. Anything uploaded to Founders and team, Guest experiences, or Shipibo art and culture starts as "Release pending". The Dashboard flags planned posts that use it.

## 4. Reel production
Reel Production → New reel plan (from one of nine templates) → Brief → Script → Storyboard → Shot list (print it) → shoot → link footage in Assets → edit in your video editor following *Edit and sound* → design the cover (Design cover) → Add to calendar → review → publish.

## 5. Weekly rhythm
| Day | What |
|---|---|
| Monday | Plan the week after next in the Planner; check the Dashboard's *Needs attention* |
| Tuesday–Wednesday | Shoots and design |
| Thursday 16:00 | Review: approve or send back everything due the following week |
| Friday | Schedule approved items in Meta Business Suite; answer the week's questions (feeds the FAQ series) |

## 6. Monthly review
1. Planner → ⋯ → Export calendar (CSV) into `06-content-calendar/performance-records/YYYY-MM.csv`.
2. Write `YYYY-MM.md`: top posts by saves and shares, what to repeat, what to drop, pillar mix against target (Dashboard).
3. Draft next month's plan as JSON in `06-content-calendar/monthly-plans/` or directly in the Planner.

## 7. Sharing work between people
The Studio stores work in each person's browser. To share:
- **Designs:** ⋯ → Download project file (embeds uploaded pictures) → commit to `04-content-production/<format>/` → the other person imports it.
- **Calendar:** Planner → ⋯ → Export calendar (JSON) → `06-content-calendar/publishing-schedule/` → Import calendar.
- **Final files:** `04-content-production/finished-exports/`.
