import React, { useRef, useState } from 'react';
import { Camera, FileImage, FileText, FileType, Play, RotateCcw, Shield, Upload } from 'lucide-react';
import { t } from '../lib/i18n';
import { redactPII } from '../lib/piiRedactor';
import type { ExplanationLanguage, Jurisdiction } from '../lib/types';

interface ContractInputPanelProps {
  title: string;
  onTitleChange: (title: string) => void;
  jurisdiction: Jurisdiction;
  onJurisdictionChange: (j: Jurisdiction) => void;
  rawText: string;
  onRawTextChange: (text: string) => void;
  onLoadSample: () => void;
  onOpenPhotoScanner: () => void;
  onRunAudit: () => void;
  onClear: () => void;
  isAuditing: boolean;
  onPdfExtract: (file: File) => Promise<void>;
  pdfLoading: boolean;
  customMaskWords: string;
  onCustomMaskWordsChange: (value: string) => void;
  language: ExplanationLanguage;
  /** Used by AutoPlayDemo to control the view mode programmatically. */
  viewModeOverride?: 'raw' | 'redacted' | null;
}

const JURISDICTIONS: Jurisdiction[] = [
  'Malaysia',
  'Singapore',
  'United Kingdom',
  'United States',
  'General',
];

export function ContractInputPanel({
  title,
  onTitleChange,
  jurisdiction,
  onJurisdictionChange,
  rawText,
  onRawTextChange,
  onLoadSample,
  onOpenPhotoScanner,
  onRunAudit,
  onClear,
  isAuditing,
  onPdfExtract,
  pdfLoading,
  customMaskWords,
  onCustomMaskWordsChange,
  language,
  viewModeOverride,
}: ContractInputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [viewModeInternal, setViewModeInternal] = useState<'raw' | 'redacted'>('raw');
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrBadge, setOcrBadge] = useState<string | null>(null);

  // External override wins (used by AutoPlayDemo)
  const viewMode = viewModeOverride ?? viewModeInternal;
  const setViewMode = (m: 'raw' | 'redacted') => { if (!viewModeOverride) setViewModeInternal(m); };

  // Session-only custom name masking (stored in React state in App, never localStorage)
  const customTerms = customMaskWords
    .split(',')
    .map((t) => t.trim())
    .filter((t) => t.length > 1);

  const previewRedaction = redactPII(rawText, customTerms);
  const { breakdown } = previewRedaction;

  const piiParts = [
    { label: t(language, 'mykad'), count: breakdown.mykad },
    { label: t(language, 'passports'), count: breakdown.passport },
    { label: t(language, 'emails'), count: breakdown.email },
    { label: t(language, 'phones'), count: breakdown.phone },
    { label: t(language, 'bankAccts'), count: breakdown.bankAccount },
    { label: t(language, 'addresses'), count: breakdown.address },
    { label: t(language, 'regIds'), count: breakdown.regId + breakdown.card },
    { label: t(language, 'maskedNames'), count: breakdown.names },
  ];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      await onPdfExtract(file);
    } else {
      const content = await file.text();
      onTitleChange(file.name.replace(/\.[^.]+$/, ''));
      onRawTextChange(content);
    }
    e.target.value = '';
  };

  /**
   * Client-side image OCR using Tesseract.js (dynamically imported — never in
   * the initial bundle). Falls back to the server photo scanner on failure.
   * All OCR + PII redaction happens 100% in the browser.
   */
  const handleImageOcr = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      return;
    }

    setOcrLoading(true);
    setOcrBadge(null);
    try {
      // Dynamic import — Tesseract is ~4 MB, never loaded at startup
      const Tesseract = await import('tesseract.js');
      const result = await Tesseract.recognize(file, 'eng', {
        logger: () => {},
      });
      const extracted = result.data.text.trim();
      if (extracted.length > 20) {
        onTitleChange(file.name.replace(/\.[^.]+$/, ''));
        onRawTextChange(extracted);
        setOcrBadge('IMG OCR');
      } else {
        // Fallback to server-side photo scanner if OCR yields nothing useful
        onOpenPhotoScanner();
      }
    } catch {
      onOpenPhotoScanner();
    } finally {
      setOcrLoading(false);
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {t(language, 'workbench')}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {t(language, 'workbenchPrivacy')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onLoadSample}
            disabled={isAuditing}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <FileText className="w-3.5 h-3.5 text-slate-600" />
            {t(language, 'loadSample')}
          </button>

          {/* TXT / PDF upload */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isAuditing || pdfLoading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {pdfLoading ? (
              <><Upload className="w-3.5 h-3.5 text-slate-500 animate-pulse" />{t(language, 'extractingPdf')}</>
            ) : (
              <>
                <FileType className="w-3.5 h-3.5 text-slate-600" />
                <span>{t(language, 'uploadPdfTxt')}</span>
                <span className="font-mono text-[10px] px-1 py-0.5 bg-slate-100 border border-slate-200 rounded text-slate-500">TXT</span>
                <span className="font-mono text-[10px] px-1 py-0.5 bg-red-50 border border-red-200 rounded text-red-700">PDF</span>
              </>
            )}
          </button>

          {/* Image / Photo OCR upload */}
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            disabled={isAuditing || ocrLoading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {ocrLoading ? (
              <><FileImage className="w-3.5 h-3.5 animate-pulse" />OCR…</>
            ) : (
              <>
                <Camera className="w-3.5 h-3.5 text-slate-600" />
                <span>{t(language, 'scanContractPhoto')}</span>
                <span className="font-mono text-[10px] px-1 py-0.5 bg-sky-50 border border-sky-200 rounded text-sky-700">IMG OCR</span>
              </>
            )}
          </button>
          {ocrBadge && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-sky-800 bg-sky-50 border border-sky-200 rounded-md">
              <FileImage className="w-3 h-3" /> {ocrBadge} — 100% local
            </span>
          )}

          {/* Privacy note */}
          <span className="hidden lg:inline text-[11px] text-slate-400 font-medium">
            🔒 Parsing &amp; PII scrubbing: 100% in-browser
          </span>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.md,application/pdf,text/plain"
            onChange={handleFileChange}
            className="hidden"
          />
          <input
            ref={imageInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleImageOcr}
            className="hidden"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <label htmlFor="contract-title" className="block text-xs font-medium text-slate-700 mb-1.5">
            {t(language, 'agreementTitle')}
          </label>
          <input
            id="contract-title"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="e.g., Residential Tenancy Agreement"
            className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
          />
        </div>

        <div>
          <label htmlFor="jurisdiction-select" className="block text-xs font-medium text-slate-700 mb-1.5">
            {t(language, 'governingJurisdiction')}
          </label>
          <select
            id="jurisdiction-select"
            value={jurisdiction}
            onChange={(e) => onJurisdictionChange(e.target.value as Jurisdiction)}
            className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
          >
            {JURISDICTIONS.map((j) => (
              <option key={j} value={j}>
                {j}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Formal PII Shield Summary Strip & Raw/Redacted Segmented Toggle */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
              <Shield className="w-3.5 h-3.5" />
              {t(language, 'piiShield')}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-mono tabular-nums text-slate-700">
              {rawText.length.toLocaleString()} {t(language, 'chars')}
            </span>
            {piiParts.map((part) => (
              <React.Fragment key={part.label}>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span
                  className={`font-mono tabular-nums ${
                    part.count > 0 ? 'text-emerald-800 font-semibold' : 'text-slate-500'
                  }`}
                >
                  {part.count} {part.label}
                </span>
              </React.Fragment>
            ))}
          </div>

          <div
            role="tablist"
            aria-label="Document view mode"
            className="inline-flex items-center p-0.5 bg-slate-200/80 rounded-lg shrink-0 self-start md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'raw'}
              onClick={() => setViewMode('raw')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'raw'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t(language, 'rawInput')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'redacted'}
              onClick={() => setViewMode('redacted')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'redacted'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t(language, 'redactedPreview')}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="custom-mask-words" className="block text-xs font-medium text-slate-700 mb-1.5">
            {t(language, 'wordsToMask')}
          </label>
          <input
            id="custom-mask-words"
            type="text"
            value={customMaskWords}
            onChange={(e) => onCustomMaskWordsChange(e.target.value)}
            placeholder={t(language, 'wordsToMaskPlaceholder')}
            className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            {t(language, 'wordsToMaskHint')}
          </p>
        </div>

        {viewMode === 'redacted' ? (
          <pre className="w-full h-60 overflow-y-auto p-4 text-xs font-mono leading-relaxed text-slate-800 bg-slate-50 border border-slate-300 rounded-lg whitespace-pre-wrap">
            {previewRedaction.redactedText || t(language, 'noTextEntered')}
          </pre>
        ) : (
          <textarea
            id="contract-raw-input"
            value={rawText}
            onChange={(e) => onRawTextChange(e.target.value)}
            rows={10}
            placeholder={t(language, 'contractPlaceholder')}
            className="w-full h-60 resize-none p-4 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg font-sans leading-relaxed focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onClear}
          disabled={isAuditing || !rawText}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t(language, 'clearDocument')}
        </button>

        <button
          type="button"
          onClick={onRunAudit}
          disabled={isAuditing || rawText.trim().length < 20}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
        >
          <Play className="w-4 h-4" />
          {isAuditing ? t(language, 'auditing') : t(language, 'runAudit')}
        </button>
      </div>
    </section>
  );
}
