import { connection } from "next/server";
import aiQuotes from "@/data/ai-quotes.json";
import { QUIZ_LENGTH, type AIQuote } from "@/lib/quiz";

const AI = aiQuotes as AIQuote[];

/** Returns QUIZ_LENGTH random AI-written lines for the "which model?" mode. */
export async function GET() {
  await connection(); // random per request, never prerendered

  const pool = [...AI];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return Response.json(pool.slice(0, QUIZ_LENGTH), {
    headers: { "Cache-Control": "no-store" },
  });
}
