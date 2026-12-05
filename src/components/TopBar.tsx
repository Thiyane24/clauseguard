import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { ChevronDown, Clapperboard, FlaskConical, Globe, LogOut, Square, User as UserIcon } from 'lucide-react';
import { t } from '../lib/i18n';
import type { ExplanationLanguage } from '../lib/types';

export type ActiveSection = 'workspace' | 'scanner' | 'saved';

export const LANGUAGE_OPTIONS: Array<{
  id: ExplanationLanguage;
  label: string;
}> = [
  { id: 'en', label: 'English' },
  { id: 'ms', label: 'Bahasa Melayu' },
  { id: 'zh', label: '中文' },
  { id: 'ta', label: 'தமிழ்' },
];

interface TopBarProps {
  activeSection: ActiveSection;
  onNavigate: (section: ActiveSection) => void;
  onOpenExport: () => void;
  user: User;
  authLoading: boolean;
  onSignOut: () => void;
  demoMode: boolean;
  onToggleDemoMode: () => void;
  language: ExplanationLanguage;
  onLanguageChange: (lang: ExplanationLanguage) => void;
  autoPlayRunning?: boolean;
  onAutoPlay?: () => void;
}

function getInitials(user: User): string {
  if (user.isAnonymous) return 'GR';
  const name = user.displayName || user.email || 'CG';
  const parts = name.trim().split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function TopBar({
  activeSection,
  onNavigate,
  onOpenExport,
  user,
  authLoading,
  onSignOut,
  demoMode,
  onToggleDemoMode,
  language,
  onLanguageChange,
  autoPlayRunning = false,
  onAutoPlay,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayLabel = user.isAnonymous
    ? t(language, 'guestSession')
    : user.displayName || user.email || 'Workspace User';

  const secondaryLabel = user.isAnonymous
    ? 'Anonymous Reviewer'
    : user.email || 'Authenticated Account';

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('workspace')}
          className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded"
        >
          ClauseGuard
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-slate-900 ${
              activeSection === 'workspace'
                ? 'text-slate-900 font-semibold underline underline-offset-8 decoration-2 decoration-slate-900'
                : ''
            }`}
          >
            {t(language, 'auditWorkspace')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-slate-900 ${
              activeSection === 'scanner'
                ? 'text-slate-900 font-semibold underline underline-offset-8 decoration-2 decoration-slate-900'
                : ''
            }`}
          >
            {t(language, 'photoScan')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('saved')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-slate-900 ${
              activeSection === 'saved'
                ? 'text-slate-900 font-semibold underline underline-offset-8 decoration-2 decoration-slate-900'
                : ''
            }`}
          >
            {t(language, 'savedAudits')}
          </button>
          <button
            type="button"
            onClick={onOpenExport}
            className="py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-slate-900"
          >
            {t(language, 'exportReport')}
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {/* Auto-Play Demo button */}
          {onAutoPlay && (
            <button
              type="button"
              onClick={onAutoPlay}
              aria-pressed={autoPlayRunning}
              title="Auto-Play Demo: guided hands-free walkthrough of the full workflow"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                autoPlayRunning
                  ? 'text-white bg-sky-600 border-sky-600 hover:bg-sky-700'
                  : 'text-slate-700 bg-white border-slate-300 hover:bg-slate-50'
              }`}
            >
              {autoPlayRunning ? (
                <><Square className="w-3 h-3 fill-current" />Stop Demo</>
              ) : (
                <><Clapperboard className="w-3.5 h-3.5" />Auto-Play Demo</>
              )}
            </button>
          )}

          {/* Demo Mode toggle */}
          <button
            type="button"
            onClick={onToggleDemoMode}
            aria-pressed={demoMode}
            title="Load a pre-audited 6-clause Malaysian tenancy contract without any network call"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              demoMode
                ? 'text-emerald-800 bg-emerald-50 border-emerald-300'
                : 'text-slate-600 bg-white border-slate-300 hover:bg-slate-50'
            }`}
          >
            <FlaskConical className={`w-3.5 h-3.5 ${demoMode ? 'text-emerald-700' : 'text-slate-400'}`} />
            {t(language, 'demoMode')}
            <span
              aria-hidden="true"
              className={`w-7 h-4 rounded-full relative transition-colors ${
                demoMode ? 'bg-emerald-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all ${
                  demoMode ? 'left-3.5' : 'left-0.5'
                }`}
              />
            </span>
          </button>

          {/* Explanation language selector: passed to local Gemini Nano prompts and backend API calls */}
          <div
            role="group"
            aria-label={t(language, 'explanationLanguage')}
            className="inline-flex flex-wrap items-center gap-0.5 p-0.5 bg-slate-100 border border-slate-200 rounded-lg"
          >
            <Globe className="w-3.5 h-3.5 text-slate-500 mx-1 shrink-0" />
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onLanguageChange(opt.id)}
                aria-pressed={language === opt.id}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  language === opt.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="inline-flex items-center gap-2.5 pl-2 pr-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={displayLabel}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-md object-cover border border-slate-200"
              />
            ) : (
              <span className="w-6 h-6 rounded-md bg-slate-900 text-white text-[11px] font-semibold flex items-center justify-center">
                {getInitials(user)}
              </span>
            )}
            <span className="max-w-[140px] truncate">{displayLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-sm py-2 z-40"
            >
              <div className="px-4 py-2.5 border-b border-slate-100 space-y-0.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 truncate">
                  <UserIcon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="truncate">{displayLabel}</span>
                </div>
                <p className="text-[11px] text-slate-500 truncate pl-5">
                  {secondaryLabel}
                </p>
              </div>

              <button
                type="button"
                role="menuitem"
                disabled={authLoading}
                onClick={() => {
                  setMenuOpen(false);
                  onSignOut();
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-red-800 hover:bg-red-50 flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t(language, 'signOut')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
