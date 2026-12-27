import { ShieldCheck, AlertTriangle, AlertOctagon, Lock } from 'lucide-react';
import { EstimateTotals } from '../types/estimate';
import { formatYen } from '../utils/calc';

interface ProfitabilityCardProps {
  totals: EstimateTotals;
  compact?: boolean;
  highlighted?: boolean;
}

export function ProfitabilityCard({
  totals,
  compact = false,
  highlighted = false,
}: ProfitabilityCardProps) {
  const statusConfig = {
    ok: {
      label: '採算OK（基準50%クリア）',
      surface: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      barColor: 'bg-forest-700',
      rateColor: 'text-forest-800',
      icon: <ShieldCheck className="w-4 h-4 text-forest-700 shrink-0" />,
      hint: '社内目安の限界利益率50%以上を確保しています。',
    },
    small_ok: {
      label: '小規模基準クリア（10万円未満・10%以上）',
      surface: 'bg-sky-50 border-sky-200 text-sky-900',
      barColor: 'bg-sky-600',
      rateColor: 'text-sky-700',
      icon: <ShieldCheck className="w-4 h-4 text-sky-600 shrink-0" />,
      hint: '税抜10万円未満の小規模案件のため、利益率10%以上を許容基準としています。',
    },
    warning: {
      label: '要確認（基準50%未満）',
      surface: 'bg-amber-50 border-amber-200 text-amber-900',
      barColor: 'bg-amber-500',
      rateColor: 'text-amber-700',
      icon: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />,
      hint: '資材単価・諸経費率・人工数の見直しを検討してください。',
    },
    danger: {
      label: '利益率低下注意（要見直し）',
      surface: 'bg-red-50 border-red-200 text-red-900',
      barColor: 'bg-red-600',
      rateColor: 'text-red-700',
      icon: <AlertOctagon className="w-4 h-4 text-red-600 shrink-0" />,
      hint: '10万円未満の小規模案件以外は、単価・原価の再確認が必要です。',
    },
    empty: {
      label: '明細未入力',
      surface: 'bg-slate-50 border-slate-200 text-slate-700',
      barColor: 'bg-slate-300',
      rateColor: 'text-slate-600',
      icon: <Lock className="w-4 h-4 text-slate-500 shrink-0" />,
      hint: '明細を追加すると自動で採算を計算します。',
    },
  }[totals.marginStatus];

  const clampedBar = Math.max(0, Math.min(100, totals.marginPercent));
  const thresholdLeft = totals.isSmallProject ? '10%' : '50%';
  const thresholdTitle = totals.isSmallProject ? '小規模基準 10%' : '社内基準 50%';

  if (compact) {
    return (
      <div
        id="section-profitability-compact"
        className={`bg-white border rounded-xl p-4 space-y-3 scroll-mt-24 transition-shadow duration-300 ${
          highlighted
            ? 'border-forest-600 ring-4 ring-forest-500/20 shadow-md'
            : 'border-[#dfe5e0]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {statusConfig.icon}
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-500">
                社内管理用 · 見積書には非表示
              </div>
              <div className="text-xs font-semibold text-slate-900 truncate">
                {statusConfig.label}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-5 tabular-nums">
            <div className="text-right">
              <div className="text-[11px] text-slate-500">想定粗利</div>
              <div className="text-sm font-semibold font-mono text-slate-900">
                {formatYen(totals.grossProfit)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-slate-500">限界利益率</div>
              <div className={`text-lg font-bold font-mono leading-tight ${statusConfig.rateColor}`}>
                {totals.subtotal > 0 ? `${totals.marginPercent.toFixed(1)}%` : '--'}
              </div>
            </div>
          </div>
        </div>

        {totals.isOverScopeLimit && (
          <div className="px-3 py-2 bg-red-50 border border-red-300 rounded-lg text-red-900 flex items-start gap-2">
            <AlertOctagon className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs font-bold leading-snug">
                対象上限（税込300万円）を超えています
              </p>
              <p className="text-[11px] opacity-90 mt-0.5 leading-relaxed">
                優先対象（300万円以下の民間工事）の範囲外です。上長確認や別フォーマット（横型等）の使用をご検討ください。
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <section
      id="section-profitability"
      className={`bg-white border rounded-xl p-5 scroll-mt-24 transition-shadow duration-300 ${
        highlighted
          ? 'border-forest-600 ring-4 ring-forest-500/20 shadow-md'
          : 'border-[#dfe5e0]'
      }`}
      aria-label="社内用 利益率チェックパネル"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <h2 className="text-sm font-bold text-slate-900">採算・限界利益率チェック</h2>
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 whitespace-nowrap shrink-0">
          <Lock className="w-3 h-3" />
          <span>社内専用</span>
        </span>
      </div>

      {/* Prominent Margin Figure */}
      <div className="mt-4 flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-slate-600">限界利益率（粗利 ÷ 税抜小計）</span>
        <span className={`text-3xl font-bold font-mono tabular-nums tracking-tight ${statusConfig.rateColor}`}>
          {totals.subtotal > 0 ? `${totals.marginPercent.toFixed(1)}%` : '--'}
        </span>
      </div>

      {/* Progress Bar with dynamic threshold marker */}
      <div className="mt-3">
        <div className="relative h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${statusConfig.barColor}`}
            style={{ width: `${clampedBar}%` }}
          />
          <div
            className="absolute top-0 bottom-0 w-px bg-slate-800/60"
            style={{ left: thresholdLeft }}
            title={thresholdTitle}
          />
        </div>
        {totals.isSmallProject ? (
          <div className="mt-1 flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-500">
            <span>0%</span>
            <span className="font-semibold text-sky-700">小規模基準 10%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        ) : (
          <div className="mt-1 flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-500">
            <span>0%</span>
            <span>注意 30%</span>
            <span className="font-semibold text-slate-700">基準 50%</span>
            <span>100%</span>
          </div>
        )}
      </div>

      {/* Alert Banner (Icon + Text + Color) */}
      <div className={`mt-4 px-3.5 py-2.5 border rounded-lg flex items-start gap-2.5 ${statusConfig.surface}`}>
        <div className="mt-0.5">{statusConfig.icon}</div>
        <div className="min-w-0">
          <p className="text-xs font-bold leading-snug">{statusConfig.label}</p>
          <p className="text-[11px] opacity-90 mt-0.5 leading-relaxed">{statusConfig.hint}</p>
        </div>
      </div>

      {/* Scope Limit Alert (Over 3,000,000 JPY tax-included) */}
      {totals.isOverScopeLimit && (
        <div className="mt-3 px-3.5 py-2.5 bg-red-50 border border-red-300 rounded-lg text-red-900 flex items-start gap-2.5">
          <AlertOctagon className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-xs font-bold leading-snug">
              対象上限（税込300万円）を超えています
            </p>
            <p className="text-[11px] opacity-90 mt-0.5 leading-relaxed">
              優先対象（300万円以下の民間工事）の範囲外です。上長確認や別フォーマット（横型等）の使用をご検討ください。
            </p>
          </div>
        </div>
      )}

      {/* Numeric Breakdown */}
      <dl className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-slate-600">見積小計（税抜）</dt>
          <dd className="font-mono tabular-nums font-semibold text-slate-900">
            {formatYen(totals.subtotal)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-slate-600">想定原価合計</dt>
          <dd className="font-mono tabular-nums text-slate-700">
            {formatYen(totals.totalCost)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <dt className="font-semibold text-slate-900">想定粗利額</dt>
          <dd className={`font-mono tabular-nums font-bold text-sm ${statusConfig.rateColor}`}>
            {formatYen(totals.grossProfit)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <dt>税込見積合計（参考）</dt>
          <dd className="font-mono tabular-nums">{formatYen(totals.total)}</dd>
        </div>
      </dl>

      {totals.unpricedCount > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-amber-800 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>単価未入力（¥0）の行が {totals.unpricedCount} 件あります</span>
        </div>
      )}

      <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">
        ※ このパネルおよび想定原価は社内管理専用であり、お客様向けの縦型見積書プレビューには表示されません。
      </p>
    </section>
  );
}
