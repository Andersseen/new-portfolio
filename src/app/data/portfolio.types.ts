import type { GlyphName } from '../ui/glyph';

export interface SocialLink {
  icon: string;
  url: string;
  color: string;
  label?: string;
}

export interface StackItem {
  name: string;
  icon: string;
}

export interface ServiceItem {
  text: string;
  icon: GlyphName;
  details?: string;
}

export interface ProjectDetail {
  title: string;
  role: string;
  description: string;
  tech: string[];
  link: string;
  image: { src: string; width: number; height: number; alt: string };
}

export interface CommunityItem {
  role: string;
  organization: string;
  icon: GlyphName;
  description: string;
  repoUrl: string;
  demoUrl: string;
  category: 'projects' | 'games' | 'templates';
}

export interface CommunityDetails {
  items: CommunityItem[];
  labels: Record<
    'projectsTab' | 'templatesTab' | 'gamesTab' | 'liveDemo' | 'githubRepo' | 'viewProject',
    string
  >;
}

export interface EcosystemPackage {
  title: string;
  icon: GlyphName;
  description: string;
  url: string;
}

export interface StackCategory {
  name: string;
  items: { name: string; slug: string }[];
}

export interface Article {
  title: string;
  description: string;
  url: string;
}

export interface ArticlesDetails {
  articles: Article[];
  labels: { heading: string; viewMore: string; noArticles: string; blogMessage: string };
  viewMoreUrl: string;
}

export type PortfolioItemType =
  | 'projects'
  | 'community'
  | 'design'
  | 'social'
  | 'services'
  | 'stack'
  | 'articles'
  | 'about';

export interface PortfolioItem {
  id: string;
  type: PortfolioItemType;
  title: string;
  description?: string;
  /** Shape depends on `type`; each detail view narrows it. */
  details?: unknown;
  colSpan?: 'col-span-1' | 'col-span-2';
  content?: SocialLink[] | StackItem[] | ServiceItem[];
}
