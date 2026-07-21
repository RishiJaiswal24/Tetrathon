import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Central Gemini client wrapper.
 * All AI calls in the app (credit scoring, risk profiling, chat) flow through here
 * so we have one place to handle auth, JSON-mode responses, retries, and failures.
 */

let genAI = null;

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not set. Add it to your .env.local file. See .env.example."
    );
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
}

/**
 * Retries a transient failure with exponential backoff. Does not retry on
 * errors that are clearly not going to succeed on retry (bad API key, request
 * validation errors from the SDK, etc.).
 */
async function withRetry(fn, { retries = 2, baseDelayMs = 500 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const status = err?.status || err?.response?.status;
      const isAuthError = status === 400 || status === 401 || status === 403;
      const isLastAttempt = attempt === retries;
      if (isAuthError || isLastAttempt) throw err;
      const delay = baseDelayMs * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastErr;
}

/**
 * Ensures a Gemini chat history is valid: the Gemini SDK requires history to
 * start with a "user" turn and to strictly alternate user/model turns. Our
 * frontend always seeds the chat UI with a hardcoded assistant greeting, which
 * — if passed straight through as history — puts a "model" turn first and
 * causes every single chat request to fail. This sanitizes the history so the
 * assistant actually works.
 */
function sanitizeHistory(history = []) {
  const cleaned = (history || [])
    .filter((h) => h && typeof h.text === "string" && h.text.trim().length > 0)
    .map((h) => ({
      role: h.role === "user" ? "user" : "model",
      parts: [{ text: h.text }],
    }));

  // Drop any leading "model" turns (e.g. the UI's welcome message) since
  // Gemini requires the first turn in history to be from the user.
  let start = 0;
  while (start < cleaned.length && cleaned[start].role !== "user") {
    start += 1;
  }
  const trimmed = cleaned.slice(start);

  // Collapse consecutive same-role turns (Gemini requires strict alternation).
  const alternating = [];
  for (const turn of trimmed) {
    const prev = alternating[alternating.length - 1];
    if (prev && prev.role === turn.role) {
      prev.parts[0].text += `\n${turn.parts[0].text}`;
    } else {
      alternating.push(turn);
    }
  }

  return alternating;
}

/**
 * Calls Gemini and forces a strict JSON response.
 * @param {string} systemPrompt - Instructions establishing the AI's role/behaviour.
 * @param {string} userPrompt - The actual data/question for this request.
 * @param {object} [options]
 * @param {number} [options.temperature=0.4]
 * @returns {Promise<object>} Parsed JSON object returned by Gemini.
 */
export async function callGeminiJSON(systemPrompt, userPrompt, options = {}) {
  const { temperature = 0.4 } = options;
  const client = getClient();
  const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const model = client.getGenerativeModel({
    model: modelName,
    systemInstruction: systemPrompt,
    generationConfig: {
      temperature,
      responseMimeType: "application/json",
    },
  });

  try {
    const text = await withRetry(async () => {
      const result = await model.generateContent(userPrompt);
      return result.response.text();
    });
    try {
      return safeJSONParse(text);
    } catch (parseErr) {
      console.error("Gemini returned malformed JSON:", parseErr, "\nRaw:", text);
      throw new GeminiError(
        "The AI returned an unexpected response. Please try again.",
        parseErr
      );
    }
  } catch (err) {
    if (err instanceof GeminiError) throw err;
    console.error("Gemini JSON call failed:", err);
    throw new GeminiError(
      "The AI analysis service is temporarily unavailable. Please try again in a moment.",
      err
    );
  }
}

/**
 * Calls Gemini for a plain conversational text response (used by the chat assistant).
 * @param {string} systemPrompt
 * @param {Array<{role: 'user'|'model', text: string}>} history
 * @param {string} userMessage
 * @returns {Promise<string>}
 */
export async function callGeminiChat(systemPrompt, history, userMessage) {
  const client = getClient();
  const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const model = client.getGenerativeModel({
    model: modelName,
    systemInstruction: systemPrompt,
    generationConfig: {
      temperature: 0.6,
    },
  });

  try {
    return await withRetry(async () => {
      const chat = model.startChat({
        history: sanitizeHistory(history),
      });
      const result = await chat.sendMessage(userMessage);
      const text = result.response.text();
      if (!text || !text.trim()) {
        throw new Error("Empty response from Gemini chat");
      }
      return text;
    });
  } catch (err) {
    console.error("Gemini chat call failed:", err);
    throw new GeminiError(
      "The AI assistant is temporarily unavailable. Please try again in a moment.",
      err
    );
  }
}

/**
 * Attempts to parse JSON from a Gemini response, stripping markdown code fences
 * if the model wraps its output despite instructions not to.
 */
function safeJSONParse(text) {
  if (!text) throw new Error("Empty response from Gemini");
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```json\s*/i, "").replace(/^```\s*/i, "");
  cleaned = cleaned.replace(/```\s*$/i, "");
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    // Try to locate the first { ... } block as a last resort
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error("Failed to parse JSON from Gemini response: " + e.message);
  }
}

export class GeminiError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = "GeminiError";
    this.cause = cause;
  }
}
