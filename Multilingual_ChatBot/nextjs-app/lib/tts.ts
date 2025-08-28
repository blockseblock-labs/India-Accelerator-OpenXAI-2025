// lib/tts.ts
export function speakText(text: string, lang: string = "en-US") {
  if (!("speechSynthesis" in window)) {
    console.warn("TTS not supported in this browser.");
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;

  // Pick a matching voice if available
  const voices = window.speechSynthesis.getVoices();
  const voice =
    voices.find((v) => v.lang === lang) ||
    voices.find((v) => v.lang.startsWith(lang.split("-")[0]));
  if (voice) utterance.voice = voice;

  window.speechSynthesis.speak(utterance);
}
