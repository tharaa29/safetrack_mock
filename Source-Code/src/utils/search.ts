import type { SearchCatalogItem, SearchItemType } from '../data/searchCatalog';

export type SearchFilterType = 'all' | SearchItemType;

export function searchCatalog(
  items: SearchCatalogItem[],
  options: {
    query?: string;
    type?: SearchFilterType;
  }
): SearchCatalogItem[] {
  const filterType = options.type ?? 'all';
  const normalized = (options.query ?? '').trim().toLowerCase();
  const tokens = normalized.split(/\s+/).filter(Boolean);

  const scored: Array<{ item: SearchCatalogItem; score: number }> = [];

  for (const item of items) {
    if (filterType !== 'all' && item.type !== filterType) {
      continue;
    }

    if (tokens.length === 0) {
      scored.push({ item, score: 1 });
      continue;
    }

    const titleLower = item.title.toLowerCase();
    const subtitleLower = item.subtitle.toLowerCase();
    const summaryLower = item.summary.toLowerCase();
    const tagsText = item.tags.join(' ').toLowerCase();
    const detailsText = item.details.join(' ').toLowerCase();
    const fullText = `${titleLower} ${subtitleLower} ${summaryLower} ${tagsText} ${detailsText}`;

    const matchesAll = tokens.every((token) => fullText.includes(token));
    if (!matchesAll) {
      continue;
    }

    let score = 0;
    for (const token of tokens) {
      if (titleLower.includes(token)) score += 10;
      if (item.tags.some((tag) => tag.toLowerCase() === token)) score += 8;
      else if (tagsText.includes(token)) score += 5;
      if (subtitleLower.includes(token)) score += 4;
      if (summaryLower.includes(token)) score += 2;
      if (detailsText.includes(token)) score += 1;
    }

    scored.push({ item, score });
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}
