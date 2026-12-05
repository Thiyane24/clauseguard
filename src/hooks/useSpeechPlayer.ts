/**
 * useSpeechPlayer — ported from my-floodguard's proven TTS architecture.
 *
 * Priority:
 *  1. POST /api/v1/tts (Edge neural: en-US-AriaNeural / ms-MY-YasminNeural /
 *     zh-CN-XiaoxiaoNeural / ta-IN-PallaviNeural) — consistent across all devices.
 *  2. Strict language-matched window.speechSynthesis fallback — NEVER uses an
 *     unrelated English voice for Tamil/Malay/Mandarin content.
 *
 * Zero error banners: if the network call fails we fall through silently.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ExplanationLanguage } from '../lib/types';

export type SpeechState = 'idle' | 'loading' | 'playing';
export type VoiceRoute = 'neural' | 'device' | null;

export interface UseSpeechPlayerResult {
  state: SpeechState;
  route: VoiceRoute;
  play: (text: string) => Promise<void>;
  prefetch: (text: string) => void;
  stop: () => void;
}

// BCP-47 locale tags per language, ordered by preference
const SPEECH_LOCALES: Record<ExplanationLanguage, string[]> = {
  en: ['en-US', 'en-SG', 'en-MY', 'en-GB'],
  ms: ['ms-MY', 'ms', 'id-ID'],
  zh: ['zh-CN', 'zh-SG', 'zh-MY', 'zh'],
  ta: ['ta-IN', 'ta-MY', 'ta-SG', 'ta'],
};

// Allowed language-family prefixes — prevents e.g. Tamil being read in English
const LANG_PREFIXES: Record<ExplanationLanguage, string[]> = {
  en: ['en'],
  ms: ['ms', 'id'],
  zh: ['zh', 'cmn'],
  ta: ['ta'],
};

const CACHE_MAX = 20;
const blobCache = new Map<string, string>();

function cacheBlobUrl(key: string, url: string): void {
  if (blobCache.has(key)) {
    const old = blobCache.get(key)!;
    if (old !== url) URL.revokeObjectURL(old);
    blobCache.delete(key);
  } else if (blobCache.size >= CACHE_MAX) {
    const oldest = blobCache.keys().next().value;
    if (oldest) { URL.revokeObjectURL(blobCache.get(oldest)!); blobCache.delete(oldest); }
  }
  blobCache.set(key, url);
}

function findDeviceVoice(lang: ExplanationLanguage): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const normalize = (s: string) => s.toLowerCase().replace(/_/g, '-');
  const locales = SPEECH_LOCALES[lang];
  const prefixes = LANG_PREFIXES[lang];

  // 1. Exact locale match
  for (const locale of locales) {
    const v = voices.find((v) => normalize(v.lang) === locale.toLowerCase());
    if (v) return v;
  }
  // 2. Prefix match — strictly within the language family
  for (const prefix of prefixes) {
    const v = voices.find((v) => {
      const n = normalize(v.lang);
      return n === prefix || n.startsWith(`${prefix}-`);
    });
    if (v) return v;
  }
  return null; // No compatible voice — do NOT fall back to English
}

function ensureVoicesLoaded(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) { resolve(); return; }
    if (window.speechSynthesis.getVoices().length > 0) { resolve(); return; }
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    window.speechSynthesis.addEventListener('voiceschanged', finish, { once: true });
    setTimeout(finish, 1500);
  });
}

export function useSpeechPlayer(language: ExplanationLanguage): UseSpeechPlayerResult {  const [state, setState] = useState<SpeechState>('idle');
  const [route, setRoute] = useState<VoiceRoute>(null);

  const sessionRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopAudio = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const stop = useCallback(() => {
    sessionRef.current += 1;
    stopAudio();
    setState('idle');
    setRoute(null);
  }, [stopAudio]);

  // Stop everything when language changes
  useEffect(() => { stop(); }, [language, stop]);
  useEffect(() => () => { stopAudio(); }, [stopAudio]);

  const play = useCallback(async (text: string): Promise<void> => {
    // Increment session so stale callbacks from the previous invocation are ignored
    sessionRef.current += 1;
    const mySession = sessionRef.current;

    stopAudio();
    setState('loading');
    setRoute(null);

    // Truncate to match the server-side 500-char cap so the cache key aligns
    const spokenText = text.trim().slice(0, 500);
    const cacheKey = `${language}::${spokenText}`;

    // ── 1. Neural cloud TTS ────────────────────────────────────────────────
    try {
      let blobUrl = blobCache.get(cacheKey);
      if (!blobUrl) {
        const ctl = new AbortController();
        abortRef.current = ctl;

        const res = await fetch('/api/v1/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: spokenText, language }),
          signal: AbortSignal.any
            ? AbortSignal.any([ctl.signal, AbortSignal.timeout(1500)])
            : ctl.signal,
        });

        if (sessionRef.current !== mySession) return;
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const blob = await res.blob();
        if (sessionRef.current !== mySession) return;
        if (blob.size < 128) throw new Error('Empty audio payload');

        blobUrl = URL.createObjectURL(blob);
        cacheBlobUrl(cacheKey, blobUrl);
      }

      if (sessionRef.current !== mySession) return;

      const audio = new Audio(blobUrl);
      audioRef.current = audio;

      audio.onended = () => {
        if (sessionRef.current !== mySession) return;
        audioRef.current = null;
        setState('idle');
        setRoute(null);
      };
      audio.onerror = () => {
        if (sessionRef.current !== mySession) return;
        audioRef.current = null;
        setState('idle');
        setRoute(null);
      };

      await audio.play();
      if (sessionRef.current !== mySession) { audio.pause(); return; }
      setState('playing');
      setRoute('neural');
      return;

    } catch (err) {
      if (sessionRef.current !== mySession) return;
      // NotAllowedError = browser autoplay blocked — don't try speechSynthesis either
      if (err instanceof Error && err.name === 'NotAllowedError') {
        setState('idle'); setRoute(null); return;
      }
      if (err instanceof Error && err.name === 'AbortError') return;
      // Other error (network, 404, etc.) → silent fall-through to device voice
    }

    if (sessionRef.current !== mySession) return;

    // ── 2. Device SpeechSynthesis (strict language match only) ───────────
    await ensureVoicesLoaded();
    if (sessionRef.current !== mySession) return;

    const voice = findDeviceVoice(language);
    if (!voice) {
      // No compatible device voice — stay silent, no error shown
      setState('idle'); setRoute(null); return;
    }

    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = language === 'zh' || language === 'ta' ? 0.94 : 0.96;

    utterance.onend = () => {
      if (sessionRef.current !== mySession) return;
      setState('idle'); setRoute(null);
    };
    utterance.onerror = () => {
      if (sessionRef.current !== mySession) return;
      setState('idle'); setRoute(null);
    };

    synth.speak(utterance);
    if (sessionRef.current !== mySession) { synth.cancel(); return; }
    setState('playing');
    setRoute('device');

  }, [language, stopAudio]);

  /**
   * Fire-and-forget background warm-up: sends the text to /api/v1/tts now so
   * the server caches the MP3. When the user clicks Listen it hits the cache
   * and plays instantly instead of waiting 20-40 s for the Edge TTS round-trip.
   * Safe to call multiple times — in-flight deduplication is on the server.
   */
  const prefetch = useCallback((text: string): void => {
    const spoken = text.trim().slice(0, 500);
    if (!spoken || blobCache.has(`${language}::${spoken}`)) return;
    // Don't await — purely background
    fetch('/api/v1/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: spoken, language }),
      signal: AbortSignal.timeout(30_000), // prefetch can wait longer — it's background
    }).then(async (res) => {
      if (!res.ok) return;
      const blob = await res.blob();
      if (blob.size < 128) return;
      const url = URL.createObjectURL(blob);
      cacheBlobUrl(`${language}::${spoken}`, url);
    }).catch(() => { /* silent — prefetch is best-effort */ });
  }, [language]);

  return { state, route, play, prefetch, stop };
}
