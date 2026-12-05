/**
 * Speech layer: on-device (window.speechSynthesis) first, then cloud Edge TTS,
 * then silent speechSynthesis fallback with any available voice.
 *
 * Priority:
 *  1. window.speechSynthesis with an exact BCP-47 or same-family voice.
 *     We NEVER use a cross-language voice for ms/ta/zh — it sounds wrong.
 *  2. POST /api/v1/tts → Edge neural TTS → plays via HTML5 Audio.
 *  3. If the cloud call fails (offline / 404 / network) → silent fallback to
 *     window.speechSynthesis with whatever voice is available, NO error shown.
 *
 * The UI shows a small "Cloud Voice" badge when path 2 is taken.
 */

export type VoiceRoute = 'on-device' | 'cloud' | 'silent-fallback';

export interface SpeakResult {
  stop: () => void;
  route: VoiceRoute;
  /** Set only when ALL three paths failed (extremely unlikely). */
  error?: string;
}

// ─── Browser voice helpers ────────────────────────────────────────────────────

export function getSupportedVoice(langTag: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const normalize = (s: string) => s.toLowerCase().replace(/_/g, '-');
  const target = normalize(langTag);
  const prefix = target.split('-')[0];

  const matches = voices.filter((v) => {
    const lang = normalize(v.lang);
    return lang === target || lang.startsWith(`${prefix}-`);
  });
  if (matches.length === 0) return null;

  // Prefer higher-quality natural/online voices (Edge exposes these)
  return (
    matches.find((v) => /natural|online/i.test(v.name) || v.localService === false) ??
    matches[0]
  );
}

export function ensureVoicesLoaded(timeoutMs = 1500): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    const synth = window.speechSynthesis;
    if (synth.getVoices().length > 0) { resolve(); return; }
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    synth.addEventListener('voiceschanged', finish, { once: true });
    setTimeout(finish, timeoutMs);
  });
}

// Track the single playing cloud audio element so stopSpeech() can halt it.
let currentCloudAudio: HTMLAudioElement | null = null;

export function stopSpeech(): void {
  if (typeof window === 'undefined') return;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (currentCloudAudio) {
    currentCloudAudio.pause();
    currentCloudAudio.src = '';
    currentCloudAudio = null;
  }
}

// ─── Cloud TTS (Edge neural) ──────────────────────────────────────────────────

// Map language tag → key the backend /api/v1/tts expects
const CLOUD_LANG_KEY: Record<string, string> = {
  en: 'en', 'en-us': 'en-us', 'en-gb': 'en-gb', 'en-sg': 'en-sg', 'en-my': 'en',
  ms: 'ms', 'ms-my': 'ms-my',
  zh: 'zh', 'zh-cn': 'zh-cn', 'zh-tw': 'zh-tw',
  ta: 'ta', 'ta-in': 'ta-in', 'ta-my': 'ta-my',
};

function cloudLangKey(langTag: string): string {
  const k = langTag.toLowerCase().replace(/_/g, '-');
  return CLOUD_LANG_KEY[k] ?? k.split('-')[0];
}

async function speakViaCloud(
  text: string,
  langTag: string,
  onEnd?: () => void,
): Promise<SpeakResult | null> {
  try {
    const res = await fetch('/api/v1/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language: cloudLangKey(langTag) }),
      signal: AbortSignal.timeout(30_000),
    });

    if (!res.ok) {
      // Non-200: let caller fall through to silent fallback
      return null;
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    currentCloudAudio = audio;

    const cleanup = () => {
      URL.revokeObjectURL(url);
      if (currentCloudAudio === audio) currentCloudAudio = null;
      onEnd?.();
    };
    audio.addEventListener('ended', cleanup, { once: true });
    audio.addEventListener('error', cleanup, { once: true });

    await audio.play();

    return {
      route: 'cloud',
      stop: () => {
        audio.pause();
        audio.src = '';
        URL.revokeObjectURL(url);
        if (currentCloudAudio === audio) currentCloudAudio = null;
        onEnd?.();
      },
    };
  } catch {
    // Network error, timeout, autoplay blocked etc. → silent fallback
    return null;
  }
}

// ─── Silent browser fallback (any available voice, correct lang if possible) ──

function speakViaBrowserAny(
  text: string,
  langTag: string,
  onEnd?: () => void,
): SpeakResult {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { stop: () => {}, route: 'silent-fallback', error: 'No speech synthesis available.' };
  }
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langTag;
  // Use whatever voice is available — if the right language pack isn't installed
  // this will read in the default voice silently (user asked for silent fallback).
  const voice = getSupportedVoice(langTag) ?? synth.getVoices()[0] ?? null;
  if (voice) utterance.voice = voice;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  synth.speak(utterance);
  return {
    route: 'silent-fallback',
    stop: () => { synth.cancel(); onEnd?.(); },
  };
}

// ─── Main speak entry-point ───────────────────────────────────────────────────

/**
 * Speak `text` in `langTag`.
 *
 * 1. On-device browser voice (exact BCP-47 or same-language family) → instant.
 * 2. Cloud Edge TTS via /api/v1/tts → neural quality for ms/ta/zh.
 * 3. Silent browser fallback with any voice — no error banner shown.
 *
 * The `_legacyMsg` param is kept for call-site compatibility but is never used.
 */
export async function speakText(
  text: string,
  langTag: string,
  _legacyMsg: string,
  onEnd?: () => void,
): Promise<SpeakResult> {
  stopSpeech();

  if (typeof window === 'undefined') {
    return { stop: () => {}, route: 'silent-fallback', error: 'No browser environment.' };
  }

  // ── 1. On-device ──
  if ('speechSynthesis' in window) {
    await ensureVoicesLoaded();
    const voice = getSupportedVoice(langTag);
    if (voice) {
      const synth = window.speechSynthesis;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langTag;
      utterance.voice = voice;
      utterance.onend = () => onEnd?.();
      utterance.onerror = () => onEnd?.();
      synth.speak(utterance);
      return {
        route: 'on-device',
        stop: () => { synth.cancel(); onEnd?.(); },
      };
    }
  }

  // ── 2. Cloud Edge TTS ──
  const cloudResult = await speakViaCloud(text, langTag, onEnd);
  if (cloudResult) return cloudResult;

  // ── 3. Silent browser fallback ──
  return speakViaBrowserAny(text, langTag, onEnd);
}
