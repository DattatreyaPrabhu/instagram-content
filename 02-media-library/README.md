# 02 · Media library (originals)

Every original photograph, video and audio file, by subject. **Nothing here is ever edited in place.** The Creative Studio discovers web-friendly files automatically (JPEG, PNG, WebP, SVG, MP4, WebM, MP3, WAV, M4A) and lists them in the Brand and Media Library module.

- Run `npm run media:manifest` after adding files: it adds entries to `manifest.json` and keeps the descriptions you have written.
- Describe every file (description = alt text), credit the photographer, and set `consent` for anything with people.
- Camera RAW, log footage and project files go in a `_raw/` subfolder (ignored by git) or on shared storage. Files over 50 MB should use Git LFS or shared storage; the manifest script lists them.
- Edited and exported versions live in `04-content-production/`, so originals are never duplicated or overwritten.
