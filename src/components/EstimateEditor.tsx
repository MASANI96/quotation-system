import {
  Plus,
  Trash2,
  Eye,
  EyeOff,
  AlertTriangle,
  AlertOctagon,
  Calculator,
  PackageSearch,
} from 'lucide-react';
import { EstimateMetadata, EstimateTotals, LineItem } from '../types/estimate';
import { UNIT_OPTIONS } from '../data/samples';
import { formatYen } from '../utils/calc';

interface EstimateEditorProps {
  items: LineItem[];
  metadata: EstimateMetadata;
  totals: EstimateTotals;
  showCostColumn: boolean;
  onToggleCostColumn: () => void;
  onUpdateItem: (id: string, patch: Partial<LineItem>) => void;
  onAddItem: () => void;
  onRemoveItem: (id: string) => void;
  onChangeMetadata: (patch: Partial<EstimateMetadata>) => void;
  onRoundDownTo1000: () => void;
  onOpenPriceCalc: (item: LineItem) => void;
  onOpenMaterialMaster: () => void;
  highlightedTarget?: string | null;
}

const OVERHEAD_PRESETS = [10, 12.5, 15, 20];

export function EstimateEditor({
  items,
  metadata,
  totals,
  showCostColumn,
  onToggleCostColumn,
  onUpdateItem,
  onAddItem,
  onRemoveItem,
  onChangeMetadata,
  onRoundDownTo1000,
  onOpenPriceCalc,
  onOpenMaterialMaster,
  highlightedTarget,
}: EstimateEditorProps) {
  const handleOverheadModeChange = (mode: 'rate' | 'amount') => {
    if (mode === 'amount') {
      onChangeMetadata({ overheadMode: 'amount', overheadAmount: totals.overheadValue });
    } else {
      const approxRate =
        totals.lineSubtotal > 0
          ? Number(((totals.overheadValue / totals.lineSubtotal) * 100).toFixed(1))
          : metadata.overheadRate;
      onChangeMetadata({ overheadMode: 'rate', overheadRate: approxRate });
    }
  };

  return (
    <section
      id="section-editor"
      className={`bg-white border rounded-xl overflow-hidden scroll-mt-24 transition-shadow duration-300 ${
        highlightedTarget === 'editor' || highlightedTarget === 'editor-unpriced'
          ? 'border-forest-600 ring-4 ring-forest-500/20 shadow-md'
          : 'border-[#dfe5e0]'
      }`}
    >
      {/* Header Toolbar */}
      <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            2. 見積明細エディタ
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            項目名・数量・単価・想定原価を直接編集できます（単価 ¥0 の行は黄色でハイライトされます）。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenMaterialMaster}
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold text-forest-900 bg-forest-50 hover:bg-forest-100 border border-forest-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PackageSearch className="w-3.5 h-3.5 text-forest-700" />
            <span>単価マスター参照</span>
          </button>

          <button
            type="button"
            onClick={onToggleCostColumn}
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-slate-700 bg-[#f4f6f4] hover:bg-slate-200/70 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showCostColumn ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                <span>原価列を隠す</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-slate-500" />
                <span>原価列を表示</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onAddItem}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-white bg-forest-800 hover:bg-forest-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>行を追加</span>
          </button>
        </div>
      </div>

      {/* Compact Warning Strips */}
      {(totals.unpricedCount > 0 || totals.staleCount > 0 || totals.isOverScopeLimit) && (
        <div className="px-5 py-2.5 border-b border-slate-100 bg-white space-y-2">
          {totals.unpricedCount > 0 && (
            <div className="px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-xs font-medium text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                単価未入力（¥0）の行が {totals.unpricedCount} 件あります。黄色ハイライト行に単価を入力してください。
              </span>
            </div>
          )}
          {totals.staleCount > 0 && (
            <div className="px-3 py-2 bg-amber-50 border border-amber-300 rounded-lg flex items-center gap-2 text-xs font-medium text-amber-950">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                単価更新から90日以上経過している行が {totals.staleCount} 件あります。黄色ハイライトの単価を再確認してください。
              </span>
            </div>
          )}
          {totals.isOverScopeLimit && (
            <div className="px-3 py-2 bg-red-50 border border-red-300 rounded-lg flex items-center gap-2 text-xs font-semibold text-red-900">
              <AlertOctagon className="w-4 h-4 text-red-600 shrink-0" />
              <span>税込合計が300万円を超えています（優先対象スコープ外）。</span>
            </div>
          )}
        </div>
      )}

      {/* Datalist for flexible unit selection */}
      <datalist id="estimate-unit-options">
        {UNIT_OPTIONS.map((unit) => (
          <option key={unit} value={unit} />
        ))}
      </datalist>

      {items.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-semibold text-slate-700">明細行がまだありません</p>
          <p className="text-xs text-slate-500 mt-1">
            上の「AIで叩き台を生成する」を押すか、サンプル案件を選択してください。
          </p>
          <button
            type="button"
            onClick={onAddItem}
            className="mt-4 inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-white bg-forest-800 hover:bg-forest-900 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>最初の行を追加</span>
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-[#f4f6f4] border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                  <th className="py-2.5 pl-4 pr-2 w-10 text-center">No.</th>
                  <th className="py-2.5 px-2 min-w-[240px]">名称（作業・資材）</th>
                  <th className="py-2.5 px-2 w-[78px] text-right">数量</th>
                  <th className="py-2.5 px-2 w-[72px] text-center">単位</th>
                  <th className="py-2.5 px-2 w-[108px] text-right">見積単価</th>
                  <th className="py-2.5 px-2 w-[112px] text-right">金額</th>
                  {showCostColumn && (
                    <th className="py-2.5 px-2 w-[104px] text-right text-forest-900">
                      想定原価単価
                    </th>
                  )}
                  <th className="py-2.5 px-2 min-w-[140px]">備考</th>
                  <th className="py-2.5 pl-1 pr-3 w-[74px] text-center">
                    <span className="sr-only">操作</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, idx) => {
                  const rowAmount = Math.round(
                    (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0)
                  );
                  const isUnpriced = (Number(item.unitPrice) || 0) <= 0;
                  const isStale = Boolean(item.isStalePrice);
                  const needsHighlight = isUnpriced || isStale;

                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors ${
                        needsHighlight
                          ? 'bg-amber-50/80 hover:bg-amber-50'
                          : 'hover:bg-[#f8faf8]'
                      }`}
                    >
                      <td className="py-2 pl-4 pr-2 text-center text-xs font-mono tabular-nums text-slate-500 align-top pt-3.5">
                        {idx + 1}
                      </td>
                      <td className="py-2 px-2 align-top">
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => onUpdateItem(item.id, { name: e.target.value })}
                          placeholder="作業・資材名を入力"
                          className="w-full h-9 px-2.5 text-xs bg-white/90 border border-slate-200 rounded-md focus:border-forest-700 focus:bg-white focus:outline-none"
                        />
                        {isUnpriced && (
                          <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800">
                            <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                            <span>単価要確認（見積単価を入力してください）</span>
                          </p>
                        )}
                        {!isUnpriced && isStale && (
                          <p
                            className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-900"
                            title={item.staleMessage}
                          >
                            <AlertTriangle className="w-3 h-3 text-amber-700 shrink-0" />
                            <span>90日超の旧単価（要再確認）</span>
                          </p>
                        )}
                      </td>
                      <td className="py-2 px-2 align-top">
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={item.quantity}
                          onChange={(e) =>
                            onUpdateItem(item.id, {
                              quantity: e.target.value === '' ? 0 : Number(e.target.value),
                            })
                          }
                          className="w-full h-9 px-2 text-xs font-mono tabular-nums text-right bg-white/90 border border-slate-200 rounded-md focus:border-forest-700 focus:bg-white focus:outline-none"
                        />
                      </td>
                      <td className="py-2 px-2 align-top">
                        <input
                          type="text"
                          list="estimate-unit-options"
                          value={item.unit}
                          onChange={(e) => onUpdateItem(item.id, { unit: e.target.value })}
                          className="w-full h-9 px-1.5 text-xs text-center bg-white/90 border border-slate-200 rounded-md focus:border-forest-700 focus:bg-white focus:outline-none"
                        />
                      </td>
                      <td className="py-2 px-2 align-top">
                        <input
                          type="number"
                          min={0}
                          step="1"
                          value={item.unitPrice === 0 ? '' : item.unitPrice}
                          placeholder="要入力"
                          onChange={(e) =>
                            onUpdateItem(item.id, {
                              unitPrice: e.target.value === '' ? 0 : Number(e.target.value),
                              needsReview: Number(e.target.value) <= 0,
                              isStalePrice: false,
                              staleMessage: undefined,
                            })
                          }
                          className={`w-full h-9 px-2 text-xs font-mono tabular-nums text-right border rounded-md focus:outline-none ${
                            isUnpriced || isStale
                              ? 'bg-white border-amber-400 text-amber-900 placeholder:text-amber-600/80 focus:border-amber-600'
                              : 'bg-white/90 border-slate-200 focus:border-forest-700 focus:bg-white'
                          }`}
                        />
                      </td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums text-xs font-semibold text-slate-900 align-top pt-3.5 whitespace-nowrap">
                        {formatYen(rowAmount)}
                      </td>
                      {showCostColumn && (
                        <td className="py-2 px-2 align-top">
                          <input
                            type="number"
                            min={0}
                            step="1"
                            value={item.costUnitPrice === 0 ? '' : item.costUnitPrice}
                            placeholder="0"
                            onChange={(e) =>
                              onUpdateItem(item.id, {
                                costUnitPrice: e.target.value === '' ? 0 : Number(e.target.value),
                                isStalePrice: false,
                                staleMessage: undefined,
                              })
                            }
                            className="w-full h-9 px-2 text-xs font-mono tabular-nums text-right bg-forest-50/50 border border-forest-200/80 rounded-md focus:border-forest-700 focus:bg-white focus:outline-none"
                          />
                        </td>
                      )}
                      <td className="py-2 px-2 align-top">
                        <input
                          type="text"
                          value={item.note}
                          onChange={(e) => onUpdateItem(item.id, { note: e.target.value })}
                          placeholder="仕様・参照単価等"
                          className="w-full h-9 px-2 text-xs bg-white/90 border border-slate-200 rounded-md focus:border-forest-700 focus:bg-white focus:outline-none"
                        />
                      </td>
                      <td className="py-2 pl-1 pr-3 text-center align-top pt-2">
                        <div className="inline-flex items-center justify-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => onOpenPriceCalc(item)}
                            className="p-1.5 text-forest-700 hover:text-forest-950 hover:bg-forest-50 rounded-md transition-colors cursor-pointer"
                            title="仕入・定価・目標利益率から見積単価を逆算"
                            aria-label={`行 ${idx + 1} の単価を逆算`}
                          >
                            <Calculator className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                            aria-label={`行 ${idx + 1} を削除`}
                            title="行を削除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile / Tablet Card List View */}
          <div className="lg:hidden divide-y divide-slate-200">
            {items.map((item, idx) => {
              const rowAmount = Math.round(
                (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0)
              );
              const isUnpriced = (Number(item.unitPrice) || 0) <= 0;
              const isStale = Boolean(item.isStalePrice);
              const needsHighlight = isUnpriced || isStale;

              return (
                <div
                  key={item.id}
                  className={`p-4 space-y-3 ${needsHighlight ? 'bg-amber-50/80' : 'bg-white'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className="text-xs font-mono tabular-nums font-semibold text-slate-500 shrink-0">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => onUpdateItem(item.id, { name: e.target.value })}
                        placeholder="作業・資材名を入力"
                        className="w-full h-10 px-2.5 text-sm font-medium bg-white border border-slate-200 rounded-md focus:border-forest-700 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="p-2.5 text-slate-400 hover:text-red-600 rounded-md shrink-0 cursor-pointer"
                      aria-label={`行 ${idx + 1} を削除`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {isUnpriced && (
                    <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>単価要確認（見積単価を入力してください）</span>
                    </p>
                  )}
                  {!isUnpriced && isStale && (
                    <p
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-900"
                      title={item.staleMessage}
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>90日超の旧単価（要再確認）</span>
                    </p>
                  )}

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-medium text-slate-500 mb-1">
                        数量
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={item.quantity}
                        onChange={(e) =>
                          onUpdateItem(item.id, {
                            quantity: e.target.value === '' ? 0 : Number(e.target.value),
                          })
                        }
                        className="w-full h-10 px-2 text-sm font-mono tabular-nums text-right bg-white border border-slate-200 rounded-md focus:border-forest-700 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-slate-500 mb-1">
                        単位
                      </label>
                      <input
                        type="text"
                        list="estimate-unit-options"
                        value={item.unit}
                        onChange={(e) => onUpdateItem(item.id, { unit: e.target.value })}
                        className="w-full h-10 px-2 text-sm text-center bg-white border border-slate-200 rounded-md focus:border-forest-700 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-slate-500 mb-1">
                        見積単価
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="1"
                        value={item.unitPrice === 0 ? '' : item.unitPrice}
                        placeholder="要入力"
                        onChange={(e) =>
                          onUpdateItem(item.id, {
                            unitPrice: e.target.value === '' ? 0 : Number(e.target.value),
                            needsReview: Number(e.target.value) <= 0,
                            isStalePrice: false,
                            staleMessage: undefined,
                          })
                        }
                        className={`w-full h-10 px-2 text-sm font-mono tabular-nums text-right border rounded-md focus:outline-none ${
                          isUnpriced || isStale
                            ? 'bg-white border-amber-400 text-amber-900 placeholder:text-amber-600/80'
                            : 'bg-white border-slate-200 focus:border-forest-700'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 items-end">
                    {showCostColumn ? (
                      <div>
                        <label className="block text-[10px] font-medium text-forest-800 mb-1">
                          想定原価単価（社内）
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="1"
                          value={item.costUnitPrice === 0 ? '' : item.costUnitPrice}
                          placeholder="0"
                          onChange={(e) =>
                            onUpdateItem(item.id, {
                              costUnitPrice: e.target.value === '' ? 0 : Number(e.target.value),
                              isStalePrice: false,
                              staleMessage: undefined,
                            })
                          }
                          className="w-full h-10 px-2 text-sm font-mono tabular-nums text-right bg-forest-50/50 border border-forest-200 rounded-md focus:border-forest-700 focus:bg-white focus:outline-none"
                        />
                      </div>
                    ) : (
                      <div />
                    )}
                    <div className="flex flex-col items-end gap-1.5">
                      <div className="text-right">
                        <span className="block text-[10px] text-slate-500">金額（税抜）</span>
                        <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
                          {formatYen(rowAmount)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenPriceCalc(item)}
                        className="inline-flex items-center gap-1 h-8 px-2.5 text-[11px] font-semibold text-forest-800 bg-forest-50 hover:bg-forest-100 border border-forest-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="仕入・定価・目標利益率から見積単価を逆算"
                      >
                        <Calculator className="w-3.5 h-3.5 shrink-0" />
                        <span>単価逆算</span>
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={item.note}
                    onChange={(e) => onUpdateItem(item.id, { note: e.target.value })}
                    placeholder="備考（仕様・参照単価等）"
                    className="w-full h-9 px-2.5 text-xs bg-white border border-slate-200 rounded-md focus:border-forest-700 focus:outline-none"
                  />
                </div>
              );
            })}
          </div>

          <div className="px-5 py-3 border-t border-slate-100 bg-[#fafbfa]">
            <button
              type="button"
              onClick={onAddItem}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 hover:text-forest-950 py-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>明細行を追加</span>
            </button>
          </div>
        </>
      )}

      {/* Overhead, Discount & Totals Area */}
      <div className="p-5 sm:p-6 border-t border-slate-200 bg-[#f8faf8] grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left: Overhead & Discount Controls */}
        <div className="md:col-span-7 space-y-5">
          <div
            id="section-overhead"
            className={`rounded-lg scroll-mt-24 transition-shadow duration-300 ${
              highlightedTarget === 'overhead'
                ? 'p-3 -mx-3 bg-sky-50/70 ring-4 ring-sky-400/30'
                : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="text-xs font-bold text-slate-800">諸経費設定</label>
              <div className="inline-flex p-0.5 bg-slate-200/70 rounded-md text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => handleOverheadModeChange('rate')}
                  className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    metadata.overheadMode === 'rate'
                      ? 'bg-white text-forest-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  率で指定（%）
                </button>
                <button
                  type="button"
                  onClick={() => handleOverheadModeChange('amount')}
                  className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    metadata.overheadMode === 'amount'
                      ? 'bg-white text-forest-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  直接金額（円）
                </button>
              </div>
            </div>

            {metadata.overheadMode === 'rate' ? (
              <div className="space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={25}
                    step={0.5}
                    value={metadata.overheadRate}
                    onChange={(e) => onChangeMetadata({ overheadRate: Number(e.target.value) })}
                    className="flex-1 accent-forest-700 cursor-pointer"
                    aria-label="諸経費率スライダー"
                  />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      type="number"
                      min={0}
                      max={50}
                      step={0.1}
                      value={metadata.overheadRate}
                      onChange={(e) =>
                        onChangeMetadata({
                          overheadRate: e.target.value === '' ? 0 : Number(e.target.value),
                        })
                      }
                      className="w-20 h-9 px-2 text-xs font-mono tabular-nums text-right bg-white border border-slate-300 rounded-md focus:border-forest-700 focus:outline-none"
                    />
                    <span className="text-xs font-medium text-slate-600">%</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">
                    民間案件の目安: 10〜20%
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {OVERHEAD_PRESETS.map((rate) => {
                      const isActive = Number(metadata.overheadRate) === rate;
                      return (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => onChangeMetadata({ overheadRate: rate })}
                          className={`px-2.5 py-1 text-[11px] font-mono tabular-nums font-semibold rounded-md border transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-forest-800 border-forest-800 text-white'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-forest-50 hover:border-forest-200'
                          }`}
                        >
                          {rate}%
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step={100}
                  value={metadata.overheadAmount}
                  onChange={(e) =>
                    onChangeMetadata({
                      overheadAmount: e.target.value === '' ? 0 : Number(e.target.value),
                    })
                  }
                  className="w-40 h-9 px-2.5 text-sm font-mono tabular-nums text-right bg-white border border-slate-300 rounded-md focus:border-forest-700 focus:outline-none"
                />
                <span className="text-xs text-slate-600">円</span>
              </div>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label htmlFor="discountInput" className="text-xs font-bold text-slate-800">
                端数値引き（マイナス入力）
              </label>
              <button
                type="button"
                onClick={onRoundDownTo1000}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-forest-800 bg-forest-50 hover:bg-forest-100 border border-forest-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Calculator className="w-3 h-3" />
                <span>千円単位に丸める</span>
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="discountInput"
                type="number"
                step={100}
                value={metadata.discount}
                onChange={(e) =>
                  onChangeMetadata({
                    discount: e.target.value === '' ? 0 : Number(e.target.value),
                  })
                }
                className="w-40 h-9 px-2.5 text-sm font-mono tabular-nums text-right bg-white border border-slate-300 rounded-md focus:border-forest-700 focus:outline-none"
              />
              <span className="text-xs text-slate-600">円</span>
              {metadata.discount !== 0 && (
                <button
                  type="button"
                  onClick={() => onChangeMetadata({ discount: 0 })}
                  className="text-[11px] text-slate-500 hover:text-slate-800 underline ml-1 cursor-pointer"
                >
                  クリア
                </button>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="quoteNotes" className="block text-xs font-bold text-slate-800 mb-1.5">
              見積書 備考欄（お客様向け）
            </label>
            <textarea
              id="quoteNotes"
              rows={2}
              value={metadata.quoteNotes}
              onChange={(e) => onChangeMetadata({ quoteNotes: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:border-forest-700 focus:outline-none leading-relaxed resize-y"
              placeholder="施工条件や養生期間、別途お見積りとなる事項など"
            />
          </div>
        </div>

        {/* Right: Live Totals Summary */}
        <div className="md:col-span-5 bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col justify-center">
          <dl className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">明細小計</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900">
                {formatYen(totals.lineSubtotal)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">
                諸経費
                {metadata.overheadMode === 'rate' && (
                  <span className="text-[10px] text-slate-500 ml-1">
                    （{metadata.overheadRate}%）
                  </span>
                )}
              </dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900">
                {formatYen(totals.overheadValue)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">端数値引き</dt>
              <dd
                className={`font-mono tabular-nums font-medium ${
                  totals.discountValue < 0 ? 'text-red-700' : 'text-slate-900'
                }`}
              >
                {formatYen(totals.discountValue)}
              </dd>
            </div>

            <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between gap-2">
              <dt className="font-semibold text-slate-900">小計（税抜）</dt>
              <dd className="font-mono tabular-nums font-bold text-sm text-slate-900">
                {formatYen(totals.subtotal)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">消費税（10% 切捨）</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900">
                {formatYen(totals.tax)}
              </dd>
            </div>

            <div className="pt-3 border-t-2 border-forest-800 flex items-baseline justify-between gap-2">
              <dt className="text-sm font-bold text-forest-950">合計金額（税込）</dt>
              <dd className="font-mono tabular-nums font-bold text-xl text-forest-900">
                {formatYen(totals.total)}
              </dd>
            </div>
            {totals.isOverScopeLimit && (
              <p className="text-right text-[11px] font-semibold text-red-700">
                ※税込300万円超（対象スコープ外）
              </p>
            )}
          </dl>
        </div>
      </div>
    </section>
  );
}
