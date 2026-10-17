import { useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { cloudEnabled, supabase } from "./supabase";

declare const __HOMER_OWNER_EMAIL__: string;

export function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!cloudEnabled);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!ready)
    return <main className="auth-shell"><p>Opening your private H.O.M.E.R…</p></main>;
  if (!cloudEnabled || session) return children;

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <img src="/homer-icon.svg" alt="" width="64" height="64" />
        <p className="eyebrow">PRIVATE PERSONAL SPACE</p>
        <h1>Welcome home, Disha.</h1>
        <p>Enter your private password to open H.O.M.E.R.</p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!supabase) return;
            if (!__HOMER_OWNER_EMAIL__) {
              setMessage("Owner sign-in is not configured for this deployment.");
              return;
            }
            setBusy(true);
            setMessage("");
            void supabase.auth
              .signInWithPassword({ email: __HOMER_OWNER_EMAIL__, password })
              .then(({ error }) => {
                setMessage(error ? "Incorrect password or account not ready." : "Opening H.O.M.E.R…");
              })
              .finally(() => setBusy(false));
          }}
        >
          <label className="field">
            <span>Password for Disha</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          <button className="button" type="submit" disabled={busy}>
            {busy ? "Checking…" : "Unlock H.O.M.E.R"}
          </button>
        </form>
        {message && <p role="status" className="fine">{message}</p>}
      </section>
    </main>
  );
}
