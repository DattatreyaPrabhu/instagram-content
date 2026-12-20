# Content production guide

For photographers, cinematographers, designers and editors. Read with the brand guidelines and the social media guidelines.

## Photography

**Kit:** full-frame body; 24–70 mm, 35 mm and 85 mm primes, 100 mm macro, 70–200 mm (wildlife: 400 mm+). Polariser for water and leaves. Tripod.

**Settings:** RAW. Expose for highlights; the forest goes dark quickly. Base ISO where possible. Correct verticals in camera or in post for architecture.

**Delivery:** JPEG, sRGB, long edge 4000 px, quality 85, into the right `02-media-library/` folder, named `YYYY-MM-DD_subject_detail_v01.jpg`. RAW files to shared storage or `_raw/`.

**Per location, always capture:** a wide, a mid, two details, a vertical (for stories) and a 4:5 crop with space for a headline.

## Video

**Capture:** 4K, 24 or 25 fps (50 fps for slow motion), 180° shutter, log profile if graded, stabilised gimbal or tripod. Record vertical-safe: frame so a 9:16 crop of a 16:9 shot works, or shoot vertical for social-only content.

**Sound:** record 2 minutes of clean ambience at every location and time of day. Lavalier microphones for interviews. Never record ceremony or icaros without explicit permission.

**Delivery from the edit:** 1080 × 1920, H.264 MP4, 15–25 Mbps, AAC 48 kHz, about -14 LUFS. Burned-in captions for speech. Cover frame designed in the Story Designer (Reel cover template).

## Planning a shoot
1. Open the reel plan in **Reel Production** (or the calendar item for stills).
2. Check the **Assets** tab: scenes without linked media are what still needs shooting.
3. Print the **Shot list** (Print shot list).
4. Check consent for every person you expect to film; bring release forms.
5. After the shoot: ingest, name, add to `02-media-library/`, run `npm run media:manifest`, describe the files, link them to scenes in the Studio.

## Designing posts, carousels and stories
1. In the **Planner**, open the item and choose "Create … design": the Studio opens the series template with the title filled in.
2. Double-click each photo slot to choose from the library. Shift-drag a photograph to reposition it; use Zoom and Focus to crop.
3. Edit text in the right-hand panel. Keep to the type styles; avoid new sizes.
4. Check: profile-grid crop (posts), safe zones (stories), slide numbers and the closing slide (carousels), empty photo slots (the export dialog warns).
5. **Export** with "Add to the library as finished content" and link it to the calendar item: the item moves to *Ready for review*.

## Writing
- Use the caption frameworks (Planner → caption → Insert a caption framework).
- Hook first; one idea; specific nouns; no hype; one call to action; 3–5 hashtags.
- Educational posts: note sources and who checked them in `04-content-production/educational-content/`.

## Review and approval
- Reviewers: one founder (content and tone) and, for cultural or plant content, the maestro or the community member concerned.
- Review in the Planner pipeline every Thursday. Approve by moving the item to *Approved*; send back by moving it to *In production* with a note in the description.

## File locations at a glance
| What | Where |
|---|---|
| Originals | `02-media-library/<category>/` |
| Work in progress, project files | `04-content-production/<format>/` |
| Approved final files | `04-content-production/finished-exports/` |
| Plans and records | `06-content-calendar/` |
