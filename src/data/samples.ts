import {
  EstimateMetadata,
  GenerationSummary,
  LaborRateItem,
  LineItem,
  MaterialMasterItem,
  PriceRevisionCandidate,
  PriceRevisionSample,
  SamplePreset,
} from '../types/estimate';
import {
  createId,
  getDaysAgoIsoDate,
  getTodayJapaneseDate,
  isMasterPriceStale,
} from '../utils/calc';

export const UNIT_OPTIONS = ['㎡', '式', '人工', '袋', '巻', '個', 'セット', '台', 'm', '本', '㎥'];

export const PUBLIC_LABOR_RATES: LaborRateItem[] = [
  {
    id: 'chiba-general-civil',
    name: '一般土木作業員（普通作業員）',
    category: '千葉県公共単価（R8.3）',
    source: '令和8年3月適用 千葉県公共工事設計労務単価（公式職種名: 普通作業員）',
    unitPrice: 25500,
    defaultCostUnitPrice: 18000,
    unit: '人工',
    note: '千葉県R8.3公共単価（普通作業員）',
    history: [
      { year: 'R4', price: 21100 },
      { year: 'R5', price: 22600 },
      { year: 'R6', price: 23900 },
      { year: 'R7', price: 25100 },
      { year: 'R8', price: 25500 },
    ],
  },
  {
    id: 'chiba-landscaper',
    name: '造園工',
    category: '千葉県公共単価（R8.3）',
    source: '令和8年3月適用 千葉県公共工事設計労務単価',
    unitPrice: 27600,
    defaultCostUnitPrice: 18000,
    unit: '人工',
    note: '千葉県R8.3公共単価（造園工）',
    history: [
      { year: 'R4', price: 22000 },
      { year: 'R5', price: 23800 },
      { year: 'R6', price: 25800 },
      { year: 'R7', price: 26800 },
      { year: 'R8', price: 27600 },
    ],
  },
  {
    id: 'internal-standard',
    name: '社内標準 労務単価',
    category: '社内目安',
    source: '現行基準（社内原価 ¥18,000 / 人工、見積 ¥25,000〜25,500）',
    unitPrice: 25500,
    defaultCostUnitPrice: 18000,
    unit: '人工',
    note: '社内標準労務単価（現行目安）',
  },
  {
    id: 'chiba-special',
    name: '特殊作業員',
    category: '千葉県公共単価（R8.3）',
    source: '令和8年3月適用 千葉県公共工事設計労務単価',
    unitPrice: 30000,
    defaultCostUnitPrice: 18000,
    unit: '人工',
    note: '千葉県R8.3公共単価（特殊作業員）',
  },
  {
    id: 'chiba-light',
    name: '軽作業員',
    category: '千葉県公共単価（R8.3）',
    source: '令和8年3月適用 千葉県公共工事設計労務単価',
    unitPrice: 17900,
    defaultCostUnitPrice: 13500,
    unit: '人工',
    note: '千葉県R8.3公共単価（軽作業員）',
  },
  {
    id: 'chiba-driver',
    name: '運転手（一般）',
    category: '千葉県公共単価（R8.3）',
    source: '令和8年3月適用 千葉県公共工事設計労務単価',
    unitPrice: 27200,
    defaultCostUnitPrice: 18000,
    unit: '人工',
    note: '千葉県R8.3公共単価（運転手・一般）',
  },
];

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'artificial-turf-72',
    shortLabel: '① 人工芝敷設工事（72㎡）',
    description: '幼稚園園庭の人工芝敷設・防草シート・下地整正（実案件ベース）',
    areaLabel: '72㎡ · 材工ベース',
    metadata: {
      customerName: '学校法人〇〇学園 さくら幼稚園',
      honorific: '御中',
      projectName: '人工芝敷設工事',
      areaSqm: 72,
      memo: '幼稚園の園庭72㎡に人工芝を敷設。既存表土すき取り、真砂土による不陸補修、スーパーガンコマ・ザバーン136G防草シートあり。端部はアルミエッジフォルテ20で仕上げ。',
      estimateType: 'standard',
      issueDate: '2026年10月27日',
      validUntil: '発行後1ヵ月',
      quoteNumber: 'EST-2026-0101',
      quoteNotes: '・施工日程は園行事・天候を考慮の上、別途お打ち合わせさせていただきます。\n・残土処分の有無に変更が生じた場合は別途お見積りとなります。',
      overheadMode: 'rate',
      overheadRate: 12.5,
      overheadAmount: 210212,
      discount: -41912,
    },
    items: [
      {
        name: '既存表土すき取り及び整地',
        quantity: 72.0,
        unit: '㎡',
        unitPrice: 1000,
        costUnitPrice: 500,
        note: '',
      },
      {
        name: '真砂土敷均し・不陸補修',
        quantity: 72.0,
        unit: '㎡',
        unitPrice: 2000,
        costUnitPrice: 1000,
        note: '',
      },
      {
        name: 'スーパーガンコマ (25kg/袋)',
        quantity: 70.0,
        unit: '袋',
        unitPrice: 3360,
        costUnitPrice: 2200,
        note: '',
      },
      {
        name: '防草シート設置',
        quantity: 72.0,
        unit: '㎡',
        unitPrice: 1500,
        costUnitPrice: 700,
        note: '',
      },
      {
        name: 'ザバーン136G (1m×50m/巻)',
        quantity: 2.0,
        unit: '巻',
        unitPrice: 22000,
        costUnitPrice: 15000,
        note: '',
      },
      {
        name: 'コ型止めピン (50本/袋)',
        quantity: 4.0,
        unit: '袋',
        unitPrice: 2200,
        costUnitPrice: 1400,
        note: '',
      },
      {
        name: 'GF防草シートテープ (100mm×20m/個)',
        quantity: 20.0,
        unit: '個',
        unitPrice: 5600,
        costUnitPrice: 3500,
        note: '',
      },
      {
        name: 'アルミエッジフォルテ20 (2m×3本/セット)',
        quantity: 4.0,
        unit: 'セット',
        unitPrice: 9000,
        costUnitPrice: 6000,
        note: '',
      },
      {
        name: '人工芝敷設(材工)',
        quantity: 72.0,
        unit: '㎡',
        unitPrice: 12000,
        costUnitPrice: 5500,
        note: 'リアリーターフ25㎜ミドル+',
      },
      {
        name: '副資材費(接着剤・ピン等)',
        quantity: 1.0,
        unit: '式',
        unitPrice: 57700,
        costUnitPrice: 35000,
        note: '',
      },
    ],
  },
  {
    id: 'subsidence-repair-34',
    shortLabel: '② 陥没箇所復旧工事（34㎡）',
    description: 'ドッグラン既設高麗芝の切り出し・下地補強・フェンス基礎かさ上げ',
    areaLabel: '34㎡ · 材工ベース',
    metadata: {
      customerName: 'ドッグラン＆カフェ サンプル',
      honorific: '御中',
      projectName: '陥没箇所復旧工事',
      areaSqm: 34,
      memo: 'ドッグラン内の陥没箇所34㎡を復旧。既設高麗芝を切り出して再利用し、客土補充・転圧後に張戻し。メッシュフェンス脱着および基礎ブロックかさ上げ（固まる砂使用）を含む。',
      estimateType: 'standard',
      issueDate: '2026年11月9日',
      validUntil: 'お見積り後30日',
      quoteNumber: 'EST-2026-0102',
      quoteNotes: '・養生期間中（施工後約2〜3週間）は該当エリアへの立ち入り制限をお願いいたします。\n・既設芝の生育状態により張替が必要な場合は別途ご相談となります。',
      overheadMode: 'amount',
      overheadRate: 16.5,
      overheadAmount: 71640,
      discount: -840,
    },
    items: [
      {
        name: '既設高麗芝切り出し',
        quantity: 34,
        unit: '㎡',
        unitPrice: 1500,
        costUnitPrice: 700,
        note: '',
      },
      {
        name: '陥没部下地調整・客土補充・整正・転圧',
        quantity: 34,
        unit: '㎡',
        unitPrice: 5500,
        costUnitPrice: 2500,
        note: '',
      },
      {
        name: 'メッシュフェンス脱着復旧',
        quantity: 1,
        unit: '式',
        unitPrice: 35000,
        costUnitPrice: 18000,
        note: '',
      },
      {
        name: 'フェンス基礎ブロックかさ上げ・下地補強 (固まる砂使用)',
        quantity: 1,
        unit: '式',
        unitPrice: 100000,
        costUnitPrice: 45000,
        note: '',
      },
      {
        name: '芝張戻し・目砂・転圧',
        quantity: 34,
        unit: '㎡',
        unitPrice: 1800,
        costUnitPrice: 800,
        note: '',
      },
    ],
  },
  {
    id: 'weeding-pruning-labor',
    shortLabel: '③ 除草・剪定作業（人工ベース）',
    description: '物流センター構内緑地の除草・剪定（千葉県公共労務単価参照）',
    areaLabel: '5人工 · 人工ベース',
    metadata: {
      customerName: '株式会社〇〇物流 第1センター',
      honorific: '御中',
      projectName: '構内緑地 除草・剪定作業',
      areaSqm: 120,
      memo: '構内駐車場周囲および外周緑地の除草・低木剪定。2名〜3名体制を想定し、発生材は2tダンプ1台分で搬出・処分。公共労務単価を基準に算出。',
      estimateType: 'labor',
      issueDate: getTodayJapaneseDate(),
      validUntil: '発行後30日',
      quoteNumber: 'EST-2026-0103',
      quoteNotes: '・作業当日は車両駐車スペースの確保をお願いいたします。\n・発生材が予定量を超過した場合は実費精算とさせていただきます。',
      overheadMode: 'rate',
      overheadRate: 15,
      overheadAmount: 26775,
      discount: 0,
    },
    items: [
      {
        name: '除草・剪定作業（一般土木作業員）',
        quantity: 5,
        unit: '人工',
        unitPrice: 25500,
        costUnitPrice: 18000,
        note: '千葉県R8.3公共単価（普通作業員）参照',
      },
      {
        name: '発生材処分・運搬費',
        quantity: 1,
        unit: '式',
        unitPrice: 35000,
        costUnitPrice: 15000,
        note: '2tダンプ1台分目安',
      },
      {
        name: '車両使用費',
        quantity: 2,
        unit: '台',
        unitPrice: 8000,
        costUnitPrice: 3000,
        note: '社内一律基準（仮）',
      },
    ],
  },
];

export function instantiatePresetItems(preset: SamplePreset): LineItem[] {
  return preset.items.map((item, idx) => ({
    ...item,
    id: `preset-${preset.id}-${idx + 1}`,
  }));
}

export const INITIAL_MATERIAL_MASTER: MaterialMasterItem[] = [
  {
    id: 'mat-gankoma',
    name: 'スーパーガンコマ (25kg/袋)',
    unit: '袋',
    listPrice: 4800,
    discountRate: 45.8,
    costUnitPrice: 2200,
    unitPrice: 3360,
    updatedAt: getDaysAgoIsoDate(20),
    sourceNote: '初期登録（直近仕入実績）',
  },
  {
    id: 'mat-xavan-136',
    name: 'ザバーン136G (1m×50m/巻)',
    unit: '巻',
    listPrice: 33000,
    discountRate: 45.5,
    costUnitPrice: 15000,
    unitPrice: 22000,
    updatedAt: getDaysAgoIsoDate(35),
    sourceNote: '初期登録（直近仕入実績）',
  },
  {
    id: 'mat-turf-25',
    name: '人工芝敷設(材工) リアリーターフ25㎜ミドル+',
    unit: '㎡',
    listPrice: 14000,
    discountRate: 39.3,
    costUnitPrice: 5500,
    unitPrice: 12000,
    updatedAt: getDaysAgoIsoDate(25),
    sourceNote: '初期登録（直近施工実績ベース）',
  },
  {
    id: 'mat-pin-u',
    name: 'コ型止めピン (50本/袋)',
    unit: '袋',
    listPrice: 3200,
    discountRate: 43.8,
    costUnitPrice: 1400,
    unitPrice: 2200,
    updatedAt: getDaysAgoIsoDate(125),
    sourceNote: '前回仕入実績（更新から90日超・要再確認）',
  },
  {
    id: 'mat-tape-gf',
    name: 'GF防草シートテープ (100mm×20m/個)',
    unit: '個',
    listPrice: 8000,
    discountRate: 43.8,
    costUnitPrice: 3500,
    unitPrice: 5600,
    updatedAt: getDaysAgoIsoDate(18),
    sourceNote: '初期登録（直近仕入実績）',
  },
  {
    id: 'mat-edge-forte',
    name: 'アルミエッジフォルテ20 (2m×3本/セット)',
    unit: 'セット',
    listPrice: 13500,
    discountRate: 44.4,
    costUnitPrice: 6000,
    unitPrice: 9000,
    updatedAt: getDaysAgoIsoDate(145),
    sourceNote: '前回仕入実績（更新から90日超・要再確認）',
  },
  {
    id: 'mat-katamaru-sand',
    name: '固まる砂（補修・下地補強材 25kg/袋）',
    unit: '袋',
    listPrice: 3600,
    discountRate: 50.0,
    costUnitPrice: 1800,
    unitPrice: 3200,
    updatedAt: getDaysAgoIsoDate(40),
    sourceNote: '初期登録（直近仕入実績）',
  },
];

export const PRICE_REVISION_SAMPLES: PriceRevisionSample[] = [
  {
    id: 'sample-maker-hike',
    label: '① メーカー値上げメール',
    text: [
      '【価格改定のご案内】グリーンフィールド株式会社 資材営業部',
      'いつもお世話になっております。原材料・輸送費高騰のため、2027年1月1日出荷分より下記商品の価格を改定いたします。',
      '・ザバーン136G (1m×50m/巻)：定価 33,000円 → 36,300円（+10%値上げ / 仕入目安 16,500円）',
      '・アルミエッジフォルテ20 (2m×3本/セット)：定価 13,500円 → 14,800円（仕入目安 6,600円）',
      'ご確認のほどよろしくお願い申し上げます。',
    ].join('\n'),
  },
  {
    id: 'sample-discount-change',
    label: '② 仕入掛率改定案内',
    text: [
      '【仕入掛率変更のご連絡】株式会社サンプル資材',
      '次月納品分（2027年1月15日適用）より、下記製品の卸掛率を変更させていただきます。',
      '・人工芝敷設(材工) リアリーターフ25㎜ミドル+：掛率 39.3% → 42.9%（仕入 6,000円 / 見積目安 13,000円）',
      '・コ型止めピン (50本/袋)：定価 3,200円 → 3,500円（仕入 1,580円）',
    ].join('\n'),
  },
  {
    id: 'sample-new-and-update',
    label: '③ 新規資材＋一部改定',
    text: [
      '【新製品および価格改定のご案内】2027年2月1日適用',
      '1. 既存品改定：GF防草シートテープ (100mm×20m/個) 定価 8,000円 → 8,600円（仕入 3,800円）',
      '2. 新規取扱品：ザバーン240G (1m×30m/巻) 定価 28,500円 / 掛率 47.4% / 仕入 13,500円 / 見積目安 21,000円',
    ].join('\n'),
  },
];

function normalizeForParse(input: string): string {
  return input
    .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/％/g, '%')
    .replace(/，/g, ',')
    .replace(/　/g, ' ');
}

function roundTo10(value: number): number {
  return Math.round(value / 10) * 10;
}

function roundTo100(value: number): number {
  return Math.round(value / 100) * 100;
}

function extractEffectiveDate(normalized: string): string {
  const jpMatch = /(20\d{2})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/.exec(normalized);
  if (jpMatch) {
    return `${jpMatch[1]}-${jpMatch[2].padStart(2, '0')}-${jpMatch[3].padStart(2, '0')}`;
  }
  const slashMatch = /(20\d{2})[/.-](\d{1,2})[/.-](\d{1,2})/.exec(normalized);
  if (slashMatch) {
    return `${slashMatch[1]}-${slashMatch[2].padStart(2, '0')}-${slashMatch[3].padStart(2, '0')}`;
  }
  return '2027-01-01';
}

function extractPercentChange(normalized: string): number | null {
  const match = /([+]?\d{1,2}(?:\.\d+)?)\s*%/.exec(normalized);
  if (!match) return null;
  const val = Number(match[1]);
  if (!Number.isFinite(val) || val <= 0 || val > 50) return null;
  return val;
}

function extractMoneyAfterArrow(snippet: string): number | null {
  const arrowMatch = /(?:→|->|=>)\s*([\d,]+)\s*円?/.exec(snippet);
  if (arrowMatch) {
    const val = Number(arrowMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val) && val > 500) return val;
  }
  return null;
}

function extractSpecificCost(snippet: string): number | null {
  const costMatch = /(?:仕入(?:目安)?|原価|卸)\s*[:：]?\s*([\d,]+)\s*円?/.exec(snippet);
  if (costMatch) {
    const val = Number(costMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val) && val > 100) return val;
  }
  return null;
}

function extractSpecificSelling(snippet: string): number | null {
  const sellMatch = /(?:見積(?:目安)?|販売(?:目安)?)\s*[:：]?\s*([\d,]+)\s*円?/.exec(snippet);
  if (sellMatch) {
    const val = Number(sellMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val) && val > 100) return val;
  }
  return null;
}

function extractLineSnippet(normalized: string, keyword: string): string {
  const lines = normalized.split(/\r?\n/);
  const matched = lines.find((line) => line.toLowerCase().includes(keyword.toLowerCase()));
  return matched ?? normalized;
}

function buildUpdateCandidate(
  master: MaterialMasterItem,
  opts: {
    newListPrice: number;
    newCostUnitPrice: number;
    newUnitPrice: number;
    effectiveDate: string;
    reason: string;
  }
): PriceRevisionCandidate {
  const discountRate =
    opts.newListPrice > 0
      ? Number(((opts.newCostUnitPrice / opts.newListPrice) * 100).toFixed(1))
      : master.discountRate;

  return {
    id: createId('rev'),
    matchedMasterId: master.id,
    name: master.name,
    unit: master.unit,
    oldListPrice: master.listPrice,
    newListPrice: Math.round(opts.newListPrice),
    discountRate,
    oldCostUnitPrice: master.costUnitPrice,
    newCostUnitPrice: Math.round(opts.newCostUnitPrice),
    oldUnitPrice: master.unitPrice,
    newUnitPrice: Math.round(opts.newUnitPrice),
    effectiveDate: opts.effectiveDate,
    reason: opts.reason,
    selected: true,
  };
}

export function parseMockPriceRevisionText(
  text: string,
  currentMaster: MaterialMasterItem[]
): PriceRevisionCandidate[] {
  const normalized = normalizeForParse(text).trim();
  if (!normalized) return [];

  const lower = normalized.toLowerCase();
  const effectiveDate = extractEffectiveDate(normalized);
  const globalPct = extractPercentChange(normalized);
  const candidates: PriceRevisionCandidate[] = [];
  const addedMasterIds = new Set<string>();

  const findMaster = (predicate: (m: MaterialMasterItem) => boolean) =>
    currentMaster.find(predicate) ?? null;

  const tryAddExisting = (
    keywords: string[],
    masterMatch: (m: MaterialMasterItem) => boolean,
    defaultPct: number,
    defaultReason: string
  ) => {
    const hitKeyword = keywords.find((kw) => lower.includes(kw.toLowerCase()));
    if (!hitKeyword) return;
    const master = findMaster(masterMatch);
    if (!master || addedMasterIds.has(master.id)) return;
    addedMasterIds.add(master.id);

    const snippet = extractLineSnippet(normalized, hitKeyword);
    const arrowPrice = extractMoneyAfterArrow(snippet);
    const specificCost = extractSpecificCost(snippet);
    const specificSell = extractSpecificSelling(snippet);
    const linePct = extractPercentChange(snippet) ?? globalPct;

    const factor = linePct ? 1 + linePct / 100 : 1 + defaultPct / 100;
    const newListPrice =
      arrowPrice && arrowPrice > master.costUnitPrice && !snippet.includes('掛率')
        ? arrowPrice
        : roundTo100(master.listPrice * (snippet.includes('掛率') && !arrowPrice ? 1 : factor));
    const newCostUnitPrice = specificCost ?? roundTo10(master.costUnitPrice * factor);
    const newUnitPrice =
      specificSell ??
      (master.unitPrice >= master.listPrice * 0.9
        ? roundTo100(master.unitPrice * factor)
        : roundTo100(Math.max(master.unitPrice * factor, newCostUnitPrice * 1.45)));

    candidates.push(
      buildUpdateCandidate(master, {
        newListPrice,
        newCostUnitPrice,
        newUnitPrice,
        effectiveDate,
        reason: snippet.includes('掛率')
          ? '仕入掛率の変更案内を検出'
          : linePct
          ? `本文内の価格改定率（+${linePct}%目安）を検出`
          : defaultReason,
      })
    );
  };

  tryAddExisting(
    ['ザバーン136g', 'ザバーン 136'],
    (m) => m.name.includes('ザバーン136G'),
    10,
    '原材料・輸送費高騰による価格改定'
  );
  tryAddExisting(
    ['アルミエッジ', 'フォルテ20'],
    (m) => m.name.includes('アルミエッジ'),
    9.6,
    'メーカー定価改定案内を検出'
  );
  tryAddExisting(
    ['リアリーターフ', '人工芝'],
    (m) => m.name.includes('リアリーターフ'),
    9.1,
    '仕入条件改定案内を検出'
  );
  tryAddExisting(
    ['コ型止めピン', '止めピン'],
    (m) => m.name.includes('コ型止めピン'),
    9.4,
    '副資材価格改定案内を検出'
  );
  tryAddExisting(
    ['gf防草シートテープ', '防草シートテープ', 'テープ'],
    (m) => m.name.includes('テープ'),
    7.5,
    'メーカー価格改定案内を検出'
  );
  tryAddExisting(
    ['スーパーガンコマ', 'ガンコマ'],
    (m) => m.name.includes('スーパーガンコマ'),
    8,
    '原材料高騰による改定案内を検出'
  );
  tryAddExisting(
    ['固まる砂'],
    (m) => m.name.includes('固まる砂'),
    8,
    '資材価格改定案内を検出'
  );

  // New or existing Xavan 240G
  if (lower.includes('ザバーン240g') || lower.includes('ザバーン 240')) {
    const existing240 = findMaster((m) => m.name.includes('ザバーン240G'));
    if (existing240) {
      if (!addedMasterIds.has(existing240.id)) {
        const snippet = extractLineSnippet(normalized, '240');
        const specificCost = extractSpecificCost(snippet) ?? roundTo100(existing240.costUnitPrice * 1.05);
        const specificSell = extractSpecificSelling(snippet) ?? roundTo100(existing240.unitPrice * 1.05);
        candidates.push(
          buildUpdateCandidate(existing240, {
            newListPrice: existing240.listPrice,
            newCostUnitPrice: specificCost,
            newUnitPrice: specificSell,
            effectiveDate,
            reason: '既存マスター登録済みのため更新候補として抽出',
          })
        );
      }
    } else {
      const snippet = extractLineSnippet(normalized, '240');
      const specificCost = extractSpecificCost(snippet) ?? 13500;
      const specificSell = extractSpecificSelling(snippet) ?? 21000;
      candidates.push({
        id: createId('rev'),
        matchedMasterId: null,
        name: 'ザバーン240G (1m×30m/巻)',
        unit: '巻',
        oldListPrice: null,
        newListPrice: 28500,
        discountRate: Number(((specificCost / 28500) * 100).toFixed(1)),
        oldCostUnitPrice: null,
        newCostUnitPrice: specificCost,
        oldUnitPrice: null,
        newUnitPrice: specificSell,
        effectiveDate,
        reason: '本文内の新規取扱資材案内を検出',
        selected: true,
      });
    }
  }

  // Fallback for arbitrary free text so demo always shows 1 actionable candidate
  if (candidates.length === 0 && currentMaster.length > 0) {
    const oldest = [...currentMaster].sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))[0];
    const pct = globalPct ?? 8;
    const factor = 1 + pct / 100;
    const newListPrice = roundTo100(oldest.listPrice * factor);
    const newCostUnitPrice = roundTo10(oldest.costUnitPrice * factor);
    const newUnitPrice = roundTo100(Math.max(oldest.unitPrice * factor, newCostUnitPrice * 1.45));
    candidates.push(
      buildUpdateCandidate(oldest, {
        newListPrice,
        newCostUnitPrice,
        newUnitPrice,
        effectiveDate,
        reason: globalPct
          ? `自由記述の改定率（+${globalPct}%）を最古単価項目へ仮適用（デモ）`
          : 'キーワード未一致のため最古更新項目に対する+8%改定案を表示（デモ）',
      })
    );
  }

  return candidates;
}

export function parseMockPriceRevisionFile(
  fileName: string,
  currentMaster: MaterialMasterItem[]
): PriceRevisionCandidate[] {
  const lower = fileName.toLowerCase();
  const candidates: PriceRevisionCandidate[] = [];
  const effectiveDate = '2027-01-01';

  const pickByKeyword = (kw: string) => currentMaster.find((m) => m.name.includes(kw)) ?? null;

  const first =
    lower.includes('人工芝') || lower.includes('turf')
      ? pickByKeyword('リアリーターフ')
      : lower.includes('アルミ') || lower.includes('edge')
      ? pickByKeyword('アルミエッジ')
      : pickByKeyword('ザバーン136G') ?? currentMaster[0] ?? null;

  const second =
    lower.includes('ピン')
      ? pickByKeyword('コ型止めピン')
      : pickByKeyword('アルミエッジ') !== first
      ? pickByKeyword('アルミエッジ')
      : pickByKeyword('コ型止めピン');

  if (first) {
    candidates.push(
      buildUpdateCandidate(first, {
        newListPrice: roundTo100(first.listPrice * 1.08),
        newCostUnitPrice: roundTo10(first.costUnitPrice * 1.08),
        newUnitPrice: roundTo100(first.unitPrice * 1.08),
        effectiveDate,
        reason: `ファイル「${fileName}」の価格改定表から抽出（デモ +8%）`,
      })
    );
  }

  if (second && (!first || second.id !== first.id)) {
    candidates.push(
      buildUpdateCandidate(second, {
        newListPrice: roundTo100(second.listPrice * 1.07),
        newCostUnitPrice: roundTo10(second.costUnitPrice * 1.07),
        newUnitPrice: roundTo100(second.unitPrice * 1.07),
        effectiveDate,
        reason: `ファイル「${fileName}」の改定書明細から抽出（デモ +7%）`,
      })
    );
  }

  const existing240 = pickByKeyword('ザバーン240G');
  if (!existing240) {
    candidates.push({
      id: createId('rev'),
      matchedMasterId: null,
      name: 'ザバーン240G (1m×30m/巻)',
      unit: '巻',
      oldListPrice: null,
      newListPrice: 28500,
      discountRate: 47.4,
      oldCostUnitPrice: null,
      newCostUnitPrice: 13500,
      oldUnitPrice: null,
      newUnitPrice: 21000,
      effectiveDate,
      reason: `ファイル「${fileName}」の新規追加欄から抽出（デモ）`,
      selected: true,
    });
  }

  return candidates;
}

const STALE_MESSAGE = '単価更新から90日以上経過（最新仕入値を確認してください）';

function matchMasterItem(
  item: LineItem,
  masterList: MaterialMasterItem[]
): MaterialMasterItem | null {
  const target = `${item.name} ${item.note}`;
  const candidates: { keyword: string; match: (m: MaterialMasterItem) => boolean }[] = [
    { keyword: 'スーパーガンコマ', match: (m) => m.name.includes('スーパーガンコマ') },
    { keyword: 'ザバーン136G', match: (m) => m.name.includes('ザバーン136G') },
    { keyword: 'コ型止めピン', match: (m) => m.name.includes('コ型止めピン') },
    { keyword: 'GF防草シートテープ', match: (m) => m.name.includes('GF防草シートテープ') },
    { keyword: 'アルミエッジフォルテ20', match: (m) => m.name.includes('アルミエッジフォルテ20') },
    { keyword: '人工芝敷設', match: (m) => m.name.includes('リアリーターフ') },
    { keyword: '固まる砂', match: (m) => m.name.includes('固まる砂') },
  ];

  for (const entry of candidates) {
    if (target.includes(entry.keyword)) {
      const found = masterList.find(entry.match);
      if (found && found.unit === item.unit) {
        return found;
      }
    }
  }
  return null;
}

function applyMaterialMasterToItems(
  items: LineItem[],
  materialMaster: MaterialMasterItem[]
): { items: LineItem[]; appliedMasterCount: number; staleMasterCount: number } {
  let appliedMasterCount = 0;
  let staleMasterCount = 0;

  const updated = items.map((item) => {
    const matched = matchMasterItem(item, materialMaster);
    if (!matched) return item;

    appliedMasterCount += 1;
    const isStale = isMasterPriceStale(matched.updatedAt);
    if (isStale) {
      staleMasterCount += 1;
    }

    const masterTag = isStale
      ? `単価マスター参照（${matched.updatedAt}・90日超要確認）`
      : `単価マスター参照（${matched.updatedAt}）`;
    const nextNote = item.note
      ? item.note.includes('単価マスター参照')
        ? item.note
        : `${item.note} / ${masterTag}`
      : masterTag;

    return {
      ...item,
      unitPrice: matched.unitPrice,
      costUnitPrice: matched.costUnitPrice,
      note: nextNote,
      needsReview: isStale ? true : false,
      isStalePrice: isStale,
      staleMessage: isStale ? STALE_MESSAGE : undefined,
    };
  });

  return { items: updated, appliedMasterCount, staleMasterCount };
}

export function generateMockDraftFromInput(
  metadata: EstimateMetadata,
  materialMaster: MaterialMasterItem[] = INITIAL_MATERIAL_MASTER
): {
  items: LineItem[];
  overheadMode: 'rate' | 'amount';
  overheadRate: number;
  overheadAmount: number;
  discount: number;
  matchedLabel: string;
  summary: GenerationSummary;
} {
  // If user text matches one of the 3 presets strongly and fields match, return exact sample preset with master linkage
  const exactPreset = SAMPLE_PRESETS.find(
    (p) =>
      p.metadata.customerName.trim() === metadata.customerName.trim() &&
      p.metadata.projectName.trim() === metadata.projectName.trim() &&
      p.metadata.areaSqm === metadata.areaSqm
  );

  if (exactPreset) {
    const rawItems = instantiatePresetItems(exactPreset);
    const linked = applyMaterialMasterToItems(rawItems, materialMaster);
    const unpricedCount = linked.items.filter((i) => i.unitPrice <= 0).length;
    const estimateTypeLabel =
      exactPreset.metadata.estimateType === 'labor'
        ? '人工ベース（公共労務単価参照）'
        : '材工・平米単価ベース（標準工事）';
    const matchedLabel = `実案件テンプレート「${exactPreset.metadata.projectName}」をもとに生成しました`;

    return {
      items: linked.items,
      overheadMode: exactPreset.metadata.overheadMode,
      overheadRate: exactPreset.metadata.overheadRate,
      overheadAmount: exactPreset.metadata.overheadAmount,
      discount: exactPreset.metadata.discount,
      matchedLabel,
      summary: {
        headline: matchedLabel,
        estimateTypeLabel,
        detectedKeywords: [exactPreset.metadata.projectName, `${exactPreset.metadata.areaSqm}㎡`],
        calculationBasis: `実案件テンプレート（${exactPreset.metadata.areaSqm}㎡）の項目構成をベースに、資材単価マスターの最新単価と更新日（90日超判定）を自動照合しました。`,
        appliedMasterCount: linked.appliedMasterCount,
        staleMasterCount: linked.staleMasterCount,
        unpricedCount,
      },
    };
  }

  const text = `${metadata.projectName} ${metadata.memo}`.toLowerCase();
  const area = Math.max(1, Number(metadata.areaSqm) || 50);
  const generated: LineItem[] = [];
  const matchedKeywords: string[] = [];

  if (metadata.estimateType === 'labor') {
    const workers = Math.max(2, Math.ceil(area / 40));
    generated.push({
      id: createId('ai'),
      name: text.includes('伐採')
        ? '伐採・剪定作業（一般土木作業員）'
        : '除草・剪定作業（一般土木作業員）',
      quantity: workers,
      unit: '人工',
      unitPrice: 25500,
      costUnitPrice: 18000,
      note: '千葉県R8.3公共単価（普通作業員）参照',
    });

    if (text.includes('伐採') || text.includes('高木')) {
      matchedKeywords.push('伐採');
      generated.push({
        id: createId('ai'),
        name: '高木伐採・玉切り作業補助（特殊作業員）',
        quantity: 2,
        unit: '人工',
        unitPrice: 30000,
        costUnitPrice: 18000,
        note: '千葉県R8.3公共単価（特殊作業員）参照',
      });
      generated.push({
        id: createId('ai'),
        name: '高所作業車・チッパー等機械損料',
        quantity: 1,
        unit: '式',
        unitPrice: 0,
        costUnitPrice: 22000,
        note: 'レンタル見積確認要',
        needsReview: true,
      });
    }

    if (text.includes('芝') || text.includes('草刈')) {
      matchedKeywords.push('草刈・芝');
      generated.push({
        id: createId('ai'),
        name: '刈草集積・清掃補助（一般土木作業員）',
        quantity: Math.max(1, Math.floor(workers / 2)),
        unit: '人工',
        unitPrice: 25500,
        costUnitPrice: 18000,
        note: '千葉県R8.3公共単価（普通作業員）参照',
      });
    }

    generated.push({
      id: createId('ai'),
      name: '発生材処分・運搬費',
      quantity: 1,
      unit: '式',
      unitPrice: 0,
      costUnitPrice: 15000,
      note: '処分場単価・台数を入力',
      needsReview: true,
    });
    generated.push({
      id: createId('ai'),
      name: '車両使用費',
      quantity: Math.max(1, Math.ceil(workers / 3)),
      unit: '台',
      unitPrice: 8000,
      costUnitPrice: 3000,
      note: '社内一律基準（仮）',
    });

    const linked = applyMaterialMasterToItems(generated, materialMaster);
    const unpricedCount = linked.items.filter((i) => i.unitPrice <= 0).length;
    const matchedLabel =
      matchedKeywords.length > 0
        ? `人工ベース + キーワード（${matchedKeywords.join('・')}）から叩き台を生成しました`
        : '人工ベース（公共労務単価参照）の叩き台を生成しました';

    return {
      items: linked.items,
      overheadMode: 'rate',
      overheadRate: 15,
      overheadAmount: 0,
      discount: 0,
      matchedLabel,
      summary: {
        headline: matchedLabel,
        estimateTypeLabel: '人工ベース（除草・伐採等の単純作業）',
        detectedKeywords:
          matchedKeywords.length > 0 ? matchedKeywords : ['標準人工作業'],
        calculationBasis: `施工面積 ${area}㎡ を基準に、必要人工を ceil(${area}÷40)=${workers}人工（最低2人工）と算出。千葉県R8.3公共労務単価（普通作業員 ¥25,500／特殊作業員 ¥30,000）を適用しました。`,
        appliedMasterCount: linked.appliedMasterCount,
        staleMasterCount: linked.staleMasterCount,
        unpricedCount,
      },
    };
  }

  // Standard (材工・平米単価ベース) keyword matching
  if (text.includes('人工芝')) {
    matchedKeywords.push('人工芝');
    generated.push(
      {
        id: createId('ai'),
        name: '既存表土すき取り及び整地',
        quantity: area,
        unit: '㎡',
        unitPrice: 1000,
        costUnitPrice: 500,
        note: '過去実績目安',
      },
      {
        id: createId('ai'),
        name: '下地路盤材敷均し・転圧',
        quantity: area,
        unit: '㎡',
        unitPrice: 2000,
        costUnitPrice: 1000,
        note: '過去実績目安',
      },
      {
        id: createId('ai'),
        name: '防草シート設置（材工）',
        quantity: area,
        unit: '㎡',
        unitPrice: 0,
        costUnitPrice: 700,
        note: '仕様に応じて単価入力',
        needsReview: true,
      },
      {
        id: createId('ai'),
        name: '人工芝敷設（材工）',
        quantity: area,
        unit: '㎡',
        unitPrice: 0,
        costUnitPrice: 5500,
        note: '選定芝種（毛足長）の最新単価を入力',
        needsReview: true,
      },
      {
        id: createId('ai'),
        name: 'コ型止めピン (50本/袋)',
        quantity: Math.max(1, Math.ceil(area / 20)),
        unit: '袋',
        unitPrice: 2200,
        costUnitPrice: 1400,
        note: '',
      },
      {
        id: createId('ai'),
        name: '副資材費（接着剤・テープ・ピン等）',
        quantity: 1,
        unit: '式',
        unitPrice: 0,
        costUnitPrice: Math.round(area * 480),
        note: '面積連動目安・要確定',
        needsReview: true,
      }
    );
  } else if (text.includes('芝') || text.includes('天然芝') || text.includes('高麗芝')) {
    matchedKeywords.push('芝生');
    generated.push(
      {
        id: createId('ai'),
        name: '既設整地・床土調整・転圧',
        quantity: area,
        unit: '㎡',
        unitPrice: 1800,
        costUnitPrice: 850,
        note: '過去実績目安',
      },
      {
        id: createId('ai'),
        name: '天然芝張り・目砂・転圧（材工）',
        quantity: area,
        unit: '㎡',
        unitPrice: 0,
        costUnitPrice: 1400,
        note: '芝種・仕入単価を入力',
        needsReview: true,
      },
      {
        id: createId('ai'),
        name: '初期散水・養生指導',
        quantity: 1,
        unit: '式',
        unitPrice: 15000,
        costUnitPrice: 7000,
        note: '社内基準',
      }
    );
  }

  if (text.includes('伐採') || text.includes('抜根') || text.includes('剪定')) {
    matchedKeywords.push('伐採・剪定');
    generated.push(
      {
        id: createId('ai'),
        name: '伐採・剪定作業（造園工）',
        quantity: Math.max(2, Math.ceil(area / 35)),
        unit: '人工',
        unitPrice: 27600,
        costUnitPrice: 18000,
        note: '千葉県R8.3公共単価（造園工）参照',
      },
      {
        id: createId('ai'),
        name: '発生材・残材処分費',
        quantity: 1,
        unit: '式',
        unitPrice: 0,
        costUnitPrice: 18000,
        note: '搬出量に応じて入力',
        needsReview: true,
      }
    );
  }

  if (text.includes('除草') || text.includes('草刈')) {
    matchedKeywords.push('除草');
    generated.push({
      id: createId('ai'),
      name: '除草・刈払作業（一般土木作業員）',
      quantity: Math.max(1, Math.ceil(area / 50)),
      unit: '人工',
      unitPrice: 25500,
      costUnitPrice: 18000,
      note: '千葉県R8.3公共単価（普通作業員）参照',
    });
  }

  if (text.includes('防草シート') && !text.includes('人工芝')) {
    matchedKeywords.push('防草シート');
    generated.push(
      {
        id: createId('ai'),
        name: 'ザバーン136G (1m×50m/巻)',
        quantity: Math.max(1, Math.ceil(area / 50)),
        unit: '巻',
        unitPrice: 0,
        costUnitPrice: 15000,
        note: '最新資材仕入単価を確認・入力',
        needsReview: true,
      },
      {
        id: createId('ai'),
        name: 'コ型止めピン (50本/袋)',
        quantity: Math.max(1, Math.ceil(area / 20)),
        unit: '袋',
        unitPrice: 2200,
        costUnitPrice: 1400,
        note: '',
      },
      {
        id: createId('ai'),
        name: 'GF防草シートテープ (100mm×20m/個)',
        quantity: Math.max(1, Math.ceil(area / 4)),
        unit: '個',
        unitPrice: 5600,
        costUnitPrice: 3500,
        note: '',
      }
    );
  }

  if (text.includes('固まる砂')) {
    matchedKeywords.push('固まる砂');
    generated.push({
      id: createId('ai'),
      name: '固まる砂（補修・下地補強材 25kg/袋）',
      quantity: Math.max(1, Math.ceil(area * 0.8)),
      unit: '袋',
      unitPrice: 3200,
      costUnitPrice: 1800,
      note: '',
    });
  }

  if (text.includes('フェンス') || text.includes('柵') || text.includes('基礎')) {
    matchedKeywords.push('フェンス');
    generated.push(
      {
        id: createId('ai'),
        name: 'メッシュフェンス脱着・復旧',
        quantity: 1,
        unit: '式',
        unitPrice: 35000,
        costUnitPrice: 18000,
        note: '過去実績目安',
      },
      {
        id: createId('ai'),
        name: 'フェンス部材・基礎材一式',
        quantity: 1,
        unit: '式',
        unitPrice: 0,
        costUnitPrice: 30000,
        note: '部材見積を確認して入力',
        needsReview: true,
      }
    );
  }

  if (text.includes('陥没') || text.includes('補修') || text.includes('復旧') || text.includes('整正')) {
    matchedKeywords.push('下地復旧');
    generated.push({
      id: createId('ai'),
      name: '下地調整・客土補充・整正・転圧',
      quantity: area,
      unit: '㎡',
      unitPrice: 5500,
      costUnitPrice: 2500,
      note: '過去実績目安',
    });
  }

  if (generated.length === 0) {
    generated.push(
      {
        id: createId('ai'),
        name: '現況調査・準備・清掃作業',
        quantity: 1,
        unit: '式',
        unitPrice: 25000,
        costUnitPrice: 12000,
        note: '目安',
      },
      {
        id: createId('ai'),
        name: '造園施工工数（造園工）',
        quantity: Math.max(2, Math.ceil(area / 30)),
        unit: '人工',
        unitPrice: 27600,
        costUnitPrice: 18000,
        note: '千葉県R8.3公共単価（造園工）参照',
      },
      {
        id: createId('ai'),
        name: '主要資材費（仕様確定後入力）',
        quantity: area,
        unit: '㎡',
        unitPrice: 0,
        costUnitPrice: 1500,
        note: '資材単価を入力してください',
        needsReview: true,
      },
      {
        id: createId('ai'),
        name: '残材運搬・処分費',
        quantity: 1,
        unit: '式',
        unitPrice: 0,
        costUnitPrice: 15000,
        note: '処分量を確認して入力',
        needsReview: true,
      }
    );
  } else if (
    !generated.some((item) => item.name.includes('処分') || item.name.includes('運搬'))
  ) {
    generated.push({
      id: createId('ai'),
      name: '発生材運搬・清掃費',
      quantity: 1,
      unit: '式',
      unitPrice: 0,
      costUnitPrice: 12000,
      note: '現場搬出条件により入力',
      needsReview: true,
    });
  }

  const linked = applyMaterialMasterToItems(generated, materialMaster);
  const unpricedCount = linked.items.filter((i) => i.unitPrice <= 0).length;
  const matchedLabel =
    matchedKeywords.length > 0
      ? `キーワード（${matchedKeywords.join('・')}）と面積 ${area}㎡ から叩き台を生成しました`
      : `面積 ${area}㎡ をもとに標準項目の叩き台を生成しました（未確定単価は黄色ハイライト）`;

  return {
    items: linked.items,
    overheadMode: 'rate',
    overheadRate: 12.5,
    overheadAmount: 0,
    discount: 0,
    matchedLabel,
    summary: {
      headline: matchedLabel,
      estimateTypeLabel: '材工・平米単価ベース（標準工事）',
      detectedKeywords:
        matchedKeywords.length > 0 ? matchedKeywords : ['標準施工項目'],
      calculationBasis: `施工面積 ${area}㎡ とメモ内キーワードから工種・資材数量（巻・袋・㎡・人工）を算出。一致した資材は単価マスター最新値を反映し、未確定・現場依存項目は ¥0（黄色）で出力しました。`,
      appliedMasterCount: linked.appliedMasterCount,
      staleMasterCount: linked.staleMasterCount,
      unpricedCount,
    },
  };
}
