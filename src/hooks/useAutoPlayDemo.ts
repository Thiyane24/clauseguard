/**
 * useAutoPlayDemo — Hands-free guided walkthrough of ClauseGuard's full workflow.
 *
 * Steps:
 *  1. Load realistic PII sample → highlight redacted preview
 *  2. Load pre-audited demo clauses → scroll + highlight + read-aloud each
 *  3. Save redacted audit + navigate to Saved panel
 *  4. Open Export modal → completion toast
 *
 * The sequence is fully abort-safe: calling stop() or switching language halts it
 * immediately without leaving any orphaned timers or audio.
 */

import { useCallback, useRef, useState } from 'react';
import type { ExplanationLanguage } from '../lib/types';
import type { ClauseAuditItem } from '../lib/types';

export type DemoStep =
  | { phase: 'idle' }
  | { phase: 'pii';       label: string }
  | { phase: 'redacted';  label: string }
  | { phase: 'auditing';  label: string }
  | { phase: 'reading';   label: string; clauseIdx: number; total: number }
  | { phase: 'saving';    label: string }
  | { phase: 'exporting'; label: string }
  | { phase: 'done';      label: string };

type DemoProgress =
  | 0   // idle
  | number; // 0-100

const STEP_LABELS: Record<ExplanationLanguage, {
  pii: string; redacted: string; auditing: string;
  reading: (n: number, total: number) => string;
  saving: string; exporting: string; done: string;
}> = {
  en: {
    pii:       'Step 1 — Loading realistic PII contract…',
    redacted:  'Step 1 — Scrubbing PII locally in browser…',
    auditing:  'Step 2 — Loading audited clauses…',
    reading:   (n, t) => `Step 2 — Reading clause ${n} of ${t}…`,
    saving:    'Step 3 — Saving redacted audit…',
    exporting: 'Step 4 — Exporting report…',
    done:      '✓ Demo Complete — Ready to Inspect',
  },
  ms: {
    pii:       'Langkah 1 — Memuatkan kontrak PII realistik…',
    redacted:  'Langkah 1 — Menyaring PII dalam pelayar…',
    auditing:  'Langkah 2 — Memuatkan klausa yang diaudit…',
    reading:   (n, t) => `Langkah 2 — Membaca klausa ${n} daripada ${t}…`,
    saving:    'Langkah 3 — Menyimpan audit yang disaring…',
    exporting: 'Langkah 4 — Mengeksport laporan…',
    done:      '✓ Demo Selesai — Sedia untuk Diperiksa',
  },
  zh: {
    pii:       '第1步 — 加载含真实 PII 的合同…',
    redacted:  '第1步 — 在浏览器本地遮蔽 PII…',
    auditing:  '第2步 — 加载已审计条款…',
    reading:   (n, t) => `第2步 — 朗读第 ${n} / ${t} 条款…`,
    saving:    '第3步 — 保存遮蔽审计…',
    exporting: '第4步 — 导出报告…',
    done:      '✓ 演示完成 — 可供查阅',
  },
  ta: {
    pii:       'படி 1 — PII ஒப்பந்தத்தை ஏற்றுகிறது…',
    redacted:  'படி 1 — உலாவியில் PII மறைக்கப்படுகிறது…',
    auditing:  'படி 2 — ஆய்வு செய்யப்பட்ட பிரிவுகளை ஏற்றுகிறது…',
    reading:   (n, t) => `படி 2 — பிரிவு ${n} / ${t} படிக்கப்படுகிறது…`,
    saving:    'படி 3 — மறைக்கப்பட்ட ஆய்வை சேமிக்கிறது…',
    exporting: 'படி 4 — அறிக்கையை ஏற்றுமதி செய்கிறது…',
    done:      '✓ டெமோ முடிந்தது — ஆய்வுக்கு தயார்',
  },
};

export interface AutoPlayDemoControls {
  isRunning: boolean;
  step: DemoStep;
  progress: DemoProgress;
  activeDemoClauseId: string | null;
  start: () => void;
  stop: () => void;
}

export interface AutoPlayDemoCallbacks {
  language: ExplanationLanguage;
  /** Must switch Raw/Redacted tab to 'redacted'. */
  onShowRedacted: () => void;
  /** Must switch Raw/Redacted tab back to 'raw'. */
  onShowRaw: () => void;
  /** Load Demo Mode clauses (pre-audited, zero network). */
  onLoadDemo: () => void;
  /** Save the current audit to Firestore. */
  onSaveAudit: () => Promise<void>;
  /** Navigate to saved audits panel. */
  onNavigateSaved: () => void;
  /** Navigate back to workspace. */
  onNavigateWorkspace: () => void;
  /** Open the export modal. */
  onOpenExport: () => void;
  /** Close the export modal. */
  onCloseExport: () => void;
  /** Current audited clauses (used to decide which to read). */
  clauses: ClauseAuditItem[];
  /** Play audio for a text string in the active language. Returns when done. */
  speakText: (text: string) => Promise<void>;
  /** Stop all audio. */
  stopAudio: () => void;
  /** Scroll the clause card with this id into view. */
  scrollToClause: (clauseId: string) => void;
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) { reject(new DOMException('Aborted', 'AbortError')); return; }
    const id = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => { clearTimeout(id); reject(new DOMException('Aborted', 'AbortError')); }, { once: true });
  });
}

export function useAutoPlayDemo(cb: AutoPlayDemoCallbacks): AutoPlayDemoControls {
  const [isRunning, setIsRunning] = useState(false);
  const [step, setStep] = useState<DemoStep>({ phase: 'idle' });
  const [progress, setProgress] = useState<DemoProgress>(0);
  const [activeDemoClauseId, setActiveDemoClauseId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    cb.stopAudio();
    cb.onShowRaw();
    setIsRunning(false);
    setStep({ phase: 'idle' });
    setProgress(0);
    setActiveDemoClauseId(null);
  }, [cb]);

  const start = useCallback(async () => {
    if (isRunning) { stop(); return; }

    abortRef.current?.abort();
    const ctl = new AbortController();
    abortRef.current = ctl;
    const sig = ctl.signal;

    setIsRunning(true);
    setActiveDemoClauseId(null);
    const L = STEP_LABELS[cb.language];

    try {
      // ── Step 1a: load sample with raw PII visible ──────────────────────────
      setStep({ phase: 'pii', label: L.pii });
      setProgress(5);
      cb.onNavigateWorkspace();
      cb.onShowRaw();
      cb.onLoadDemo();              // loads DEMO_CONTRACT_TEXT (raw PII)
      await sleep(2000, sig);

      // ── Step 1b: flip to Redacted Preview so PII scrubbing is visible ──────
      setStep({ phase: 'redacted', label: L.redacted });
      setProgress(15);
      cb.onShowRedacted();
      await sleep(2500, sig);
      cb.onShowRaw();               // restore so the clause cards render

      // ── Step 2a: load pre-audited clauses ─────────────────────────────────
      setStep({ phase: 'auditing', label: L.auditing });
      setProgress(25);
      // onLoadDemo already loaded them; just give React a tick to render
      await sleep(800, sig);

      // ── Step 2b: sequential read-aloud of top 3 clauses ───────────────────
      const demoClausesToRead = cb.clauses
        .filter((c) => c.status === 'completed')
        .slice(0, 3);

      for (let i = 0; i < demoClausesToRead.length; i++) {
        if (sig.aborted) return;
        const clause = demoClausesToRead[i];
        setActiveDemoClauseId(clause.clauseId);
        setStep({ phase: 'reading', label: L.reading(i + 1, demoClausesToRead.length), clauseIdx: i, total: demoClausesToRead.length });
        setProgress(25 + Math.round(((i + 1) / demoClausesToRead.length) * 35));
        cb.scrollToClause(clause.clauseId);

        const spokenText = [
          clause.clauseTitle,
          clause.plainEnglishSummary,
          ...clause.redFlags.slice(0, 2),
        ].filter(Boolean).join('. ');

        await cb.speakText(spokenText);
        if (sig.aborted) return;
        await sleep(600, sig);
      }

      setActiveDemoClauseId(null);

      // ── Step 3: save redacted audit ────────────────────────────────────────
      setStep({ phase: 'saving', label: L.saving });
      setProgress(70);
      await cb.onSaveAudit().catch(() => {});  // best-effort in demo
      if (sig.aborted) return;
      await sleep(600, sig);
      cb.onNavigateSaved();
      await sleep(2500, sig);
      cb.onNavigateWorkspace();

      // ── Step 4: open export modal ─────────────────────────────────────────
      if (sig.aborted) return;
      setStep({ phase: 'exporting', label: L.exporting });
      setProgress(90);
      cb.onOpenExport();
      await sleep(2000, sig);
      cb.onCloseExport();

      // ── Done ──────────────────────────────────────────────────────────────
      if (sig.aborted) return;
      setStep({ phase: 'done', label: L.done });
      setProgress(100);
      await sleep(3500, sig);

    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      console.error('AutoPlayDemo error:', err);
    } finally {
      if (abortRef.current === ctl) {
        abortRef.current = null;
        cb.stopAudio();
        setIsRunning(false);
        setStep({ phase: 'idle' });
        setProgress(0);
        setActiveDemoClauseId(null);
      }
    }
  }, [isRunning, stop, cb]);

  return { isRunning, step, progress, activeDemoClauseId, start, stop };
}
