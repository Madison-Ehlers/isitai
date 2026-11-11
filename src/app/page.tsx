"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MODELS, type Question } from "@/lib/quiz";

type Answer = { question: Question; saidAI: boolean; extraGuess: string | null };

type Phase =
  | { kind: "guess" }
  | { kind: "extra"; saidAI: boolean }
  | { kind: "reveal"; saidAI: boolean; extraGuess: string | null };

const btn =
  "rounded-xl border border-zinc-300 dark:border-zinc-700 px-2 py-3 font-medium text-zinc-900 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800";
const primaryBtn =
  "rounded-full bg-zinc-900 dark:bg-zinc-50 px-5 py-2 text-white dark:text-zinc-900 font-medium";

export default function Home() {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [error, setError] = useState(false);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [bonus, setBonus] = useState(0);
  const [phase, setPhase] = useState<Phase>({ kind: "guess" });
  const [history, setHistory] = useState<Answer[]>([]);

  const load = useCallback(async () => {
    setQuestions(null);
    setError(false);
    try {
      const res = await fetch("/api/quiz", { cache: "no-store" });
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
  const answer = item ? (item.isAI ? item.model : item.author) : null;

  function reveal(saidAI: boolean, extraGuess: string | null) {
    if (!item) return;
    const correct = saidAI === item.isAI;
    if (correct) setScore((s) => s + 1);
    if (correct && extraGuess === answer) setBonus((b) => b + 1);
    setPhase({ kind: "reveal", saidAI, extraGuess });
    setHistory((h) => [...h, { question: item, saidAI, extraGuess }]);
  }

  function next() {
    setPhase({ kind: "guess" });
    setIndex((i) => i + 1);
  }

  function restart() {
    setIndex(0);
    setScore(0);
    setBonus(0);
    setHistory([]);
    setPhase({ kind: "guess" });
    load();
  }

  return (
    <main className="flex-1 flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4 py-6">
      <div className="w-full max-w-xl">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 text-center">
          Is it AI?
        </h1>
        <p className="mt-2 text-center text-zinc-600 dark:text-zinc-400">
          Real book or AI? Guess right for a point. Name the author or the model for extra credit.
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
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                Extra credit: {bonus} of {total} authors and models named
              </p>
              <ResultsList history={history} />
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

              {phase.kind === "guess" && (
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button onClick={() => setPhase({ kind: "extra", saidAI: false })} className={btn}>
                    Human
                  </button>
                  <button onClick={() => setPhase({ kind: "extra", saidAI: true })} className={btn}>
                    AI
                  </button>
                </div>
              )}

              {phase.kind === "extra" && (
                <div className="mt-6">
                  <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Extra credit: {phase.saidAI ? "which model wrote it?" : "who wrote it?"}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {(phase.saidAI
                      ? MODELS
                      : item.isAI
                        ? [] // filled below
                        : item.authorChoices
                    ).map((choice) => (
                      <button key={choice} onClick={() => reveal(phase.saidAI, choice)} className={btn}>
                        {choice.replace("Claude ", "")}
                      </button>
                    ))}
                    {!phase.saidAI && item.isAI && <DecoyAuthors onPick={(c) => reveal(false, c)} />}
                  </div>
                  <button
                    onClick={() => reveal(phase.saidAI, null)}
                    className="mt-3 w-full text-sm text-zinc-500 underline"
                  >
                    Skip, just say {phase.saidAI ? "AI" : "human"}
                  </button>
                </div>
              )}

              {phase.kind === "reveal" && (
                <div className="mt-6">
                  <p
                    className={
                      phase.saidAI === item.isAI
                        ? "font-semibold text-green-600"
                        : "font-semibold text-red-600"
                    }
                  >
                    {phase.saidAI === item.isAI ? "Correct!" : "Not quite."}{" "}
                    {item.isAI
                      ? `Written by ${item.model}.`
                      : `${item.author}, ${item.work} (${item.year}).`}
                  </p>
                  {phase.saidAI === item.isAI && phase.extraGuess && (
                    <p
                      className={
                        phase.extraGuess === answer
                          ? "mt-1 text-sm text-green-600"
                          : "mt-1 text-sm text-red-600"
                      }
                    >
                      Extra credit:{" "}
                      {phase.extraGuess === answer
                        ? `you named the ${item.isAI ? "model" : "author"}!`
                        : `you guessed ${phase.extraGuess}.`}
                    </p>
                  )}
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
          <Link href="/models" className="text-zinc-600 dark:text-zinc-400 underline">
            Try AI-only mode: guess which model wrote it →
          </Link>
        </p>

        <p className="mt-3 text-center text-xs text-zinc-500">
          Human lines are verbatim from public-domain books. AI lines were written by the named
          Claude models.
        </p>
      </div>
    </main>
  );
}

/**
 * When the player says "Human" on an AI line, show plausible author choices
 * anyway so the choice list doesn't give the answer away.
 */
const DECOY_POOL = [
  "Jane Austen",
  "Herman Melville",
  "G. K. Chesterton",
  "Maria Edgeworth",
  "Sara Cone Bryant",
  "Lewis Carroll",
  "Thornton W. Burgess",
];

function DecoyAuthors({ onPick }: { onPick: (c: string) => void }) {
  const [choices] = useState(() =>
    [...DECOY_POOL].sort(() => Math.random() - 0.5).slice(0, 4),
  );
  return (
    <>
      {choices.map((c) => (
        <button key={c} onClick={() => onPick(c)} className={btn}>
          {c}
        </button>
      ))}
    </>
  );
}

function ResultsList({ history }: { history: Answer[] }) {
  return (
    <ol className="mt-6 space-y-3 text-left">
      {history.map(({ question: q, saidAI, extraGuess }, i) => {
        const correct = saidAI === q.isAI;
        const answer = q.isAI ? q.model : q.author;
        const gotExtra = correct && extraGuess === answer;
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
              You said {saidAI ? "AI" : "Human"}.{" "}
              {q.isAI ? `Written by ${q.model}.` : `${q.author}, ${q.work} (${q.year}).`}
            </p>
            {correct && extraGuess && (
              <p
                className={`mt-0.5 text-xs ${
                  gotExtra ? "text-green-700 dark:text-green-400" : "text-zinc-500"
                }`}
              >
                Extra credit: {gotExtra ? "✓ " : "✗ "}
                {gotExtra ? extraGuess : `you guessed ${extraGuess}`}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
