import { resolveArticleImage } from '@/src/data/imageRegistry';
import type { ModelSpec } from '@/src/types/exploded';
import type { ArticleImageRecord, ImageOverrideMap } from '@/src/types/imageAudit';

export interface PreviewMatch {
  url: string | null;
  isExactPoster: boolean;
  matchKind: 'exact' | 'close' | 'none' | 'admin';
  record: ArticleImageRecord;
}

/**
 * Strictly resolves each catalog article's image record by its stable `id`
 * via the centralized image registry (including admin overrides).
 * Never uses random archetype or category fallback pools.
 */
export function getRealisticPreviewUrl(
  item: ModelSpec,
  overrides?: ImageOverrideMap
): PreviewMatch {
  const record = resolveArticleImage(item, overrides);
  return {
    url: record.imageUrl,
    isExactPoster: Boolean(item.posterUrl && record.imageUrl === item.posterUrl),
    matchKind: record.matchKind,
    record,
  };
}

