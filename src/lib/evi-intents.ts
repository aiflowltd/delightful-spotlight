// The two calls to action on the Evi page, shared by the page and its form.

export type EviIntent = "beta" | "demo";

export const EVI_INTENT_LABEL: Record<EviIntent, string> = {
  beta: "Apply for the closed beta",
  demo: "Book a demo",
};
