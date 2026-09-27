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

function chooseVoice(voices: SpeechSynthesisVoice[]) {
  const english = voices.filter(
    (voice) => voice.localService && voice.lang.startsWith("en"),
  );
  return (
    preferredFemaleNames
      .map((name) => english.find((voice) => voice.name.includes(name)))
      .find(Boolean) || english[0]
  );
}

async function loadVoice(synth: SpeechSynthesis) {
  const ready = chooseVoice(synth.getVoices());
  if (ready) return ready;
  return new Promise<SpeechSynthesisVoice | undefined>((resolve) => {
    const finish = () => resolve(chooseVoice(synth.getVoices()));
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
  const voice = await loadVoice(synth);
  if (!voice) return false;
  synth.cancel();
  synth.resume();
  const utterance = new SpeechSynthesisUtterance(text.slice(0, 2400));
  utterance.voice = voice;
  utterance.rate = 0.96;
  utterance.pitch = 1.06;
  utterance.onstart = () => events.onStart?.();
  utterance.onend = () => events.onEnd?.();
  utterance.onerror = () => events.onEnd?.();
  synth.speak(utterance);
  return true;
}
