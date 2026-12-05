export function getSupportedVoice(langTag: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  const exact = voices.find((v) => v.lang.toLowerCase() === langTag.toLowerCase());
  if (exact) return exact;
  const prefix = langTag.split('-')[0].toLowerCase();
  const partial = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  return partial || voices[0] || null;
}

export function speakText(
  text: string,
  langTag: string,
  onEnd?: () => void,
): { stop: () => void; error?: string } {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { stop: () => {}, error: 'Speech synthesis not supported on this device.' };
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langTag;
  const voice = getSupportedVoice(langTag);
  if (voice) {
    utterance.voice = voice;
  } else if (langTag.startsWith('ta')) {
    return {
      stop: () => synth.cancel(),
      error: 'No Tamil voice installed on this device. Showing text instead.',
    };
  }

  utterance.onend = () => {
    if (onEnd) onEnd();
  };
  utterance.onerror = () => {
    if (onEnd) onEnd();
  };

  synth.speak(utterance);

  return {
    stop: () => {
      synth.cancel();
      if (onEnd) onEnd();
    },
  };
}
