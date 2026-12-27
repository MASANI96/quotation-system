import { useState } from 'react';
import { FileDown, TableProperties, ArrowLeft, Stamp, AlertTriangle, AlertOctagon } from 'lucide-react';
import { EstimateMetadata, EstimateTotals, LineItem } from '../types/estimate';
import { formatNumber, formatYen } from '../utils/calc';

interface QuotePreviewProps {
  items: LineItem[];
  metadata: EstimateMetadata;
  totals: EstimateTotals;
  onBackToEditor: () => void;
  onDemoPdfExport: () => void;
  onDemoSheetSave: () => void;
}

function CompanySquareSeal() {
  return (
    <svg
      viewBox="0 0 88 88"
      className="w-[68px] h-[68px] text-[#c0392b] opacity-85 select-none pointer-events-none"
      aria-label="グリーンテック株式会社 角印（イメージ）"
    >
      <rect x="4" y="4" width="80" height="80" rx="3" fill="none" stroke="currentColor" strokeWidth="3" />
      <rect x="9" y="9" width="70" height="70" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1" />
      <text
        x="62"
        y="27"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill="currentColor"
        style={{ fontFamily: '"Noto Serif JP", serif' }}
      >
        グ
      </text>
      <text
        x="62"
        y="46"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill="currentColor"
        style={{ fontFamily: '"Noto Serif JP", serif' }}
      >
        リ
      </text>
      <text
        x="62"
        y="66"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill="currentColor"
        style={{ fontFamily: '"Noto Serif JP", serif' }}
      >
        ｜
      </text>
      <text
        x="44"
        y="27"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill="currentColor"
        style={{ fontFamily: '"Noto Serif JP", serif' }}
      >
        ン
      </text>
      <text
        x="44"
        y="46"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill="currentColor"
        style={{ fontFamily: '"Noto Serif JP", serif' }}
      >
        テ
      </text>
      <text
        x="44"
        y="66"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill="currentColor"
        style={{ fontFamily: '"Noto Serif JP", serif' }}
      >
        ッ
      </text>
      <text
        x="26"
        y="27"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill="currentColor"
        style={{ fontFamily: '"Noto Serif JP", serif' }}
      >
        ク
      </text>
      <text
        x="26"
        y="46"
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        fill="currentColor"
        style={{ fontFamily: '"Noto Serif JP", serif' }}
      >
        株
      </text>
      <text
        x="26"
        y="66"
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        fill="currentColor"
        style={{ fontFamily: '"Noto Serif JP", serif' }}
      >
        印
      </text>
    </svg>
  );
}

export function QuotePreview({
  items,
  metadata,
  totals,
  onBackToEditor,
  onDemoPdfExport,
  onDemoSheetSave,
}: QuotePreviewProps) {
  const [showSeal, setShowSeal] = useState(true);

  const minRows = 12;
  const emptyRowCount = Math.max(0, minRows - items.length);

  return (
    <div className="space-y-4">
      {/* Top Demo Action Toolbar */}
      <div className="no-print bg-white border border-[#dfe5e0] rounded-xl px-4 py-3 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToEditor}
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold text-slate-700 bg-[#f4f6f4] hover:bg-slate-200/70 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>編集画面に戻る</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSeal((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showSeal
                ? 'bg-forest-50 border-forest-200 text-forest-900'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Stamp className="w-3.5 h-3.5" />
            <span>{showSeal ? '角印イメージ: 表示中' : '角印イメージ: 非表示'}</span>
          </button>

          <span className="text-[11px] text-slate-500">
            お客様向け縦型フォーマット（社内原価・利益率は非表示）
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDemoPdfExport}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 text-xs font-semibold text-white bg-forest-800 hover:bg-forest-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            <span>PDFとして出力（デモ）</span>
          </button>
          <button
            type="button"
            onClick={onDemoSheetSave}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 text-xs font-semibold text-forest-900 bg-forest-50 hover:bg-forest-100 border border-forest-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <TableProperties className="w-4 h-4" />
            <span>スプレッドシートへ保存（デモ）</span>
          </button>
        </div>
      </div>

      {/* Preview Warning Banners (hidden in print) */}
      {(totals.unpricedCount > 0 || totals.isOverScopeLimit) && (
        <div className="no-print space-y-2.5">
          {totals.unpricedCount > 0 && (
            <div className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-amber-950">
              <div className="flex items-start gap-2 min-w-0">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span className="font-medium leading-relaxed">
                  単価未入力（¥0）の行が {totals.unpricedCount} 件残っています。お客様送付前に編集画面で単価を確認・入力してください。
                </span>
              </div>
              <button
                type="button"
                onClick={onBackToEditor}
                className="inline-flex items-center justify-center gap-1 h-8 px-3 text-[11px] font-semibold text-amber-950 bg-white hover:bg-amber-100 border border-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>編集画面に戻る</span>
              </button>
            </div>
          )}

          {totals.isOverScopeLimit && (
            <div className="bg-red-50 border border-red-300 rounded-xl px-4 py-3 flex items-start gap-2 text-xs text-red-950">
              <AlertOctagon className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span className="font-semibold leading-relaxed">
                税込合計金額が300万円を超えています（優先対象スコープ外）。上長確認や別フォーマット（横型等）の使用をご検討ください。
              </span>
            </div>
          )}
        </div>
      )}

      {/* Scroll wrapper for small mobile screens so the vertical quote sheet stays faithful */}
      <div className="print-scroll-reset overflow-x-auto pb-4">
        <article className="print-sheet mx-auto bg-white border border-slate-300 shadow-sm w-[794px] min-h-[1123px] px-12 py-11 flex flex-col justify-between text-[#1a1a1a]">
          <div>
            {/* Document Title */}
            <div className="text-center pb-3 border-b-2 border-forest-800">
              <h1
                className="text-[28px] font-bold tracking-[0.45em] text-forest-950 pl-[0.45em]"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                御 見 積 書
              </h1>
            </div>

            {/* Meta row: quote number + issue date */}
            <div className="flex items-center justify-end gap-6 mt-2.5 text-[11px] text-slate-600 tabular-nums">
              {metadata.quoteNumber && <span>No. {metadata.quoteNumber}</span>}
              <span>{metadata.issueDate || '年 月 日'}</span>
            </div>

            {/* Top Split: Customer / Total (Left) & Company Info / Seal (Right) */}
            <div className="mt-5 grid grid-cols-12 gap-6 items-start">
              {/* Left Zone */}
              <div className="col-span-7 space-y-5">
                <div className="border-b border-slate-900 pb-1.5">
                  <p className="text-[19px] font-bold text-slate-900 leading-snug">
                    {metadata.customerName || '（顧客名未入力）'}
                    <span className="text-[15px] font-medium ml-3">
                      {metadata.honorific || '御中'}
                    </span>
                  </p>
                </div>

                <p className="text-[11px] text-slate-700 leading-relaxed">
                  平素は格別のご高配を賜り、厚く御礼申し上げます。
                  <br />
                  下記の通りお見積り申し上げます。何卒ご用命の程お願い申し上げます。
                </p>

                <dl className="text-[12px] space-y-1.5">
                  <div className="flex border-b border-slate-200 pb-1">
                    <dt className="w-24 font-semibold text-slate-700 shrink-0">工事名</dt>
                    <dd className="font-bold text-slate-900">
                      {metadata.projectName || '（工事名未入力）'}
                    </dd>
                  </div>
                  <div className="flex border-b border-slate-200 pb-1">
                    <dt className="w-24 font-semibold text-slate-700 shrink-0">見積有効期限</dt>
                    <dd className="text-slate-900">{metadata.validUntil || '発行後30日'}</dd>
                  </div>
                </dl>

                {/* Prominent Total Amount Box */}
                <div className="pt-1">
                  <div className="border-b-2 border-forest-900 pb-2 flex items-baseline justify-between gap-3">
                    <span className="text-[13px] font-bold text-slate-800 shrink-0">
                      合計金額
                    </span>
                    <div className="text-right">
                      <span className="text-[28px] font-bold font-mono tabular-nums tracking-tight text-slate-950">
                        {formatYen(totals.total)}
                      </span>
                      <span className="text-[12px] text-slate-700 ml-1">（税込）</span>
                    </div>
                  </div>
                  <p className="text-right text-[11px] text-slate-600 mt-1 font-mono tabular-nums">
                    （内消費税額 {formatYen(totals.tax)}）
                  </p>
                </div>
              </div>

              {/* Right Zone: Company Details + Seal */}
              <div className="col-span-5 relative pt-2 pl-2">
                <div className="text-[11px] leading-[1.7] text-slate-800">
                  <p className="text-[15px] font-bold text-forest-950 tracking-wide mb-1.5">
                    グリーンテック株式会社
                  </p>
                  <p className="tabular-nums">〒277-0861 (本社) 千葉県柏市高田806</p>
                  <p className="tabular-nums">TEL: 04-7148-4187 / FAX: 04-7148-4171</p>
                  <p className="mt-1.5 tabular-nums">
                    〒152-0002 (東京営業所)
                    <br />
                    東京都目黒区目黒本町 2-17-17 4F
                  </p>
                </div>

                {/* Seal Position */}
                <div className="mt-4 flex justify-end pr-1 h-[70px] items-center">
                  {showSeal ? (
                    <CompanySquareSeal />
                  ) : (
                    <div className="w-[68px] h-[68px] border border-dashed border-slate-300 flex items-center justify-center text-[10px] text-slate-400">
                      社印欄
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Breakdown Table */}
            <div className="mt-7">
              <table className="w-full border-collapse border border-slate-700 text-[11px]">
                <thead>
                  <tr className="bg-forest-900 text-white font-semibold">
                    <th className="border border-slate-700 py-2 px-1.5 w-9 text-center">No.</th>
                    <th className="border border-slate-700 py-2 px-2 text-left">名称</th>
                    <th className="border border-slate-700 py-2 px-2 w-14 text-right">数量</th>
                    <th className="border border-slate-700 py-2 px-1.5 w-14 text-center">単位</th>
                    <th className="border border-slate-700 py-2 px-2 w-20 text-right">単価</th>
                    <th className="border border-slate-700 py-2 px-2 w-24 text-right">金額</th>
                    <th className="border border-slate-700 py-2 px-2 w-32 text-left">備考</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => {
                    const amount = Math.round(
                      (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0)
                    );
                    return (
                      <tr key={item.id} className={idx % 2 === 1 ? 'bg-[#f7faf8]' : 'bg-white'}>
                        <td className="border border-slate-400 py-1.5 px-1.5 text-center font-mono tabular-nums text-slate-600">
                          {idx + 1}
                        </td>
                        <td className="border border-slate-400 py-1.5 px-2 font-medium text-slate-900">
                          {item.name}
                        </td>
                        <td className="border border-slate-400 py-1.5 px-2 text-right font-mono tabular-nums text-slate-800">
                          {formatNumber(item.quantity)}
                        </td>
                        <td className="border border-slate-400 py-1.5 px-1.5 text-center text-slate-800">
                          {item.unit}
                        </td>
                        <td className="border border-slate-400 py-1.5 px-2 text-right font-mono tabular-nums text-slate-800">
                          {formatYen(item.unitPrice)}
                        </td>
                        <td className="border border-slate-400 py-1.5 px-2 text-right font-mono tabular-nums font-medium text-slate-900">
                          {formatYen(amount)}
                        </td>
                        <td className="border border-slate-400 py-1.5 px-2 text-[10px] text-slate-700">
                          {item.note}
                        </td>
                      </tr>
                    );
                  })}

                  {/* Empty pad rows to match formal vertical quote sheet proportions */}
                  {Array.from({ length: emptyRowCount }).map((_, idx) => (
                    <tr
                      key={`empty-${idx}`}
                      className={(items.length + idx) % 2 === 1 ? 'bg-[#f7faf8]' : 'bg-white'}
                    >
                      <td className="border border-slate-400 py-1.5 px-1.5 text-center text-slate-300 h-[27px]">
                        &nbsp;
                      </td>
                      <td className="border border-slate-400 py-1.5 px-2">&nbsp;</td>
                      <td className="border border-slate-400 py-1.5 px-2">&nbsp;</td>
                      <td className="border border-slate-400 py-1.5 px-1.5">&nbsp;</td>
                      <td className="border border-slate-400 py-1.5 px-2">&nbsp;</td>
                      <td className="border border-slate-400 py-1.5 px-2">&nbsp;</td>
                      <td className="border border-slate-400 py-1.5 px-2">&nbsp;</td>
                    </tr>
                  ))}

                  {/* Summary Rows */}
                  <tr className="bg-white">
                    <td className="border border-slate-400 py-1.5 px-2" colSpan={5}>
                      <span className="font-medium text-slate-800 pl-2">諸経費</span>
                      {metadata.overheadMode === 'rate' && (
                        <span className="text-[10px] text-slate-500 ml-2">
                          （{metadata.overheadRate}%）
                        </span>
                      )}
                    </td>
                    <td className="border border-slate-400 py-1.5 px-2 text-right font-mono tabular-nums font-medium text-slate-900">
                      {formatYen(totals.overheadValue)}
                    </td>
                    <td className="border border-slate-400 py-1.5 px-2">&nbsp;</td>
                  </tr>
                  <tr className="bg-[#f7faf8]">
                    <td className="border border-slate-400 py-1.5 px-2" colSpan={5}>
                      <span className="font-medium text-slate-800 pl-2">端数値引き</span>
                    </td>
                    <td className="border border-slate-400 py-1.5 px-2 text-right font-mono tabular-nums font-medium text-slate-900">
                      {formatYen(totals.discountValue)}
                    </td>
                    <td className="border border-slate-400 py-1.5 px-2">&nbsp;</td>
                  </tr>
                  <tr className="bg-white">
                    <td
                      className="border border-slate-700 py-1.5 px-3 text-right font-bold text-slate-900"
                      colSpan={5}
                    >
                      小計（税抜）
                    </td>
                    <td className="border border-slate-700 py-1.5 px-2 text-right font-mono tabular-nums font-bold text-slate-900">
                      {formatYen(totals.subtotal)}
                    </td>
                    <td className="border border-slate-700 py-1.5 px-2">&nbsp;</td>
                  </tr>
                  <tr className="bg-white">
                    <td
                      className="border border-slate-700 py-1.5 px-3 text-right font-semibold text-slate-800"
                      colSpan={5}
                    >
                      消費税（10%）
                    </td>
                    <td className="border border-slate-700 py-1.5 px-2 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {formatYen(totals.tax)}
                    </td>
                    <td className="border border-slate-700 py-1.5 px-2">&nbsp;</td>
                  </tr>
                  <tr className="bg-forest-50">
                    <td
                      className="border border-slate-700 py-2 px-3 text-right font-bold text-[12px] text-forest-950"
                      colSpan={5}
                    >
                      合計額（税込）
                    </td>
                    <td className="border border-slate-700 py-2 px-2 text-right font-mono tabular-nums font-bold text-[13px] text-forest-950">
                      {formatYen(totals.total)}
                    </td>
                    <td className="border border-slate-700 py-2 px-2">&nbsp;</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Notes Box */}
            <div className="mt-6 border border-slate-400">
              <div className="bg-[#f4f6f4] border-b border-slate-400 px-3 py-1 text-[11px] font-bold text-slate-800">
                備考
              </div>
              <div className="px-3.5 py-2.5 min-h-[72px] text-[11px] text-slate-700 leading-relaxed whitespace-pre-wrap">
                {metadata.quoteNotes || '特記事項なし'}
              </div>
            </div>
          </div>

          {/* Footer Brand Mark */}
          <footer className="mt-8 pt-4 border-t border-forest-800/40 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <svg
                viewBox="0 0 28 28"
                className="w-6 h-6 text-forest-800 shrink-0"
                aria-hidden="true"
              >
                <rect x="2" y="2" width="24" height="24" rx="5" fill="currentColor" />
                <path
                  d="M8.5 19.5C8.5 13 13 8.5 19.5 8.5C19.5 15 15 19.5 8.5 19.5Z"
                  fill="#ffffff"
                />
                <path
                  d="M8.5 19.5L15.5 12.5"
                  stroke="#155636"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <div>
                <p className="text-[14px] font-bold tracking-tight text-forest-900 leading-none">
                  Green-Tech
                </p>
                <p className="text-[10px] text-slate-600 tracking-wide mt-0.5 leading-none">
                  Green Technology for the future
                </p>
              </div>
            </div>
            <p className="text-[10px] text-slate-500">
              グリーンテック株式会社 · 千葉県柏市 / 東京都目黒区
            </p>
          </footer>
        </article>
      </div>
    </div>
  );
}
