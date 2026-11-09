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

/** Line written by the named model (src/data/ai-quotes.json). */
export type AIQuote = {
  id: string;
  text: string;
  model: Model;
  modelId: string;
};

/** A question as sent to the client. */
export type Question =
  | ({ isAI: false; authorChoices: string[] } & RealQuote)
  | ({ isAI: true } & AIQuote);

export const QUIZ_LENGTH = 10;
