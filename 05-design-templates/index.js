// Registry of every design template. The Creative Studio and the tests import from here.
import { postTemplates } from './post-templates/index.js';
import { promotionalTemplates } from './promotional-templates/index.js';
import { educationalTemplates } from './educational-templates/index.js';
import { storyTemplates } from './story-templates/index.js';
import { reelCoverTemplates, reelPlans } from './reel-templates/index.js';
import { slideLayouts, carouselSets } from './carousel-templates/index.js';
export { TYPE_STYLES } from './typography-systems/type-styles.js';

export { slideLayouts, carouselSets, reelPlans };

/** Single-frame templates usable in the Post Designer (4:5 / 1:1). */
export const postDesignerTemplates = [...promotionalTemplates, ...educationalTemplates, ...postTemplates];
/** Single-frame templates usable in the Story Designer (9:16). */
export const storyDesignerTemplates = [...storyTemplates, ...reelCoverTemplates];

export const allTemplates = [...postDesignerTemplates, ...storyDesignerTemplates, ...slideLayouts];

export function getTemplate(id) {
  return allTemplates.find((t) => t.id === id) || carouselSets.find((t) => t.id === id) || null;
}

/** Which Studio module opens a template. */
export function moduleForTemplate(t) {
  if (!t) return null;
  if (t.format === 'story') return 'story';
  if (t.format === 'carousel' || carouselSets.includes(t)) return 'carousel';
  return 'post';
}
