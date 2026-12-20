# 02 · Media library (originals)

Every original photograph, video and audio file, by subject. **Nothing here is ever edited in place.** The Creative Studio discovers web-friendly files automatically (JPEG, PNG, WebP, SVG, MP4, WebM, MP3, WAV, M4A) and lists them in the Brand and Media Library module.

- Run `npm run media:manifest` after adding files: it adds entries to `manifest.json` and keeps the descriptions you have written.
- Describe every file (description = alt text), credit the photographer, and set `consent` for anything with people.
- Camera RAW, log footage and project files go in a `_raw/` subfolder (ignored by git) or on shared storage. Files over 50 MB should use Git LFS or shared storage; the manifest script lists them.
- Edited and exported versions live in `04-content-production/`, so originals are never duplicated or overwritten.

## Imported from the Sacred Vine website (2026-12-20)
Every photo and film on the Sacred Vine website (69 files: the largest version of each image and both versions of each journey film) is in this library, described in `manifest.json` with `source` pointing to its place on the website. Re-run `python3 scripts/import-sacred-vine-media.py` if the website gains new media.

- File dates are the import date; the shoot dates are unknown.
- People: the owner confirmed on 2026-12-20 that everyone pictured has agreed, so those files are marked `release-on-file`. Keep the signed releases with the team.
- Ceremony moments (the ceremony circle, the maloca at night, the smoke blessing, the flower bath, the maestros in the maloca) were approved for posting by the owner on 2026-12-20.
- The owner's own uploads are in `/photos-and-videos/`, not here.
- `website-assets/` holds the website's graphics: the Cosmic intro illustrations, textures and composites. They are not photographs of the retreat.
- Three golden-hour images (tambo and cabin, pavilion and cabin, tambo in a clearing) are marked as references: confirm they show the retreat before presenting them as photographs.
