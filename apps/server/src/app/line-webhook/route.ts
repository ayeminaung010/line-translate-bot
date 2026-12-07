import {
  messagingApi,
  TextMessage,
  validateSignature,
  WebhookEvent,
} from '@line/bot-sdk';
import { after, NextRequest, NextResponse } from 'next/server';
import { geminiText } from '@/lib/gemini';

// --- 1. Configuration ---
const config = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN || '',
  channelSecret: process.env.LINE_CHANNEL_SECRET || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  translateTargetLanguageName: process.env.TRANSLATE_TARGET_LANGUAGE_NAME || 'English',
};

const DAILY_LIMIT_MESSAGE = "⚠️ Daily translation limit reached. Please try again tomorrow!";
const GENERIC_ERROR_MESSAGE = "Sorry, an error occurred.";

const client = new messagingApi.MessagingApiClient({
  channelAccessToken: config.channelAccessToken,
});

// --- 2. Translation Function (Gemini API, free tier key from Google AI Studio) ---
async function translateText(text: string): Promise<string> {
  if (!config.geminiApiKey) {
    console.error("GEMINI_API_KEY is not configured.");
    return "Translation service is currently unavailable.";
  }

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${config.geminiModel}:generateContent`;

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      // Key in a header, not the URL, so it never ends up in request logs.
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': config.geminiApiKey },
      body: JSON.stringify({
        // Instructions live in the system prompt so user text can't override them.
        systemInstruction: {
          parts: [{
            text: `You are a translator. Translate the user's message into ${config.translateTargetLanguageName}. Reply with only the translation, no explanations. If it is already in ${config.translateTargetLanguageName}, return it unchanged.`,
          }],
        },
        contents: [{ role: "user", parts: [{ text }] }],
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      // 429 = free tier quota (per-minute or per-day) used up.
      if (response.status === 429) {
        console.warn("Gemini API quota reached:", errorBody);
        return DAILY_LIMIT_MESSAGE;
      }
      console.error("Gemini API responded with an error:", {
        status: response.status,
        statusText: response.statusText,
        body: errorBody,
      });
      return GENERIC_ERROR_MESSAGE;
    }

    const result = await response.json();
    const finishReason = result.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== 'STOP') {
      console.warn('Gemini finished early:', finishReason);
    }
    const translated = geminiText(result);

    return translated || "Sorry, I couldn't translate that.";
  } catch (error) {
    console.error("Gemini API call failed:", error);
    return GENERIC_ERROR_MESSAGE;
  }
}


// --- 3. Main POST Handler (Webhook) ---
export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('x-line-signature') || '';

    if (!validateSignature(body, config.channelSecret, signature)) {
      console.warn('Invalid signature received.');
      return new NextResponse('Invalid signature', { status: 401 });
    }

    const events: WebhookEvent[] = JSON.parse(body).events;

    // LINE times out after 2s, so answer now and translate in the background.
    if (events && events.length > 0) {
      after(() => Promise.all(events.map(handleEvent)));
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error processing webhook:', error);
    if (error instanceof Error) {
        return NextResponse.json({ message: error.message }, { status: 500 });
    }
    return NextResponse.json({ message: 'Unknown error' }, { status: 500 });
  }
}

// --- 4. Event Handling Logic ---
// This function now calls the translation service.
const handleEvent = async (event: WebhookEvent): Promise<messagingApi.ReplyMessageResponse | undefined> => {
  if (event.type !== 'message' || event.message.type !== 'text') {
    return;
  }

  const message: TextMessage = event.message;
  const replyToken = event.replyToken;

  console.log(`Received text: "${message.text}". Translating...`);

  // --- Call the new translateText function ---
  const translatedText = await translateText(message.text);

  const replyMessage: TextMessage = {
    type: 'text',
    text: translatedText.slice(0, 5000), // LINE rejects text messages over 5000 characters
  };

  try {
    const response = await client.replyMessage({
        replyToken: replyToken,
        messages: [replyMessage],
    });
    console.log(`Successfully sent translation: "${translatedText}"`);
    return response;
  } catch (err) {
    console.error('Failed to send reply message:', err);
  }
};
