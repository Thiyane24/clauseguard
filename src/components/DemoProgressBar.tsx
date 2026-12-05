import { Square } from 'lucide-react';
import type { DemoStep } from '../hooks/useAutoPlayDemo';
import type { ExplanationLanguage } from '../lib/types';

interface DemoProgressBarProps {
  step: DemoStep;
  progress: number;
  language: ExplanationLanguage;
  onStop: () => void;
}

const STOP_LABEL: Record<ExplanationLanguage, string> = {
  en: 'Stop Demo', ms: 'Henti Demo', zh: '停止演示', ta: 'டெமோவை நிறுத்து',
};

export function DemoProgressBar({ step, progress, language, onStop }: DemoProgressBarProps) {
  if (step.phase === 'idle') return null;

  const isDone = step.phase === 'done';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-0 left-0 right-0 z-50 border-t shadow-lg transition-colors ${
        isDone
          ? 'bg-emerald-50 border-emerald-200'
          : 'bg-slate-900 border-slate-700'
      }`}
    >
      {/* Progress track */}
      <div className="h-1 w-full bg-slate-700/30 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ease-out ${isDone ? 'bg-emerald-500' : 'bg-sky-400'}`}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
        <span className={`text-xs font-medium truncate ${isDone ? 'text-emerald-800' : 'text-slate-100'}`}>
          {step.phase === 'reading'
            ? <>
                <span className="opacity-60 mr-2">🎙</span>
                {step.label}
              </>
            : step.label
          }
        </span>

        {!isDone && (
          <button
            type="button"
            onClick={onStop}
            className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-slate-300 bg-slate-800 border border-slate-600 rounded-lg hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Square className="w-3 h-3 fill-current" />
            {STOP_LABEL[language]}
          </button>
        )}
      </div>
    </div>
  );
}
