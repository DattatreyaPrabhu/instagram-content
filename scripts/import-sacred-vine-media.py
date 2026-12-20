"""Import every photo and film from the Sacred Vine website into 02-media-library/.

Keeps the largest version of each image and the best version of each film, renames them to the
library's convention, and writes their manifest entries (description, tags, credit, consent).
Run: python3 scripts/import-sacred-vine-media.py [path to sacred-vine checkout]
Then: npm run media:manifest
"""
import json, os, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SV = os.path.join(sys.argv[1] if len(sys.argv) > 1 else '/home/user/dattatreyaprabhu/sacred-vine', 'public/media')
LIB = os.path.join(ROOT, '02-media-library')
DATE = '2026-12-20'  # import date; shoot dates unknown
CREDIT = 'Sacred Vine website (owner supplied)'
OWNER_OK = 'release-on-file'  # owner confirmed on 2026-12-20 that everyone pictured agreed; keep the signed releases with the team
CEREMONY = 'Ceremony moment: not for Instagram under the content rules unless the owner decides otherwise.'
REF = 'Golden-hour reference image used on the website. Confirm it shows the retreat before presenting it as a photograph.'
ILLU = 'Illustration or graphic, not a photograph of the retreat.'

# source, folder, subject_detail, name, description, tags, consent
M = [
    # Amazon rainforest
    ('voyage/amazon-aerial-poster.webp', 'amazon-rainforest', 'rainforest_aerial-canopy', 'Rainforest canopy from the air', 'Aerial view over unbroken rainforest canopy under soft morning haze.', ['aerial', 'canopy', 'drone'], 'not-required'),
    ('voyage/river-aerial-poster.webp', 'amazon-rainforest', 'rainforest_misty-canopy', 'Misty canopy', 'Low cloud over the rainforest canopy, hills on the horizon.', ['aerial', 'mist', 'canopy'], 'not-required'),
    ('stay/main-hall-poster.webp', 'amazon-rainforest', 'rainforest_canopy-crowns', 'Canopy crowns in gold light', 'Tree crowns seen from above in warm late light.', ['aerial', 'canopy', 'golden hour'], 'not-required'),
    # Amazon river
    ('journey/02-river-wide.webp', 'amazon-river', 'river_winding-aerial', 'The winding Amazon', 'Aerial of the Amazon River winding through rainforest, clouds overhead.', ['aerial', 'river', 'journey'], 'not-required'),
    ('journey/03-landing-wide.webp', 'amazon-river', 'river_landing-sinchicuy-wide', 'Landing near Sinchicuy (wide)', 'The boat at the riverbank near Sinchicuy at dawn; travellers step ashore.', ['river', 'boat', 'journey', 'dawn'], OWNER_OK),
    ('journey/03-landing-tall.webp', 'amazon-river', 'river_landing-sinchicuy-tall', 'Landing near Sinchicuy (vertical)', 'The riverbank at dawn with the boat moored below; a traveller walks down.', ['river', 'boat', 'journey', 'dawn', 'vertical'], OWNER_OK),
    # Accommodation
    ('stay/room1-a.webp', 'accommodation', 'accommodation_room-one-exterior', 'Room one', 'Wooden guest cabin with a red roof on stilts, among banana palms.', ['room', 'cabin'], 'not-required'),
    ('stay/room1-b.webp', 'accommodation', 'accommodation_room-one-steps', 'Room one, steps and veranda', 'The cabin veranda with hammock and wooden steps.', ['room', 'cabin', 'veranda'], 'not-required'),
    ('stay/room2-a.webp', 'accommodation', 'accommodation_room-two-exterior', 'Room two', 'Second guest cabin above a meadow path, forest behind.', ['room', 'cabin'], 'not-required'),
    ('stay/room2-b.webp', 'accommodation', 'accommodation_room-two-path', 'Room two, the path', 'The path through the meadow to the second cabin.', ['room', 'cabin', 'path'], 'not-required'),
    ('journey/06-arrive-wide.webp', 'accommodation', 'accommodation_arrival-wide', 'Arriving at the retreat (wide)', 'The thatched building at the end of the track, on the retreat land.', ['arrival', 'journey', 'tambo'], 'not-required'),
    ('journey/06-arrive-tall.webp', 'accommodation', 'accommodation_arrival-tall', 'Arriving at the retreat (vertical)', 'The thatched building seen from the meadow on arrival.', ['arrival', 'journey', 'vertical'], 'not-required'),
    ('tambo-cabin-2000.webp', 'accommodation', 'accommodation_tambo-and-cabin-reference', 'Tambo and cabin (reference)', REF, ['reference', 'golden hour', 'tambo'], 'not-required'),
    ('pavilion-cabin-2000.webp', 'accommodation', 'accommodation_pavilion-and-cabin-reference', 'Pavilion and cabin (reference)', REF, ['reference', 'golden hour', 'pavilion'], 'not-required'),
    # Maloca
    ('stay/maloca-a.webp', 'maloca', 'maloca_exterior-forest', 'The maloca in the forest', 'The round thatched maloca with screened walls among tall trees.', ['maloca', 'exterior'], 'not-required'),
    ('stay/maloca-b.webp', 'maloca', 'maloca_entrance', 'Maloca entrance', 'The maloca entrance with curtains drawn back and wooden steps.', ['maloca', 'entrance'], 'not-required'),
    ('stay/maloca-c.webp', 'maloca', 'maloca_interior-empty', 'Inside the maloca', 'Empty maloca interior: polished wooden floor, thatched roof, screened walls.', ['maloca', 'interior'], 'not-required'),
    ('pillar-journey.webp', 'maloca', 'maloca_interior-light', 'Maloca interior in warm light', 'The empty maloca with low sun across the floorboards.', ['maloca', 'interior', 'golden hour'], 'not-required'),
    ('moments/maloca-night.webp', 'maloca', 'maloca_night-gathering', 'The maloca at night', CEREMONY, ['maloca', 'night', 'ceremony'], 'do-not-publish'),
    # Main hall
    ('stay/main-hall-interior.webp', 'main-hall', 'main-hall_dining', 'The main hall', 'The main hall: carved chairs, long tables, hammock, screened walls onto banana palms.', ['main hall', 'dining', 'interior'], 'not-required'),
    ('moments/conversation.webp', 'main-hall', 'main-hall_conversation', 'Conversation in the main hall', 'Guests and the maestro talking at a table in the main hall.', ['main hall', 'people', 'conversation'], OWNER_OK),
    # Gardens and grounds
    ('moments/land-dusk.webp', 'gardens', 'grounds_land-at-dusk', 'The land at dusk', 'The cleared retreat land at dusk, a building in the distance, forest around.', ['grounds', 'dusk', 'land'], 'not-required'),
    ('tambo-clearing-2000.webp', 'gardens', 'grounds_tambo-clearing-reference', 'Tambo in a clearing (reference)', REF, ['reference', 'clearing', 'golden hour'], 'not-required'),
    # Founders and team
    ('team/founder.webp', 'founders-and-team', 'team_founder-portrait', 'Founder portrait', 'Portrait of the founder at the retreat.', ['portrait', 'founder'], OWNER_OK),
    ('team/maestro.webp', 'founders-and-team', 'team_maestro-portrait', 'Maestro portrait', 'Portrait of the maestro.', ['portrait', 'maestro'], OWNER_OK),
    ('team/maestra.webp', 'founders-and-team', 'team_maestra-portrait', 'Maestra portrait', 'Portrait of the maestra.', ['portrait', 'maestra'], OWNER_OK),
    ('moments/maestro.webp', 'founders-and-team', 'team_maestro-on-the-veranda', 'The maestro on the veranda', 'The maestro seated on a wooden veranda in embroidered dress.', ['portrait', 'maestro'], OWNER_OK),
    ('philosophy-hosts.webp', 'founders-and-team', 'team_hosts-on-the-land', 'The hosts', 'The maestro and maestra standing on the retreat land, cabins behind.', ['portrait', 'hosts'], OWNER_OK),
    ('our-story-team.webp', 'founders-and-team', 'team_group-under-the-tambo', 'The team and guests', 'Group photograph of the team and guests under a thatched roof.', ['group', 'team', 'guests'], OWNER_OK),
    # Guest experiences
    ('moments/canoe.webp', 'guest-experiences', 'guests_canoe-on-a-tributary', 'Canoe on a tributary', 'A guest reclines in a wooden canoe on a dark river between walls of forest.', ['river', 'canoe', 'guest'], OWNER_OK),
    ('philosophy-visitors.webp', 'guest-experiences', 'guests_two-visitors', 'Two visitors', 'Two guests on the retreat land, smoke drifting through the trees behind.', ['guests', 'portrait'], OWNER_OK),
    ('journey/01-iquitos-wide.webp', 'guest-experiences', 'journey_iquitos-airport-wide', 'Iquitos airport (wide)', 'Passengers leave the plane on the apron at Iquitos airport.', ['journey', 'iquitos', 'airport', 'travel'], OWNER_OK),
    ('journey/01-iquitos-tall.webp', 'guest-experiences', 'journey_iquitos-airport-tall', 'Iquitos airport (vertical)', 'The plane at Iquitos airport under a wide sky.', ['journey', 'iquitos', 'airport', 'travel', 'vertical'], OWNER_OK),
    ('journey/04-village-wide.webp', 'guest-experiences', 'journey_sinchicuy-village-wide', 'Through Sinchicuy village (wide)', 'Travellers carry bags along the path through Sinchicuy village.', ['journey', 'village', 'travel'], OWNER_OK),
    ('journey/04-village-tall.webp', 'guest-experiences', 'journey_sinchicuy-village-tall', 'Through Sinchicuy village (vertical)', 'The village path under palms, travellers walking ahead.', ['journey', 'village', 'travel', 'vertical'], OWNER_OK),
    ('journey/05-track-wide.webp', 'guest-experiences', 'journey_dirt-track-wide', 'The long dirt track (wide)', 'A traveller walks the red dirt track through forest towards the retreat.', ['journey', 'track', 'travel'], OWNER_OK),
    ('journey/05-track-tall.webp', 'guest-experiences', 'journey_dirt-track-tall', 'The long dirt track (vertical)', 'The red track between tall grass and trees.', ['journey', 'track', 'travel', 'vertical'], OWNER_OK),
    ('moments/flower-bath.webp', 'guest-experiences', 'guests_flower-bath', 'Flower bath', CEREMONY, ['ceremony', 'flower bath'], 'do-not-publish'),
    ('moments/smoke-blessing.webp', 'guest-experiences', 'guests_smoke-blessing', 'Smoke blessing', CEREMONY, ['ceremony', 'smoke'], 'do-not-publish'),
    ('moments/ceremony-circle.webp', 'guest-experiences', 'guests_ceremony-circle', 'Ceremony circle', CEREMONY, ['ceremony', 'maloca'], 'do-not-publish'),
    ('pillar-ceremonies.webp', 'guest-experiences', 'guests_maloca-with-the-maestros', 'In the maloca with the maestros', CEREMONY, ['ceremony', 'maloca'], 'do-not-publish'),
    # Website graphics and illustrations
    ('intro-origin.webp', 'website-assets', 'cosmic_origin-vortex', 'Cosmic origin', ILLU + ' Cosmic intro: golden vortex in a galaxy.', ['cosmic', 'illustration'], 'not-required'),
    ('intro-connection.webp', 'website-assets', 'cosmic_connection-web', 'Cosmic connection', ILLU + ' Cosmic intro: golden web of light.', ['cosmic', 'illustration'], 'not-required'),
    ('intro-inner.webp', 'website-assets', 'cosmic_inner-world', 'Inner world', ILLU + ' Cosmic intro: glowing sphere on golden rings.', ['cosmic', 'illustration'], 'not-required'),
    ('intro-reach.webp', 'website-assets', 'cosmic_reach', 'Reach', ILLU + ' Cosmic intro: hand reaching to a screen of light.', ['cosmic', 'illustration'], 'not-required'),
    ('intro-threshold.webp', 'website-assets', 'cosmic_threshold', 'Threshold', ILLU + ' Cosmic intro: hand of light touching a panel.', ['cosmic', 'illustration'], 'not-required'),
    ('voyage/earth-4k.webp', 'website-assets', 'cosmic_earth-map', 'Earth texture', ILLU + ' Earth map texture used for the website globe.', ['cosmic', 'texture', 'globe'], 'not-required'),
    ('voyage/cloud-1.webp', 'website-assets', 'texture_cloud-one', 'Cloud texture one', ILLU + ' Cloud overlay texture.', ['texture', 'cloud'], 'not-required'),
    ('voyage/cloud-2.webp', 'website-assets', 'texture_cloud-two', 'Cloud texture two', ILLU + ' Cloud overlay texture.', ['texture', 'cloud'], 'not-required'),
    ('mist-a.webp', 'website-assets', 'texture_mist-one', 'Mist texture one', ILLU + ' Drifting mist overlay.', ['texture', 'mist'], 'not-required'),
    ('mist-b.webp', 'website-assets', 'texture_mist-two', 'Mist texture two', ILLU + ' Drifting mist overlay.', ['texture', 'mist'], 'not-required'),
    ('journey/00-into-amazon.webp', 'website-assets', 'journey_plane-over-the-amazon', 'Plane over the Amazon', ILLU + ' Composite of a plane above the winding river.', ['journey', 'composite', 'illustration'], 'not-required'),
    ('pillar-amazon.webp', 'website-assets', 'nature_hummingbird-heliconia', 'Hummingbird and heliconia', ILLU + ' Hummingbird at a heliconia flower; confirm its source before posting.', ['nature', 'bird', 'reference'], 'not-required'),
    ('pillar-safety.webp', 'website-assets', 'symbol_hands-and-light', 'Hands holding light', ILLU + ' Hands holding a glowing drop under a leaf.', ['symbol', 'illustration'], 'not-required'),
    # Films
    ('voyage/amazon-aerial-1080.mp4', 'video-footage', 'film_rainforest-aerial', 'Rainforest aerial (film, 16 s)', 'Drone film gliding over the rainforest canopy. 1920x1080.', ['film', 'aerial', 'canopy'], 'not-required'),
    ('voyage/river-aerial-1080.mp4', 'video-footage', 'film_misty-canopy-aerial', 'Misty canopy aerial (film, 9 s)', 'Drone film over misty canopy. 1920x1080.', ['film', 'aerial', 'mist'], 'not-required'),
    ('stay/main-hall-1080.mp4', 'video-footage', 'film_main-hall', 'The main hall (film, 17 s)', 'Film of the main hall used on the website. 1920x1080.', ['film', 'main hall'], 'not-required'),
] + [
    (f'journey/{n}-{v}.mp4', 'video-footage', f'film_journey-{n[3:]}-{"vertical" if v == "tall" else "wide"}', f'Journey: {label} ({"vertical" if v == "tall" else "wide"} film)', desc, ['film', 'journey'] + (['vertical'] if v == 'tall' else []), OWNER_OK)
    for n, label, desc in [
        ('01-iquitos', 'Iquitos airport', 'Arriving at Iquitos airport.'),
        ('02-river', 'Along the Amazon', 'Aerial of the winding Amazon River.'),
        ('03-landing', 'Landing near Sinchicuy', 'The boat at the riverbank at dawn.'),
        ('04-village', 'Sinchicuy village', 'Walking through Sinchicuy village.'),
        ('05-track', 'The dirt track', 'Walking the dirt track to the retreat.'),
        ('06-arrive', 'Arrival', 'Arriving at the retreat land.'),
    ] for v in ('wide', 'tall')
]

man_path = os.path.join(LIB, 'manifest.json')
man = json.load(open(man_path))
by = {a['path']: a for a in man['assets']}
copied = 0
for src, folder, subj, name, desc, tags, consent in M:
    ext = os.path.splitext(src)[1]
    rel = f'02-media-library/{folder}/{DATE}_{subj}_v01{ext}'
    dst = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if not os.path.exists(dst):
        shutil.copy2(os.path.join(SV, src), dst); copied += 1
    entry = by.get(rel, {})
    entry.update({'path': rel, 'category': folder, 'name': name, 'description': desc, 'tags': ['sacred vine'] + tags,
                  'credit': CREDIT, 'consent': consent, 'shotOn': entry.get('shotOn', ''), 'source': f'sacred-vine/public/media/{src}'})
    by[rel] = entry
man['assets'] = sorted(by.values(), key=lambda a: a['path'])
json.dump(man, open(man_path, 'w'), indent=2, ensure_ascii=False); open(man_path, 'a').write('\n')
print(f'{len(M)} website files catalogued, {copied} copied.')
