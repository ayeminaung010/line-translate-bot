# LINE Translate Bot 🌏

A free, open-source LINE bot that translates every message you send it. Powered by **Google Gemini 3.5 Flash-Lite** on Gemini's **free tier**, so you need no paid translation API and no credit card.

**Get your own bot:** this isn't a shared bot you join. You deploy your own copy in about 10 minutes, with your own LINE channel and your own free Gemini key.

```
You:  こんにちは、元気ですか？
Bot:  Hello, how are you?
```

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/ayeminaung010/line-translate-bot&root-directory=apps/server&env=LINE_CHANNEL_ACCESS_TOKEN,LINE_CHANNEL_SECRET,GEMINI_API_KEY)

---

## Your keys stay yours

Every person runs their **own copy** of this bot:

- Your API keys live only in **your own** Vercel project, as environment variables.
- Nobody else (including the author of this repo) ever sees them. There's no shared server and no database.
- Your Gemini free quota is yours alone, so other people's usage can't use it up.
- Never send API keys in a LINE chat or commit them to git.

---

## What you need (all free)

| What | Where to get it |
|------|-----------------|
| A LINE account | The LINE app |
| A LINE Messaging API channel | [LINE Developers Console](https://developers.line.biz/console/) |
| A Gemini API key | [Google AI Studio](https://aistudio.google.com/apikey) |
| A place to host the bot | [Vercel](https://vercel.com) (free Hobby plan) |

---

## Setup in 4 steps (about 10 minutes)

### Step 1: Get a free Gemini API key

1. Open [Google AI Studio → API keys](https://aistudio.google.com/apikey) and sign in with a Google account.
2. Click **Create API key**.
3. Copy the key (it starts with `AIza...`). This is your `GEMINI_API_KEY`.

> The free tier has per-minute and per-day request limits. When they run out, the bot replies *"Daily translation limit reached"* until the quota resets.

### Step 2: Create a LINE bot channel

1. Go to the [LINE Developers Console](https://developers.line.biz/console/) and log in.
2. Create a **Provider** (any name), then create a **Messaging API** channel.
3. Copy two values:
   - **Basic settings** tab → **Channel secret**. This is your `LINE_CHANNEL_SECRET`.
   - **Messaging API** tab → **Channel access token (long-lived)** → **Issue**. This is your `LINE_CHANNEL_ACCESS_TOKEN`.
4. On the **Messaging API** tab, open **LINE Official Account features** and turn **Auto-reply messages** off. Otherwise LINE sends its own canned reply next to the translation.

### Step 3: Deploy the bot

**Option A: One click (easiest)**

1. Click the **Deploy with Vercel** button above. Vercel copies this repo into **your** GitHub account and deploys it there.
2. Paste in your three values: `LINE_CHANNEL_ACCESS_TOKEN`, `LINE_CHANNEL_SECRET` and `GEMINI_API_KEY`.
3. Click **Deploy**. When it finishes, copy your site URL, such as `https://your-bot.vercel.app`.

**Option B: Manual**

1. Fork this repo on GitHub.
2. In Vercel, click **Add New → Project** and import your fork.
3. Set **Root Directory** to `apps/server`.
4. Add the three environment variables and click **Deploy**.

### Step 4: Connect LINE to your bot

1. Back on the LINE channel's **Messaging API** tab, set **Webhook URL** to:
   ```
   https://your-bot.vercel.app/line-webhook
   ```
2. Click **Verify**. It should say **Success**.
3. Turn **Use webhook** on.
4. Scan the channel's QR code with the LINE app, add the bot as a friend and send it a message. 🎉

---

## Settings

Set these as environment variables (in Vercel: **Project → Settings → Environment Variables**, then redeploy).

| Variable | Required | Default | What it does |
|----------|----------|---------|--------------|
| `LINE_CHANNEL_ACCESS_TOKEN` | ✅ | – | Lets the bot send replies |
| `LINE_CHANNEL_SECRET` | ✅ | – | Checks that requests really come from LINE |
| `GEMINI_API_KEY` | ✅ | – | Your free Gemini key |
| `TRANSLATE_TARGET_LANGUAGE_NAME` | | `English` | Language to translate into, such as `Japanese`, `Thai` or `Burmese` |
| `GEMINI_MODEL` | | `gemini-3.5-flash-lite` | Any Gemini model ID |

---

## Run it on your computer (for developers)

Requires [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/ayeminaung010/line-translate-bot.git
```

```bash
cd line-translate-bot && npm install
```

```bash
cp apps/server/.env.example apps/server/.env.local
```

Fill in your keys in `apps/server/.env.local`, then start the bot:

```bash
npm run dev:server
```

The bot runs at `http://localhost:3000`. LINE can't reach `localhost`, so expose it with a tunnel such as [ngrok](https://ngrok.com):

```bash
ngrok http 3000
```

Then set the LINE webhook URL to `https://<your-ngrok-id>.ngrok-free.app/line-webhook`.

---

## How it works

```
LINE app → LINE platform → POST /line-webhook → check signature → Gemini 3.5 Flash-Lite → reply in LINE
```

All bot logic lives in one file: [`apps/server/src/app/line-webhook/route.ts`](apps/server/src/app/line-webhook/route.ts).

For more detail, see [DOCUMENTATION.md](DOCUMENTATION.md) and [API_DOCS.md](API_DOCS.md).

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| **Verify** in LINE fails | Check that the URL ends in `/line-webhook` and the deploy finished. |
| Bot doesn't reply | Make sure **Use webhook** is on. Check the logs in Vercel (**Project → Logs**). |
| "Invalid signature" in the logs | `LINE_CHANNEL_SECRET` is wrong. Copy it again from **Basic settings**. |
| "Translation service is currently unavailable" | `GEMINI_API_KEY` is missing. Add it and redeploy. |
| "Daily translation limit reached" | The free Gemini quota ran out. Wait for it to reset, or use another key. |
| Bot sends two replies | Turn off **Auto-reply messages** (Step 2.4). |

---

## Contributing

Pull requests are welcome!

1. Fork the repo and create a branch.
2. Make your change and run `npm run build` to check it compiles.
3. Open a pull request.

**Never commit real API keys.** Put them in `apps/server/.env.local`, which git ignores.

## License

[MIT](LICENSE): free to use, change and share, including for commercial use.
