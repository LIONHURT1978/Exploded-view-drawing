export type ImageType =
  | 'exploded_diagram'
  | 'cutaway'
  | 'photo'
  | 'schematic_placeholder';

export type ImageSource =
  | 'verified_studio_asset'
  | 'generated_illustration'
  | 'admin_upload'
  | 'external_url'
  | 'none';

export type ImageStatus =
  | 'verified'
  | 'unverified'
  | 'missing'
  | 'rejected'
  | 'suspected_mismatch';

export interface ArticleImageRecord {
  articleId: string;
  imageUrl: string | null;
  imageType: ImageType;
  imageSource: ImageSource;
  imageStatus: ImageStatus;
  imageVerified: boolean;
  imageAlt: string;
  lastVerifiedAt: string | null;
  matchKind: 'exact' | 'close' | 'none' | 'admin';
  note?: string;
  previousUrl?: string | null;
  previousSource?: ImageSource;
  updatedAt?: string;
}

export interface ArticleImageOverride {
  articleId: string;
  imageUrl: string | null;
  imageType: ImageType;
  imageSource: ImageSource;
  imageStatus: ImageStatus;
  imageVerified: boolean;
  imageAlt?: string;
  lastVerifiedAt: string | null;
  note?: string;
  previousUrl?: string | null;
  previousSource?: ImageSource;
  updatedAt: string;
}

export type ImageOverrideMap = Record<string, ArticleImageOverride>;

export interface ImageAuditIssue {
  articleId: string;
  code: string;
  titleAr: string;
  titleEn: string;
  category: string;
  categoryAr: string;
  reason: 'suspected_mismatch' | 'duplicate_reuse' | 'unverified' | 'rejected' | 'missing';
  duplicateCount: number;
  record: ArticleImageRecord;
}

export interface ImageAuditReport {
  generatedAt: string;
  totalArticles: number;
  verifiedCount: number;
  unverifiedCount: number;
  missingCount: number;
  rejectedCount: number;
  suspectedMismatchCount: number;
  duplicateUrlCount: number;
  duplicateUrlGroups: Record<string, string[]>;
  records: ArticleImageRecord[];
  issues: ImageAuditIssue[];
}

export interface RelevanceCheckResult {
  valid: boolean;
  warningAr?: string;
  warningEn?: string;
}
