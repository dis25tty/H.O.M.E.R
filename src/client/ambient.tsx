import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ArrowUpRight,
} from "lucide-react";
import { saveVoiceEnabled, speakReply, voiceEnabled } from "./voice";
type Data = Record<string, any>;
export function AmbientHome({
  data: d,
  busy,
  onSend,
  onNavigate,
}: {
  data: Data;
  busy: boolean;
  onSend: (s: string) => void;
  onNavigate: (s: string) => void;
}) {
  const safeMode = new URLSearchParams(location.search).get("safe") === "1";
  const [input, setInput] = useState(""),
    [engaged, setEngaged] = useState(false),
    [listening, setListening] = useState(false),
    [voice, setVoice] = useState(voiceEnabled),
    [status, setStatus] = useState(""),
    [speechState, setSpeechState] = useState("unchecked"),
    [wake, setWake] = useState(false),
    [speaking, setSpeaking] = useState(false);
  const recognition = useRef<any>(null),
    lastSpoken = useRef(""),
    sendRef = useRef(onSend),
    busyRef = useRef(busy),
    wakeRef = useRef(wake),
    alive = useRef(true);
  sendRef.current = onSend;
  busyRef.current = busy;
  wakeRef.current = wake;
  const latest = d.chat.findLast((m: Data) => m.role === "assistant");
  const Speech = () =>
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition;
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      recognition.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);
  function send(text: string) {
    if (!text.trim() || busyRef.current) return;
    busyRef.current = true;
    setEngaged(true);
    setInput("");
    sendRef.current(
      text.replace(/^hey\s+(?:homer|home)\b[ ,.!:]*/i, "") || "Hello, HOMER",
    );
  }
  useEffect(() => {
    if (
      !voice ||
      !engaged ||
      busy ||
      !latest ||
      lastSpoken.current === latest.id
    )
      return;
    lastSpoken.current = latest.id;
    void speakReply(latest.text, {
      onStart: () => {
        setSpeaking(true);
        recognition.current?.abort();
      },
      onEnd: () => setSpeaking(false),
    }).then((ok) => {
      if (!ok)
        setStatus(
          "No local English voice is available. Text responses still work.",
        );
    });
  }, [latest?.id, busy, voice, engaged]);
  async function checkSpeech() {
    if (safeMode) return "unsupported";
    const S = Speech();
    let value = "unsupported";
    try {
      if (S?.available)
        value = await S.available({ langs: ["en-US"], processLocally: true });
    } catch {
      /* Text remains available. */
    }
    if (alive.current) setSpeechState(value);
    return value;
  }
  async function listen() {
    if (listening) {
      recognition.current?.abort();
      setListening(false);
      return;
    }
    if (safeMode) {
      setStatus("Recovery mode uses text only.");
      return;
    }
    const available =
      speechState === "unchecked" ? await checkSpeech() : speechState;
    if (available !== "available") {
      setStatus(
        "On-device recognition is unavailable here. Install the English pack if offered, or type to HOMER. No audio is sent to a cloud service.",
      );
      return;
    }
    try {
      const S = Speech(),
        r = new S();
      if (!("processLocally" in r))
        throw new Error(
          "This browser cannot guarantee local speech recognition.",
        );
      r.processLocally = true;
      r.lang = "en-US";
      r.continuous = true;
      r.interimResults = true;
      recognition.current = r;
      r.onstart = () => {
        setListening(true);
        setStatus(
          wakeRef.current
            ? "Listening locally for “Hey HOMER” while this page is open."
            : "Listening locally. Say your message.",
        );
      };
      r.onresult = (e: any) => {
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript.trim();
          if (!e.results[i].isFinal) {
            if (!wakeRef.current) setInput(t);
            continue;
          }
          if (busyRef.current) continue;
          if (wakeRef.current && !/^hey\s+(?:homer|home)\b/i.test(t)) continue;
          send(t);
          if (!wakeRef.current) r.stop();
        }
      };
      r.onerror = (e: any) => {
        if (e.error !== "aborted")
          setStatus("Microphone: " + e.error + ". You can still type.");
      };
      r.onend = () => {
        if (alive.current) {
          setListening(false);
          setStatus(
            "Microphone is off. Press it again to start another local listening session.",
          );
        }
      };
      r.start();
    } catch (e) {
      setStatus((e as Error).message);
      setListening(false);
    }
  }
  return (
    <section
      className={
        "ambient-home " +
        (safeMode ? "recovery-mode " : "") +
        (busy
          ? "thinking "
          : listening
            ? "listening "
            : speaking
              ? "speaking "
              : "")
      }
    >
      <div className="ambient-overline">
        H O M E R <span>PERSONAL AI · ON YOUR MAC</span>
      </div>
      <div
        className="living-orb"
        aria-label={
          busy
            ? "HOMER is thinking"
            : listening
              ? "HOMER is listening"
              : speaking
                ? "HOMER is speaking"
                : "HOMER is ready"
        }
        role="img"
      >
        <div className="orb-halo" />
        <div className="orb-body">
          <i />
          <i />
          <i />
          <b />
        </div>
        <div className="orb-ring" />
        <div className="orb-ring second" />
      </div>
      <div className="ambient-greeting">
        <h1>
          {busy
            ? "Thinking with you."
            : listening
              ? "I’m listening."
              : `Hello, ${d.profile.name}.`}
        </h1>
        <p>
          {d.profile.ollama
            ? "A little space to think, talk, and get things done."
            : "Local AI is switched off. Enable it in Settings to talk freely."}
        </p>
      </div>
      {engaged && latest && !busy && (
        <div className="ambient-response" aria-live="polite">
          <p>{latest.text}</p>
          <button onClick={() => onNavigate("Chat")}>
            Open conversation & actions <ArrowUpRight size={13} />
          </button>
        </div>
      )}
      <form
        className="ambient-input"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          aria-label="Ask HOMER"
          placeholder="Hey HOMER, what’s my update today?"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="button"
          className={listening ? "active" : ""}
          aria-label={listening ? "Stop microphone" : "Start local microphone"}
          disabled={safeMode}
          onClick={() => void listen()}
        >
          {listening ? <MicOff size={19} /> : <Mic size={19} />}
        </button>
        <button aria-label="Send command" disabled={busy || !input.trim()}>
          <ArrowUp size={20} />
        </button>
      </form>
      <div className="ambient-suggestions">
        {[
          "What’s my update today?",
          "I’m home",
          "Find recent backend jobs",
        ].map((t) => (
          <button key={t} disabled={busy} onClick={() => send(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="ambient-voice">
        <button
          onClick={() => {
            const next = !voice;
            setVoice(next);
            saveVoiceEnabled(next);
            if (voice) {
              window.speechSynthesis?.cancel();
              setSpeaking(false);
            }
          }}
          aria-pressed={voice}
          disabled={safeMode}
        >
          {voice ? <Volume2 size={15} /> : <VolumeX size={15} />}Female voice{" "}
          {voice ? "on" : "off"}
        </button>
        <label>
          <input
            type="checkbox"
            checked={wake}
            disabled={listening || safeMode}
            onChange={(e) => setWake(e.target.checked)}
          />
          “Hey HOMER” mode
        </label>
        <button onClick={() => onNavigate("Settings")}>Connect Gmail</button>
      </div>
      {safeMode ? (
        <p className="ambient-status">
          Recovery mode · static graphics and text chat.{" "}
          <a href="/#Today">Open normal home</a>
        </p>
      ) : (
        <a className="ambient-status" href="/?safe=1#Today">
          Use lightweight recovery mode
        </a>
      )}
      {!safeMode && speechState === "unchecked" && (
        <button className="button secondary" onClick={() => void checkSpeech()}>
          Check local voice support
        </button>
      )}
      {["downloadable", "downloading"].includes(speechState) && (
        <button
          className="button secondary"
          onClick={async () => {
            setStatus("Downloading the browser’s English speech pack…");
            try {
              const ok = await Speech().install({
                langs: ["en-US"],
                processLocally: true,
              });
              setSpeechState(ok ? "available" : "unsupported");
              setStatus(
                ok
                  ? "Local speech is ready. Press the microphone."
                  : "Speech pack installation failed.",
              );
            } catch {
              setStatus(
                "Speech pack installation is unavailable in this browser.",
              );
            }
          }}
        >
          Install local English speech pack
        </button>
      )}
      <p className="ambient-status" role="status">
        {status ||
          (speechState === "unsupported"
            ? "Text is ready. This browser does not expose on-device speech recognition."
            : "Microphone is off until you enable it. Voice requires a supported browser and local speech pack.")}
      </p>
    </section>
  );
}
