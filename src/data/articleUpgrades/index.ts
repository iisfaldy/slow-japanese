import type { ArticleBlock, ArticleSection, JapanArticle } from '../japanArticles';
import { BATCH_1_VISA_KERJA } from './batch1VisaKerja';
import { BATCH_2_UJIAN_BELAJAR } from './batch2UjianBelajar';
import { BATCH_3_KEHIDUPAN } from './batch3Kehidupan';
import { BATCH_4_BUDAYA_EVENT } from './batch4BudayaEvent';
import type { ArticleUpgradeMap } from './types';

// Keep original rich storytelling for articles whose pre-existing copy already has
// detailed dates, full festival schedules, or specific multi-item breakdowns.
const PRESERVE_RICH_ORIGINALS = new Set<string>([
  'art-japan-events',
  'art-matsuri-calendar',
  'art-daftar-festival-jepang-lengkap',
  'art-5-artis-masuk-anime-ikonik',
  'art-5-mainan-jepang-ngangenin',
  'art-5-tempat-keren-di-anime',
  'art-5-alasan-harus-ke-jepang',
  'art-5-kebiasaan-anti-malas',
  'art-5-hal-gaboleh-di-jepang',
  'art-kendou-guide',
  'art-artis-legendaris-jepang',
]);

export const ALL_ARTICLE_UPGRADES: ArticleUpgradeMap = {
  ...BATCH_1_VISA_KERJA,
  ...BATCH_2_UJIAN_BELAJAR,
  ...BATCH_3_KEHIDUPAN,
  ...BATCH_4_BUDAYA_EVENT,
};

function convertSectionToBlocks(sec: ArticleSection): ArticleSection {
  if (sec.blocks && sec.blocks.length > 0) {
    return sec;
  }

  const blocks: ArticleBlock[] = [];
  const paragraphs = sec.body || [];

  // Place first paragraph, then genuine topic-matched inline photo (if any),
  // then remaining paragraphs, bullets, and tables for balanced reading rhythm.
  if (paragraphs.length > 0) {
    blocks.push({ type: 'paragraph', text: paragraphs[0] });
  }
  if (sec.image) {
    blocks.push({
      type: 'image',
      src: sec.image,
      alt: sec.imageAlt || sec.heading,
      caption: sec.imageCaption,
      sourceLabel: sec.imageSourceLabel,
      sourceUrl: sec.imageSourceUrl,
    });
  }
  for (let i = 1; i < paragraphs.length; i++) {
    blocks.push({ type: 'paragraph', text: paragraphs[i] });
  }
  if (sec.bullets && sec.bullets.length > 0) {
    blocks.push({ type: 'bullets', items: sec.bullets });
  }
  if (sec.table && sec.table.headers.length > 0) {
    blocks.push({
      type: 'table',
      headers: sec.table.headers,
      rows: sec.table.rows,
    });
  }

  return {
    ...sec,
    blocks,
  };
}

export function applyArticleUpgrades(articles: JapanArticle[]): JapanArticle[] {
  return articles.map((article) => {
    const hasExistingBlocks = article.sections.some(
      (sec) => sec.blocks && sec.blocks.length > 0
    );

    if (hasExistingBlocks) {
      return {
        ...article,
        sections: article.sections.map(convertSectionToBlocks),
      };
    }

    if (PRESERVE_RICH_ORIGINALS.has(article.id)) {
      return {
        ...article,
        sections: article.sections.map(convertSectionToBlocks),
      };
    }

    const upgrade = ALL_ARTICLE_UPGRADES[article.id];
    if (upgrade) {
      return {
        ...article,
        readMinutes: Math.max(article.readMinutes, upgrade.readMinutes),
        summary: upgrade.summary ?? article.summary,
        abstract: upgrade.abstract ?? article.abstract,
        sections: upgrade.sections.map(convertSectionToBlocks),
      };
    }

    return {
      ...article,
      sections: article.sections.map(convertSectionToBlocks),
    };
  });
}
