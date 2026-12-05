import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { BookmarkCheck, Download, Loader2, ShieldAlert } from 'lucide-react';
import { AuthGate } from './components/AuthGate';
import { ClauseCard } from './components/ClauseCard';
import { ContractInputPanel } from './components/ContractInputPanel';
import { DemoProgressBar } from './components/DemoProgressBar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SavedAuditsPanel } from './components/SavedAuditsPanel';
import { TelemetryHeader } from './components/TelemetryHeader';
import { TopBar, type ActiveSection } from './components/TopBar';

// Heavy modals — lazy loaded so they never appear in the initial JS bundle.
const ExportModal       = lazy(() => import('./components/ExportModal').then(m => ({ default: m.ExportModal })));
const PhotoScannerModal = lazy(() => import('./components/PhotoScannerModal').then(m => ({ default: m.PhotoScannerModal })));

import { splitContractIntoClauses } from './lib/clauseSplitter';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  testFirestoreConnection,
} from './lib/firebase';
import {
  deleteAuditFromFirestore,
  listUserAudits,
  loadAuditClauses,
  saveAuditToFirestore,
  upsertUserProfile,
} from './lib/firestoreAudits';
import {
  auditClauseHybrid,
  checkNanoAvailability,
  downloadNanoModel,
  requestCounterClause,
} from './lib/hybridAi';
import { extractPdfTextLocally } from './lib/pdfExtractor';
import { redactPII } from './lib/piiRedactor';
import { t, SPEECH_LANGUAGE_NAMES } from './lib/i18n';
import {
  DEMO_CONTRACT_TEXT,
  DEMO_CONTRACT_TITLE,
  getDemoAuditClauses,
  getDemoCounterClause,
} from './lib/demoAudit';
import { stopSpeech } from './lib/speech';
import {
  SAMPLE_CONTRACT_TITLE,
  SAMPLE_MALAYSIAN_TENANCY_CONTRACT,
} from './lib/sampleContract';
import { useAutoPlayDemo } from './hooks/useAutoPlayDemo';
import type {
  ClauseAuditItem,
  ExplanationLanguage,
  Jurisdiction,
  NanoAvailability,
  RiskLevel,
  SavedAuditSummary,
} from './lib/types';

type RiskFilter = 'ALL' | RiskLevel;

// A single shared speech player for the auto-play demo (plays clause summaries
// sequentially and resolves when each utterance ends).
function speakForDemo(text: string, language: ExplanationLanguage): Promise<void> {
  return new Promise<void>((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setTimeout(resolve, 800);
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();

    // Try cloud TTS first (Edge neural), fall back to speechSynthesis
    const spoken = text.trim().slice(0, 500);
    fetch('/api/v1/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: spoken, language }),
      signal: AbortSignal.timeout(2000),
    }).then(async (res) => {
      if (!res.ok) throw new Error('TTS HTTP ' + res.status);
      const blob = await res.blob();
      if (blob.size < 128) throw new Error('Empty audio');
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onended = () => { URL.revokeObjectURL(url); resolve(); };
      audio.onerror = () => { URL.revokeObjectURL(url); resolve(); };
      await audio.play().catch(() => { URL.revokeObjectURL(url); resolve(); });
    }).catch(() => {
      // Browser speechSynthesis fallback
      const voices = synth.getVoices();
      const prefix = language.split('-')[0];
      const voice = voices.find(v => v.lang.toLowerCase().startsWith(prefix)) ?? null;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = language === 'ms' ? 'ms-MY' : language === 'zh' ? 'zh-CN' : language === 'ta' ? 'ta-IN' : 'en-US';
      if (voice) u.voice = voice;
      u.onend = () => resolve();
      u.onerror = () => resolve();
      synth.speak(u);
    });
  });
}

function ClauseGuardWorkspace() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('workspace');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  const [nanoAvailability, setNanoAvailability] = useState<NanoAvailability>('unsupported');
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);

  const [title, setTitle] = useState<string>(SAMPLE_CONTRACT_TITLE);
  const [jurisdiction, setJurisdiction] = useState<Jurisdiction>('Malaysia');
  const [rawText, setRawText] = useState<string>(SAMPLE_MALAYSIAN_TENANCY_CONTRACT);
  const [clauses, setClauses] = useState<ClauseAuditItem[]>([]);
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('ALL');

  const [language, setLanguage] = useState<ExplanationLanguage>('en');
  const [demoMode, setDemoMode] = useState(false);
  const [customMaskWords, setCustomMaskWords] = useState('');

  // Programmatic view-mode override for AutoPlayDemo (null = user controls it)
  const [viewModeOverride, setViewModeOverride] = useState<'raw' | 'redacted' | null>(null);

  const customTerms = useMemo(
    () =>
      customMaskWords
        .split(',')
        .map((term) => term.trim())
        .filter((term) => term.length > 1),
    [customMaskWords],
  );

  // Mirror of `clauses` for effects that must not depend on it reactively.
  const clausesRef = useRef<ClauseAuditItem[]>([]);
  clausesRef.current = clauses;

  // Language switch: stop any playing TTS and re-localize the offline demo.
  useEffect(() => {
    stopSpeech();
    if (demoMode) {
      setClauses((prev) => {
        if (!prev.every((c) => c.clauseId.startsWith('demo-'))) return prev;
        const drafted = new Set(prev.filter((c) => c.counterClause).map((c) => c.clauseId));
        return getDemoAuditClauses(language).map((c) => ({
          ...c,
          counterClause: drafted.has(c.clauseId)
            ? getDemoCounterClause(c.clauseId, language) ?? undefined
            : undefined,
        }));
      });
      return;
    }
    const hasLiveResults = clausesRef.current.some(
      (c) => c.status === 'completed' && !c.clauseId.startsWith('demo-'),
    );
    if (hasLiveResults) {
      setBannerSuccess(`${SPEECH_LANGUAGE_NAMES[language]}: ${t(language, 'reRunHint')}`);
    }
  }, [language, demoMode]);

  const [isAuditing, setIsAuditing] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  const [scannerOpen, setScannerOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const [savedAudits, setSavedAudits] = useState<SavedAuditSummary[]>([]);
  const [savedLoading, setSavedLoading] = useState(false);
  const [savingToCloud, setSavingToCloud] = useState(false);
  const inFlightCounterClausesRef = useRef<Set<string>>(new Set());

  const refreshSavedAudits = useCallback(async () => {
    if (!auth.currentUser) { setSavedAudits([]); return; }
    setSavedLoading(true);
    try {
      const list = await listUserAudits();
      setSavedAudits(list);
    } catch (err) {
      console.error('Failed to list saved audits:', err);
    } finally {
      setSavedLoading(false);
    }
  }, []);

  useEffect(() => {
    testFirestoreConnection().catch(() => {});
    const checkNano = () => {
      checkNanoAvailability()
        .then(setNanoAvailability)
        .catch(() => setNanoAvailability('unsupported'));
    };
    if (typeof requestIdleCallback !== 'undefined') {
      requestIdleCallback(checkNano, { timeout: 2000 });
    } else {
      setTimeout(checkNano, 300);
    }
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        await upsertUserProfile().catch((err) => { console.warn('Profile sync notice:', err); });
        await refreshSavedAudits();
      } else {
        setSavedAudits([]);
      }
    });
    return () => unsub();
  }, [refreshSavedAudits]);

  const handleSignOut = async () => {
    setAuthLoading(true);
    try { await signOutUser(); setActiveSection('workspace'); }
    finally { setAuthLoading(false); }
  };

  const handleDownloadNano = async () => {
    setNanoAvailability('downloading');
    setDownloadProgress(0);
    setBannerError(null);
    try {
      const updated = await downloadNanoModel((ratio) => setDownloadProgress(ratio));
      setNanoAvailability(updated);
      setDownloadProgress(null);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Unable to initialize on-device Gemini Nano download.');
      const latest = await checkNanoAvailability();
      setNanoAvailability(latest);
      setDownloadProgress(null);
    }
  };

  const handlePdfExtract = async (file: File) => {
    setPdfLoading(true);
    setBannerError(null);
    try {
      const { text, pageCount } = await extractPdfTextLocally(file);
      if (!text) {
        setBannerError('No readable text found in that PDF. Try scanning a photo of the pages instead.');
        return;
      }
      setTitle(file.name.replace(/\.pdf$/i, ''));
      setRawText(text);
      setBannerSuccess(`Extracted ${pageCount} PDF page${pageCount === 1 ? '' : 's'} locally in browser.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to parse PDF locally.');
    } finally {
      setPdfLoading(false);
    }
  };

  const handleLoadSample = () => {
    setTitle(SAMPLE_CONTRACT_TITLE);
    setJurisdiction('Malaysia');
    setRawText(SAMPLE_MALAYSIAN_TENANCY_CONTRACT);
    setClauses([]);
    setDemoMode(false);
    setBannerError(null);
    setBannerSuccess(null);
  };

  const handleClear = () => {
    setRawText('');
    setClauses([]);
    setBannerError(null);
    setBannerSuccess(null);
  };

  const handleToggleDemoMode = () => {
    setBannerError(null);
    setBannerSuccess(null);
    if (demoMode) {
      setDemoMode(false);
      setRawText(SAMPLE_MALAYSIAN_TENANCY_CONTRACT);
      setTitle(SAMPLE_CONTRACT_TITLE);
      setClauses([]);
      return;
    }
    setDemoMode(true);
    setTitle(DEMO_CONTRACT_TITLE);
    setJurisdiction('Malaysia');
    setRawText(DEMO_CONTRACT_TEXT);
    setClauses(getDemoAuditClauses(language));
    setRiskFilter('ALL');
    setBannerSuccess(t(language, 'demoBanner'));
  };

  const handleRunAudit = async () => {
    setBannerError(null);
    setBannerSuccess(null);
    if (demoMode) setDemoMode(false);
    const parsed = splitContractIntoClauses(rawText, customTerms);
    if (parsed.length === 0) {
      setBannerError('Please enter or upload contract text containing at least one clause.');
      return;
    }
    const initialItems: ClauseAuditItem[] = parsed.map((p) => ({
      ...p,
      status: 'pending',
      clauseTitle: p.rawTitle,
      riskLevel: 'MEDIUM',
      plainEnglishSummary: '',
      redFlags: [],
      inferenceSource: 'IN_CLOUD',
    }));
    setClauses(initialItems);
    setIsAuditing(true);
    setRiskFilter('ALL');

    for (const item of initialItems) {
      setClauses((prev) =>
        prev.map((c) => (c.clauseId === item.clauseId ? { ...c, status: 'analyzing' } : c)),
      );
      try {
        const result = await auditClauseHybrid({
          clauseId: item.clauseId,
          fallbackTitle: item.rawTitle,
          redactedText: item.redactedText,
          jurisdiction,
          language,
          customTerms,
        });
        setClauses((prev) =>
          prev.map((c) =>
            c.clauseId === item.clauseId
              ? { ...c, status: 'completed', clauseTitle: result.clauseTitle, riskLevel: result.riskLevel, plainEnglishSummary: result.plainEnglishSummary, redFlags: result.redFlags, inferenceSource: result.inferenceSource, latencyMs: result.latencyMs, sourceIds: result.sourceIds }
              : c,
          ),
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Audit failed for clause.';
        setClauses((prev) =>
          prev.map((c) =>
            c.clauseId === item.clauseId ? { ...c, status: 'error', errorMessage: message } : c,
          ),
        );
      }
    }
    setIsAuditing(false);
  };

  const handleDraftCounterClause = async (clauseId: string) => {
    if (inFlightCounterClausesRef.current.has(clauseId)) return;
    const target = clauses.find((c) => c.clauseId === clauseId);
    if (!target || target.counterClauseLoading) return;

    if (demoMode) {
      setBannerError(null);
      setClauses((prev) => prev.map((c) => c.clauseId === clauseId ? { ...c, counterClauseLoading: true } : c));
      await new Promise((resolve) => setTimeout(resolve, 700));
      const demoCounter = getDemoCounterClause(clauseId, language);
      setClauses((prev) => prev.map((c) => c.clauseId === clauseId ? { ...c, counterClause: demoCounter ?? undefined, counterClauseLoading: false } : c));
      return;
    }

    inFlightCounterClausesRef.current.add(clauseId);
    setClauses((prev) => prev.map((c) => c.clauseId === clauseId ? { ...c, counterClauseLoading: true, counterClauseError: undefined } : c));
    try {
      const counter = await requestCounterClause({ clauseId: target.clauseId, redactedText: target.redactedText, jurisdiction, language, customTerms });
      setClauses((prev) => prev.map((c) => c.clauseId === clauseId ? { ...c, counterClause: counter, counterClauseLoading: false } : c));
    } catch (err) {
      setClauses((prev) => prev.map((c) => c.clauseId === clauseId ? { ...c, counterClauseLoading: false, counterClauseError: err instanceof Error ? err.message : 'Failed to draft counter-clause.' } : c));
    } finally {
      inFlightCounterClausesRef.current.delete(clauseId);
    }
  };

  const handleSaveAudit = async () => {
    setBannerError(null);
    setBannerSuccess(null);
    setSavingToCloud(true);
    try {
      const result = await saveAuditToFirestore({ title, jurisdiction, clauses });
      await refreshSavedAudits();
      setBannerSuccess(
        result.storageMode === 'firestore'
          ? 'Redacted audit saved securely to Firestore.'
          : 'Redacted audit saved to your active session (verify email to sync to Firestore).',
      );
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to save audit.');
    } finally {
      setSavingToCloud(false);
    }
  };

  const handleLoadSavedAudit = async (audit: SavedAuditSummary) => {
    setBannerError(null);
    setBannerSuccess(null);
    try {
      const loadedClauses = await loadAuditClauses(audit.id);
      setTitle(audit.title);
      setJurisdiction(audit.jurisdiction);
      setClauses(loadedClauses);
      setRawText(loadedClauses.map((c) => c.redactedText).join('\n\n'));
      setActiveSection('workspace');
      setBannerSuccess(`Loaded redacted audit "${audit.title}".`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Unable to load saved audit.');
    }
  };

  const handleDeleteSavedAudit = async (auditId: string) => {
    setBannerError(null);
    try {
      await deleteAuditFromFirestore(auditId);
      setSavedAudits((prev) => prev.filter((a) => a.id !== auditId));
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to delete audit.');
    }
  };

  const livePiiTotal = useMemo(() => {
    if (clauses.length > 0) return clauses.reduce((sum, c) => sum + c.piiItemsRemoved, 0);
    return redactPII(rawText, customTerms).piiItemsRemoved;
  }, [clauses, rawText, customTerms]);

  const filteredClauses = useMemo(() => {
    if (riskFilter === 'ALL') return clauses;
    return clauses.filter((c) => c.riskLevel === riskFilter);
  }, [clauses, riskFilter]);

  const counts = useMemo(() => {
    const completed = clauses.filter((c) => c.status === 'completed');
    return {
      all: clauses.length,
      high: completed.filter((c) => c.riskLevel === 'HIGH').length,
      medium: completed.filter((c) => c.riskLevel === 'MEDIUM').length,
      low: completed.filter((c) => c.riskLevel === 'LOW').length,
    };
  }, [clauses]);

  const handleNavigate = (section: ActiveSection) => {
    if (section === 'scanner') { setScannerOpen(true); return; }
    setActiveSection(section);
  };

  // ── Auto-Play Demo ───────────────────────────────────────────────────────
  const demo = useAutoPlayDemo({
    language,
    clauses,
    onShowRedacted: () => setViewModeOverride('redacted'),
    onShowRaw: () => setViewModeOverride(null),
    onLoadDemo: () => {
      setDemoMode(true);
      setTitle(DEMO_CONTRACT_TITLE);
      setJurisdiction('Malaysia');
      setRawText(DEMO_CONTRACT_TEXT);
      setClauses(getDemoAuditClauses(language));
      setRiskFilter('ALL');
    },
    onSaveAudit: handleSaveAudit,
    onNavigateSaved: () => setActiveSection('saved'),
    onNavigateWorkspace: () => setActiveSection('workspace'),
    onOpenExport: () => setExportOpen(true),
    onCloseExport: () => setExportOpen(false),
    speakText: (text) => speakForDemo(text, language),
    stopAudio: stopSpeech,
    scrollToClause: (clauseId) => {
      const el = document.getElementById(`clause-card-${clauseId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
  });

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-slate-900" />
          {t(language, 'initializing')}
        </div>
      </div>
    );
  }

  if (!user) return <AuthGate />;

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-900 flex flex-col ${demo.isRunning ? 'pb-14' : ''}`}>
      <TopBar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenExport={() => setExportOpen(true)}
        user={user}
        authLoading={authLoading}
        onSignOut={handleSignOut}
        demoMode={demoMode}
        onToggleDemoMode={handleToggleDemoMode}
        language={language}
        onLanguageChange={setLanguage}
        autoPlayRunning={demo.isRunning}
        onAutoPlay={demo.start}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 space-y-6">
        <TelemetryHeader
          nanoAvailability={nanoAvailability}
          downloadProgress={downloadProgress}
          onDownloadNano={handleDownloadNano}
          clauses={clauses}
          piiTotal={livePiiTotal}
        />

        {bannerError && (
          <div role="alert" className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-sm text-red-900">
            <ShieldAlert className="w-5 h-5 text-red-800 shrink-0 mt-0.5" />
            <div className="flex-1">{bannerError}</div>
          </div>
        )}

        {bannerSuccess && (
          <div role="status" className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-900">
            {bannerSuccess}
          </div>
        )}

        {activeSection === 'saved' ? (
          <SavedAuditsPanel
            audits={savedAudits}
            loading={savedLoading}
            isSignedIn={Boolean(user)}
            onSignIn={() => signInWithGoogle()}
            onLoadAudit={handleLoadSavedAudit}
            onDeleteAudit={handleDeleteSavedAudit}
          />
        ) : (
          <div className="space-y-6">
            <ContractInputPanel
              title={title}
              onTitleChange={setTitle}
              jurisdiction={jurisdiction}
              onJurisdictionChange={setJurisdiction}
              rawText={rawText}
              onRawTextChange={setRawText}
              onLoadSample={handleLoadSample}
              onOpenPhotoScanner={() => setScannerOpen(true)}
              onRunAudit={handleRunAudit}
              onClear={handleClear}
              isAuditing={isAuditing}
              onPdfExtract={handlePdfExtract}
              pdfLoading={pdfLoading}
              customMaskWords={customMaskWords}
              onCustomMaskWordsChange={setCustomMaskWords}
              language={language}
              viewModeOverride={viewModeOverride}
            />

            {clauses.length > 0 && (
              <section className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg border border-slate-200">
                    {(
                      [
                        { id: 'ALL',    label: `${t(language, 'allTab')} (${counts.all})` },
                        { id: 'HIGH',   label: `${t(language, 'highTab')} (${counts.high})` },
                        { id: 'MEDIUM', label: `${t(language, 'mediumTab')} (${counts.medium})` },
                        { id: 'LOW',    label: `${t(language, 'lowTab')} (${counts.low})` },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setRiskFilter(tab.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          riskFilter === tab.id ? 'bg-slate-900 text-white' : 'text-slate-700 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveAudit}
                      disabled={savingToCloud || isAuditing}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                    >
                      {savingToCloud ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BookmarkCheck className="w-3.5 h-3.5 text-emerald-800" />}
                      {savingToCloud ? t(language, 'saving') : t(language, 'saveRedactedAudit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setExportOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t(language, 'exportReport')}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {filteredClauses.map((clause, index) => (
                    <div
                      key={clause.clauseId}
                      id={`clause-card-${clause.clauseId}`}
                      className={`rounded-xl transition-all duration-300 ${
                        demo.activeDemoClauseId === clause.clauseId
                          ? 'ring-2 ring-sky-400 ring-offset-2 shadow-lg'
                          : ''
                      }`}
                    >
                      <ClauseCard
                        clause={clause}
                        index={index}
                        onDraftCounterClause={handleDraftCounterClause}
                        language={language}
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>{t(language, 'footerTagline')}</span>
          <span>{t(language, 'footerPrivacy')}</span>
        </div>
      </footer>

      <Suspense fallback={null}>
        <PhotoScannerModal
          open={scannerOpen}
          jurisdiction={jurisdiction}
          onClose={() => setScannerOpen(false)}
          onImportScannedText={(scannedTitle, extractedText) => {
            setTitle(scannedTitle);
            setRawText(extractedText);
            setClauses([]);
            setActiveSection('workspace');
          }}
        />
      </Suspense>

      <Suspense fallback={null}>
        <ExportModal
          open={exportOpen}
          onClose={() => setExportOpen(false)}
          title={title}
          jurisdiction={jurisdiction}
          clauses={clauses}
        />
      </Suspense>

      {/* Floating demo progress bar — only shown when Auto-Play Demo is running */}
      <DemoProgressBar
        step={demo.step}
        progress={demo.progress}
        language={language}
        onStop={demo.stop}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ClauseGuardWorkspace />
    </ErrorBoundary>
  );
}
