import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Loader2,
  Check,
  Mic,
  MicOff,
  FileAudio,
  ChevronDown,
  ChevronUp,
  Info,
  AlertTriangle,
  Database,
  ShieldCheck,
} from 'lucide-react';
import {
  EstimateHonorific,
  EstimateMetadata,
  EstimateType,
  GenerationSummary,
  SamplePreset,
} from '../types/estimate';
import { SAMPLE_PRESETS } from '../data/samples';

interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionResultItem;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

const VOICE_UNAVAILABLE_MSG =
  'この環境ではマイク入力を利用できません。スマホ／PCのOS標準音声入力、または『音声ファイル取込』をご利用ください。';

function buildDemoTranscript(fileName: string): string {
  if (fileName.includes('人工芝') || fileName.includes('芝')) {
    return '園庭の西側およそ60㎡に人工芝を敷設希望。既存土のすき取りと防草シート設置が必要。端部の見切り材と残土処分の有無は現地再確認。';
  }
  if (fileName.includes('伐採') || fileName.includes('剪定')) {
    return '外周の高木3本を伐採・玉切りし、低木の剪定もあわせて実施予定。2tダンプ1台での発生材搬出と車両駐車スペース確保が必要。';
  }
  if (fileName.includes('除草')) {
    return '駐車場周囲と裏手緑地およそ100㎡の除草・刈払作業。2名体制・1日作業を想定し、刈草の集積・運搬処分を含む。';
  }
  return '現場確認メモ（音声ファイル取込デモ）：対象範囲の整地および資材数量を現地で再確認。搬入経路は幅2.5mほどで軽トラック・2tダンプ進入可能。';
}

interface InputPanelProps {
  metadata: EstimateMetadata;
  activePresetId: string | null;
  isGenerating: boolean;
  generationStep: string;
  lastGeneratedNote: string | null;
  generationSummary: GenerationSummary | null;
  onChangeMetadata: (patch: Partial<EstimateMetadata>) => void;
  onApplyPreset: (preset: SamplePreset) => void;
  onGenerateDraft: () => void;
  onAppendMemo: (text: string) => void;
  onNotify: (title: string, message?: string, tone?: 'success' | 'info' | 'warning') => void;
  highlightedTarget?: string | null;
}

export function InputPanel({
  metadata,
  activePresetId,
  isGenerating,
  generationStep,
  lastGeneratedNote,
  generationSummary,
  onChangeMetadata,
  onApplyPreset,
  onGenerateDraft,
  onAppendMemo,
  onNotify,
  highlightedTarget,
}: InputPanelProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  const [isParsingAudio, setIsParsingAudio] = useState(false);
  const [isLogicOpen, setIsLogicOpen] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (highlightedTarget === 'ai-logic') {
      setIsLogicOpen(true);
    }
  }, [highlightedTarget]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup errors
        }
        recognitionRef.current = null;
      }
      if (audioTimerRef.current !== null) {
        window.clearTimeout(audioTimerRef.current);
      }
    };
  }, []);

  const handleTypeChange = (estimateType: EstimateType) => {
    onChangeMetadata({ estimateType });
  };

  const handleHonorificChange = (honorific: EstimateHonorific) => {
    onChangeMetadata({ honorific });
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsRecording(false);
    setInterimText('');
  };

  const handleToggleMic = () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    setVoiceWarning(null);
    const win = window as WindowWithSpeech;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceWarning(VOICE_UNAVAILABLE_MSG);
      onNotify('マイク入力を利用できません', VOICE_UNAVAILABLE_MSG, 'warning');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'ja-JP';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const transcript = result?.[0]?.transcript ?? '';
          if (result?.isFinal) {
            finalChunk += transcript;
          } else {
            interimChunk += transcript;
          }
        }
        if (finalChunk.trim()) {
          onAppendMemo(finalChunk.trim());
        }
        setInterimText(interimChunk.trim());
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        const err = event?.error ?? '';
        setIsRecording(false);
        setInterimText('');
        recognitionRef.current = null;
        if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'audio-capture') {
          setVoiceWarning(VOICE_UNAVAILABLE_MSG);
          onNotify('マイク入力を利用できません', VOICE_UNAVAILABLE_MSG, 'warning');
        } else if (err && err !== 'aborted' && err !== 'no-speech') {
          setVoiceWarning(VOICE_UNAVAILABLE_MSG);
          onNotify('音声認識を終了しました', VOICE_UNAVAILABLE_MSG, 'warning');
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
        setInterimText('');
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      setIsRecording(true);
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setIsRecording(false);
      setInterimText('');
      setVoiceWarning(VOICE_UNAVAILABLE_MSG);
      onNotify('マイク入力を利用できません', VOICE_UNAVAILABLE_MSG, 'warning');
    }
  };

  const handleAudioFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || isParsingAudio) return;

    setVoiceWarning(null);
    setIsParsingAudio(true);

    if (audioTimerRef.current !== null) {
      window.clearTimeout(audioTimerRef.current);
    }

    audioTimerRef.current = window.setTimeout(() => {
      const transcript = buildDemoTranscript(file.name);
      onAppendMemo(transcript);
      setIsParsingAudio(false);
      audioTimerRef.current = null;
      onNotify(
        '音声ファイルを取り込みました（デモ）',
        'デモ版のため擬似変換テキストを反映しました。本番（GAS版）ではGemini APIで実際の音声を文字起こし・項目抽出します。',
        'info'
      );
    }, 1100);
  };

  const currentHonorific: EstimateHonorific = metadata.honorific || '御中';

  return (
    <section
      id="section-input"
      className={`bg-white border rounded-xl p-5 sm:p-6 scroll-mt-24 transition-shadow duration-300 ${
        highlightedTarget === 'input'
          ? 'border-forest-600 ring-4 ring-forest-500/20 shadow-md'
          : 'border-[#dfe5e0]'
      }`}
    >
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
            顧客名・宛名敬称
          </label>
          <div className="flex gap-1.5">
            <input
              id="customerName"
              type="text"
              value={metadata.customerName}
              onChange={(e) => onChangeMetadata({ customerName: e.target.value })}
              placeholder="例: 学校法人〇〇学園 さくら幼稚園"
              className="flex-1 min-w-0 h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 focus:outline-none transition-colors"
            />
            <div
              id="section-honorific"
              className={`inline-flex p-1 bg-[#eef2ee] border rounded-lg shrink-0 items-center scroll-mt-24 transition-shadow duration-300 ${
                highlightedTarget === 'honorific'
                  ? 'border-sky-500 ring-4 ring-sky-400/30 shadow-sm'
                  : 'border-slate-200'
              }`}
              role="group"
              aria-label="宛名敬称"
            >
              {(['御中', '様'] as EstimateHonorific[]).map((h) => {
                const isActive = currentHonorific === h;
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => handleHonorificChange(h)}
                    className={`h-full px-2.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-forest-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    aria-pressed={isActive}
                  >
                    {h}
                  </button>
                );
              })}
            </div>
          </div>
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

        <div
          id="section-memo"
          className={`sm:col-span-12 rounded-xl scroll-mt-24 transition-shadow duration-300 ${
            highlightedTarget === 'memo'
              ? 'p-3 -mx-3 bg-forest-50/40 ring-4 ring-forest-500/20'
              : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <label htmlFor="memo" className="block text-xs font-semibold text-slate-700">
              工事内容・現場条件メモ
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleMic}
                className={`inline-flex items-center gap-1.5 h-8 px-2.5 text-[11px] font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isRecording
                    ? 'bg-red-50 border-red-300 text-red-700 hover:bg-red-100'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-forest-50 hover:border-forest-300 hover:text-forest-900'
                }`}
              >
                {isRecording ? (
                  <>
                    <MicOff className="w-3.5 h-3.5 shrink-0" />
                    <span>停止（録音中）</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5 shrink-0" />
                    <span>マイクで入力</span>
                  </>
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleAudioFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isParsingAudio}
                className="inline-flex items-center gap-1.5 h-8 px-2.5 text-[11px] font-semibold text-slate-700 bg-white hover:bg-forest-50 border border-slate-300 hover:border-forest-300 hover:text-forest-900 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isParsingAudio ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    <span>解析中...</span>
                  </>
                ) : (
                  <>
                    <FileAudio className="w-3.5 h-3.5 shrink-0" />
                    <span>音声ファイル取込（デモ）</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <textarea
            id="memo"
            rows={3}
            value={metadata.memo}
            onChange={(e) => onChangeMetadata({ memo: e.target.value })}
            placeholder="例: 幼稚園の園庭72㎡に人工芝を敷設。既存表土すき取り、防草シートあり。（自由入力すると「芝」「伐採」「除草」「フェンス」などのキーワードで叩き台を生成します）"
            className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:border-forest-700 focus:ring-2 focus:ring-forest-700/15 focus:outline-none transition-colors leading-relaxed resize-y"
          />

          {isRecording && interimText && (
            <p className="mt-1.5 px-2.5 py-1.5 bg-red-50/70 border border-red-200 rounded text-[11px] text-red-800">
              認識中: {interimText}
            </p>
          )}

          {isParsingAudio && (
            <div className="mt-1.5 px-3 py-2 bg-forest-50 border border-forest-200 rounded-lg flex items-center gap-2 text-[11px] font-medium text-forest-900">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-forest-700 shrink-0" />
              <span>音声ファイルを解析中（デモ擬似変換）...</span>
            </div>
          )}

          {voiceWarning && (
            <div className="mt-1.5 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-900 leading-relaxed">
              {voiceWarning}
            </div>
          )}

          <p className="mt-1.5 text-[11px] text-slate-500 leading-relaxed">
            ※移動中の事前整理を想定したデモ機能です。GAS単体移行時はiframe制限によりマイクボタンが動作しない可能性があるため、OS標準音声入力・音声ファイル→Gemini連携・外部フロント構成のいずれかを推奨します（詳細は右上の「使い方・対策ガイド」参照）。
          </p>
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

      {!isGenerating && (generationSummary || lastGeneratedNote) && (
        <div className="mt-4 bg-[#f4f7f5] border border-slate-200/90 rounded-lg p-3.5 sm:p-4 space-y-2.5 text-xs text-slate-700">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-900">
              <Sparkles className="w-3.5 h-3.5 text-forest-700 shrink-0" />
              <span>{generationSummary?.headline ?? lastGeneratedNote}</span>
            </div>
            <span className="text-[11px] text-slate-500 whitespace-nowrap shrink-0">
              デモ用擬似生成（API通信なし）
            </span>
          </div>

          {generationSummary && (
            <div className="pt-2.5 border-t border-slate-200/80 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="bg-white border border-slate-200/80 rounded-md px-2.5 py-1.5">
                  <span className="text-slate-500 mr-1.5">適用タイプ:</span>
                  <span className="font-semibold text-forest-900">
                    {generationSummary.estimateTypeLabel}
                  </span>
                </div>
                <div className="bg-white border border-slate-200/80 rounded-md px-2.5 py-1.5 flex flex-wrap items-center gap-1">
                  <span className="text-slate-500 mr-1">検出キーワード:</span>
                  {generationSummary.detectedKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold bg-forest-50 text-forest-900 border border-forest-200 rounded"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-[11px] text-slate-600 leading-relaxed bg-white/80 border border-slate-200/70 rounded-md px-2.5 py-2">
                <span className="font-semibold text-slate-800 mr-1">算出根拠:</span>
                {generationSummary.calculationBasis}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-forest-50 text-forest-900 border border-forest-200 font-sans font-semibold">
                  <Database className="w-3 h-3 text-forest-700" />
                  <span>単価マスター反映: {generationSummary.appliedMasterCount}件</span>
                </span>
                {generationSummary.staleMasterCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-sans font-semibold">
                    <AlertTriangle className="w-3 h-3 text-amber-700" />
                    <span>90日超・要確認: {generationSummary.staleMasterCount}件</span>
                  </span>
                )}
                {generationSummary.unpricedCount > 0 ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 font-sans font-semibold">
                    <AlertTriangle className="w-3 h-3 text-amber-600" />
                    <span>単価未入力（¥0）: {generationSummary.unpricedCount}件</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white text-slate-700 border border-slate-200 font-sans font-medium">
                    <ShieldCheck className="w-3 h-3 text-forest-700" />
                    <span>単価未入力なし（¥0: 0件）</span>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Collapsible AI Logic Explanation Accordion */}
      <div
        id="section-ai-logic"
        className={`mt-4 rounded-xl border scroll-mt-24 transition-shadow duration-300 overflow-hidden ${
          highlightedTarget === 'ai-logic'
            ? 'border-forest-600 ring-4 ring-forest-500/20 shadow-md bg-white'
            : 'border-slate-200 bg-[#fafbfa]'
        }`}
      >
        <button
          type="button"
          onClick={() => setIsLogicOpen((prev) => !prev)}
          aria-expanded={isLogicOpen}
          className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-forest-50/60 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900">
            <Info className="w-3.5 h-3.5 text-forest-700 shrink-0" />
            <span>AI叩き台の作成ロジックを見る</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 shrink-0">
            <span>{isLogicOpen ? '閉じる' : '4ステップ・本番比較'}</span>
            {isLogicOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
          </span>
        </button>

        {isLogicOpen && (
          <div className="px-4 pb-4 pt-3 border-t border-slate-200 bg-white space-y-4">
            {/* Block A: 4-Step Logic */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-slate-900">
                ブロックA：叩き台作成の4ステップロジック
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-lg bg-[#f8faf8] border border-slate-200 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-forest-800 text-white rounded">
                      Step 1
                    </span>
                    <span className="text-xs font-bold text-slate-900">条件解析</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    工事名・施工面積（㎡）・現場条件メモ（音声入力含む）から、対象工種・作業工程・必要資材・人工規模を抽出。
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#f8faf8] border border-slate-200 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-forest-800 text-white rounded">
                      Step 2
                    </span>
                    <span className="text-xs font-bold text-slate-900">3つの参照元との突合</span>
                  </div>
                  <ol className="text-[11px] text-slate-600 leading-relaxed list-decimal pl-4 space-y-0.5">
                    <li>過去見積実績（類似案件の項目構成・歩掛り・目安単価）</li>
                    <li>千葉県R8.3公共労務単価（普通作業員 ¥25,500、造園工 ¥27,600、社内原価 ¥18,000 等）</li>
                    <li>資材単価マスター（AI半自動更新された登録資材の最新仕入単価・見積単価。90日超の古い単価は要再確認フラグ）</li>
                  </ol>
                </div>

                <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-amber-700 text-white rounded">
                      Step 3
                    </span>
                    <span className="text-xs font-bold text-amber-950">
                      7〜8割叩き台出力（安全設計）
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-950/90 leading-relaxed">
                    項目・数量・目安単価を組み上げ、現場依存項目や単価未確定の資材は無理に決め打ちせず
                    <span className="font-bold">「¥0（黄色ハイライト）」</span>
                    にして人間の確認・手入力を促す。
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#f8faf8] border border-slate-200 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-forest-800 text-white rounded">
                      Step 4
                    </span>
                    <span className="text-xs font-bold text-slate-900">採算・上限自動チェック</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    税抜小計に対する限界利益率50%目安（10万円未満は10%基準）と、優先対象上限（税込300万円）を自動判定。
                  </p>
                </div>
              </div>
            </div>

            {/* Block B: Demo vs Production Comparison */}
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-900">
                ブロックB：デモ版（擬似AI）と本番版（GAS＋Gemini API）の違い比較
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px]">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                  <p className="font-bold text-slate-800">デモ版（現在表示中）</p>
                  <p className="text-slate-600 leading-relaxed">
                    見積タイプ・面積・メモ内キーワード判定＋ローカルの資材単価マスター連動によるクライアントサイド擬似生成（外部API通信なし）。
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-forest-50/70 border border-forest-200 space-y-1">
                  <p className="font-bold text-forest-950">本番版（GAS移行後）</p>
                  <p className="text-forest-950/90 leading-relaxed">
                    Googleドライブ／スプレッドシートの過去見積20〜30件と最新労務・資材データを Gemini API が文脈解析して自動構成。
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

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
