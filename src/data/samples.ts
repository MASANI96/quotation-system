import { EstimateMetadata, LaborRateItem, LineItem, SamplePreset } from '../types/estimate';
import { createId, getTodayJapaneseDate } from '../utils/calc';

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
      customerName: '学校法人光学園 ひかり幼稚園',
      honorific: '御中',
      projectName: '人工芝敷設工事',
      areaSqm: 72,
      memo: '幼稚園の園庭72㎡に人工芝を敷設。既存表土すき取り、真砂土による不陸補修、スーパーガンコマ・ザバーン136G防草シートあり。端部はアルミエッジフォルテ20で仕上げ。',
      estimateType: 'standard',
      issueDate: '2026年10月27日',
      validUntil: '発行後1ヵ月',
      quoteNumber: 'GT-2026-1027',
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
      customerName: 'DOGRUN & CAFE NIKOMARU',
      honorific: '御中',
      projectName: '陥没箇所復旧工事',
      areaSqm: 34,
      memo: 'ドッグラン内の陥没箇所34㎡を復旧。既設高麗芝を切り出して再利用し、客土補充・転圧後に張戻し。メッシュフェンス脱着および基礎ブロックかさ上げ（固まる砂使用）を含む。',
      estimateType: 'standard',
      issueDate: '2026年11月9日',
      validUntil: 'お見積り後30日',
      quoteNumber: 'GT-2026-1109',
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
      customerName: '株式会社〇〇物流 柏センター',
      honorific: '御中',
      projectName: '構内緑地 除草・剪定作業',
      areaSqm: 120,
      memo: '構内駐車場周囲および外周緑地の除草・低木剪定。2名〜3名体制を想定し、発生材は2tダンプ1台分で搬出・処分。公共労務単価を基準に算出。',
      estimateType: 'labor',
      issueDate: getTodayJapaneseDate(),
      validUntil: '発行後30日',
      quoteNumber: 'GT-2026-1224',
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

export function generateMockDraftFromInput(metadata: EstimateMetadata): {
  items: LineItem[];
  overheadMode: 'rate' | 'amount';
  overheadRate: number;
  overheadAmount: number;
  discount: number;
  matchedLabel: string;
} {
  // If user text matches one of the 3 presets strongly and fields match, return exact sample preset
  const exactPreset = SAMPLE_PRESETS.find(
    (p) =>
      p.metadata.customerName.trim() === metadata.customerName.trim() &&
      p.metadata.projectName.trim() === metadata.projectName.trim() &&
      p.metadata.areaSqm === metadata.areaSqm
  );

  if (exactPreset) {
    return {
      items: instantiatePresetItems(exactPreset),
      overheadMode: exactPreset.metadata.overheadMode,
      overheadRate: exactPreset.metadata.overheadRate,
      overheadAmount: exactPreset.metadata.overheadAmount,
      discount: exactPreset.metadata.discount,
      matchedLabel: `実案件テンプレート「${exactPreset.metadata.projectName}」をもとに生成しました`,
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

    return {
      items: generated,
      overheadMode: 'rate',
      overheadRate: 15,
      overheadAmount: 0,
      discount: 0,
      matchedLabel:
        matchedKeywords.length > 0
          ? `人工ベース + キーワード（${matchedKeywords.join('・')}）から叩き台を生成しました`
          : '人工ベース（公共労務単価参照）の叩き台を生成しました',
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
    generated.push({
      id: createId('ai'),
      name: '防草シート材（ザバーン等）',
      quantity: Math.ceil(area / 50),
      unit: '巻',
      unitPrice: 0,
      costUnitPrice: 15000,
      note: '最新資材仕入単価を確認・入力',
      needsReview: true,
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

  return {
    items: generated,
    overheadMode: 'rate',
    overheadRate: 12.5,
    overheadAmount: 0,
    discount: 0,
    matchedLabel:
      matchedKeywords.length > 0
        ? `キーワード（${matchedKeywords.join('・')}）と面積 ${area}㎡ から叩き台を生成しました`
        : `面積 ${area}㎡ をもとに標準項目の叩き台を生成しました（未確定単価は黄色ハイライト）`,
  };
}
