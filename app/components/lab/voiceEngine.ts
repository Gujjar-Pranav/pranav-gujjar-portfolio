/** Small, transparent, in-browser multinomial Naive Bayes model. */
export const training = {
  booking: [
    "book train ticket",
    "reserve a seat for my journey",
    "buy railway tickets",
    "need travel from london to norwich",
    "find train and purchase fare",
    "new reservation for tomorrow",
    "book two seats to cambridge",
    "want a ticket for friday",
  ],
  refund: [
    "cancel booking and refund my ticket",
    "refund money for cancelled train",
    "request reimbursement for ticket",
    "can i get my money back",
    "cancel my reservation",
    "refund fare paid",
    "return my ticket payment",
    "compensation for cancelled journey",
  ],
  disruption: [
    "my train is delayed",
    "service cancelled what should i do",
    "train running late",
    "missed connection due to delay",
    "where is my delayed train",
    "disruption on my route",
    "stranded because train cancelled",
    "service interruption need alternative",
  ],
  payment: [
    "payment failed but money deducted",
    "card declined at checkout",
    "charged twice for ticket",
    "duplicate transaction on my card",
    "payment error while paying",
    "bank charged but no booking",
    "failed payment need help",
    "billing issue with transaction",
  ],
  accessibility: [
    "need wheelchair assistance and accessible boarding at station",
    "accessible travel for passenger",
    "help with mobility and boarding",
    "request assistance for disabled passenger",
    "wheelchair ramp onboard",
    "step free access to platform",
    "special assistance for my journey",
    "accessible seat for mobility needs",
  ],
} as const;
export type Intent = keyof typeof training;
const intentNames: Record<Intent, string> = {
  booking: "New booking",
  refund: "Refund / cancellation",
  disruption: "Travel disruption",
  payment: "Payment issue",
  accessibility: "Accessibility assistance",
};
const queues: Record<Intent, string> = {
  booking: "Reservations",
  refund: "Refunds & cancellations",
  disruption: "Service operations",
  payment: "Payments support",
  accessibility: "Passenger assistance",
};
const actions: Record<Intent, string> = {
  booking:
    "Review route, date and passenger details before retrieving available services.",
  refund:
    "Verify booking reference and eligible fare conditions before considering a refund.",
  disruption:
    "Confirm service and itinerary; check official service updates and alternative options.",
  payment:
    "Verify transaction and booking status. Do not request card details or initiate a refund automatically.",
  accessibility:
    "Confirm assistance requirements and travel details with the passenger assistance team.",
};
const stopWords = new Set([
  "a",
  "an",
  "the",
  "i",
  "my",
  "me",
  "is",
  "are",
  "to",
  "from",
  "for",
  "on",
  "of",
  "with",
  "can",
  "you",
  "please",
  "and",
  "at",
  "it",
  "in",
  "do",
  "what",
  "was",
  "but",
  "need",
  "want",
]);
const tokens = (s: string) =>
  (s.toLowerCase().match(/[a-z]+/g) ?? []).filter((w) => !stopWords.has(w));
const intents = Object.keys(training) as Intent[];
const vocabulary = new Set(
  intents.flatMap((intent) => training[intent].flatMap(tokens)),
);
export function analyzeVoice(text: string, threshold = 0.65) {
  const words = tokens(text),
    known = words.filter((w) => vocabulary.has(w));
  const logs = intents.map((intent) => {
    const examples = training[intent].flatMap(tokens);
    const counts = new Map<string, number>();
    examples.forEach((w) => counts.set(w, (counts.get(w) ?? 0) + 1));
    const sum = known.reduce(
      (s, w) =>
        s +
        Math.log(
          ((counts.get(w) ?? 0) + 1) / (examples.length + vocabulary.size),
        ),
      0,
    );
    return { intent, log: Math.log(1 / intents.length) + sum };
  });
  const high = Math.max(...logs.map((x) => x.log));
  const denominator = logs.reduce((s, x) => s + Math.exp(x.log - high), 0);
  const scores = logs
    .map((x) => ({
      intent: x.intent,
      label: intentNames[x.intent],
      score: Math.exp(x.log - high) / denominator,
    }))
    .sort((a, b) => b.score - a.score);
  const best = scores[0];
  const route = text.match(
    /\bfrom\s+([a-z][a-z .'-]{1,40}?)\s+to\s+([a-z][a-z .'-]{1,40}?)(?=\s+(?:on|at|for|today|tomorrow|this|next|with|please|and)\b|[,.!?]|$)/i,
  );
  const reference = text.match(
    /\b(?:booking|ticket|reference|ref)\s*(?:id|number|no\.?|#|:)?\s*([a-z]{2,5}[- ]?\d{3,10}|\d{5,10}|[a-z0-9]*\d[a-z0-9]{2,11})(?=\b)/i,
  )?.[1];
  const date = text.match(
    /\b(?:today|tomorrow|(?:next\s+)?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?)\b/i,
  )?.[0];
  const urgency =
    /\b(stranded|urgent|emergency|immediately|missed connection)\b/i.test(text);
  const accepted =
    known.length >= 2 &&
    best.score >= threshold &&
    best.score - scores[1].score >= 0.15;
  return {
    intent: accepted ? best.intent : null,
    label: accepted ? best.label : "Needs clarification",
    scores,
    known: known.length,
    queue: accepted ? queues[best.intent] : "Human triage",
    action: accepted
      ? actions[best.intent]
      : "Ask the customer to clarify the issue before assigning a team.",
    reference: reference ?? null,
    origin: route?.[1]?.trim() ?? null,
    destination: route?.[2]?.trim() ?? null,
    date: date ?? null,
    priority: urgency ? "Priority review" : "Standard review",
    accepted,
  };
}
