import { CheckCircle2, X, ArrowRight } from 'lucide-react';
import { DemoModalContent } from '../types/estimate';

interface DemoNoticeModalProps {
  content: DemoModalContent | null;
  onClose: () => void;
  onPrint?: () => void;
}

export function DemoNoticeModal({ content, onClose, onPrint }: DemoNoticeModalProps) {
  if (!content) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-forest-700 mb-1">{content.badgeLabel}</p>
            <h3 id="demo-modal-title" className="text-lg font-bold text-slate-900 leading-snug">
              {content.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -m-2 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
            aria-label="閉じる"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <p className="text-sm text-slate-700 leading-relaxed">{content.description}</p>

          <div className="bg-[#f4f6f4] border border-slate-200/80 rounded-lg p-4 space-y-2.5">
            <p className="text-xs font-semibold text-slate-700">本番（GAS版）での自動処理フロー</p>
            <ol className="space-y-2">
              {content.steps.map((step, index) => (
                <li key={step} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <span className="w-5 h-5 rounded-full bg-forest-700 text-white text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {index + 1}
                  </span>
                  <span className="leading-snug">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0" />
            <span className="truncate">連携先イメージ: {content.targetPath}</span>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2">
          {onPrint && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onPrint();
              }}
              className="px-4 py-2 text-sm font-medium text-forest-800 bg-white border border-forest-200 hover:bg-forest-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ブラウザ印刷を試す
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-forest-800 hover:bg-forest-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>確認しました</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
