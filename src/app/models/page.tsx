"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MODELS, type AIQuote, type Model } from "@/lib/quiz";

type Answer = { question: AIQuote; guess: Model };

const btn =
  "rounded-xl border border-zinc-300 dark:border-zinc-700 px-2 py-3 font-medium text-zinc-900 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800";
const primaryBtn =
  "rounded-full bg-zinc-900 dark:bg-zinc-50 px-5 py-2 text-white dark:text-zinc-900 font-medium";

const short = (m: Model) => m.replace("Claude ", "");

export default function WhichModel() {
  const [questions, setQuestions] = useState<AIQuote[] | null>(null);
  const [error, setError] = useState(false);
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState<Model | null>(null);
  const [history, setHistory] = useState<Answer[]>([]);

  const load = useCallback(async () => {
    setQuestions(null);
    setError(false);
    try {
      const res = await fetch("/api/model-quiz", { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      setQuestions(await res.json());
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load
    load();
  }, [load]);

  const total = questions?.length ?? 0;
  const done = questions !== null && index >= total;
  const item = questions?.[index];
  const score = history.filter((a) => a.guess === a.question.model).length;

  function pick(m: Model) {
    if (!item || guess) return;
    setGuess(m);
    setHistory((h) => [...h, { question: item, guess: m }]);
  }

  function next() {
    setGuess(null);
    setIndex((i) => i + 1);
  }

  function restart() {
    setIndex(0);
    setGuess(null);
    setHistory([]);
    load();
  }

  return (
    <main className="flex-1 flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4 py-6">
      <div className="w-full max-w-xl">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 text-center">
          Which AI?
        </h1>
        <p className="mt-2 text-center text-zinc-600 dark:text-zinc-400">
          Every line here was written by AI. Guess which model wrote it.
        </p>

        <div className="mt-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          {error ? (
            <div className="text-center">
              <p className="text-zinc-700 dark:text-zinc-300">Couldn&apos;t load questions.</p>
              <button onClick={load} className={`mt-4 ${primaryBtn}`}>
                Try again
              </button>
            </div>
          ) : !questions ? (
            <p className="text-center text-zinc-500">Loading questions…</p>
          ) : done ? (
            <div className="text-center">
              <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                You got {score} of {total}
              </p>
              <ol className="mt-6 space-y-3 text-left">
                {history.map(({ question: q, guess: g }, i) => {
                  const correct = g === q.model;
                  return (
                    <li
                      key={q.id}
                      className={`rounded-xl border p-3 ${
                        correct
                          ? "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/40"
                          : "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/40"
                      }`}
                    >
                      <p className="text-sm text-zinc-800 dark:text-zinc-100">
                        <span className="mr-1 font-semibold" aria-label={correct ? "Correct" : "Wrong"}>
                          {i + 1}. {correct ? "✓" : "✗"}
                        </span>
                        “{q.text}”
                      </p>
                      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                        You said {short(g)}. Written by {q.model}.
                      </p>
                    </li>
                  );
                })}
              </ol>
              <button onClick={restart} className={`mt-6 ${primaryBtn}`}>
                Play 10 new questions
              </button>
            </div>
          ) : item ? (
            <>
              <p className="text-sm text-zinc-500">
                {index + 1} / {total}
              </p>
              <blockquote className="mt-3 text-lg leading-relaxed text-zinc-800 dark:text-zinc-100">
                “{item.text}”
              </blockquote>

              {!guess ? (
                <div className="mt-6 grid grid-cols-2 gap-3">
                  {MODELS.map((m) => (
                    <button key={m} onClick={() => pick(m)} className={btn}>
                      {short(m)}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-6">
                  <p
                    className={
                      guess === item.model
                        ? "font-semibold text-green-600"
                        : "font-semibold text-red-600"
                    }
                  >
                    {guess === item.model ? "Correct!" : "Not quite."} Written by {item.model}.
                  </p>
                  <div className="mt-4 flex justify-end">
                    <button onClick={next} className={primaryBtn}>
                      {index + 1 === total ? "See results" : "Next"}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>

        <p className="mt-6 text-center text-sm">
          <Link href="/" className="text-zinc-600 dark:text-zinc-400 underline">
            ← Back to Is it AI?
          </Link>
        </p>
      </div>
    </main>
  );
}
