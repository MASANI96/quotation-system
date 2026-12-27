import { EstimateMetadata, EstimateTotals, LineItem, MarginStatus } from '../types/estimate';

export function formatYen(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  return `¥${safe.toLocaleString('ja-JP')}`;
}

export function formatNumber(value: number, maxFractionDigits = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString('ja-JP', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFractionDigits,
  });
}

export function getTodayJapaneseDate(): string {
  const now = new Date();
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
}

function formatLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayIsoDate(): string {
  return formatLocalIsoDate(new Date());
}

export function getDaysAgoIsoDate(daysAgo: number): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  return formatLocalIsoDate(date);
}

export function getDaysSinceDate(isoDate: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return 999;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const target = new Date(year, month - 1, day);
  if (
    target.getFullYear() !== year ||
    target.getMonth() !== month - 1 ||
    target.getDate() !== day
  ) {
    return 999;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffMs = today.getTime() - target.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export function isMasterPriceStale(isoDate: string, thresholdDays = 90): boolean {
  return getDaysSinceDate(isoDate) >= thresholdDays;
}

export function getMarginStatus(subtotal: number, marginPercent: number): MarginStatus {
  if (!Number.isFinite(subtotal) || subtotal <= 0) return 'empty';
  const safeMargin = Number.isFinite(marginPercent) ? marginPercent : 0;
  if (subtotal < 100000) {
    return safeMargin >= 10 ? 'small_ok' : 'danger';
  }
  if (safeMargin >= 50) return 'ok';
  if (safeMargin >= 30) return 'warning';
  return 'danger';
}

export function calculateEstimateTotals(
  items: LineItem[],
  metadata: EstimateMetadata
): EstimateTotals {
  const lineSubtotal = items.reduce(
    (sum, item) => sum + Math.round((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0)),
    0
  );

  const totalCost = items.reduce(
    (sum, item) => sum + Math.round((Number(item.quantity) || 0) * (Number(item.costUnitPrice) || 0)),
    0
  );

  const overheadValue =
    metadata.overheadMode === 'rate'
      ? Math.floor(lineSubtotal * ((Number(metadata.overheadRate) || 0) / 100))
      : Math.round(Number(metadata.overheadAmount) || 0);

  const discountValue = Math.round(Number(metadata.discount) || 0);
  const subtotal = lineSubtotal + overheadValue + discountValue;
  const tax = Math.floor(Math.max(0, subtotal) * 0.1);
  const total = subtotal + tax;
  const grossProfit = subtotal - totalCost;
  const marginPercent = subtotal > 0 ? (grossProfit / subtotal) * 100 : 0;
  const marginStatus = getMarginStatus(subtotal, marginPercent);
  const unpricedCount = items.filter((item) => (Number(item.unitPrice) || 0) <= 0).length;
  const staleCount = items.filter((item) => Boolean(item.isStalePrice)).length;
  const isSmallProject = subtotal > 0 && subtotal < 100000;
  const isOverScopeLimit = total > 3000000;

  return {
    lineSubtotal,
    overheadValue,
    discountValue,
    subtotal,
    tax,
    total,
    totalCost,
    grossProfit,
    marginPercent,
    marginStatus,
    unpricedCount,
    staleCount,
    isSmallProject,
    isOverScopeLimit,
  };
}

export function calculateCostFromListPrice(
  listPrice: number,
  discountRatePercent: number
): number {
  const safeList = Number(listPrice);
  const safeRate = Number(discountRatePercent);
  if (!Number.isFinite(safeList) || !Number.isFinite(safeRate)) return 0;
  if (safeList <= 0 || safeRate <= 0) return 0;
  return Math.round(safeList * (safeRate / 100));
}

export function calculateSellingPriceFromCost(
  costUnitPrice: number,
  targetMarginPercent: number,
  roundUnit: 1 | 100 | 1000 = 1
): number {
  const safeCost = Number(costUnitPrice);
  const safeMarginInput = Number(targetMarginPercent);
  if (!Number.isFinite(safeCost) || safeCost <= 0) return 0;
  const clampedInput = Number.isFinite(safeMarginInput) ? safeMarginInput : 0;
  const safeMargin = Math.min(99, Math.max(0, clampedInput));
  const rawPrice = safeCost / (1 - safeMargin / 100);
  if (!Number.isFinite(rawPrice)) return 0;
  if (roundUnit === 1) return Math.round(rawPrice);
  return Math.ceil(rawPrice / roundUnit) * roundUnit;
}

export function calculateRoundDownDiscountTo1000(
  items: LineItem[],
  metadata: EstimateMetadata
): number {
  const lineSubtotal = items.reduce(
    (sum, item) => sum + Math.round((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0)),
    0
  );
  const overheadValue =
    metadata.overheadMode === 'rate'
      ? Math.floor(lineSubtotal * ((Number(metadata.overheadRate) || 0) / 100))
      : Math.round(Number(metadata.overheadAmount) || 0);
  const beforeDiscount = lineSubtotal + overheadValue;
  if (beforeDiscount <= 0) return 0;
  const rounded = Math.floor(beforeDiscount / 1000) * 1000;
  return rounded - beforeDiscount;
}

export function createId(prefix = 'row'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
