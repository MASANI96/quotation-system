import { useEffect, useState } from 'react';
import { Calculator, X, ArrowRight } from 'lucide-react';
import { LineItem } from '../types/estimate';
import {
  calculateCostFromListPrice,
  calculateSellingPriceFromCost,
  formatNumber,
  formatYen,
} from '../utils/calc';

interface PriceCalculatorModalProps {
  item: LineItem | null;
  onClose: () => void;
  onApply: (itemId: string, unitPrice: number, costUnitPrice: number) => void;
}

type InputMode = 'direct' | 'list';
type RoundUnit = 1 | 100 | 1000;

const MARGIN_PRESETS = [20, 30, 50, 60];
const ROUND_OPTIONS: { value: RoundUnit; label: string }[] = [
  { value: 1, label: '丸めなし' },
  { value: 100, label: '100円単位切上' },
  { value: 1000, label: '1,000円単位切上' },
];

export function PriceCalculatorModal({
  item,
  onClose,
  onApply,
}: PriceCalculatorModalProps) {
  const [mode, setMode] = useState<InputMode>('direct');
  const [directCost, setDirectCost] = useState<number>(0);
  const [listPrice, setListPrice] = useState<number>(0);
  const [discountRate, setDiscountRate] = useState<number>(65);
  const [targetMargin, setTargetMargin] = useState<number>(50);
  const [roundUnit, setRoundUnit] = useState<RoundUnit>(1);

  useEffect(() => {
    if (!item) return;
    setMode('direct');
    setDirectCost(Math.max(0, Number(item.costUnitPrice) || 0));
    setListPrice(0);
    setDiscountRate(65);
    setTargetMargin(50);
    setRoundUnit(1);
  }, [item]);

  if (!item) return null;

  const safeQty = Math.max(0, Number(item.quantity) || 0);
  const effectiveCost =
    mode === 'direct'
      ? Math.max(0, Math.round(Number(directCost) || 0))
      : calculateCostFromListPrice(listPrice, discountRate);

  const safeTargetMargin = Math.min(90, Math.max(0, Number(targetMargin) || 0));
  const calculatedPrice = calculateSellingPriceFromCost(
    effectiveCost,
    safeTargetMargin,
    roundUnit
  );

  const unitGrossProfit = calculatedPrice - effectiveCost;
  const actualMarginPercent =
    calculatedPrice > 0 ? (unitGrossProfit / calculatedPrice) * 100 : 0;

  const lineAmount = Math.round(safeQty * calculatedPrice);
  const lineCost = Math.round(safeQty * effectiveCost);
  const canApply = effectiveCost > 0 && calculatedPrice > 0;

  const handleApply = () => {
    if (!canApply) return;
    onApply(item.id, calculatedPrice, effectiveCost);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="単価逆算ミニ計算機"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-forest-800">
              <Calculator className="w-3.5 h-3.5 shrink-0" />
              <span>単価逆算ミニ計算機（社内用）</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-0.5 truncate">
              {item.name || '（項目名未入力）'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              対象数量: {formatNumber(safeQty)} {item.unit || '式'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -m-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
            aria-label="閉じる"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Input Mode Tabs */}
          <div>
            <div className="grid grid-cols-2 p-1 bg-[#eef2ee] rounded-lg gap-1">
              <button
                type="button"
                onClick={() => setMode('direct')}
                className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'direct'
                    ? 'bg-white text-forest-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                仕入価格を直接入力
              </button>
              <button
                type="button"
                onClick={() => setMode('list')}
                className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'list'
                    ? 'bg-white text-forest-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                定価 × 掛率から算出
              </button>
            </div>

            {mode === 'direct' ? (
              <div className="mt-3">
                <label
                  htmlFor="calc-direct-cost"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  仕入（想定原価）単価（税抜）
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="calc-direct-cost"
                    type="number"
                    min={0}
                    step={100}
                    value={directCost === 0 ? '' : directCost}
                    placeholder="例: 15000"
                    onChange={(e) =>
                      setDirectCost(e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)))
                    }
                    className="w-full h-10 px-3 text-sm font-mono tabular-nums text-right bg-white border border-slate-300 rounded-lg focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 focus:outline-none"
                  />
                  <span className="text-xs font-medium text-slate-600 shrink-0">
                    円 / {item.unit || '式'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="calc-list-price"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      定価・設計価格（円）
                    </label>
                    <input
                      id="calc-list-price"
                      type="number"
                      min={0}
                      step={100}
                      value={listPrice === 0 ? '' : listPrice}
                      placeholder="例: 22000"
                      onChange={(e) =>
                        setListPrice(
                          e.target.value === '' ? 0 : Math.max(0, Number(e.target.value))
                        )
                      }
                      className="w-full h-10 px-3 text-sm font-mono tabular-nums text-right bg-white border border-slate-300 rounded-lg focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="calc-discount-rate"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      掛率（%）
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="calc-discount-rate"
                        type="number"
                        min={0}
                        max={100}
                        step={1}
                        value={discountRate}
                        onChange={(e) =>
                          setDiscountRate(
                            e.target.value === ''
                              ? 0
                              : Math.min(100, Math.max(0, Number(e.target.value)))
                          )
                        }
                        className="w-full h-10 px-3 text-sm font-mono tabular-nums text-right bg-white border border-slate-300 rounded-lg focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 focus:outline-none"
                      />
                      <span className="text-xs font-medium text-slate-600 shrink-0">%</span>
                    </div>
                  </div>
                </div>
                <div className="px-3 py-2 bg-[#f4f7f5] border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                  <span className="text-slate-600">算出された仕入単価（四捨五入）</span>
                  <span className="font-mono tabular-nums font-bold text-forest-900">
                    {formatYen(effectiveCost)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Target Margin Input */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label
                htmlFor="calc-target-margin"
                className="text-xs font-semibold text-slate-700"
              >
                目標利益率（%）
              </label>
              <div className="flex items-center gap-1">
                {MARGIN_PRESETS.map((preset) => {
                  const isActive = Math.round(safeTargetMargin) === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTargetMargin(preset)}
                      className={`px-2 py-1 text-[11px] font-mono tabular-nums font-semibold rounded border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-forest-800 border-forest-800 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-forest-50 hover:border-forest-200'
                      }`}
                    >
                      {preset}%
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min={10}
                max={70}
                step={1}
                value={Math.min(70, Math.max(10, safeTargetMargin))}
                onChange={(e) => setTargetMargin(Number(e.target.value))}
                className="flex-1 accent-forest-700 cursor-pointer"
                aria-label="目標利益率スライダー"
              />
              <div className="flex items-center gap-1 shrink-0">
                <input
                  id="calc-target-margin"
                  type="number"
                  min={0}
                  max={90}
                  step={1}
                  value={targetMargin}
                  onChange={(e) =>
                    setTargetMargin(
                      e.target.value === ''
                        ? 0
                        : Math.min(90, Math.max(0, Number(e.target.value)))
                    )
                  }
                  className="w-16 h-9 px-2 text-xs font-mono tabular-nums text-right bg-white border border-slate-300 rounded-md focus:border-forest-700 focus:outline-none"
                />
                <span className="text-xs font-medium text-slate-600">%</span>
              </div>
            </div>
          </div>

          {/* Rounding Mode */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              端数丸め（利益率を下回らないよう切り上げ）
            </span>
            <div className="grid grid-cols-3 gap-2">
              {ROUND_OPTIONS.map((option) => {
                const isActive = roundUnit === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setRoundUnit(option.value)}
                    className={`py-2 px-2 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-forest-50 border-forest-600 text-forest-900'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Result Preview Box */}
          <div className="p-4 bg-forest-50/70 border border-forest-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-forest-200/70">
              <div>
                <p className="text-[11px] text-slate-600">想定原価単価（仕入）</p>
                <p className="text-sm font-mono tabular-nums font-bold text-slate-900">
                  {formatYen(effectiveCost)}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-forest-700 shrink-0" />
              <div className="text-right">
                <p className="text-[11px] font-semibold text-forest-800">推奨見積単価</p>
                <p className="text-2xl font-mono tabular-nums font-bold text-forest-950 leading-tight">
                  {formatYen(calculatedPrice)}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-600">1単位あたり粗利</dt>
                <dd className="font-mono tabular-nums font-semibold text-forest-900">
                  {formatYen(unitGrossProfit)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-600">実利益率</dt>
                <dd className="font-mono tabular-nums font-semibold text-forest-900">
                  {calculatedPrice > 0 ? `${actualMarginPercent.toFixed(1)}%` : '--'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 col-span-2 pt-2 border-t border-forest-200/60">
                <dt className="text-slate-600">
                  行金額（× {formatNumber(safeQty)} {item.unit || '式'}）
                </dt>
                <dd className="font-mono tabular-nums text-right">
                  <span className="font-bold text-slate-900">{formatYen(lineAmount)}</span>
                  <span className="text-[11px] text-slate-500 ml-2">
                    / 原価 {formatYen(lineCost)}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-[#f8faf8] border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={!canApply}
            className="h-10 px-5 text-xs font-semibold text-white bg-forest-800 hover:bg-forest-900 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
          >
            この行に反映
          </button>
        </div>
      </div>
    </div>
  );
}
