import type { PortfolioItemType } from '../data/portfolio.types';
import type { GlyphName } from '../ui/glyph';
import type { Accent } from '../ui/icon-tile';

/** The "app" each tile stands for. The tile and its dialog show the same icon and accent. */
export const IDENTITY: Record<PortfolioItemType, { icon: GlyphName; accent: Accent }> = {
  projects: { icon: 'folder', accent: 'primary' },
  community: { icon: 'users', accent: 'success' },
  design: { icon: 'puzzle', accent: 'info' },
  social: { icon: 'at', accent: 'secondary' },
  services: { icon: 'sparkles', accent: 'warning' },
  stack: { icon: 'stack', accent: 'primary' },
  articles: { icon: 'news', accent: 'info' },
  about: { icon: 'sparkles', accent: 'primary' },
};
