import type { ArticleSection } from '../japanArticles';

export interface ArticleUpgradeEntry {
  readMinutes: number;
  summary?: string;
  abstract?: string[];
  sections: ArticleSection[];
}

export type ArticleUpgradeMap = Record<string, ArticleUpgradeEntry>;
