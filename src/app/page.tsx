"use client";

import { useState } from "react";

type Item = { id: number; text: string; isAI: boolean };

// Placeholder demo items. Real content will come from the moderated content pipeline.
const DEMO_ITEMS: Item[] = [
  {
    id: 1,
    text: "The coffee shop on the corner closed last spring, and I still catch myself walking that way on Tuesday mornings.",
    isAI: false,
  },
  {
    id: 2,
    text: "In the tapestry of life, every challenge is a thread that weaves resilience into the fabric of who we become.",
    isAI: true,
  },
  {
    id: 3,
    text: "My grandmother never measured anything. She said a recipe was a rumor, not a rule.",
    isAI: false,
  },
  {
    id: 4,
    text: "Embracing change is not merely an option but a vital strategy for unlocking your full potential in today's dynamic world.",
    isAI: true,
  },
  {
    id: 5,
    text: "Whoever designed the self-checkout at our grocery store has never once tried to buy a single lime.",
    isAI: false,
  },
];

export default function Home() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState<null | boolean>(null);

  const done = index >= DEMO_ITEMS.length;
  const item = DEMO_ITEMS[index];

  function guess(saysAI: boolean) {
    if (answered !== null) return;
    const correct = saysAI === item.isAI;
    setAnswered(correct);
    if (correct) setScore((s) => s + 1);
  }

  function next() {
    setAnswered(null);
    setIndex((i) => i + 1);
  }

  function restart() {
    setIndex(0);
    setScore(0);
    setAnswered(null);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4">
      <div className="w-full max-w-xl">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 text-center">
          Is it AI?
        </h1>
        <p className="mt-2 text-center text-zinc-600 dark:text-zinc-400">
          Read the text. Decide whether a human or an AI wrote it.
        </p>

        <div className="mt-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          {done ? (
            <div className="text-center">
              <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                You got {score} of {DEMO_ITEMS.length}
              </p>
              <button
                onClick={restart}
                className="mt-6 rounded-full bg-zinc-900 dark:bg-zinc-50 px-6 py-2 text-white dark:text-zinc-900 font-medium"
              >
                Play again
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm text-zinc-500">
                {index + 1} / {DEMO_ITEMS.length}
              </p>
              <blockquote className="mt-3 text-lg leading-relaxed text-zinc-800 dark:text-zinc-100">
                “{item.text}”
              </blockquote>

              {answered === null ? (
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    onClick={() => guess(false)}
                    className="rounded-xl border border-zinc-300 dark:border-zinc-700 py-3 font-medium text-zinc-900 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    Human
                  </button>
                  <button
                    onClick={() => guess(true)}
                    className="rounded-xl border border-zinc-300 dark:border-zinc-700 py-3 font-medium text-zinc-900 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    AI
                  </button>
                </div>
              ) : (
                <div className="mt-6 flex items-center justify-between">
                  <p
                    className={
                      answered
                        ? "font-semibold text-green-600"
                        : "font-semibold text-red-600"
                    }
                  >
                    {answered ? "Correct!" : "Not quite."} It was{" "}
                    {item.isAI ? "AI" : "a human"}.
                  </p>
                  <button
                    onClick={next}
                    className="rounded-full bg-zinc-900 dark:bg-zinc-50 px-5 py-2 text-white dark:text-zinc-900 font-medium"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-zinc-500">
          Demo content only. All quiz content will go through moderation before publishing.
        </p>
      </div>
    </main>
  );
}
