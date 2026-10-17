import { useState } from "react";
import { api } from "./api";
export function GmailSetup({
  configured,
  onChange,
}: {
  configured: boolean;
  onChange: () => void;
}) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <div className="gmail-setup">
      <h3>
        {configured
          ? "Google client ready"
          : "Connect your Gmail, one step at a time"}
      </h3>
      {!configured ? (
        <>
          <p>
            HOMER needs a free Google OAuth client before Google can show its
            permission screen. Do this once in your own Google account.
          </p>
          <ol>
            <li>
              <a
                href="https://console.cloud.google.com/projectcreate"
                target="_blank"
                rel="noreferrer"
              >
                Create a Google Cloud project
              </a>{" "}
              named HOMER. No paid trial is needed.
            </li>
            <li>
              <a
                href="https://console.cloud.google.com/apis/library/gmail.googleapis.com"
                target="_blank"
                rel="noreferrer"
              >
                Enable Gmail API
              </a>{" "}
              in that project.
            </li>
            <li>
              <a
                href="https://console.cloud.google.com/auth/overview"
                target="_blank"
                rel="noreferrer"
              >
                Configure Google Auth Platform
              </a>
              : app name HOMER, your email, External audience. Keep it in
              Testing and add your Gmail address as a test user.
            </li>
            <li>
              Under Clients, create an OAuth client of type{" "}
              <strong>Desktop app</strong> and download its JSON file.
            </li>
            <li>
              <label>
                Upload that JSON directly to HOMER on this Mac
                <input
                  aria-label="Google Desktop OAuth JSON"
                  type="file"
                  accept=".json,application/json"
                  disabled={busy}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setBusy(true);
                    setError("");
                    try {
                      if (f.size > 8192)
                        throw new Error(
                          "Choose the small OAuth client JSON file, up to 8 KB.",
                        );
                      let data;
                      try {
                        data = JSON.parse(await f.text());
                      } catch {
                        throw new Error(
                          "This is not a valid Google OAuth JSON file.",
                        );
                      }
                      await api("/gmail/client", data);
                      onChange();
                    } catch (e) {
                      setError((e as Error).message);
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </label>
            </li>
          </ol>
        </>
      ) : (
        <p>
          Your JSON is saved. To finish connecting your mailbox, click{" "}
          <strong>Connect Gmail</strong> below, sign in and grant read-only access
          on Google’s screen. Uploading the JSON alone does not connect Gmail.
          Choose senders and save your import date range before syncing.
        </p>
      )}
      <p>
        The JSON is stored encrypted locally, never sent to the model. Google
        test grants may expire after seven days. Never paste a password, token
        or client secret into chat.
      </p>
      {error && <p role="alert">{error}</p>}
      {busy && <p role="status">Saving encrypted configuration…</p>}
    </div>
  );
}
