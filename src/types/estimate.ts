export type EstimateType = 'standard' | 'labor';

export type OverheadMode = 'rate' | 'amount';

export type EstimateHonorific = '御中' | '様';

export type GuideTabId = 'issues' | 'steps' | 'pending' | 'future';

export type GuideTargetId =
  | 'input'
  | 'ai-logic'
  | 'editor'
  | 'editor-unpriced'
  | 'memo'
  | 'honorific'
  | 'overhead'
  | 'price-calc'
  | 'profitability'
  | 'labor-rates'
  | 'material-master'
  | 'preview'
  | 'preview-print'
  | 'reset';

export interface LineItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  costUnitPrice: number;
  note: string;
  needsReview?: boolean;
  isStalePrice?: boolean;
  staleMessage?: string;
}

export interface EstimateMetadata {
  customerName: string;
  honorific: EstimateHonorific;
  projectName: string;
  areaSqm: number;
  memo: string;
  estimateType: EstimateType;
  issueDate: string;
  validUntil: string;
  quoteNumber: string;
  quoteNotes: string;
  overheadMode: OverheadMode;
  overheadRate: number;
  overheadAmount: number;
  discount: number;
}

export interface SamplePreset {
  id: string;
  shortLabel: string;
  description: string;
  areaLabel: string;
  metadata: EstimateMetadata;
  items: Omit<LineItem, 'id'>[];
}

export interface LaborRateItem {
  id: string;
  name: string;
  category: string;
  source: string;
  unitPrice: number;
  defaultCostUnitPrice: number;
  unit: string;
  note: string;
  history?: { year: string; price: number }[];
}

export type MarginStatus = 'ok' | 'small_ok' | 'warning' | 'danger' | 'empty';

export interface EstimateTotals {
  lineSubtotal: number;
  overheadValue: number;
  discountValue: number;
  subtotal: number;
  tax: number;
  total: number;
  totalCost: number;
  grossProfit: number;
  marginPercent: number;
  marginStatus: MarginStatus;
  unpricedCount: number;
  staleCount: number;
  isSmallProject: boolean;
  isOverScopeLimit: boolean;
}

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  tone: 'success' | 'info' | 'warning';
}

export interface DemoModalContent {
  title: string;
  badgeLabel: string;
  description: string;
  steps: string[];
  targetPath: string;
}

export interface MaterialMasterItem {
  id: string;
  name: string;
  unit: string;
  listPrice: number;
  discountRate: number;
  costUnitPrice: number;
  unitPrice: number;
  updatedAt: string;
  sourceNote: string;
}

export interface PriceRevisionCandidate {
  id: string;
  matchedMasterId: string | null;
  name: string;
  unit: string;
  oldListPrice: number | null;
  newListPrice: number;
  discountRate: number;
  oldCostUnitPrice: number | null;
  newCostUnitPrice: number;
  oldUnitPrice: number | null;
  newUnitPrice: number;
  effectiveDate: string;
  reason: string;
  selected: boolean;
}

export interface PriceRevisionSample {
  id: string;
  label: string;
  text: string;
}

export interface GenerationSummary {
  headline: string;
  estimateTypeLabel: string;
  detectedKeywords: string[];
  calculationBasis: string;
  appliedMasterCount: number;
  staleMasterCount: number;
  unpricedCount: number;
}
