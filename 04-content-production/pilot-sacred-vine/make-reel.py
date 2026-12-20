"""Cut the pilot reel 'The Amazon Journey' (1080x1920, 30 fps) from the website's own footage.

Each shot: cover-crop to 9:16, the website's golden-hour grade, its title overlay fading in and out,
then 0.6 s crossfades between shots. Silent: add licensed music or a real ambient recording in Instagram.
Run: python3 04-content-production/pilot-sacred-vine/make-reel.py  (needs ffmpeg and exports/03-reel-overlays-*.png)
"""
import os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SV = os.environ.get('SACRED_VINE_MEDIA', '/home/user/dattatreyaprabhu/sacred-vine/public/media')
EXP = os.path.join(HERE, 'exports')
FADE = 0.6

# (source, start, duration, overlay)
SHOTS = [
    ('voyage/amazon-aerial-1080.mp4', 1.5, 3.8, '03-reel-overlays-01.png'),
    ('journey/01-iquitos-tall.mp4', 0.0, 2.8, '03-reel-overlays-02.png'),
    ('journey/02-river-wide.mp4', 0.4, 3.6, '03-reel-overlays-03.png'),
    ('journey/03-landing-tall.mp4', 1.8, 3.6, '03-reel-overlays-04.png'),
    ('journey/04-village-tall.mp4', 0.2, 3.4, '03-reel-overlays-05.png'),
    ('journey/05-track-tall.mp4', 0.0, 3.1, '03-reel-overlays-06.png'),
    ('journey/06-arrive-tall.mp4', 0.2, 4.2, '03-reel-overlays-07.png'),
]
END_CARD, END_DUR = '03-reel-overlays-08.jpg', 3.6

GRADE = ('eq=saturation=1.1:contrast=1.05:brightness=-0.012,'
         'colorbalance=rs=0.03:gs=0.01:bs=-0.04:rm=0.035:gm=0.01:bm=-0.035:rh=0.02:bh=-0.03,'
         'vignette=angle=PI/5')

args, filters = ['ffmpeg', '-y', '-v', 'error'], []
for i, (src, start, dur, ov) in enumerate(SHOTS):
    args += ['-ss', str(start), '-t', str(dur), '-i', os.path.join(SV, src)]
    args += ['-loop', '1', '-t', str(dur), '-i', os.path.join(EXP, ov)]
    v, o = 2 * i, 2 * i + 1
    filters.append(f'[{v}:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,{GRADE},format=yuv420p[b{i}]')
    filters.append(f'[{o}:v]format=rgba,fade=in:st=0.35:d=0.7:alpha=1,fade=out:st={dur - 0.9:.2f}:d=0.6:alpha=1[t{i}]')
    filters.append(f'[b{i}][t{i}]overlay=0:0:shortest=1,format=yuv420p[s{i}]')
n = len(SHOTS)
args += ['-loop', '1', '-t', str(END_DUR), '-i', os.path.join(EXP, END_CARD)]
filters.append(f'[{2 * n}:v]scale=1080:1920,setsar=1,fps=30,format=yuv420p,fade=out:st={END_DUR - 0.7}:d=0.7[s{n}]')

durs = [s[2] for s in SHOTS] + [END_DUR]
prev, offset = 's0', 0.0
for i in range(1, n + 1):
    offset += durs[i - 1] - FADE
    out = f'x{i}'
    filters.append(f'[{prev}][s{i}]xfade=transition=fade:duration={FADE}:offset={offset:.2f}[{out}]')
    prev = out
filters.append(f'[{prev}]fade=in:st=0:d=0.5[final]')

target = os.path.join(EXP, '03-amazon-journey-reel.mp4')
args += ['-filter_complex', ';'.join(filters), '-map', '[final]', '-c:v', 'libx264', '-profile:v', 'high',
         '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', target]
subprocess.run(args, check=True)
print('wrote', os.path.relpath(target, HERE), f'{sum(durs) - FADE * n:.1f}s')
