# Slack Bot — Bolt for JavaScript

A minimal Slack bot that responds to the `/hello` slash command and logs every channel message it sees.

---

## Project Structure

```
slack-bot/
├── bot.js          ← Main bot logic
├── package.json
├── .env.example    ← Copy to .env and fill in your credentials
└── README.md
```

---

## Step 1 — Create Your Slack App

1. Go to **https://api.slack.com/apps** → **Create New App** → *From scratch*.
2. Give it a name (e.g. `MyBot`) and pick your workspace.

### OAuth Scopes (Bot Token)
*OAuth & Permissions → Scopes → Bot Token Scopes* — add:

| Scope | Purpose |
|---|---|
| `chat:write` | Post messages |
| `channels:history` | Read public-channel messages |
| `commands` | Respond to slash commands |
| `app_mentions:read` | React when tagged |

### Slash Command
*Slash Commands → Create New Command*:
- Command: `/hello`
- Request URL: `https://<your-ngrok-url>/slack/events` *(or leave blank for Socket Mode)*
- Short description: `Say hello to the bot`

### Events API
*Event Subscriptions → Enable Events → Subscribe to Bot Events*:
- `message.channels`
- `app_mention`

### Socket Mode *(recommended for local dev — no public URL needed)*
*Socket Mode → Enable Socket Mode*  
Then go to **Basic Information → App-Level Tokens → Generate Token**  
Scope required: `connections:write`  
Save the `xapp-…` token as `SLACK_APP_TOKEN`.

3. **Install the app** to your workspace (*OAuth & Permissions → Install to Workspace*).
4. Copy the **Bot User OAuth Token** (`xoxb-…`) and the **Signing Secret** (*Basic Information*).

---

## Step 2 — Local Setup

```bash
# 1. Clone / enter your project folder
cd slack-bot

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Open .env and fill in SLACK_BOT_TOKEN, SLACK_SIGNING_SECRET, SLACK_APP_TOKEN

# 4. Run the bot
node bot.js
```

You should see:
```
⚡ Slack bot is running!
   Mode : Socket Mode
   Port : 3000
```

---

## Step 3 — Test It

| Action | Expected result |
|---|---|
| Type `/hello` in any channel the bot is in | Bot replies with a greeting block |
| Post any message in a channel | Terminal logs the message as JSON |
| `@mention` the bot | Bot replies with usage hint |

---

## Using HTTP Mode (Events API with a Public URL)

If you prefer HTTP mode over Socket Mode:

1. Set `USE_SOCKET_MODE=false` in `.env`.
2. Use **ngrok** to expose your local server:
   ```bash
   ngrok http 3000
   ```
3. Copy the `https://…ngrok.io` URL and paste it into  
   *Event Subscriptions → Request URL*: `https://<ngrok-url>/slack/events`  
   *Slash Commands → Request URL*: same URL.

---

## Environment Variables

| Variable | Where to find it |
|---|---|
| `SLACK_BOT_TOKEN` | OAuth & Permissions → Bot Token (`xoxb-…`) |
| `SLACK_SIGNING_SECRET` | Basic Information → App Credentials |
| `SLACK_APP_TOKEN` | Basic Information → App-Level Tokens (`xapp-…`) |
| `USE_SOCKET_MODE` | `true` for Socket Mode, `false` for HTTP |
| `PORT` | Default `3000` |

---

## Key Concepts

- **`app.command("/hello", …)`** — handles slash commands; always call `ack()` first.
- **`app.message(…)`** — fires on every message in channels the bot belongs to.
- **`app.event("app_mention", …)`** — fires when someone `@mentions` the bot.
- **`say()`** — posts a reply in the same channel/thread.

---

## References

- [Bolt for JavaScript Docs](https://slack.dev/bolt-js/tutorial/getting-started)
- [Slack Events API](https://api.slack.com/apis/connections/events-api)
- [Block Kit Builder](https://app.slack.com/block-kit-builder) — design rich message layouts
