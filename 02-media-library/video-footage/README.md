# Video footage

Web-friendly video clips (H.264 MP4) for reels, organised by date and subject.

Originals only. Never overwrite or edit a file here: edited versions belong in `04-content-production/`, finished files in `04-content-production/finished-exports/`.

## What to shoot
- Clips referenced by reel plans in the Studio's Reel Production module
- Each clip trimmed to the usable moment, with handles of 1–2 s

## Rules
- Name files `YYYY-MM-DD_subject_detail_v01.ext` in lowercase with hyphens, e.g. `2027-01-08_maloca_roof-interior_v01.jpg`.
- Add a description for each file in `02-media-library/manifest.json` (run `npm run media:manifest` first). The description is used as alt text.
- Web-friendly copies (JPEG/WebP up to 4000 px, H.264 MP4) go here. Camera RAW and log footage stay in a `_raw/` subfolder, which git ignores; keep those on shared storage.
- Log and RAW camera files go in `_raw/` or shared storage. Shoot 4K 24/25 fps where possible; deliver vertical 1080 × 1920 from the edit.
