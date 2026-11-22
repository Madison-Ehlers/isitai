export type Model = "Claude Opus 5.5" | "Claude Sonnet 5.5";
export const MODELS: Model[] = ["Claude Opus 5.5", "Claude Sonnet 5.5"];

/** Verbatim line from a public-domain book (src/data/real-quotes.json). */
export type RealQuote = {
  id: string;
  text: string;
  author: string;
  work: string;
  year: string;
};

/** The randomized prompt an AI line was written from. */
export type PromptSpec = {
  topic: string;
  form: string;
  tone: string;
  length: string;
  pov: string;
};

/** Line written by the named model (src/data/ai-quotes.json). */
export type AIQuote = {
  id: string;
  text: string;
  model: Model;
  modelId: string;
  prompt?: PromptSpec;
};

/**
 * A question as sent to the client. Every question carries author choices,
 * so the extra-credit list looks the same whether the line is real or AI.
 */
export type Question =
  | ({ isAI: false; authorChoices: string[] } & RealQuote)
  | ({ isAI: true; authorChoices: string[] } & AIQuote);

export const QUIZ_LENGTH = 10;
