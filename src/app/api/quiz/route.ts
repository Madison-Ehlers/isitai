import { connection } from "next/server";
import realQuotes from "@/data/real-quotes.json";
import aiQuotes from "@/data/ai-quotes.json";
import { QUIZ_LENGTH, type AIQuote, type Question, type RealQuote } from "@/lib/quiz";

const REAL = realQuotes as RealQuote[];
const AI = aiQuotes as AIQuote[];
const AUTHORS = [...new Set(REAL.map((q) => q.author))];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Real author plus three others; for AI lines (correct = null), four random authors. */
function authorChoices(correct: string | null): string[] {
  const others = shuffle(AUTHORS.filter((a) => a !== correct)).slice(0, correct ? 3 : 4);
  return shuffle(correct ? [correct, ...others] : others);
}

/** Returns QUIZ_LENGTH random questions; each is independently real or AI (50/50). */
export async function GET() {
  await connection(); // random per request, never prerendered

  const realPool = shuffle(REAL);
  const aiPool = shuffle(AI);
  const questions: Question[] = [];

  for (let i = 0; i < QUIZ_LENGTH; i++) {
    if (Math.random() < 0.5 && aiPool.length) {
      questions.push({ isAI: true, ...aiPool.pop()!, authorChoices: authorChoices(null) });
    } else {
      const q = realPool.pop()!;
      questions.push({ isAI: false, ...q, authorChoices: authorChoices(q.author) });
    }
  }

  return Response.json(questions, { headers: { "Cache-Control": "no-store" } });
}
