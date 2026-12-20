# Audio and music

Ambient recordings, voiceovers and licensed music.

Originals only. Never overwrite or edit a file here: edited versions belong in `04-content-production/`, finished files in `04-content-production/finished-exports/`.

## What to shoot
- Two-minute clean ambience recordings for each location and time of day
- Voiceover takes (WAV 48 kHz)
- Licensed music with its licence file alongside

## Rules
- Name files `YYYY-MM-DD_subject_detail_v01.ext` in lowercase with hyphens, e.g. `2027-01-08_maloca_roof-interior_v01.jpg`.
- Add a description for each file in `02-media-library/manifest.json` (run `npm run media:manifest` first). The description is used as alt text.
- Web-friendly copies (JPEG/WebP up to 4000 px, H.264 MP4) go here. Camera RAW and log footage stay in a `_raw/` subfolder, which git ignores; keep those on shared storage.
- Never record icaros or ceremony audio without explicit permission. Keep the licence PDF next to each music file.
