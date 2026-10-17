import { useConversationVoice } from "./use-conversation-voice";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { primeSpeech, saveVoiceLanguage, voiceLanguage, saveVoiceEnabled, speakReply, voiceEnabled } from "./voice";
import { ToolResult } from "./intelligence";
type Data = Record<string, any>;
export function AmbientHome({
  data: d,
  busy,
  onSend,
  onNavigate,
  onPrepare,
}: {
  data: Data;
  busy: boolean;
  onSend: (s: string) => void;
  onNavigate: (s: string) => void;
  onPrepare: (job: Data) => void;
}) {
  const safeMode = new URLSearchParams(location.search).get("safe") === "1";
  const [input, setInput] = useState(""),
    [engaged, setEngaged] = useState(false),
    [voice, setVoice] = useState(voiceEnabled),
    [status, setStatus] = useState(""),
    [speaking, setSpeaking] = useState(false),
    [question, setQuestion] = useState(""),
    [answer, setAnswer] = useState("");
  const lastSpoken = useRef(""),
    sendRef = useRef(onSend),
    busyRef = useRef(busy),
    previousAssistant = useRef(""),
    alive = useRef(true);
  sendRef.current = onSend;
  busyRef.current = busy;
  // Store records are newest-first, so find() returns the latest reply.
  const latest = d.chat.find((m: Data) => m.role === "assistant");
  useEffect(() => {
    if (engaged && !busy && latest && latest.id !== previousAssistant.current)
      setAnswer(latest.text);
  }, [engaged, busy, latest?.id]);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      window.speechSynthesis?.cancel();
    };
  }, []);
  function send(text: string) {
    if (!text.trim() || busyRef.current) return;
    if (voice) primeSpeech();
    busyRef.current = true;
    setEngaged(true);
    previousAssistant.current = latest?.id || "";
    setQuestion(text.trim());
    setAnswer("");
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
      latest.id === previousAssistant.current ||
      lastSpoken.current === latest.id
    )
      return;
    lastSpoken.current = latest.id;
    setAnswer(latest.text);
    void speakReply(latest.text, {
      onStart: () => {
        setSpeaking(true);
        microphone.stop(false);
      },
      onEnd: () => setSpeaking(false),
    }).then((ok) => {
      if (!ok)
        setStatus(
          "No voice is available for this reply’s language. Text responses still work.",
        );
    });
  }, [latest?.id, busy, voice, engaged]);
  const microphone = useConversationVoice({
    disabled: busy || safeMode,
    onTranscript: setInput,
    onSend: send,
  });
  const listening = microphone.listening;
  useEffect(() => { setStatus(microphone.status); }, [microphone.status]);
  function listen() { microphone.toggle(); }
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
        H O M E R <span>PERSONAL AI · YOUR DAY, IN ONE PLACE</span>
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
        <p>A little space to think, talk, and get things done.</p>
      </div>
      {engaged && (
        <div className="ambient-response" aria-live="polite">
          {question && <small>You · {question}</small>}
          <p>{busy || !answer ? "Thinking…" : answer}</p>
          {!busy && answer && latest && (
            <ToolResult
              message={latest}
              jobs={d.job}
              onPrepare={onPrepare}
              onNavigate={onNavigate}
            />
          )}
        </div>
      )}
      <form
        className="ambient-input"
        onSubmit={(e) => {
          e.preventDefault();
          microphone.stop(false);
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
          aria-label={listening ? "Stop and send voice message" : "Start microphone"}
          disabled={safeMode || busy}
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
          "Find data annotation opportunities",
        ].map((t) => (
          <button key={t} disabled={busy} onClick={() => send(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="ambient-voice">
        <label>
          Conversation language
          <select defaultValue={voiceLanguage()} onChange={(e) => saveVoiceLanguage(e.target.value)}>
            <option value="en-IN">English</option>
            <option value="kn-IN">ಕನ್ನಡ (Kannada)</option>
          </select>
        </label>
        <button
          onClick={() => {
            const next = !voice;
            setVoice(next);
            saveVoiceEnabled(next);
            if (next) {
              primeSpeech();
              setStatus("");
              void speakReply("Hi Disha. I’ll speak my replies here.").then(
                (ok) => {
                  if (!ok)
                    setStatus(
                      "Your iPhone could not start a voice. Check Silent Mode and media volume, then try again.",
                    );
                },
              );
            } else {
              window.speechSynthesis?.cancel();
              setSpeaking(false);
            }
          }}
          aria-pressed={voice}
          disabled={safeMode}
        >
          {voice ? <Volume2 size={15} /> : <VolumeX size={15} />}Voice{" "}
          {voice ? "on" : "off"}
        </button>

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
      <p className="ambient-status" role="status">
        {status ||
          "Microphone is off until you tap it. Tap again to send when you finish speaking."}
      </p>
    </section>
  );
}
