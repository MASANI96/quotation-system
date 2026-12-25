export type EstimateType = 'standard' | 'labor';

export type OverheadMode = 'rate' | 'amount';

export interface LineItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  costUnitPrice: number;
  note: string;
  needsReview?: boolean;
}

export interface EstimateMetadata {
  customerName: string;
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

export type MarginStatus = 'ok' | 'warning' | 'danger' | 'empty';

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
