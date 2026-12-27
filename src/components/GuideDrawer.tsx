import { useEffect, useState } from 'react';
import {
  X,
  BookOpenCheck,
  CheckCircle2,
  Sparkles,
  ListChecks,
  HelpCircle,
  Cpu,
  ArrowUpRight,
} from 'lucide-react';
import { GuideTabId, GuideTargetId } from '../types/estimate';

interface GuideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (target: GuideTargetId) => void;
  initialTab?: GuideTabId;
}

const GUIDE_TABS: { id: GuideTabId; label: string }[] = [
  { id: 'issues', label: '課題と対策' },
  { id: 'steps', label: '操作ステップ' },
  { id: 'pending', label: '要確認・仮値' },
  { id: 'future', label: 'GAS・将来案' },
];

interface IssueEntry {
  issue: string;
  solution: string;
  location: string;
  target: GuideTargetId;
}

interface ProposalEntry {
  title: string;
  detail: string;
  location: string;
  target: GuideTargetId;
}

const MINUTES_ISSUES: IssueEntry[] = [
  {
    issue: '見積業務が特定担当者に集中・属人化している',
    solution:
      '工事条件・現場メモから7〜8割の叩き台を自動生成し、社内標準化を支援。',
    location: '編集画面「1. 工事条件入力とAI叩き台生成」',
    target: 'input',
  },
  {
    issue: '資材単価が年数回変動し、単価マスターの維持・更新が負担',
    solution:
      '12/23ご要望通り基本は都度手入力OK（未確定¥0は黄色ハイライト）としつつ、改定メールや価格改定書PDFをAIで読み取って半自動更新できる「資材単価マスター（90日超は自動警告）」も追加提案として実装。',
    location: 'ヘッダー／明細エディタ「資材単価マスター」',
    target: 'material-master',
  },
  {
    issue: '移動中などにAIで事前整理する手間が発生している',
    solution:
      '工事内容メモに「マイク入力」と「音声ファイル取込（デモ）」を配置し、現場からそのままメモ入力できる導線を用意（GAS制限の詳細は「GAS・将来案」タブ参照）。',
    location: '編集画面「工事内容・現場条件メモ」上部',
    target: 'memo',
  },
  {
    issue: '限界利益率50%目安の確認漏れ（10万円未満の小規模案件は10〜20%もあり）',
    solution:
      '社内専用の採算チェックパネルを常設。10万円以上は50%基準、10万円未満は10%以上で「小規模基準クリア」と自動判定。想定原価と利益率は見積書には非表示。',
    location: '編集画面 右サイドバー「採算・限界利益率チェック」',
    target: 'profitability',
  },
  {
    issue: '見積書フォーマットの不統一・押印有無の運用差',
    solution:
      '既存の「縦型」A4レイアウトを標準化し、角印イメージの表示／非表示切替に対応。名称欄の幅確保と自由入力も維持。',
    location: '「見積書プレビュー」画面',
    target: 'preview',
  },
  {
    issue: '公共労務単価の参照・確認に手間がかかる',
    solution:
      '公共工事設計労務単価（デモ参考値：千葉県 R8.3 一般土木作業員／公式: 普通作業員 ¥25,500 等）とR4〜R8の5年推移グラフを掲載し、1クリックで明細へ追加可能。',
    location: '右サイドバー／ヘッダー「公共労務単価」',
    target: 'labor-rates',
  },
  {
    issue: '300万円以下の民間工事という優先対象スコープの管理',
    solution:
      '税込合計金額が300万円を超えた場合に、採算パネル・明細画面・プレビュー画面で自動的に警告表示。',
    location: '採算パネル／明細エディタ／見積書プレビュー',
    target: 'profitability',
  },
];

const EXTRA_PROPOSALS: ProposalEntry[] = [
  {
    title: 'AI叩き台作成ロジックの可視化＆生成根拠サマリー',
    detail:
      '4ステップの作成ロジック・3つの参照元・デモ/本番の違いを図解風に確認でき、生成直後は検出キーワードや算出根拠・マスター反映件数を表示。',
    location: '編集画面「AI叩き台の作成ロジックを見る」アコーディオン',
    target: 'ai-logic',
  },
  {
    title: '価格改定メール・PDFのAI読取による資材単価マスター半自動更新',
    detail:
      '値上げ通知メールや価格改定書PDFから変更前後の価格をAI解析（デモ）し、差分確認のうえ1クリック反映。90日超の古い単価は自動で黄色警告。',
    location: 'ヘッダー／明細エディタ「資材単価マスター」',
    target: 'material-master',
  },
  {
    title: '仕入・定価・掛率 → 目標利益率からの逆算ミニ計算機',
    detail:
      '仕入価格や「定価×掛率」と目標利益率（%）から推奨見積単価を算出し、1クリックで明細行に反映。',
    location: '明細エディタ各行の「逆算」ボタン',
    target: 'price-calc',
  },
  {
    title: '単価未入力（¥0）行のプレビュー時警告',
    detail:
      '単価未入力のまま見積書を誤送付する事故を防ぐため、明細・プレビュー・遷移時に警告を表示。',
    location: '明細エディタ／見積書プレビュー上部',
    target: 'preview',
  },
  {
    title: '宛名敬称の切替（御中 / 様）',
    detail: '法人宛て「御中」と個人宅宛て「様」を1クリックで切替可能。',
    location: '顧客名入力欄の横',
    target: 'honorific',
  },
  {
    title: '諸経費率ワンクリックプリセット（10% / 12.5% / 15% / 20%）',
    detail:
      'スライダー調整の手間を減らし、民間案件の目安10〜20%を1タップで適用。',
    location: '明細エディタ「諸経費設定」',
    target: 'overhead',
  },
  {
    title: '入力データのブラウザ自動保存（localStorage）＆初期状態リセット',
    detail:
      'テスト中にうっかりリロードしても編集内容が消えないよう自動保存。',
    location: 'デモモード通知帯の「初期状態にリセット」',
    target: 'reset',
  },
  {
    title: 'A4縦1ページ印刷最適化',
    detail:
      'ブラウザ印刷時にA4縦1ページにすっきり収まるよう印刷CSSを最適化。',
    location: '「PDF出力（デモ）」モーダル内の「ブラウザ印刷を試す」',
    target: 'preview-print',
  },
];

const OPERATION_STEPS = [
  {
    step: 'Step 1',
    title: '条件・現場メモを入力',
    detail:
      'サンプル条件を選ぶか、顧客名・面積・メモ（または音声入力）を入力する',
  },
  {
    step: 'Step 2',
    title: 'AI叩き台を作成',
    detail:
      '「AIで叩き台を生成する」を押して7〜8割の明細項目を自動作成する',
  },
  {
    step: 'Step 3',
    title: '単価・諸経費・採算を調整',
    detail:
      '黄色ハイライト（¥0・90日超旧単価）を確認・入力し、必要に応じて「資材単価マスター（引用・AI改定取込）」「逆算」計算機・公共労務単価・諸経費プリセット・採算チェックで調整する',
  },
  {
    step: 'Step 4',
    title: '縦型見積書を確認',
    detail:
      '「見積書プレビュー」で縦型レイアウト・敬称（御中/様）・角印有無を確認する',
  },
];

const PENDING_ITEMS = [
  '車両使用費（現在 ¥8,000・原価 ¥3,000 は仮値）および処分運搬費の社内一律単価',
  '過去見積書サンプル（目安20〜30件）の共有時期と対象範囲',
  '公共労務単価の対象地域確認（デモでは千葉県 R8.3 適用・普通作業員 ¥25,500 を参考値として採用。導入先地域に合わせて変更可能）',
  '年間管理（単発工事と計算形式が異なる案件）をスコープ外としてよいか',
  '見積書の代表者名表記ルール（現在は代表者名欄を未表示）',
  '他事業部・既存業務システムとの導入優先順位およびスケジュール',
];

export function GuideDrawer({
  isOpen,
  onClose,
  onNavigate,
  initialTab = 'issues',
}: GuideDrawerProps) {
  const [activeTab, setActiveTab] = useState<GuideTabId>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleSelectTarget = (target: GuideTargetId) => {
    onClose();
    if (onNavigate) {
      onNavigate(target);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="使い方・課題対策ガイド"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#f4f6f4] h-full flex flex-col shadow-2xl border-l border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-white px-5 py-4 border-b border-slate-200 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-forest-800">
                <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
                <span>確認用ドキュメント</span>
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-0.5">
                使い方・課題対策ガイド
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                業務課題に基づく対策と追加提案の整理（汎用デモ版）
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 -m-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
              aria-label="ガイドを閉じる"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs */}
          <div
            className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-0.5"
            role="tablist"
            aria-label="ガイドのタブ"
          >
            {GUIDE_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-forest-800 border-forest-800 text-white'
                      : 'bg-[#f8faf8] border-slate-200 text-slate-700 hover:bg-forest-50 hover:border-forest-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {activeTab === 'issues' && (
            <>
              {/* Legend Box */}
              <div className="bg-white border border-[#dfe5e0] rounded-xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold rounded-md border bg-forest-100 text-forest-900 border-forest-200">
                    基本課題への対策
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold rounded-md border bg-sky-50 text-sky-900 border-sky-200">
                    追加提案（便利機能）
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  デモご説明時に整理しやすいよう、業務上の主な課題に対する対策機能と、ミス防止・操作性向上のための追加提案機能を分けて表示しています。各カードのボタンを押すと該当箇所へ移動します。
                </p>
              </div>

              {/* Section A: Business Issues */}
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0" />
                  <h3 className="text-sm font-bold text-forest-950">
                    セクションA：業務課題に対する対策一覧
                  </h3>
                </div>

                <div className="space-y-2.5">
                  {MINUTES_ISSUES.map((entry, index) => (
                    <div
                      key={entry.issue}
                      className="bg-white border border-forest-200/80 rounded-xl p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-bold text-forest-800">
                          対策 {index + 1}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded border bg-forest-100 text-forest-900 border-forest-200">
                          基本課題への対策
                        </span>
                      </div>
                      <dl className="space-y-1.5 text-xs">
                        <div>
                          <dt className="text-[10px] font-semibold text-slate-500">課題</dt>
                          <dd className="font-bold text-slate-900 leading-snug">{entry.issue}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] font-semibold text-slate-500">
                            対策・実装内容
                          </dt>
                          <dd className="text-slate-700 leading-relaxed">{entry.solution}</dd>
                        </div>
                        <div className="pt-1">
                          <dt className="text-[10px] font-semibold text-slate-500 mb-1">
                            確認できる場所
                          </dt>
                          <dd>
                            <button
                              type="button"
                              onClick={() => handleSelectTarget(entry.target)}
                              className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold text-forest-900 bg-forest-50 hover:bg-forest-100 border border-forest-200 hover:border-forest-400 rounded-lg transition-colors cursor-pointer group"
                            >
                              <span className="leading-snug">{entry.location}</span>
                              <ArrowUpRight className="w-4 h-4 text-forest-700 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </button>
                          </dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>
              </section>

              {/* Section B: Extra Proposals */}
              <section className="pt-4 border-t-2 border-dashed border-sky-200 space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-sky-600 shrink-0" />
                    <h3 className="text-sm font-bold text-sky-950">
                      セクションB：追加提案機能（便利機能）
                    </h3>
                  </div>
                  <p className="text-xs text-sky-900/90 bg-sky-50 border border-sky-200 rounded-lg px-3 py-2 leading-relaxed">
                    以下は実務上のミス防止と操作性向上のため追加提案している機能です。
                  </p>
                </div>

                <div className="space-y-2.5">
                  {EXTRA_PROPOSALS.map((entry, index) => (
                    <div
                      key={entry.title}
                      className="bg-white border border-sky-200 rounded-xl p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-bold text-sky-800">
                          提案 {index + 1}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded border bg-sky-50 text-sky-900 border-sky-200">
                          追加提案（便利機能）
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-900 leading-snug">{entry.title}</p>
                      <p className="text-xs text-slate-700 leading-relaxed">{entry.detail}</p>
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => handleSelectTarget(entry.target)}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 hover:border-sky-400 rounded-lg transition-colors cursor-pointer group"
                        >
                          <span className="leading-snug">{entry.location}</span>
                          <ArrowUpRight className="w-4 h-4 text-sky-700 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'steps' && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-forest-700 shrink-0" />
                <h3 className="text-sm font-bold text-slate-900">基本的な操作フロー（4ステップ）</h3>
              </div>
              <div className="space-y-3">
                {OPERATION_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="bg-white border border-[#dfe5e0] rounded-xl p-4 flex items-start gap-3.5"
                  >
                    <span className="inline-flex items-center justify-center px-2.5 py-1 text-[11px] font-mono font-bold rounded-md bg-forest-800 text-white shrink-0">
                      {item.step}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-700 mt-1 leading-relaxed">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'pending' && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <h3 className="text-sm font-bold text-slate-900">
                  実務反映・次フェーズ前に確認したい事項
                </h3>
              </div>
              <div className="bg-white border border-[#dfe5e0] rounded-xl divide-y divide-slate-100">
                {PENDING_ITEMS.map((item, idx) => (
                  <div key={item} className="p-4 flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-xs text-slate-800 leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'future' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#dfe5e0] rounded-xl p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-forest-700 shrink-0" />
                  <h3 className="text-sm font-bold text-slate-900">
                    1. デモ版と本番（GAS移行後）の違い
                  </h3>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed list-disc pl-5">
                  <li>
                    <span className="font-semibold text-slate-900">PDF出力：</span>
                    本番はA4縦PDFを自動生成し、Googleドライブの案件フォルダへ自動保存
                  </li>
                  <li>
                    <span className="font-semibold text-slate-900">スプレッドシート保存：</span>
                    本番は案件・採算管理台帳へ自動転記し、管理部門への請求連携に活用
                  </li>
                  <li>
                    <span className="font-semibold text-slate-900">AI叩き台生成：</span>
                    本番はGemini APIによる実案件解析（過去実績＋公共単価参照）
                  </li>
                  <li>
                    <span className="font-semibold text-slate-900">将来拡張候補：</span>
                    公共向け横型フォーマット（鏡／表紙付）、年間管理見積モード
                  </li>
                </ul>
              </div>

              <div className="bg-white border border-[#dfe5e0] rounded-xl p-4 space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900">
                  2. Gemini APIによる「公共労務単価」の半自動更新ロジック（年1回・例年3月改定）
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed list-disc pl-5">
                  <li>公開PDFをドライブに置く、またはGemini Search Groundingで千葉県最新単価を取得</li>
                  <li>JSON形式で「職種・適用年月・単価・出典URL」を抽出し、「承認待ち」シートへ保存</li>
                  <li>担当者が旧単価との差分と出典を確認し、1クリック承認で現行単価へ反映（誤単価混入を防止）</li>
                </ul>
              </div>

              <div className="bg-white border border-[#dfe5e0] rounded-xl p-4 space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900">
                  3. Gemini APIによる「資材単価」の半自動更新・維持手間ゼロロジック
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed list-disc pl-5">
                  <li>
                    仕入先から届いた改定メール文面・見積PDF・チラシ画像をアップロードし、Gemini（マルチモーダル）で「品名・単位・定価・掛率・仕入単価・見積目安・適用日」を自動抽出
                  </li>
                  <li>
                    変更前後の差分と変化率をプレビュー確認したうえで、担当者が1クリック承認して資材単価マスターへ一括更新（新規資材の追加にも対応）
                  </li>
                  <li>
                    90日以上更新のない単価には「90日超・要確認」バッジを自動表示し、AI叩き台生成や見積明細への引用時も黄色ハイライトで再確認を促す（台帳の手動メンテ不要）
                  </li>
                </ul>
              </div>

              <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-2.5">
                <h3 className="text-sm font-bold text-amber-950">
                  4. 音声入力のGAS移行時の技術制約と推奨方式
                </h3>
                <p className="text-xs text-amber-950/90 leading-relaxed">
                  2026年3月以降のGoogleセキュリティ強化により、GAS HtmlServiceのiframe内ではWeb Speech API（マイクボタン）がブロックされる可能性が高いです。
                </p>
                <div className="text-xs text-amber-950 space-y-1.5">
                  <p className="font-semibold">本番移行時の推奨方式：</p>
                  <ol className="list-decimal pl-5 space-y-1 leading-relaxed">
                    <li>スマホ／PCのOS標準音声入力（追加開発不要で確実に動作）</li>
                    <li>音声ファイル選択（input accept=&quot;audio/*&quot;）→ Gemini APIで文字起こし・項目抽出（GAS単体でも動作）</li>
                    <li>外部フロント（Firebase Hosting等）＋ GAS API連携（アプリ内マイクボタンをフル活用可能）</li>
                  </ol>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
