// ============================================================
//  Slack Bot — Built with Bolt for JavaScript
//  Handles: /hello slash command + message event logging
// ============================================================

const { App } = require("@slack/bolt");
require("dotenv").config();

// ── 1. Initialise the Bolt app ──────────────────────────────
const app = new App({
  token: process.env.SLACK_BOT_TOKEN,       // Bot OAuth token  (xoxb-…)
  signingSecret: process.env.SLACK_SIGNING_SECRET, // App signing secret
  socketMode: process.env.USE_SOCKET_MODE === "true", // true → Socket Mode (no public URL needed)
  appToken: process.env.SLACK_APP_TOKEN,    // Required only in Socket Mode (xapp-…)
  port: process.env.PORT || 3000,
});

// ── 2. /hello Slash Command ─────────────────────────────────
//  Slack sends a POST to your server when a user types /hello
app.command("/hello", async ({ command, ack, say, logger }) => {
  // Always acknowledge within 3 seconds to avoid a timeout error
  await ack();

  logger.info(`/hello invoked by @${command.user_name} in #${command.channel_name}`);

  await say({
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `:wave: Hello, <@${command.user_id}>! I'm alive and listening.`,
        },
      },
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: `Channel: <#${command.channel_id}> · Time: <!date^${Math.floor(
              Date.now() / 1000
            )}^{date_short_pretty} at {time}|${new Date().toISOString()}>`,
          },
        ],
      },
    ],
    text: `Hello, <@${command.user_id}>!`, // Fallback for notifications
  });
});

// ── 3. Message Event — Log every channel message ────────────
//  Requires the `message.channels` (or `message.groups`) event
//  subscription AND the `channels:history` scope.
app.message(async ({ message, logger }) => {
  // Ignore bot messages and message-changed / message-deleted sub-types
  if (message.subtype) return;

  logger.info(
    JSON.stringify({
      event: "message_received",
      user: message.user,
      channel: message.channel,
      text: message.text,
      ts: message.ts,
      timestamp: new Date(Number(message.ts) * 1000).toISOString(),
    })
  );
});

// ── 4. Optional: respond when the bot is directly mentioned ─
app.event("app_mention", async ({ event, say, logger }) => {
  logger.info(`Bot mentioned by <@${event.user}>`);
  await say(`Hi <@${event.user}>! Use */hello* to greet me :rocket:`);
});

// ── 5. Global error handler ─────────────────────────────────
app.error(async (error) => {
  console.error("Bolt global error:", error);
});

// ── 6. Start the app ────────────────────────────────────────
(async () => {
  await app.start();
  console.log(`\n⚡ Slack bot is running!`);
  console.log(`   Mode : ${process.env.USE_SOCKET_MODE === "true" ? "Socket Mode" : "HTTP / Events API"}`);
  console.log(`   Port : ${process.env.PORT || 3000}\n`);
})();
