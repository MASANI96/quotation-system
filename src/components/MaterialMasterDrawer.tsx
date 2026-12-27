import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  PackageSearch,
  Sparkles,
  Loader2,
  Upload,
  Check,
  Search,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Pencil,
  Mail,
  FileText,
  ArrowRight,
  Info,
} from 'lucide-react';
import {
  MaterialMasterItem,
  PriceRevisionCandidate,
} from '../types/estimate';
import {
  PRICE_REVISION_SAMPLES,
  UNIT_OPTIONS,
  parseMockPriceRevisionFile,
  parseMockPriceRevisionText,
} from '../data/samples';
import {
  formatYen,
  getDaysSinceDate,
  getTodayIsoDate,
  isMasterPriceStale,
} from '../utils/calc';

interface MaterialMasterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: MaterialMasterItem[];
  onApplyRevisions: (candidates: PriceRevisionCandidate[]) => void;
  onAddLineItem: (item: MaterialMasterItem) => void;
  onUpdateMasterItem: (id: string, patch: Partial<MaterialMasterItem>) => void;
  onAddMasterItem: (item: Omit<MaterialMasterItem, 'id'>) => void;
  onNotify: (title: string, message?: string, tone?: 'success' | 'info' | 'warning') => void;
}

type ParseTabId = 'text' | 'file';

function formatRateChange(oldVal: number | null, newVal: number): string | null {
  if (oldVal === null || oldVal <= 0) return null;
  const pct = ((newVal - oldVal) / oldVal) * 100;
  if (Math.abs(pct) < 0.05) return '±0%';
  return `${pct > 0 ? '+' : ''}${pct.toFixed(1)}%`;
}

export function MaterialMasterDrawer({
  isOpen,
  onClose,
  items,
  onApplyRevisions,
  onAddLineItem,
  onUpdateMasterItem,
  onAddMasterItem,
  onNotify,
}: MaterialMasterDrawerProps) {
  const [parseTab, setParseTab] = useState<ParseTabId>('text');
  const [revisionText, setRevisionText] = useState<string>(PRICE_REVISION_SAMPLES[0].text);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [lastParsedFileName, setLastParsedFileName] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<PriceRevisionCandidate[]>([]);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    listPrice: number;
    discountRate: number;
    costUnitPrice: number;
    unitPrice: number;
    sourceNote: string;
  } | null>(null);

  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newItemDraft, setNewItemDraft] = useState({
    name: '',
    unit: '袋',
    listPrice: 0,
    discountRate: 45,
    costUnitPrice: 0,
    unitPrice: 0,
    sourceNote: '手動新規登録',
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const parseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (parseTimerRef.current !== null) {
        window.clearTimeout(parseTimerRef.current);
      }
    };
  }, []);

  const staleCount = useMemo(
    () => items.filter((item) => isMasterPriceStale(item.updatedAt)).length,
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.unit.toLowerCase().includes(q) ||
        item.sourceNote.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const selectedCandidateCount = useMemo(
    () => candidates.filter((c) => c.selected).length,
    [candidates]
  );

  if (!isOpen) return null;

  const handleParseText = () => {
    if (!revisionText.trim() || isParsing) return;
    setIsParsing(true);
    setLastParsedFileName(null);

    if (parseTimerRef.current !== null) {
      window.clearTimeout(parseTimerRef.current);
    }

    parseTimerRef.current = window.setTimeout(() => {
      const parsed = parseMockPriceRevisionText(revisionText, items);
      setCandidates(parsed);
      setIsParsing(false);
      parseTimerRef.current = null;
      if (parsed.length > 0) {
        onNotify(
          '改定案内を解析しました（デモ）',
          `${parsed.length} 件の更新・追加候補を抽出しました。差分を確認して反映してください。`,
          'info'
        );
      } else {
        onNotify('改定候補を抽出できませんでした', '案内文の内容をご確認ください。', 'warning');
      }
    }, 900);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || isParsing) return;

    setIsParsing(true);
    setLastParsedFileName(file.name);

    if (parseTimerRef.current !== null) {
      window.clearTimeout(parseTimerRef.current);
    }

    parseTimerRef.current = window.setTimeout(() => {
      const parsed = parseMockPriceRevisionFile(file.name, items);
      setCandidates(parsed);
      setIsParsing(false);
      parseTimerRef.current = null;
      onNotify(
        '改定書ファイルを解析しました（デモ）',
        `「${file.name}」から ${parsed.length} 件の改定候補を抽出しました。`,
        'info'
      );
    }, 900);
  };

  const handleToggleCandidate = (id: string) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, selected: !c.selected } : c))
    );
  };

  const handleApplySelected = () => {
    const selected = candidates.filter((c) => c.selected);
    if (selected.length === 0) return;
    onApplyRevisions(selected);
    setCandidates([]);
    setLastParsedFileName(null);
  };

  const startEditing = (item: MaterialMasterItem) => {
    setEditingId(item.id);
    setEditDraft({
      listPrice: item.listPrice,
      discountRate: item.discountRate,
      costUnitPrice: item.costUnitPrice,
      unitPrice: item.unitPrice,
      sourceNote: item.sourceNote,
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditDraft(null);
  };

  const saveEditing = (id: string) => {
    if (!editDraft) return;
    const computedRate =
      editDraft.listPrice > 0
        ? Number(((editDraft.costUnitPrice / editDraft.listPrice) * 100).toFixed(1))
        : editDraft.discountRate;

    onUpdateMasterItem(id, {
      listPrice: Math.round(editDraft.listPrice),
      discountRate: computedRate,
      costUnitPrice: Math.round(editDraft.costUnitPrice),
      unitPrice: Math.round(editDraft.unitPrice),
      updatedAt: getTodayIsoDate(),
      sourceNote: editDraft.sourceNote.trim() || '手動更新',
    });
    cancelEditing();
    onNotify('資材単価を更新しました', '更新日を本日に設定し、要確認フラグを解除しました。', 'success');
  };

  const handleSubmitNewItem = () => {
    if (!newItemDraft.name.trim()) {
      onNotify('品名を入力してください', undefined, 'warning');
      return;
    }
    const discountRate =
      newItemDraft.listPrice > 0
        ? Number(((newItemDraft.costUnitPrice / newItemDraft.listPrice) * 100).toFixed(1))
        : newItemDraft.discountRate;

    onAddMasterItem({
      name: newItemDraft.name.trim(),
      unit: newItemDraft.unit.trim() || '式',
      listPrice: Math.round(newItemDraft.listPrice),
      discountRate,
      costUnitPrice: Math.round(newItemDraft.costUnitPrice),
      unitPrice: Math.round(newItemDraft.unitPrice),
      updatedAt: getTodayIsoDate(),
      sourceNote: newItemDraft.sourceNote.trim() || '手動新規登録',
    });
    setNewItemDraft({
      name: '',
      unit: '袋',
      listPrice: 0,
      discountRate: 45,
      costUnitPrice: 0,
      unitPrice: 0,
      sourceNote: '手動新規登録',
    });
    setShowAddForm(false);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="資材単価マスター（AI半自動更新デモ）"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#f4f6f4] h-full flex flex-col shadow-2xl border-l border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-white px-5 py-4 border-b border-slate-200 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-forest-800">
                <PackageSearch className="w-3.5 h-3.5 shrink-0" />
                <span>参考単価リスト（AI半自動更新デモ）</span>
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-0.5">
                資材単価マスター
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 -m-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
              aria-label="資材単価マスターを閉じる"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Policy alignment banner */}
          <div className="mt-3 px-3.5 py-2.5 bg-sky-50 border border-sky-200 rounded-lg flex items-start gap-2.5 text-xs text-sky-950 leading-relaxed">
            <Info className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
            <p>
              <span className="font-bold">追加提案機能：</span>
              基本は都度手入力OK（12/23ご要望準拠）ですが、仕入先の値上げ通知メールや価格改定書PDFをAIに読み込ませるだけで、維持手間ゼロで更新できる参考単価リストのデモです。
            </p>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Block 1: AI Semi-Auto Price Revision Panel */}
          <section className="bg-white border border-[#dfe5e0] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-[#f8faf8]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-forest-700 shrink-0" />
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                  AI価格改定の半自動更新（デモ）
                </h3>
              </div>
              <span className="text-[11px] text-slate-500">
                外部API通信なし・差分確認後に一括反映
              </span>
            </div>

            {/* Tabs */}
            <div className="px-4 pt-3 flex items-center gap-1.5 border-b border-slate-100">
              <button
                type="button"
                onClick={() => setParseTab('text')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  parseTab === 'text'
                    ? 'border-forest-800 text-forest-900'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>改定メール・案内文を貼付</span>
              </button>
              <button
                type="button"
                onClick={() => setParseTab('file')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  parseTab === 'file'
                    ? 'border-forest-800 text-forest-900'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>改定書PDF・画像を取込（デモ）</span>
              </button>
            </div>

            <div className="p-4 space-y-3">
              {parseTab === 'text' ? (
                <>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-slate-500 mr-1">
                      サンプル改定文:
                    </span>
                    {PRICE_REVISION_SAMPLES.map((sample) => (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => setRevisionText(sample.text)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-forest-900 bg-forest-50 hover:bg-forest-100 border border-forest-200 rounded-md transition-colors cursor-pointer"
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={4}
                    value={revisionText}
                    onChange={(e) => setRevisionText(e.target.value)}
                    placeholder="仕入先から届いた値上げ通知メールや価格改定案内文を貼り付けてください..."
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 focus:outline-none leading-relaxed resize-y"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500">
                      ※本番（GAS版）ではGemini APIが本文を文脈解析して自動抽出します。
                    </span>
                    <button
                      type="button"
                      onClick={handleParseText}
                      disabled={isParsing || !revisionText.trim()}
                      className="inline-flex items-center justify-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-forest-800 hover:bg-forest-900 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isParsing ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>改定内容を解析中...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>AIで改定内容を解析する</span>
                        </>
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-5 text-center bg-[#fafbfa] space-y-2.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <Upload className="w-6 h-6 text-forest-700 mx-auto" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-900">
                      価格改定書PDF・チラシ画像を選択して擬似解析
                    </p>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      実環境ではGeminiマルチモーダルで書類内の価格表を自動読取します。デモではファイル名に応じた改定候補を生成します。
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isParsing}
                    className="inline-flex items-center justify-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-forest-800 hover:bg-forest-900 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    {isParsing ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>ファイルを解析中...</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-3.5 h-3.5" />
                        <span>PDF・画像ファイルを選択</span>
                      </>
                    )}
                  </button>
                  {lastParsedFileName && !isParsing && (
                    <p className="text-[11px] text-forest-800 font-medium">
                      解析対象: {lastParsedFileName}
                    </p>
                  )}
                </div>
              )}

              {/* Diff Preview List */}
              {!isParsing && candidates.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">
                      抽出結果・差分プレビュー（{candidates.length}件）
                    </p>
                    <button
                      type="button"
                      onClick={() => setCandidates([])}
                      className="text-[11px] text-slate-500 hover:text-slate-900 underline cursor-pointer"
                    >
                      クリア
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {candidates.map((cand) => {
                      const isNew = cand.matchedMasterId === null;
                      const listDelta = formatRateChange(cand.oldListPrice, cand.newListPrice);
                      const costDelta = formatRateChange(cand.oldCostUnitPrice, cand.newCostUnitPrice);

                      return (
                        <label
                          key={cand.id}
                          className={`block rounded-lg border p-3 transition-colors cursor-pointer ${
                            cand.selected
                              ? 'bg-forest-50/60 border-forest-400'
                              : 'bg-slate-50 border-slate-200 opacity-75'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={cand.selected}
                              onChange={() => handleToggleCandidate(cand.id)}
                              className="mt-0.5 accent-forest-800 w-4 h-4 rounded shrink-0 cursor-pointer"
                            />
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold rounded border ${
                                    isNew
                                      ? 'bg-sky-50 text-sky-900 border-sky-200'
                                      : 'bg-amber-50 text-amber-900 border-amber-200'
                                  }`}
                                >
                                  {isNew ? '新規追加' : '既存更新'}
                                </span>
                                <span className="text-xs font-bold text-slate-900">
                                  {cand.name}
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  （単位: {cand.unit}）
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px] font-mono tabular-nums bg-white border border-slate-200/80 rounded-md p-2">
                                <div>
                                  <span className="block text-[10px] font-sans text-slate-500">
                                    定価
                                  </span>
                                  <span className="inline-flex items-center gap-1 flex-wrap">
                                    {cand.oldListPrice !== null ? (
                                      <>
                                        <span className="text-slate-500 line-through">
                                          {formatYen(cand.oldListPrice)}
                                        </span>
                                        <ArrowRight className="w-3 h-3 text-slate-400" />
                                      </>
                                    ) : null}
                                    <span className="font-bold text-slate-900">
                                      {formatYen(cand.newListPrice)}
                                    </span>
                                    {listDelta && (
                                      <span className="text-[10px] font-semibold text-red-700">
                                        {listDelta}
                                      </span>
                                    )}
                                  </span>
                                </div>

                                <div>
                                  <span className="block text-[10px] font-sans text-slate-500">
                                    仕入単価（掛率 {cand.discountRate}%）
                                  </span>
                                  <span className="inline-flex items-center gap-1 flex-wrap">
                                    {cand.oldCostUnitPrice !== null ? (
                                      <>
                                        <span className="text-slate-500 line-through">
                                          {formatYen(cand.oldCostUnitPrice)}
                                        </span>
                                        <ArrowRight className="w-3 h-3 text-slate-400" />
                                      </>
                                    ) : null}
                                    <span className="font-bold text-forest-900">
                                      {formatYen(cand.newCostUnitPrice)}
                                    </span>
                                    {costDelta && (
                                      <span className="text-[10px] font-semibold text-red-700">
                                        {costDelta}
                                      </span>
                                    )}
                                  </span>
                                </div>

                                <div>
                                  <span className="block text-[10px] font-sans text-slate-500">
                                    見積単価目安
                                  </span>
                                  <span className="inline-flex items-center gap-1 flex-wrap">
                                    {cand.oldUnitPrice !== null ? (
                                      <>
                                        <span className="text-slate-500 line-through">
                                          {formatYen(cand.oldUnitPrice)}
                                        </span>
                                        <ArrowRight className="w-3 h-3 text-slate-400" />
                                      </>
                                    ) : null}
                                    <span className="font-bold text-slate-900">
                                      {formatYen(cand.newUnitPrice)}
                                    </span>
                                  </span>
                                </div>
                              </div>

                              <p className="text-[11px] text-slate-600">
                                適用予定: <span className="font-mono">{cand.effectiveDate}</span>
                                <span className="mx-1.5 text-slate-300">|</span>
                                <span>{cand.reason}</span>
                              </p>
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleApplySelected}
                      disabled={selectedCandidateCount === 0}
                      className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-white bg-forest-800 hover:bg-forest-900 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>
                        選択項目をマスターへ一括反映（{selectedCandidateCount}件）
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Block 2: Registered Material Master List */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  登録資材単価一覧（{items.length}件）
                </h3>
                {staleCount > 0 ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-amber-50 text-amber-900 border border-amber-200 rounded-md">
                    <AlertTriangle className="w-3 h-3 text-amber-600" />
                    <span>90日超・要確認 {staleCount}件</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-forest-50 text-forest-900 border border-forest-200 rounded-md">
                    <CheckCircle2 className="w-3 h-3 text-forest-700" />
                    <span>すべて90日以内</span>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-1 h-8 px-2.5 text-[11px] font-semibold text-forest-900 bg-white hover:bg-forest-50 border border-forest-200 rounded-md transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showAddForm ? '登録フォームを閉じる' : '資材を手動追加'}</span>
              </button>
            </div>

            {showAddForm && (
              <div className="bg-white border border-forest-300 rounded-xl p-4 space-y-3">
                <p className="text-xs font-bold text-forest-950">新規資材の登録</p>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-9">
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">
                      品名・規格
                    </label>
                    <input
                      type="text"
                      value={newItemDraft.name}
                      onChange={(e) =>
                        setNewItemDraft((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="例: ザバーン240G (1m×30m/巻)"
                      className="w-full h-9 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:border-forest-700 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">
                      単位
                    </label>
                    <input
                      type="text"
                      list="master-unit-options"
                      value={newItemDraft.unit}
                      onChange={(e) =>
                        setNewItemDraft((prev) => ({ ...prev, unit: e.target.value }))
                      }
                      className="w-full h-9 px-2 text-xs text-center bg-white border border-slate-300 rounded-md focus:border-forest-700 focus:outline-none"
                    />
                    <datalist id="master-unit-options">
                      {UNIT_OPTIONS.map((unit) => (
                        <option key={unit} value={unit} />
                      ))}
                    </datalist>
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">
                      定価（円）
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={newItemDraft.listPrice === 0 ? '' : newItemDraft.listPrice}
                      onChange={(e) =>
                        setNewItemDraft((prev) => ({
                          ...prev,
                          listPrice: e.target.value === '' ? 0 : Number(e.target.value),
                        }))
                      }
                      className="w-full h-9 px-2 text-xs font-mono tabular-nums text-right bg-white border border-slate-300 rounded-md focus:border-forest-700 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">
                      仕入単価（円）
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={newItemDraft.costUnitPrice === 0 ? '' : newItemDraft.costUnitPrice}
                      onChange={(e) =>
                        setNewItemDraft((prev) => ({
                          ...prev,
                          costUnitPrice: e.target.value === '' ? 0 : Number(e.target.value),
                        }))
                      }
                      className="w-full h-9 px-2 text-xs font-mono tabular-nums text-right bg-white border border-slate-300 rounded-md focus:border-forest-700 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">
                      見積単価目安（円）
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={newItemDraft.unitPrice === 0 ? '' : newItemDraft.unitPrice}
                      onChange={(e) =>
                        setNewItemDraft((prev) => ({
                          ...prev,
                          unitPrice: e.target.value === '' ? 0 : Number(e.target.value),
                        }))
                      }
                      className="w-full h-9 px-2 text-xs font-mono tabular-nums text-right bg-white border border-slate-300 rounded-md focus:border-forest-700 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="h-8 px-3 text-xs text-slate-600 hover:text-slate-900 rounded-md cursor-pointer"
                  >
                    キャンセル
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitNewItem}
                    className="inline-flex items-center gap-1 h-8 px-3.5 text-xs font-semibold text-white bg-forest-800 hover:bg-forest-900 rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>マスターに追加</span>
                  </button>
                </div>
              </div>
            )}

            {/* Search Filter */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="品名・更新メモで絞り込み（例: ザバーン、90日超、テープ）"
                className="w-full h-10 pl-9 pr-3 text-xs bg-white border border-slate-300 rounded-lg focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 focus:outline-none"
              />
            </div>

            {/* Cards */}
            {filteredItems.length === 0 ? (
              <div className="bg-white border border-[#dfe5e0] rounded-xl p-6 text-center text-xs text-slate-500">
                条件に一致する資材が見つかりませんでした。
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredItems.map((item) => {
                  const daysSince = getDaysSinceDate(item.updatedAt);
                  const isStale = isMasterPriceStale(item.updatedAt);
                  const isEditing = editingId === item.id && editDraft !== null;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-4 transition-colors ${
                        isStale
                          ? 'bg-amber-50/70 border-amber-300'
                          : 'bg-white border-[#dfe5e0]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded border ${
                                isStale
                                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                                  : 'bg-forest-50 text-forest-900 border-forest-200'
                              }`}
                            >
                              {isStale ? (
                                <>
                                  <AlertTriangle className="w-3 h-3 text-amber-700" />
                                  <span>90日超・要確認</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-3 h-3 text-forest-700" />
                                  <span>最新</span>
                                </>
                              )}
                            </span>
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                              {item.name}
                            </h4>
                            <span className="text-[11px] text-slate-500">
                              / {item.unit}
                            </span>
                          </div>

                          {isEditing && editDraft ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-white border border-slate-200 rounded-lg p-2.5">
                              <div>
                                <label className="block text-[10px] text-slate-500 mb-0.5">
                                  定価
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  value={editDraft.listPrice}
                                  onChange={(e) =>
                                    setEditDraft((prev) =>
                                      prev ? { ...prev, listPrice: Number(e.target.value) || 0 } : prev
                                    )
                                  }
                                  className="w-full h-8 px-2 text-xs font-mono tabular-nums text-right border border-slate-300 rounded focus:border-forest-700 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-500 mb-0.5">
                                  仕入単価
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  value={editDraft.costUnitPrice}
                                  onChange={(e) =>
                                    setEditDraft((prev) =>
                                      prev
                                        ? { ...prev, costUnitPrice: Number(e.target.value) || 0 }
                                        : prev
                                    )
                                  }
                                  className="w-full h-8 px-2 text-xs font-mono tabular-nums text-right border border-slate-300 rounded focus:border-forest-700 focus:outline-none"
                                />
                              </div>
                              <div className="col-span-2 sm:col-span-1">
                                <label className="block text-[10px] text-slate-500 mb-0.5">
                                  見積単価
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  value={editDraft.unitPrice}
                                  onChange={(e) =>
                                    setEditDraft((prev) =>
                                      prev ? { ...prev, unitPrice: Number(e.target.value) || 0 } : prev
                                    )
                                  }
                                  className="w-full h-8 px-2 text-xs font-mono tabular-nums text-right border border-slate-300 rounded focus:border-forest-700 focus:outline-none"
                                />
                              </div>
                              <div className="col-span-2 sm:col-span-3">
                                <label className="block text-[10px] text-slate-500 mb-0.5">
                                  更新メモ
                                </label>
                                <input
                                  type="text"
                                  value={editDraft.sourceNote}
                                  onChange={(e) =>
                                    setEditDraft((prev) =>
                                      prev ? { ...prev, sourceNote: e.target.value } : prev
                                    )
                                  }
                                  className="w-full h-8 px-2 text-xs border border-slate-300 rounded focus:border-forest-700 focus:outline-none"
                                />
                              </div>
                              <div className="col-span-2 sm:col-span-3 flex justify-end gap-1.5 pt-1">
                                <button
                                  type="button"
                                  onClick={cancelEditing}
                                  className="h-7 px-2.5 text-[11px] text-slate-600 hover:text-slate-900 cursor-pointer"
                                >
                                  キャンセル
                                </button>
                                <button
                                  type="button"
                                  onClick={() => saveEditing(item.id)}
                                  className="inline-flex items-center gap-1 h-7 px-3 text-[11px] font-semibold text-white bg-forest-800 hover:bg-forest-900 rounded cursor-pointer"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>保存（本日更新）</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-white/80 border border-slate-200/70 rounded-lg px-3 py-2">
                              <div>
                                <dt className="text-[10px] text-slate-500">定価</dt>
                                <dd className="font-mono tabular-nums text-slate-800 font-medium">
                                  {formatYen(item.listPrice)}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[10px] text-slate-500">掛率</dt>
                                <dd className="font-mono tabular-nums text-slate-800 font-medium">
                                  {item.discountRate.toFixed(1)}%
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[10px] text-slate-500">仕入単価</dt>
                                <dd className="font-mono tabular-nums text-forest-900 font-bold">
                                  {formatYen(item.costUnitPrice)}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[10px] text-slate-500">見積単価目安</dt>
                                <dd className="font-mono tabular-nums text-slate-900 font-bold">
                                  {formatYen(item.unitPrice)}
                                </dd>
                              </div>
                            </dl>
                          )}

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-600">
                            <span className="font-mono tabular-nums">
                              更新日: {item.updatedAt}（{daysSince === 0 ? '本日' : `${daysSince}日前`}）
                            </span>
                            <span className="text-slate-300">|</span>
                            <span className="truncate">{item.sourceNote}</span>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onAddLineItem(item)}
                            className="inline-flex items-center justify-center gap-1 h-9 px-3 text-[11px] font-semibold text-forest-900 bg-forest-50 hover:bg-forest-100 border border-forest-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 shrink-0" />
                            <span>明細へ追加</span>
                          </button>
                          {!isEditing && (
                            <button
                              type="button"
                              onClick={() => startEditing(item)}
                              className="inline-flex items-center justify-center gap-1 h-8 px-2.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent hover:border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Pencil className="w-3 h-3 shrink-0" />
                              <span>単価編集</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
