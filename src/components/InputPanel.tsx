import { Sparkles, Loader2, Check } from 'lucide-react';
import { EstimateMetadata, EstimateType, SamplePreset } from '../types/estimate';
import { SAMPLE_PRESETS } from '../data/samples';

interface InputPanelProps {
  metadata: EstimateMetadata;
  activePresetId: string | null;
  isGenerating: boolean;
  generationStep: string;
  lastGeneratedNote: string | null;
  onChangeMetadata: (patch: Partial<EstimateMetadata>) => void;
  onApplyPreset: (preset: SamplePreset) => void;
  onGenerateDraft: () => void;
}

export function InputPanel({
  metadata,
  activePresetId,
  isGenerating,
  generationStep,
  lastGeneratedNote,
  onChangeMetadata,
  onApplyPreset,
  onGenerateDraft,
}: InputPanelProps) {
  const handleTypeChange = (estimateType: EstimateType) => {
    onChangeMetadata({ estimateType });
  };

  return (
    <section className="bg-white border border-[#dfe5e0] rounded-xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            1. 工事条件入力とAI叩き台生成
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            現場メモから作業項目・単位・目安数量（7〜8割）を自動作成し、資材単価と利益率を調整します。
          </p>
        </div>
        <div className="text-xs text-slate-500 whitespace-nowrap shrink-0">
          対象: 300万円以下の民間工事
        </div>
      </div>

      {/* Quick Demo Presets */}
      <div className="mt-4">
        <p className="text-xs font-medium text-slate-600 mb-2">
          クイックデモ用サンプル（クリックで条件を入力）
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {SAMPLE_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-forest-50 border-forest-600 text-forest-950'
                    : 'bg-[#f8faf8] border-slate-200 text-slate-800 hover:border-forest-600/50 hover:bg-forest-50/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold truncate">{preset.shortLabel}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-forest-700 shrink-0" />}
                </div>
                <p className="text-[11px] text-slate-500 mt-1 truncate">{preset.areaLabel}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Input Fields */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-4">
        <div className="sm:col-span-5">
          <label
            htmlFor="customerName"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            顧客名
          </label>
          <input
            id="customerName"
            type="text"
            value={metadata.customerName}
            onChange={(e) => onChangeMetadata({ customerName: e.target.value })}
            placeholder="例: 学校法人光学園 ひかり幼稚園"
            className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 focus:outline-none transition-colors"
          />
        </div>

        <div className="sm:col-span-5">
          <label
            htmlFor="projectName"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            工事名
          </label>
          <input
            id="projectName"
            type="text"
            value={metadata.projectName}
            onChange={(e) => onChangeMetadata({ projectName: e.target.value })}
            placeholder="例: 人工芝敷設工事"
            className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 focus:outline-none transition-colors"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="areaSqm"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            施工面積 (㎡)
          </label>
          <input
            id="areaSqm"
            type="number"
            min={0}
            step="any"
            value={metadata.areaSqm === 0 ? '' : metadata.areaSqm}
            onChange={(e) =>
              onChangeMetadata({ areaSqm: e.target.value === '' ? 0 : Number(e.target.value) })
            }
            placeholder="72"
            className="w-full h-11 px-3 text-sm font-mono tabular-nums text-right bg-white border border-slate-300 rounded-lg focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 focus:outline-none transition-colors"
          />
        </div>

        <div className="sm:col-span-12">
          <label htmlFor="memo" className="block text-xs font-semibold text-slate-700 mb-1.5">
            工事内容・現場条件メモ
          </label>
          <textarea
            id="memo"
            rows={3}
            value={metadata.memo}
            onChange={(e) => onChangeMetadata({ memo: e.target.value })}
            placeholder="例: 幼稚園の園庭72㎡に人工芝を敷設。既存表土すき取り、防草シートあり。（自由入力すると「芝」「伐採」「除草」「フェンス」などのキーワードで叩き台を生成します）"
            className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 focus:outline-none transition-colors leading-relaxed resize-y"
          />
        </div>

        {/* Estimate type + Date meta + Generate button */}
        <div className="sm:col-span-12 flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-1">
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700">見積タイプ</span>
            <div className="inline-flex flex-wrap sm:flex-nowrap items-center p-1 bg-[#eef2ee] rounded-lg gap-1 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => handleTypeChange('standard')}
                className={`flex-1 sm:flex-none px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  metadata.estimateType === 'standard'
                    ? 'bg-white text-forest-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                材工・平米単価ベース（標準工事）
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('labor')}
                className={`flex-1 sm:flex-none px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  metadata.estimateType === 'labor'
                    ? 'bg-white text-forest-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                人工ベース（除草・伐採等の単純作業）
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onGenerateDraft}
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 h-11 px-6 text-sm font-semibold text-white bg-forest-800 hover:bg-forest-900 disabled:bg-forest-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>AI叩き台を作成中...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>AIで叩き台を生成する</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Generation progress / result feedback */}
      {isGenerating && (
        <div className="mt-4 px-4 py-3 bg-forest-50 border border-forest-200/80 rounded-lg flex items-center gap-3 text-xs text-forest-900">
          <Loader2 className="w-4 h-4 animate-spin text-forest-700 shrink-0" />
          <span className="font-medium">{generationStep}</span>
        </div>
      )}

      {!isGenerating && lastGeneratedNote && (
        <div className="mt-4 px-4 py-2.5 bg-[#f4f7f5] border border-slate-200/80 rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
          <span>{lastGeneratedNote}</span>
          <span className="text-slate-500 whitespace-nowrap shrink-0">
            デモ用擬似生成（API通信なし）
          </span>
        </div>
      )}

      {/* Optional quote header fields inline toggle area */}
      <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="issueDate" className="block text-[11px] font-medium text-slate-500 mb-1">
            発行日（見積書表示）
          </label>
          <input
            id="issueDate"
            type="text"
            value={metadata.issueDate}
            onChange={(e) => onChangeMetadata({ issueDate: e.target.value })}
            className="w-full h-9 px-2.5 text-xs bg-[#fafbfa] border border-slate-200 rounded-md focus:border-forest-700 focus:bg-white focus:outline-none tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="validUntil" className="block text-[11px] font-medium text-slate-500 mb-1">
            見積有効期限
          </label>
          <input
            id="validUntil"
            type="text"
            value={metadata.validUntil}
            onChange={(e) => onChangeMetadata({ validUntil: e.target.value })}
            className="w-full h-9 px-2.5 text-xs bg-[#fafbfa] border border-slate-200 rounded-md focus:border-forest-700 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="quoteNumber"
            className="block text-[11px] font-medium text-slate-500 mb-1"
          >
            見積番号（管理用）
          </label>
          <input
            id="quoteNumber"
            type="text"
            value={metadata.quoteNumber}
            onChange={(e) => onChangeMetadata({ quoteNumber: e.target.value })}
            className="w-full h-9 px-2.5 text-xs font-mono bg-[#fafbfa] border border-slate-200 rounded-md focus:border-forest-700 focus:bg-white focus:outline-none"
          />
        </div>
      </div>
    </section>
  );
}
