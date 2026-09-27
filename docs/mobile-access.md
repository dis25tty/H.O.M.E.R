# Private mobile access

HOMER's mobile deployment keeps the Express server, SQLite database, Ollama model, Gmail credentials, resume files, journal and money records on the Mac. Tailscale Serve gives devices in the same private tailnet an authenticated HTTPS route to the loopback-only server.

## Install and connect Tailscale

1. Install the recommended standalone Tailscale app on the Mac from <https://tailscale.com/download/mac> and sign in.
2. Install Tailscale from the iOS App Store or Google Play on the phone and sign in to the same account.
3. On the Mac, confirm the connection with `tailscale status`.
4. Keep HOMER running at `http://127.0.0.1:4317`.

## Create the private HTTPS route

Run on the Mac:

```sh
tailscale serve --bg 4317
tailscale serve status
```

The status output gives an address similar to `https://your-mac.your-tailnet.ts.net`. This address is private to the tailnet; do not enable Tailscale Funnel.

Add the exact origin to the private `.env` file, without a trailing slash or path:

```text
HOMER_PRIVATE_ORIGIN=https://your-mac.your-tailnet.ts.net
```

Rebuild and restart HOMER. Local Mac access remains `http://127.0.0.1:4317`; mobile access uses the Tailscale HTTPS address.

## Install HOMER on the phone

Open the private HTTPS address while Tailscale is connected.

- iPhone/iPad: Safari → Share → Add to Home Screen.
- Android: Chrome → menu → Install app or Add to Home screen.

The installed icon opens HOMER in a standalone mobile window. Microphone and speech support depend on the phone browser and installed system voices. Grant microphone access only when you want voice input.

## Gmail

Complete Gmail OAuth on the Mac using the existing Desktop app client. The phone reads HOMER's locally synced records through the private connection. Do not upload the OAuth JSON or reconnect Gmail from the phone.

## Turn access off

```sh
tailscale serve --https=443 off
```

Then remove `HOMER_PRIVATE_ORIGIN` from `.env` and restart HOMER.
