// Strategy data, read straight from the repository so the Studio and the strategy
// documents can never drift apart.
import pillarsData from '@strategy/content-pillars/pillars.json';
import seriesData from '@strategy/content-pillars/series.json';
import ideasData from '@strategy/content-ideas/ideas.json';
import ctasData from '@strategy/calls-to-action/ctas.json';
import hashtagData from '@strategy/hashtag-research/hashtags.json';
import captionData from '@strategy/caption-library/captions.json';
import campaignData from '@strategy/campaigns/campaigns.json';

export const pillars = pillarsData.pillars;
export const series = seriesData.series;
export const ideas = ideasData.ideas;
export const ctas = ctasData.ctas;
export const hashtags = hashtagData;
export const captions = captionData;
export const campaignsSeed = campaignData.campaigns;

export const pillarById = (id) => pillars.find((p) => p.id === id);
export const seriesById = (id) => series.find((s) => s.id === id);
export const ctaById = (id) => ctas.find((c) => c.id === id);
export const FORMATS = [['post', 'Feed post'], ['carousel', 'Carousel'], ['reel', 'Reel'], ['story', 'Story']];
export const STAGES = [
  ['idea', 'Ideas'], ['planned', 'Planned'], ['production', 'In production'], ['review', 'Ready for review'], ['approved', 'Approved'], ['published', 'Published'],
];
export const PUBLISHING = [['not-scheduled', 'Not scheduled'], ['scheduled', 'Scheduled in Meta'], ['posted', 'Posted'], ['boosted', 'Posted and boosted']];
export const stageLabel = (id) => STAGES.find(([s]) => s === id)?.[1] || id;
