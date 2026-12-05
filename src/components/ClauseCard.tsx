import { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Copy,
  ExternalLink,
  FileWarning,
  Loader2,
  Scale,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { t } from '../lib/i18n';
import { VERIFIED_LEGAL_SOURCES } from '../lib/legalSources';
import { useSpeechPlayer } from '../hooks/useSpeechPlayer';
import type { ClauseAuditItem, ExplanationLanguage, RiskLevel } from '../lib/types';

interface ClauseCardProps {
  clause: ClauseAuditItem;
  index: number;
  onDraftCounterClause: (clauseId: string) => void;
  language: ExplanationLanguage;
}

function RiskBadge({ riskLevel, language }: { riskLevel: RiskLevel; language: ExplanationLanguage }) {
  if (riskLevel === 'HIGH') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold text-red-800 bg-red-50 border border-red-200 rounded-md whitespace-nowrap">
        <AlertOctagon className="w-3.5 h-3.5 shrink-0" />
        {t(language, 'highRisk')}
      </span>
    );
  }
  if (riskLevel === 'MEDIUM') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-md whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        {t(language, 'mediumRisk')}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      {t(language, 'lowRisk')}
    </span>
  );
}

export function ClauseCard({ clause, index, onDraftCounterClause, language }: ClauseCardProps) {
  const [showRedacted, setShowRedacted] = useState(false);
  const [copied, setCopied] = useState(false);

  // Two independent players — clause summary and counter-clause — using the
  // ported useSpeechPlayer hook (Edge neural TTS → device voice → silent).
  const clausePlayer = useSpeechPlayer(language);
  const counterPlayer = useSpeechPlayer(language);

  // As soon as a clause finishes auditing, kick off a background TTS prefetch
  // so the server warms its cache. When the user clicks Listen the MP3 is
  // already on the server and plays back ~instantly instead of 20-40 s.
  useEffect(() => {
    if (clause.status !== 'completed') return;
    const spokenText = [
      clause.clauseTitle,
      clause.plainEnglishSummary,
      ...clause.redFlags,
    ].filter(Boolean).join('. ');
    clausePlayer.prefetch(spokenText);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clause.status, language]);

  const statutorySources = (clause.sourceIds ?? [])
    .map((id) => VERIFIED_LEGAL_SOURCES.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const clauseSpeakText = [
    clause.clauseTitle,
    clause.plainEnglishSummary,
    ...clause.redFlags,
  ].filter(Boolean).join('. ');

  const handleToggleListen = () => {
    if (clausePlayer.state !== 'idle') { clausePlayer.stop(); return; }
    counterPlayer.stop();
    void clausePlayer.play(clauseSpeakText);
  };

  const handleToggleCounterListen = () => {
    if (counterPlayer.state !== 'idle') { counterPlayer.stop(); return; }
    clausePlayer.stop();
    if (!clause.counterClause) return;
    const spokenText = [
      t(language, 'legalConcern'),
      clause.counterClause.legal_concern,
      t(language, 'recommendedClause'),
      clause.counterClause.suggested_counter_clause,
    ].filter(Boolean).join('. ');
    counterPlayer.prefetch(spokenText); // warm cache synchronously before play
    void counterPlayer.play(spokenText);
  };

  const handleCopyCounter = async () => {
    if (!clause.counterClause) return;
    await navigator.clipboard.writeText(clause.counterClause.suggested_counter_clause);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (clause.status === 'analyzing' || clause.status === 'pending') {
    return (
      <article className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-mono tabular-nums">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span>{clause.rawTitle}</span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            {clause.status === 'analyzing' ? t(language, 'auditingClause') : t(language, 'auditQueued')}
          </span>
        </div>
        <div className="h-4 w-3/4 bg-slate-100 rounded animate-pulse" />
        <div className="h-3 w-full bg-slate-100 rounded animate-pulse" />
      </article>
    );
  }

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
          <span className="font-mono tabular-nums font-semibold text-slate-800">
            {t(language, 'clause')} {String(index + 1).padStart(2, '0')}
          </span>
          <RiskBadge riskLevel={clause.riskLevel} language={language} />
          <span
            className={`px-2 py-0.5 rounded-md border font-mono text-[11px] font-medium whitespace-nowrap ${
              clause.inferenceSource === 'ON_DEVICE'
                ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                : 'text-slate-700 bg-slate-100 border-slate-200'
            }`}
          >
            {clause.inferenceSource === 'ON_DEVICE'
              ? t(language, 'onDevice')
              : t(language, 'inCloud')}
          </span>
          <span className="font-mono tabular-nums text-slate-500">
            {clause.piiItemsRemoved} {t(language, 'piiMasked')}
          </span>
          {clause.status === 'completed' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[11px] font-medium text-emerald-800">
                {t(language, 'auditComplete')}
              </span>
            </>
          )}
          {typeof clause.latencyMs === 'number' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-slate-500">
                {clause.latencyMs}ms
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleListen}
            onMouseEnter={() => clausePlayer.state === 'idle' && clausePlayer.prefetch(clauseSpeakText)}
            onFocus={() => clausePlayer.state === 'idle' && clausePlayer.prefetch(clauseSpeakText)}
            disabled={clausePlayer.state === 'loading'}
            aria-label={clausePlayer.state !== 'idle' ? t(language, 'stop') : t(language, 'listen')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {clausePlayer.state === 'loading' ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin text-slate-600" />{t(language, 'listen')}</>
            ) : clausePlayer.state === 'playing' ? (
              <><VolumeX className="w-3.5 h-3.5 text-red-700" />{t(language, 'stop')}</>
            ) : (
              <><Volume2 className="w-3.5 h-3.5 text-slate-600" />{t(language, 'listen')}</>
            )}
            {clausePlayer.route === 'neural' && clausePlayer.state === 'playing' && (
              <Cloud className="w-3 h-3 text-sky-500 ml-0.5" aria-label="Edge Neural Voice" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onDraftCounterClause(clause.clauseId)}
          disabled={Boolean(clause.counterClauseLoading)}
          aria-busy={Boolean(clause.counterClauseLoading)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
        >
          {clause.counterClauseLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              {t(language, 'draftingRedline')}
            </>
          ) : (
            <>
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              {clause.counterClause
                ? t(language, 'regenCounterClause')
                : t(language, 'draftCounterClause')}
            </>
          )}
        </button>
        </div>
      </div>

      <div>
        <h3 className="text-base font-semibold text-slate-900">{clause.clauseTitle}</h3>
        {clause.errorMessage ? (
          <p className="text-sm text-red-800 mt-1.5">{clause.errorMessage}</p>
        ) : (
          <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">
            {clause.plainEnglishSummary}
          </p>
        )}
      </div>

      {clause.redFlags.length > 0 && (
        <ul className="space-y-1.5 pt-1">
          {clause.redFlags.map((flag, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
              <FileWarning className="w-3.5 h-3.5 text-red-800 mt-0.5 shrink-0" />
              <span>{flag}</span>
            </li>
          ))}
        </ul>
      )}



      {statutorySources.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">
            {t(language, 'verifiedSources')}
          </span>
          {statutorySources.map((source) => (
            <a
              key={source.id}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              title={source.title}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-slate-800 bg-slate-100 border border-slate-300 rounded-md hover:bg-slate-200 transition-colors whitespace-nowrap"
            >
              <Scale className="w-3 h-3 text-slate-500 shrink-0" />
              {source.id.replace(/^MY_/, '').replace(/_/g, ' ')}
              <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
            </a>
          ))}
        </div>
      )}

      {!clause.counterClause && (
        <div className="pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowRedacted((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            {showRedacted ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                {t(language, 'hideRedactedSource')}
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                {t(language, 'inspectRedactedSource')}
              </>
            )}
          </button>

          {showRedacted && (
            <pre className="mt-3 p-3.5 text-xs font-mono leading-relaxed text-slate-700 bg-slate-50 border border-slate-200 rounded-lg whitespace-pre-wrap">
              {clause.redactedText}
            </pre>
          )}
        </div>
      )}

      {clause.counterClauseError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-900">
          {clause.counterClauseError}
        </div>
      )}

      {clause.counterClause && (
        <div className="pt-4 border-t border-slate-200 space-y-4">

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">
                {t(language, 'redlineComparison')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[11px] px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-slate-700">
                {clause.counterClause.inference_source}
              </span>
              <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-500">
              {clause.counterClause.pii_items_removed} {t(language, 'serverPiiScrubbed')}
            </span>
            </div>

            <button
              type="button"
              onClick={handleToggleCounterListen}
              onMouseEnter={() => {
                if (counterPlayer.state === 'idle' && clause.counterClause) {
                  const txt = [t(language,'legalConcern'), clause.counterClause.legal_concern, t(language,'recommendedClause'), clause.counterClause.suggested_counter_clause].filter(Boolean).join('. ');
                  counterPlayer.prefetch(txt);
                }
              }}
              disabled={counterPlayer.state === 'loading'}
              aria-label={counterPlayer.state !== 'idle' ? t(language, 'stop') : t(language, 'listen')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {counterPlayer.state === 'loading' ? (
                <><Loader2 className="w-3.5 h-3.5 animate-spin text-slate-600" />{t(language, 'listen')}</>
              ) : counterPlayer.state === 'playing' ? (
                <><VolumeX className="w-3.5 h-3.5 text-red-700" />{t(language, 'stop')}</>
              ) : (
                <><Volume2 className="w-3.5 h-3.5 text-slate-600" />{t(language, 'listen')}</>
              )}
              {counterPlayer.route === 'neural' && counterPlayer.state === 'playing' && (
                <Cloud className="w-3 h-3 text-sky-500 ml-0.5" aria-label="Edge Neural Voice" />
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyCounter}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-800" />
                  {t(language, 'copiedClause')}
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  {t(language, 'copyClause')}
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-slate-700 bg-amber-50 border border-amber-200 rounded-lg p-3 leading-relaxed">
            <span className="font-semibold text-amber-900">{t(language, 'legalConcern')}</span>
            {clause.counterClause.legal_concern}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-600">
                {t(language, 'originalClause')}
              </div>
              <pre className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono leading-relaxed text-slate-700 whitespace-pre-wrap h-full">
                {clause.redactedText}
              </pre>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-emerald-800">
                {t(language, 'recommendedClause')}
              </div>
              <pre className="p-3.5 bg-emerald-50/50 border border-emerald-200 rounded-lg text-xs font-mono leading-relaxed text-slate-900 whitespace-pre-wrap h-full">
                {clause.counterClause.suggested_counter_clause}
              </pre>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
