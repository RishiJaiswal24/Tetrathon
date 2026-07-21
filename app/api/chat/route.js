import { NextResponse } from "next/server";
import { callGeminiChat, GeminiError } from "@/lib/gemini";
import { CHATBOT_SYSTEM_PROMPT, buildChatContextPreamble } from "@/lib/prompts";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import ChatHistory from "@/models/ChatHistory";

const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_TURNS = 10;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { message, history = [], context = null } = body || {};

  if (!message || typeof message !== "string" || !message.trim()) {
    return NextResponse.json({ error: "message is required." }, { status: 400 });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { error: `message must be under ${MAX_MESSAGE_LENGTH} characters.` },
      { status: 400 }
    );
  }
  if (!Array.isArray(history)) {
    return NextResponse.json({ error: "history must be an array." }, { status: 400 });
  }

  try {
    const preamble = buildChatContextPreamble(context);
    const finalMessage = preamble ? `${preamble}\n\nUser: ${message}` : message;

    const reply = await callGeminiChat(
      CHATBOT_SYSTEM_PROMPT,
      history.slice(-MAX_HISTORY_TURNS),
      finalMessage
    );

    // Best-effort persistence: only for authenticated (GitHub) users. Guest
    // conversations are never written to the database. A DB/auth failure
    // here must never break the chat response itself.
    persistChatTurn({ message, reply, context }).catch((err) => {
      console.error("chat persistence skipped:", err?.message || err);
    });

    return NextResponse.json({ reply });
  } catch (err) {
    if (err instanceof GeminiError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error("chat route error:", err);
    return NextResponse.json(
      { error: "Failed to get a response. Please try again." },
      { status: 500 }
    );
  }
}

async function persistChatTurn({ message, reply, context }) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return; // guest — nothing to persist

  await connectDB();
  await ChatHistory.create({
    userId,
    userMessage: message,
    aiReply: reply,
    context: context || undefined,
  });
}
