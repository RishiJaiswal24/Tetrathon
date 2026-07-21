import { NextResponse } from "next/server";
import { callGeminiChat, GeminiError } from "@/lib/gemini";
import { INVESTMENT_CHAT_SYSTEM_PROMPT, buildInvestmentChatContext } from "@/lib/prompts";
import { getCompanyData } from "@/lib/yahooFinance";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import InvestmentChatMessage from "@/models/InvestmentChatMessage";
import { getUserFinancialProfile } from "@/services/investmentAnalyzerService";

const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_TURNS = 10;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { message, history = [], symbol, compareSymbol } = body || {};

  if (!message || typeof message !== "string" || !message.trim()) {
    return NextResponse.json({ error: "message is required." }, { status: 400 });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { error: `message must be under ${MAX_MESSAGE_LENGTH} characters.` },
      { status: 400 }
    );
  }
  if (!symbol || typeof symbol !== "string") {
    return NextResponse.json({ error: "symbol is required." }, { status: 400 });
  }
  if (!Array.isArray(history)) {
    return NextResponse.json({ error: "history must be an array." }, { status: 400 });
  }

  try {
    const session = await auth();
    const userId = session?.user?.id || null;

    const [companyData, compareData, userProfile] = await Promise.all([
      getCompanyData(symbol),
      compareSymbol ? getCompanyData(compareSymbol).catch(() => null) : Promise.resolve(null),
      userId ? getUserFinancialProfile(userId) : Promise.resolve(null),
    ]);

    let contextPreamble = buildInvestmentChatContext(companyData, userProfile);
    if (compareData) {
      contextPreamble += `\n[Also comparing against: ${compareData.name} (${compareData.symbol})]`;
    }
    const finalMessage = `${contextPreamble}\n\nUser: ${message}`;

    const reply = await callGeminiChat(
      INVESTMENT_CHAT_SYSTEM_PROMPT,
      history.slice(-MAX_HISTORY_TURNS),
      finalMessage
    );

    persistInvestmentChat({ userId, symbol, message, reply }).catch((err) => {
      console.error("investment chat persistence skipped:", err.message);
    });

    return NextResponse.json({ reply });
  } catch (err) {
    if (err instanceof GeminiError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error("investment chat route error:", err);
    return NextResponse.json(
      { error: "Failed to get a response. Please try again." },
      { status: 500 }
    );
  }
}

async function persistInvestmentChat({ userId, symbol, message, reply }) {
  if (!userId) return; // guest — never stored server-side
  await connectDB();
  await InvestmentChatMessage.create({
    userId,
    symbol: symbol.toUpperCase(),
    userMessage: message,
    aiReply: reply,
  });
}
