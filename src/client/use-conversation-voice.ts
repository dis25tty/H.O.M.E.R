import { voiceLanguage } from "./voice";
import { useEffect, useRef, useState } from "react";

export function useConversationVoice({ disabled, onTranscript, onSend }: {
  disabled: boolean;
  onTranscript: (text: string) => void;
  onSend: (text: string) => void;
}) {
  const recognition = useRef<any>(null);
  const wanted = useRef(false);
  const mounted = useRef(true);
  const restartTimer = useRef<number | undefined>(undefined);
  const draft = useRef("");
  const retries = useRef(0);
  const microphoneGranted = useRef(false);
  const callbacks = useRef({ disabled, onTranscript, onSend });
  callbacks.current = { disabled, onTranscript, onSend };
  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState("");
  const supported = typeof window !== "undefined" && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  const isIOS = typeof navigator !== "undefined" && /iPad|iPhone|iPod/.test(navigator.userAgent);

  function stop(send = true) {
    wanted.current = false;
    window.clearTimeout(restartTimer.current);
    const value = draft.current.trim();
    recognition.current?.abort();
    setListening(false);
    setStatus("");
    if (send && value && !callbacks.current.disabled) {
      callbacks.current.onSend(value);
      callbacks.current.onTranscript("");
      draft.current = "";
    }
  }

  function capture() {
    if (!wanted.current || !mounted.current) return;
    const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const value = new Speech();
    const prefix = draft.current;
    recognition.current = value;
    value.lang = voiceLanguage();
    // WebKit exposes SpeechRecognition on iPhone but does not implement the
    // continuous mode reliably. Restart short recognition sessions instead.
    value.continuous = !isIOS;
    value.interimResults = !isIOS;
    value.onstart = () => {
      if (!wanted.current) { value.abort(); return; }
      setListening(true);
      setStatus("Listening. Take your time; tap the microphone again to send.");
    };
    value.onresult = (event: any) => {
      if (!wanted.current) return;
      retries.current = 0;
      const phrases = [];
      for (let i = 0; i < event.results.length; i++) phrases.push(String(event.results[i][0].transcript).trim());
      draft.current = [prefix, ...phrases].filter(Boolean).join(" ");
      callbacks.current.onTranscript(draft.current);
    };
    value.onerror = (event: any) => {
      if (!wanted.current || event.error === "aborted" || event.error === "no-speech") return;
      wanted.current = false;
      setListening(false);
      setStatus(event.error === "not-allowed" || event.error === "service-not-allowed"
        ? isIOS
          ? "Microphone or Siri speech recognition is unavailable. Allow microphone access for Safari, or tap the text field and use the iPhone keyboard microphone."
          : "Microphone permission was denied. Allow microphone access in your browser and try again. Your words are kept in the input."
        : `Microphone: ${event.error}. Your words are kept in the input; tap the microphone to retry.`);
    };
    value.onend = () => {
      if (!mounted.current || !wanted.current) return;
      if (++retries.current > 3) {
        wanted.current = false;
        setListening(false);
        setStatus("The browser keeps stopping speech recognition. Your words are kept in the input; tap the microphone to retry or send your text.");
        return;
      }
      restartTimer.current = window.setTimeout(capture, 300);
    };
    try { value.start(); }
    catch {
      wanted.current = false;
      setListening(false);
      setStatus("Microphone could not start. Your words are kept in the input; please try again.");
    }
  }

  async function toggle() {
    if (wanted.current) { stop(true); return; }
    if (disabled || !supported) {
      setStatus(supported
        ? "Wait for HOMER to finish, then try again."
        : isIOS
          ? "Apple speech recognition is unavailable in this Home Screen app. Tap the text field and use the microphone on the iPhone keyboard, or open HOMER in Safari."
          : "Voice input is not supported in this browser; typing still works.");
      return;
    }
    if (isIOS && !microphoneGranted.current && navigator.mediaDevices?.getUserMedia) {
      setStatus("Allow microphone access to speak to HOMER.");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
        microphoneGranted.current = true;
      } catch {
        setStatus("Microphone access is blocked. Allow it for Safari in iPhone Settings, or use the microphone on the iPhone keyboard.");
        return;
      }
    }
    window.speechSynthesis?.cancel();
    draft.current = "";
    retries.current = 0;
    wanted.current = true;
    setListening(true);
    capture();
  }

  useEffect(() => {
    if (disabled && wanted.current) stop(false);
  }, [disabled]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      wanted.current = false;
      window.clearTimeout(restartTimer.current);
      recognition.current?.abort();
    };
  }, []);
  return { listening, status, supported, toggle, stop };
}
