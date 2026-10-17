const preferredFemaleNames = [
  "Samantha",
  "Ava",
  "Veena",
  "Karen",
  "Moira",
  "Tessa",
  "Fiona",
  "Victoria",
  "Serena",
  "Zoe",
];

// Chrome may garbage-collect an utterance that is only held by its native
// speech queue. Keep a module-level reference until playback finishes.
let activeUtterance: SpeechSynthesisUtterance | undefined;
let speechRequest = 0;
let speechPrimed = false;

export function voiceLanguage(): "en-IN" | "kn-IN" {
  try { return localStorage.getItem("homer-voice-language") === "kn-IN" ? "kn-IN" : "en-IN"; }
  catch { return "en-IN"; }
}

export function saveVoiceLanguage(language: string) {
  try { localStorage.setItem("homer-voice-language", language === "kn-IN" ? "kn-IN" : "en-IN"); }
  catch { /* Keep the browser default when storage is unavailable. */ }
  window.speechSynthesis?.cancel();
}

function chooseVoice(voices: SpeechSynthesisVoice[], language: string) {
  const matching = voices.filter((voice) => voice.lang.toLowerCase().startsWith(language.split("-")[0]));
  if (language === "kn-IN") return matching.find((voice) => voice.localService) || matching[0];
  const english = matching.filter((voice) => voice.localService);
  return preferredFemaleNames
    .map((name) => english.find((voice) => voice.name.includes(name)))
    .find(Boolean) || english[0] || matching[0] || voices[0];
}

/** iOS only permits later speech after speech synthesis is touched by a user gesture. */
export function primeSpeech() {
  const synth = window.speechSynthesis;
  if (!synth || speechPrimed) return;
  const utterance = new SpeechSynthesisUtterance("\u00a0");
  utterance.volume = 0;
  utterance.rate = 10;
  synth.speak(utterance);
  speechPrimed = true;
}

async function loadVoice(synth: SpeechSynthesis, language: string) {
  const ready = chooseVoice(synth.getVoices(), language);
  if (ready) return ready;
  return new Promise<SpeechSynthesisVoice | undefined>((resolve) => {
    const finish = () => {
      synth.removeEventListener("voiceschanged", finish);
      resolve(chooseVoice(synth.getVoices(), language));
    };
    synth.addEventListener("voiceschanged", finish, { once: true });
    window.setTimeout(finish, 800);
  });
}

export function voiceEnabled() {
  try {
    return localStorage.getItem("homer-local-voice") !== "off";
  } catch {
    return true;
  }
}

export function saveVoiceEnabled(enabled: boolean) {
  try {
    localStorage.setItem("homer-local-voice", enabled ? "on" : "off");
  } catch {
    /* The session setting still works when storage is unavailable. */
  }
}

export async function speakReply(
  text: string,
  events: { onStart?: () => void; onEnd?: () => void } = {},
) {
  const synth = window.speechSynthesis;
  if (!synth) return false;
  const language = /[\u0C80-\u0CFF]/.test(text) ? "kn-IN" : "en-IN";
  const voice = await loadVoice(synth, language);
  const request = ++speechRequest;
  // Chromium can leave the native macOS speech queue in a speaking/pending
  // state after an utterance. Cancelling and yielding briefly lets that queue
  // settle before a later conversational reply is enqueued.
  synth.cancel();
  activeUtterance = undefined;
  await new Promise((resolve) => window.setTimeout(resolve, 75));
  if (request !== speechRequest) return false;
  synth.resume();
  const utterance = new SpeechSynthesisUtterance(text.slice(0, 2400));
  activeUtterance = utterance;
  if (voice) utterance.voice = voice;
  utterance.lang = language;
  utterance.rate = 0.96;
  utterance.pitch = 1.06;
  return new Promise<boolean>((resolve) => {
    let started = false,
      settled = false;
    const settle = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };
    utterance.onstart = () => {
      started = true;
      events.onStart?.();
      settle(true);
    };
    const finish = () => {
      if (activeUtterance === utterance) activeUtterance = undefined;
      events.onEnd?.();
      settle(started);
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    synth.speak(utterance);
    window.setTimeout(() => settle(started), 2000);
  });
}
