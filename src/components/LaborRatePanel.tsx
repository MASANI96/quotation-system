import { Plus, TrendingUp } from 'lucide-react';
import { LaborRateItem } from '../types/estimate';
import { PUBLIC_LABOR_RATES } from '../data/samples';
import { formatYen } from '../utils/calc';

interface LaborRatePanelProps {
  onAddRate: (rate: LaborRateItem) => void;
}

export function LaborRatePanel({ onAddRate }: LaborRatePanelProps) {
  const generalCivil = PUBLIC_LABOR_RATES[0];
  const history = generalCivil.history ?? [];
  const maxHistoryPrice = 28000;

  return (
    <section
      className="bg-white border border-[#dfe5e0] rounded-xl p-5"
      aria-label="公共労務基礎単価リファレンス"
    >
      <div className="pb-3 border-b border-slate-100">
        <h2 className="text-sm font-bold text-slate-900">
          公共労務単価リファレンス
        </h2>
        <p className="text-[11px] text-slate-500 mt-1">
          令和8年3月適用 千葉県公共工事設計労務単価
        </p>
      </div>

      {/* Chiba General Civil Worker Trend Mini-Chart */}
      {history.length > 0 && (
        <div className="mt-4 p-3.5 bg-[#f4f7f5] border border-slate-200/70 rounded-lg">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-forest-900">
              <TrendingUp className="w-3.5 h-3.5 text-forest-700 shrink-0" />
              <span>千葉県 一般土木作業員 推移</span>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-forest-800 font-semibold shrink-0">
              +20.9%（R4比）
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 items-end h-[88px] pt-2">
            {history.map((point, idx) => {
              const heightPercent = Math.round((point.price / maxHistoryPrice) * 100);
              const isLatest = idx === history.length - 1;
              return (
                <div key={point.year} className="flex flex-col items-center justify-end h-full">
                  <span
                    className={`text-[10px] font-mono tabular-nums mb-1 ${
                      isLatest ? 'font-bold text-forest-800' : 'text-slate-600'
                    }`}
                  >
                    ¥{(point.price / 1000).toFixed(1)}k
                  </span>
                  <div className="w-full flex items-end justify-center flex-1">
                    <div
                      className={`w-full max-w-[32px] rounded-t-sm transition-all ${
                        isLatest ? 'bg-forest-700' : 'bg-forest-200'
                      }`}
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <span
                    className={`text-[10px] mt-1 font-medium ${
                      isLatest ? 'text-forest-900 font-bold' : 'text-slate-500'
                    }`}
                  >
                    {point.year}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-mono tabular-nums leading-relaxed">
            R4 ¥21,100 → R5 ¥22,600 → R6 ¥23,900 → R7 ¥25,100 → R8 ¥25,500
          </p>
        </div>
      )}

      {/* Reference Rate List */}
      <div className="mt-4 divide-y divide-slate-100">
        {PUBLIC_LABOR_RATES.map((rate, index) => (
          <div key={rate.id} className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-xs font-bold text-slate-900">
                  {index === 0 ? `${rate.name}（R8.3）` : rate.name}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 truncate">{rate.category}</p>
              <p className="text-xs font-mono tabular-nums font-semibold text-forest-900 mt-0.5">
                {formatYen(rate.unitPrice)}
                <span className="text-[10px] font-sans font-normal text-slate-500 ml-1">
                  / {rate.unit}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => onAddRate(rate)}
              className="inline-flex items-center gap-1 h-9 px-2.5 text-[11px] font-semibold text-forest-800 bg-forest-50 hover:bg-forest-100 border border-forest-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={`${rate.name}（1${rate.unit}・原価${formatYen(rate.defaultCostUnitPrice)}）を明細へ追加`}
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>明細へ追加</span>
            </button>
          </div>
        ))}
      </div>

      <p className="mt-3 pt-3 border-t border-slate-100 text-[10px] text-slate-500 leading-relaxed">
        ※公的単価表の公式職種名は「普通作業員」（一般土木作業員相当）です。「明細へ追加」を押すと、1人工・想定原価 ¥18,000（軽作業員は¥13,500）で明細末尾へ追加されます。
      </p>
    </section>
  );
}
