import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  BookOpenCheck,
  FileText,
  X,
  FileDown,
  TableProperties,
  RotateCcw,
  PackageSearch,
} from 'lucide-react';
import {
  DemoModalContent,
  EstimateMetadata,
  GenerationSummary,
  GuideTargetId,
  LaborRateItem,
  LineItem,
  MaterialMasterItem,
  PriceRevisionCandidate,
  SamplePreset,
  ToastItem,
} from './types/estimate';
import {
  INITIAL_MATERIAL_MASTER,
  SAMPLE_PRESETS,
  generateMockDraftFromInput,
  instantiatePresetItems,
} from './data/samples';
import {
  calculateEstimateTotals,
  calculateRoundDownDiscountTo1000,
  createId,
  formatYen,
  getTodayIsoDate,
  isMasterPriceStale,
} from './utils/calc';
import { InputPanel } from './components/InputPanel';
import { EstimateEditor } from './components/EstimateEditor';
import { ProfitabilityCard } from './components/ProfitabilityCard';
import { LaborRatePanel } from './components/LaborRatePanel';
import { QuotePreview } from './components/QuotePreview';
import { ToastStack } from './components/Toast';
import { DemoNoticeModal } from './components/DemoNoticeModal';
import { GuideDrawer } from './components/GuideDrawer';
import { PriceCalculatorModal } from './components/PriceCalculatorModal';
import { MaterialMasterDrawer } from './components/MaterialMasterDrawer';

type ViewMode = 'editor' | 'preview';

const STORAGE_KEY = 'landscape_estimate_demo_v1';

interface PersistedState {
  metadata: EstimateMetadata;
  items: LineItem[];
  materialMaster: MaterialMasterItem[];
  activePresetId: string | null;
  showCostColumn: boolean;
  restored: boolean;
}

function loadInitialState(): PersistedState {
  const initialPreset = SAMPLE_PRESETS[0];
  const fallback: PersistedState = {
    metadata: { ...initialPreset.metadata },
    items: instantiatePresetItems(initialPreset),
    materialMaster: INITIAL_MATERIAL_MASTER.map((item) => ({ ...item })),
    activePresetId: initialPreset.id,
    showCostColumn: true,
    restored: false,
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const record = parsed as Record<string, unknown>;
    if (!record.metadata || typeof record.metadata !== 'object') return fallback;
    if (!Array.isArray(record.items)) return fallback;

    const meta = record.metadata as Partial<EstimateMetadata>;
    const mergedMetadata: EstimateMetadata = {
      ...initialPreset.metadata,
      ...meta,
      honorific: meta.honorific === '様' ? '様' : '御中',
    };

    const validItems: LineItem[] = record.items
      .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
      .map((entry, idx) => ({
        id: typeof entry.id === 'string' && entry.id ? entry.id : `restored-${idx + 1}`,
        name: typeof entry.name === 'string' ? entry.name : '',
        quantity: Number.isFinite(Number(entry.quantity)) ? Number(entry.quantity) : 0,
        unit: typeof entry.unit === 'string' ? entry.unit : '式',
        unitPrice: Number.isFinite(Number(entry.unitPrice)) ? Number(entry.unitPrice) : 0,
        costUnitPrice: Number.isFinite(Number(entry.costUnitPrice))
          ? Number(entry.costUnitPrice)
          : 0,
        note: typeof entry.note === 'string' ? entry.note : '',
        needsReview: Boolean(entry.needsReview),
        isStalePrice: Boolean(entry.isStalePrice),
        staleMessage: typeof entry.staleMessage === 'string' ? entry.staleMessage : undefined,
      }));

    let validMaster: MaterialMasterItem[] = INITIAL_MATERIAL_MASTER.map((item) => ({ ...item }));
    if (Array.isArray(record.materialMaster) && record.materialMaster.length > 0) {
      const parsedMaster = record.materialMaster
        .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
        .map((entry, idx) => ({
          id: typeof entry.id === 'string' && entry.id ? entry.id : `mat-restored-${idx + 1}`,
          name: typeof entry.name === 'string' ? entry.name : '',
          unit: typeof entry.unit === 'string' ? entry.unit : '式',
          listPrice: Number.isFinite(Number(entry.listPrice)) ? Number(entry.listPrice) : 0,
          discountRate: Number.isFinite(Number(entry.discountRate))
            ? Number(entry.discountRate)
            : 0,
          costUnitPrice: Number.isFinite(Number(entry.costUnitPrice))
            ? Number(entry.costUnitPrice)
            : 0,
          unitPrice: Number.isFinite(Number(entry.unitPrice)) ? Number(entry.unitPrice) : 0,
          updatedAt:
            typeof entry.updatedAt === 'string' && entry.updatedAt
              ? entry.updatedAt
              : getTodayIsoDate(),
          sourceNote: typeof entry.sourceNote === 'string' ? entry.sourceNote : '',
        }))
        .filter((entry) => entry.name.trim().length > 0);
      if (parsedMaster.length > 0) {
        validMaster = parsedMaster;
      }
    }

    return {
      metadata: mergedMetadata,
      items: validItems,
      materialMaster: validMaster,
      activePresetId:
        typeof record.activePresetId === 'string' || record.activePresetId === null
          ? record.activePresetId
          : null,
      showCostColumn:
        typeof record.showCostColumn === 'boolean' ? record.showCostColumn : true,
      restored: true,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const initialStateRef = useRef<PersistedState | null>(null);
  if (initialStateRef.current === null) {
    initialStateRef.current = loadInitialState();
  }
  const initial = initialStateRef.current;
  const initialPreset = SAMPLE_PRESETS[0];

  const [viewMode, setViewMode] = useState<ViewMode>('editor');
  const [activePresetId, setActivePresetId] = useState<string | null>(initial.activePresetId);
  const [metadata, setMetadata] = useState<EstimateMetadata>(initial.metadata);
  const [items, setItems] = useState<LineItem[]>(initial.items);
  const [materialMaster, setMaterialMaster] = useState<MaterialMasterItem[]>(
    initial.materialMaster
  );
  const [showCostColumn, setShowCostColumn] = useState<boolean>(initial.showCostColumn);
  const [isLaborDrawerOpen, setIsLaborDrawerOpen] = useState<boolean>(false);
  const [isMaterialMasterOpen, setIsMaterialMasterOpen] = useState<boolean>(false);
  const [isGuideDrawerOpen, setIsGuideDrawerOpen] = useState<boolean>(false);
  const [calcTargetItem, setCalcTargetItem] = useState<LineItem | null>(null);
  const [highlightedTarget, setHighlightedTarget] = useState<GuideTargetId | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [generationSummary, setGenerationSummary] = useState<GenerationSummary | null>(null);
  const [lastGeneratedNote, setLastGeneratedNote] = useState<string | null>(
    initial.restored
      ? `前回の編集内容（${initial.metadata.projectName || '見積データ'}）をブラウザから復元しました`
      : `初期表示: 実案件サンプル「${initialPreset.metadata.projectName}」（72㎡ / 小計 ¥1,850,000）を読み込み済み`
  );

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [demoModal, setDemoModal] = useState<DemoModalContent | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    try {
      const payload = JSON.stringify({
        metadata,
        items,
        materialMaster,
        activePresetId,
        showCostColumn,
      });
      window.localStorage.setItem(STORAGE_KEY, payload);
    } catch {
      // ignore storage quota / availability errors
    }
  }, [metadata, items, materialMaster, activePresetId, showCostColumn]);

  // Global ESC key handler (priority: calcTargetItem -> demoModal -> isGuideDrawerOpen -> isMaterialMasterOpen -> isLaborDrawerOpen)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (calcTargetItem) {
        setCalcTargetItem(null);
      } else if (demoModal) {
        setDemoModal(null);
      } else if (isGuideDrawerOpen) {
        setIsGuideDrawerOpen(false);
      } else if (isMaterialMasterOpen) {
        setIsMaterialMasterOpen(false);
      } else if (isLaborDrawerOpen) {
        setIsLaborDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [calcTargetItem, demoModal, isGuideDrawerOpen, isMaterialMasterOpen, isLaborDrawerOpen]);

  const pushToast = useCallback(
    (title: string, message?: string, tone: ToastItem['tone'] = 'success') => {
      const id = createId('toast');
      setToasts((prev) => [...prev.slice(-2), { id, title, message, tone }]);
      const timerId = window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
      timersRef.current.push(timerId);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const totals = useMemo(() => calculateEstimateTotals(items, metadata), [items, metadata]);

  const handleChangeMetadata = useCallback((patch: Partial<EstimateMetadata>) => {
    setMetadata((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleAppendMemo = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMetadata((prev) => ({
      ...prev,
      memo: prev.memo.trim() ? `${prev.memo.trimEnd()}\n${trimmed}` : trimmed,
    }));
  }, []);

  const handleResetToDefault = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    const preset = SAMPLE_PRESETS[0];
    setActivePresetId(preset.id);
    setMetadata({ ...preset.metadata });
    setItems(instantiatePresetItems(preset));
    setMaterialMaster(INITIAL_MATERIAL_MASTER.map((item) => ({ ...item })));
    setGenerationSummary(null);
    setShowCostColumn(true);
    setCalcTargetItem(null);
    setLastGeneratedNote(
      `初期表示: 実案件サンプル「${preset.metadata.projectName}」（72㎡ / 小計 ¥1,850,000）を読み込み済み`
    );
    pushToast(
      '初期状態にリセットしました',
      'サンプル案件と資材単価マスター（初期7件）を復元しました。',
      'info'
    );
  }, [pushToast]);

  const handleApplyPreset = useCallback(
    (preset: SamplePreset) => {
      setActivePresetId(preset.id);
      setMetadata({ ...preset.metadata });
      setItems(instantiatePresetItems(preset));
      setGenerationSummary(null);
      setLastGeneratedNote(
        `サンプル「${preset.metadata.projectName}」の条件と明細をセットしました（「AIで叩き台を生成する」でも再生成を試せます）`
      );
      pushToast(
        'サンプル条件を読み込みました',
        `${preset.metadata.customerName} / ${preset.metadata.projectName}`,
        'info'
      );
    },
    [pushToast]
  );

  const handleGenerateDraft = useCallback(() => {
    if (isGenerating) return;

    setIsGenerating(true);
    setGenerationStep('現場メモのキーワードと施工面積を解析中...');

    const t1 = window.setTimeout(() => {
      setGenerationStep('過去実績・千葉県R8.3公共労務単価・資材単価マスターと突合中...');
    }, 450);

    const t2 = window.setTimeout(() => {
      setGenerationStep('目安数量・単価更新日（90日超判定）・社内原価目安を算出中...');
    }, 880);

    const t3 = window.setTimeout(() => {
      const result = generateMockDraftFromInput(metadata, materialMaster);
      setItems(result.items);
      setMetadata((prev) => ({
        ...prev,
        overheadMode: result.overheadMode,
        overheadRate: result.overheadRate,
        overheadAmount: result.overheadAmount,
        discount: result.discount,
      }));
      setLastGeneratedNote(result.matchedLabel);
      setGenerationSummary(result.summary);
      setIsGenerating(false);
      setGenerationStep('');

      const unpriced = result.summary.unpricedCount;
      const stale = result.summary.staleMasterCount;
      const applied = result.summary.appliedMasterCount;

      if (unpriced > 0 || stale > 0) {
        const notes: string[] = [];
        if (applied > 0) notes.push(`マスター反映 ${applied}件`);
        if (stale > 0) notes.push(`90日超・要再確認 ${stale}件`);
        if (unpriced > 0) notes.push(`単価未入力（¥0） ${unpriced}件`);
        pushToast(
          'AI叩き台を生成しました',
          `${notes.join(' / ')}。黄色ハイライト行をご確認ください。`,
          'warning'
        );
      } else {
        pushToast(
          'AI叩き台を生成しました',
          applied > 0
            ? `${result.matchedLabel}（単価マスター ${applied}件反映）`
            : result.matchedLabel,
          'success'
        );
      }
    }, 1250);

    timersRef.current.push(t1, t2, t3);
  }, [isGenerating, materialMaster, metadata, pushToast]);

  const handleUpdateItem = useCallback((id: string, patch: Partial<LineItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const handleApplyCalculatedPrice = useCallback(
    (itemId: string, unitPrice: number, costUnitPrice: number) => {
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? {
                ...item,
                unitPrice,
                costUnitPrice,
                needsReview: false,
                isStalePrice: false,
                staleMessage: undefined,
              }
            : item
        )
      );
      setCalcTargetItem(null);
      pushToast(
        '逆算した単価を明細に反映しました',
        `見積単価 ${formatYen(unitPrice)} / 想定原価 ${formatYen(costUnitPrice)}`,
        'success'
      );
    },
    [pushToast]
  );

  const handleAddItem = useCallback(() => {
    const newItem: LineItem = {
      id: createId('item'),
      name: '',
      quantity: 1,
      unit: '式',
      unitPrice: 0,
      costUnitPrice: 0,
      note: '',
      needsReview: true,
    };
    setItems((prev) => [...prev, newItem]);
  }, []);

  const handleRemoveItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleAddLaborRate = useCallback(
    (rate: LaborRateItem) => {
      const newItem: LineItem = {
        id: createId('labor'),
        name: `${rate.name}（${rate.category === '社内目安' ? '社内標準' : '公共単価参照'}）`,
        quantity: 1,
        unit: rate.unit,
        unitPrice: rate.unitPrice,
        costUnitPrice: rate.defaultCostUnitPrice,
        note: rate.note,
      };
      setItems((prev) => [...prev, newItem]);
      setIsLaborDrawerOpen(false);
      pushToast(
        '公共単価を明細に追加しました',
        `${rate.name} ${formatYen(rate.unitPrice)} / ${rate.unit}（原価 ${formatYen(rate.defaultCostUnitPrice)}）`,
        'success'
      );
    },
    [pushToast]
  );

  const handleAddMaterialFromMaster = useCallback(
    (master: MaterialMasterItem) => {
      const isStale = isMasterPriceStale(master.updatedAt);
      const newItem: LineItem = {
        id: createId('mat-line'),
        name: master.name,
        quantity: 1,
        unit: master.unit,
        unitPrice: master.unitPrice,
        costUnitPrice: master.costUnitPrice,
        note: isStale
          ? `単価マスター参照（${master.updatedAt}・90日超要確認）`
          : `単価マスター参照（${master.updatedAt}）`,
        needsReview: isStale,
        isStalePrice: isStale,
        staleMessage: isStale
          ? '単価更新から90日以上経過（最新仕入値を確認してください）'
          : undefined,
      };
      setItems((prev) => [...prev, newItem]);
      setIsMaterialMasterOpen(false);
      setViewMode('editor');

      if (isStale) {
        pushToast(
          '資材を明細に追加しました（90日超・要確認）',
          `${master.name} は更新から90日以上経過しています。最新単価を確認してください。`,
          'warning'
        );
      } else {
        pushToast(
          '資材を明細に追加しました',
          `${master.name} ${formatYen(master.unitPrice)} / ${master.unit}（仕入 ${formatYen(master.costUnitPrice)}）`,
          'success'
        );
      }
    },
    [pushToast]
  );

  const handleApplyMasterRevisions = useCallback(
    (candidates: PriceRevisionCandidate[]) => {
      if (candidates.length === 0) return;
      const today = getTodayIsoDate();
      let updatedCount = 0;
      let addedCount = 0;

      setMaterialMaster((prev) => {
        const next = [...prev];
        for (const cand of candidates) {
          if (cand.matchedMasterId) {
            const idx = next.findIndex((item) => item.id === cand.matchedMasterId);
            if (idx !== -1) {
              updatedCount += 1;
              next[idx] = {
                ...next[idx],
                listPrice: cand.newListPrice,
                discountRate: cand.discountRate,
                costUnitPrice: cand.newCostUnitPrice,
                unitPrice: cand.newUnitPrice,
                updatedAt: today,
                sourceNote: `AI改定取込（適用: ${cand.effectiveDate}）`,
              };
              continue;
            }
          }
          addedCount += 1;
          next.unshift({
            id: createId('mat'),
            name: cand.name,
            unit: cand.unit,
            listPrice: cand.newListPrice,
            discountRate: cand.discountRate,
            costUnitPrice: cand.newCostUnitPrice,
            unitPrice: cand.newUnitPrice,
            updatedAt: today,
            sourceNote: `AI新規取込（適用: ${cand.effectiveDate}）`,
          });
        }
        return next;
      });

      const details: string[] = [];
      if (updatedCount > 0) details.push(`更新 ${updatedCount}件`);
      if (addedCount > 0) details.push(`新規追加 ${addedCount}件`);
      pushToast(
        '資材単価マスターへ反映しました',
        `${details.join(' / ')}（更新日: ${today}）`,
        'success'
      );
    },
    [pushToast]
  );

  const handleUpdateMasterItem = useCallback(
    (id: string, patch: Partial<MaterialMasterItem>) => {
      setMaterialMaster((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
      );
    },
    []
  );

  const handleAddMasterItem = useCallback(
    (newItem: Omit<MaterialMasterItem, 'id'>) => {
      setMaterialMaster((prev) => [{ ...newItem, id: createId('mat') }, ...prev]);
      pushToast('資材をマスターに追加しました', newItem.name, 'success');
    },
    [pushToast]
  );

  const handleRoundDownTo1000 = useCallback(() => {
    const discount = calculateRoundDownDiscountTo1000(items, metadata);
    setMetadata((prev) => ({ ...prev, discount }));
    pushToast('千円単位に丸めました', `端数値引きを ${formatYen(discount)} に設定しました。`, 'info');
  }, [items, metadata, pushToast]);

  const handleDemoPdfExport = useCallback(() => {
    setDemoModal({
      badgeLabel: 'デモ動作（GAS移行後イメージ）',
      title: 'PDFとして出力（デモ）',
      description:
        '本番（GAS版）では、このフォーマットでPDFを生成しGoogleドライブの案件フォルダへ自動保存します。',
      steps: [
        '見積書シート（縦型レイアウト）に顧客名・明細・角印を自動差し込み',
        'A4縦サイズのPDFファイルを生成し、ファイル名を自動命名',
        'Googleドライブの「見積書アーカイブ / 年月 / 顧客名」フォルダへ保存',
      ],
      targetPath: `Google Drive / 見積書 / ${metadata.quoteNumber || 'EST-XXXX'}_${metadata.customerName || '顧客'}.pdf`,
    });
    pushToast(
      'PDF出力デモを実行しました',
      '本番（GAS版）では、このフォーマットでPDFを生成しGoogleドライブの案件フォルダへ自動保存します。',
      'info'
    );
  }, [metadata.customerName, metadata.quoteNumber, pushToast]);

  const handleDemoSheetSave = useCallback(() => {
    setDemoModal({
      badgeLabel: 'デモ動作（GAS移行後イメージ）',
      title: 'スプレッドシートへ保存（デモ）',
      description:
        '本番（GAS版）では、見積データと採算データを案件管理スプレッドシートへ自動記録し、管理部門の請求処理へ連携します。',
      steps: [
        `案件管理台帳に「${metadata.projectName || '工事名'}」（税込 ${formatYen(totals.total)}）を追記`,
        `社内採算管理シートに想定原価 ${formatYen(totals.totalCost)}・限界利益率 ${totals.marginPercent.toFixed(1)}% を記録`,
        '受注ステータス変更時に管理部門への請求作成通知を自動送信',
      ],
      targetPath: 'Google スプレッドシート / 案件・採算管理台帳（自動転記）',
    });
    pushToast(
      'スプレッドシート保存デモを実行しました',
      '本番（GAS版）では、見積データと採算データを案件管理スプレッドシートへ自動記録し、管理部門の請求処理へ連携します。',
      'info'
    );
  }, [metadata.projectName, totals.marginPercent, totals.total, totals.totalCost, pushToast]);

  const openPreview = () => {
    if (totals.unpricedCount > 0) {
      pushToast(
        '単価未入力の行が残っています',
        `単価未入力（¥0）の行が ${totals.unpricedCount} 件あります。プレビュー画面の上部にも警告を表示しています。`,
        'warning'
      );
    }
    setViewMode('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const triggerHighlight = useCallback((target: GuideTargetId) => {
    setHighlightedTarget(target);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedTarget(null);
      highlightTimerRef.current = null;
    }, 2400);
  }, []);

  const handleGuideNavigate = useCallback(
    (target: GuideTargetId) => {
      if (target === 'labor-rates') {
        setIsLaborDrawerOpen(true);
        return;
      }

      if (target === 'material-master') {
        setIsMaterialMasterOpen(true);
        return;
      }

      if (target === 'preview') {
        openPreview();
        return;
      }

      if (target === 'preview-print') {
        setViewMode('preview');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        const timerId = window.setTimeout(() => {
          handleDemoPdfExport();
        }, 120);
        timersRef.current.push(timerId);
        return;
      }

      if (target === 'price-calc') {
        setViewMode('editor');
        if (items.length > 0) {
          setCalcTargetItem(items[0]);
        } else {
          const timerId = window.setTimeout(() => {
            document.getElementById('section-editor')?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            });
            triggerHighlight('editor');
          }, 80);
          timersRef.current.push(timerId);
        }
        return;
      }

      setViewMode('editor');
      const timerId = window.setTimeout(() => {
        if (target === 'reset') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          triggerHighlight('reset');
          return;
        }

        if (target === 'profitability') {
          const desktopEl = document.getElementById('section-profitability');
          const compactEl = document.getElementById('section-profitability-compact');
          const isDesktopVisible =
            desktopEl && window.getComputedStyle(desktopEl).display !== 'none' && desktopEl.offsetParent !== null;
          const targetEl = isDesktopVisible ? desktopEl : compactEl || desktopEl;
          targetEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          triggerHighlight('profitability');
          return;
        }

        if (target === 'memo') {
          document.getElementById('section-memo')?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
          document.getElementById('memo')?.focus({ preventScroll: true });
          triggerHighlight('memo');
          return;
        }

        if (target === 'honorific') {
          document.getElementById('section-honorific')?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
          triggerHighlight('honorific');
          return;
        }

        if (target === 'overhead') {
          document.getElementById('section-overhead')?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
          triggerHighlight('overhead');
          return;
        }

        if (target === 'editor' || target === 'editor-unpriced') {
          document.getElementById('section-editor')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
          triggerHighlight(target);
          return;
        }

        if (target === 'ai-logic') {
          document.getElementById('section-ai-logic')?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
          triggerHighlight('ai-logic');
          return;
        }

        document.getElementById('section-input')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
        triggerHighlight('input');
      }, 80);
      timersRef.current.push(timerId);
    },
    [handleDemoPdfExport, items, triggerHighlight]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f4] text-[#141e18]">
      {/* Strict 3-Zone Top Bar */}
      <header className="no-print sticky top-0 z-30 bg-white border-b border-[#dfe5e0]">
        <div className="max-w-[1440px] mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setViewMode('editor')}
            className="text-sm sm:text-lg font-bold tracking-tight text-forest-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            造園見積作成ツール
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-5 text-sm font-medium">
            <button
              type="button"
              onClick={() => setViewMode('editor')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'editor'
                  ? 'border-forest-800 text-forest-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              見積作成
            </button>
            <button
              type="button"
              onClick={() => setIsLaborDrawerOpen(true)}
              className="py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              公共労務単価
            </button>
            <button
              type="button"
              onClick={() => setIsMaterialMasterOpen(true)}
              className="py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              資材単価マスター
            </button>
            <button
              type="button"
              onClick={openPreview}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'preview'
                  ? 'border-forest-800 text-forest-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              見積書プレビュー
            </button>
            <button
              type="button"
              onClick={() => setIsGuideDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold text-forest-900 bg-forest-50 hover:bg-forest-100 border border-forest-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
              <span>使い方・対策ガイド</span>
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            {viewMode === 'editor' ? (
              <button
                type="button"
                onClick={openPreview}
                className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-3 sm:px-4 text-xs font-semibold text-white bg-forest-800 hover:bg-forest-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>プレビュー</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDemoPdfExport}
                className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-3 sm:px-4 text-xs font-semibold text-white bg-forest-800 hover:bg-forest-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileDown className="w-4 h-4 shrink-0" />
                <span>PDF出力（デモ）</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Quiet Demo Mode Notice Strip (below header, keeps top bar clean) */}
      <div className="no-print bg-forest-50/80 border-b border-forest-200/70">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-forest-950">
            <span className="font-semibold">デモモード（GAS移行前提プロトタイプ）</span>
            <span aria-hidden="true" className="text-forest-700/50 hidden sm:inline">
              ·
            </span>
            <span className="text-slate-700 hidden sm:inline">
              外部API・DB接続なしのクライアントサイド擬似動作で、本番運用イメージをご確認いただけます。
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsGuideDrawerOpen(true)}
              className="md:hidden inline-flex items-center gap-1 text-xs font-semibold text-forest-900 hover:text-forest-950 underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpenCheck className="w-3.5 h-3.5" />
              <span>ガイド</span>
            </button>
            <button
              type="button"
              onClick={() => setIsLaborDrawerOpen(true)}
              className="lg:hidden inline-flex items-center gap-1 text-xs font-semibold text-forest-800 hover:text-forest-950 underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>公共単価表</span>
            </button>
            <button
              type="button"
              onClick={() => setIsMaterialMasterOpen(true)}
              className="md:hidden inline-flex items-center gap-1 text-xs font-semibold text-forest-800 hover:text-forest-950 underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <PackageSearch className="w-3.5 h-3.5" />
              <span>資材単価マスター</span>
            </button>
            <button
              id="demo-reset-btn"
              type="button"
              onClick={handleResetToDefault}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium underline-offset-2 hover:underline cursor-pointer whitespace-nowrap shrink-0 transition-shadow duration-300 ${
                highlightedTarget === 'reset'
                  ? 'bg-sky-100 text-sky-950 ring-2 ring-sky-500'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>初期状態にリセット</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="print-main flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {viewMode === 'editor' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Main Workspace */}
            <div className="lg:col-span-8 xl:col-span-9 space-y-6 min-w-0">
              {/* Mobile/Tablet compact margin bar */}
              <div className="lg:hidden">
                <ProfitabilityCard
                  totals={totals}
                  compact
                  highlighted={highlightedTarget === 'profitability'}
                />
              </div>

              <InputPanel
                metadata={metadata}
                activePresetId={activePresetId}
                isGenerating={isGenerating}
                generationStep={generationStep}
                lastGeneratedNote={lastGeneratedNote}
                generationSummary={generationSummary}
                onChangeMetadata={handleChangeMetadata}
                onApplyPreset={handleApplyPreset}
                onGenerateDraft={handleGenerateDraft}
                onAppendMemo={handleAppendMemo}
                onNotify={pushToast}
                highlightedTarget={highlightedTarget}
              />

              <EstimateEditor
                items={items}
                metadata={metadata}
                totals={totals}
                showCostColumn={showCostColumn}
                onToggleCostColumn={() => setShowCostColumn((prev) => !prev)}
                onUpdateItem={handleUpdateItem}
                onAddItem={handleAddItem}
                onRemoveItem={handleRemoveItem}
                onChangeMetadata={handleChangeMetadata}
                onRoundDownTo1000={handleRoundDownTo1000}
                onOpenPriceCalc={(item) => setCalcTargetItem(item)}
                onOpenMaterialMaster={() => setIsMaterialMasterOpen(true)}
                highlightedTarget={highlightedTarget}
              />

              {/* Bottom action bar for smooth flow from editor -> preview / GAS demo */}
              <div className="bg-white border border-[#dfe5e0] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-slate-600">
                  <p className="font-semibold text-slate-900">
                    作成内容の確認・出力ステップ
                  </p>
                  <p className="mt-0.5">
                    見積書プレビュー（縦型）で出力フォーマットを確認できます。
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleDemoSheetSave}
                    className="inline-flex items-center justify-center gap-1.5 h-10 px-4 text-xs font-semibold text-forest-900 bg-forest-50 hover:bg-forest-100 border border-forest-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <TableProperties className="w-4 h-4" />
                    <span>スプレッドシートへ保存（デモ）</span>
                  </button>
                  <button
                    type="button"
                    onClick={openPreview}
                    className="inline-flex items-center justify-center gap-1.5 h-10 px-5 text-xs font-semibold text-white bg-forest-800 hover:bg-forest-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>縦型見積書プレビューを開く</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Sticky Sidebar (Desktop) */}
            <aside className="lg:col-span-4 xl:col-span-3 space-y-6 lg:sticky lg:top-[84px]">
              <ProfitabilityCard
                totals={totals}
                highlighted={highlightedTarget === 'profitability'}
              />
              <LaborRatePanel onAddRate={handleAddLaborRate} />
            </aside>
          </div>
        ) : (
          <QuotePreview
            items={items}
            metadata={metadata}
            totals={totals}
            onBackToEditor={() => setViewMode('editor')}
            onDemoPdfExport={handleDemoPdfExport}
            onDemoSheetSave={handleDemoSheetSave}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="no-print border-t border-[#dfe5e0] bg-white mt-6">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>造園・緑地管理業向け 見積作成支援プロトタイプ</span>
          <span>将来のGAS（HTMLService + スプレッドシート連携）移行前提の軽量単一画面設計</span>
        </div>
      </footer>

      {/* Public Labor Rate Reference Drawer (accessible from header nav & mobile) */}
      {isLaborDrawerOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="公共労務基礎単価リファレンス"
          onClick={() => setIsLaborDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#f4f6f4] h-full overflow-y-auto p-4 sm:p-5 shadow-xl border-l border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900">公共労務基礎単価リファレンス</h2>
              <button
                type="button"
                onClick={() => setIsLaborDrawerOpen(false)}
                className="p-2 -m-2 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
                aria-label="単価リファレンスを閉じる"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <LaborRatePanel onAddRate={handleAddLaborRate} />
          </div>
        </div>
      )}

      {/* Material Master Drawer */}
      <MaterialMasterDrawer
        isOpen={isMaterialMasterOpen}
        onClose={() => setIsMaterialMasterOpen(false)}
        items={materialMaster}
        onApplyRevisions={handleApplyMasterRevisions}
        onAddLineItem={handleAddMaterialFromMaster}
        onUpdateMasterItem={handleUpdateMasterItem}
        onAddMasterItem={handleAddMasterItem}
        onNotify={pushToast}
      />

      {/* Guide & Issues Drawer */}
      <GuideDrawer
        isOpen={isGuideDrawerOpen}
        onClose={() => setIsGuideDrawerOpen(false)}
        onNavigate={handleGuideNavigate}
      />

      {/* Reverse Price Calculator Modal */}
      <PriceCalculatorModal
        item={calcTargetItem}
        onClose={() => setCalcTargetItem(null)}
        onApply={handleApplyCalculatedPrice}
      />

      {/* Demo Action Explanation Modal */}
      <DemoNoticeModal
        content={demoModal}
        onClose={() => setDemoModal(null)}
        onPrint={
          demoModal?.title.includes('PDF') && viewMode === 'preview'
            ? () => window.print()
            : undefined
        }
      />

      {/* Toasts */}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
