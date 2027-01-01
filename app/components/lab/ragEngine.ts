export type Source = { id: string; title: string; text: string };
export const sampleDocs = [
  {
    title: "Returns policy",
    text: "Customers may return unopened products within 30 calendar days of purchase. The original receipt is required. Opened electronics are eligible only when defective and reported within 7 calendar days.",
  },
  {
    title: "Refund processing",
    text: "Approved refunds are issued through the original payment method within 5 to 7 business days after inspection. Shipping fees are not refundable unless the item was damaged or incorrect.",
  },
  {
    title: "Delivery policy",
    text: "Standard delivery takes 3 to 5 business days. Orders above ₹2,000 qualify for free standard shipping. Express shipping costs ₹199 and is available in selected cities.",
  },
  {
    title: "Warranty policy",
    text: "Electronics include a 12-month manufacturer warranty for manufacturing defects. Accidental damage, liquid exposure and unauthorized repairs are excluded. Customers must provide a valid invoice.",
  },
  {
    title: "Data protection",
    text: "Customer data is accessible only to authorized staff. Suspected data exposure must be reported to the security team immediately. Never share passwords or full card details with support.",
  },
  {
    title: "Order cancellation",
    text: "An order may be cancelled before it is dispatched. Once shipped, follow the returns policy after delivery. Approved cancellations receive a refund to the original payment method.",
  },
];
export function sampleCorpus() {
  return sampleDocs.map((d) => d.title + "\n" + d.text).join("\n\n");
}
export function chunkCorpus(text: string, title = "Knowledge base"): Source[] {
  if (!text.trim()) return [];
  const paragraphs = text
    .trim()
    .split(/\n\s*\n/)
    .filter(Boolean);
  const chunks: Source[] = [];
  paragraphs.forEach((p, i) => {
    const lines = p.trim().split("\n"),
      heading =
        lines.length > 1 && lines[0].length < 100
          ? lines.shift()!
          : title + " · section " + (i + 1);
    const body = lines.join("\n").trim();
    if (!body) return;
    let words = body.split(/\s+/);
    while (words.length && chunks.length < 150) {
      const part = words.slice(0, 120).join(" ");
      chunks.push({
        id: "S" + (chunks.length + 1),
        title: heading,
        text: part,
      });
      if (words.length <= 120) break;
      words = words.slice(100);
    }
  });
  return chunks;
}
const stop = new Set(
  "the a an i is are was were can could should would do does did how what when where who of to for in on and or my me we you it this that with be by has have had will allowed please tell about receive received receives get take takes much many".split(
    " ",
  ),
);
const synonyms: Record<string, string> = {
  refunds: "refund",
  money: "refund",
  reimburse: "refund",
  reimbursement: "refund",
  refunded: "refund",
  returning: "return",
  returns: "return",
  goods: "product",
  products: "product",
  item: "product",
  items: "product",
  shipping: "delivery",
  shipped: "dispatch",
  dispatched: "dispatch",
  canceled: "cancel",
  cancelled: "cancel",
  cancellation: "cancel",
  cancellations: "cancel",
  warranties: "warranty",
  defective: "defect",
  defects: "defect",
  receipt: "receipt",
  invoice: "receipt",
  days: "day",
  months: "month",
  duration: "day",
  long: "day",
  limit: "day",
  fees: "fee",
  charges: "fee",
};
export function tokens(s: string) {
  return (s.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter((t) => !stop.has(t))
    .map((t) => synonyms[t] ?? (t.length > 4 ? t.replace(/s$/, "") : t));
}
export function retrieveRag(query: string, sources: Source[], k = 3) {
  const q = [...new Set(tokens(query))].filter(
      (t) => t !== "day" || tokens(query).length === 1,
    ),
    docs = sources.map((s) => tokens(s.title + " " + s.text)),
    n = docs.length,
    avg = docs.reduce((a, b) => a + b.length, 0) / (n || 1);
  const matches = docs
    .map((doc, i) => {
      let score = 0,
        matched = 0;
      for (const t of q) {
        const tf = doc.filter((x) => x === t).length;
        if (!tf) continue;
        const df = docs.filter((d) => d.includes(t)).length;
        const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
        score +=
          (idf * tf * 2.2) /
          (tf + 1.2 * (0.25 + (0.75 * doc.length) / (avg || 1)));
        matched++;
      }
      return {
        ...sources[i],
        score:
          score +
          q.filter((t) => tokens(sources[i].title).includes(t)).length * 1.5,
        coverage: matched / (q.length || 1),
        matched,
      };
    })
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score);
  // One generic term such as "day" alone is not adequate evidence for a multi-term question.
  return matches
    .filter((d) => d.coverage >= 0.34 && d.matched >= Math.min(2, q.length))
    .slice(0, k);
}
export function evidenceAnswer(query: string, sources: Source[], k = 3) {
  const hits = retrieveRag(query, sources, k);
  if (!hits.length)
    return {
      hits,
      answer:
        "The loaded documents do not contain sufficient evidence to answer this question.",
      abstained: true,
    };
  const terms = new Set(tokens(query).filter((t) => t !== "day"));
  const timeQuestion = /\b(when|how long|how many days|how soon)\b/i.test(
    query,
  );
  const amountQuestion = /\b(how much|price|cost)\b/i.test(query);
  const snippets = hits
    .flatMap((h) =>
      h.text
        .split(/(?<=[.!?])\s+/)
        .filter((s) => s.trim())
        .map((text) => ({
          id: h.id,
          text,
          overlap: new Set(tokens(text).filter((w) => terms.has(w))).size,
          score:
            new Set(tokens(text).filter((w) => terms.has(w))).size * 3 +
            (h.id === hits[0].id ? 2 : 0) +
            (timeQuestion && /\b(day|days|hours|weeks|months)\b/i.test(text)
              ? 3
              : 0) +
            (amountQuestion && /[₹$£]|\b(costs?|fees?)\b/i.test(text) ? 3 : 0),
        })),
    )
    .sort((a, b) => b.score - a.score);
  const best = snippets.find((s) => s.overlap > 0);
  const selected = best
    ? snippets
        .filter(
          (s) => s.overlap > 0 && s.score === best.score && s.id === best.id,
        )
        .slice(0, 2)
    : [];
  return {
    hits,
    answer:
      selected.map((s) => s.text + " [" + s.id + "]").join("\n") ||
      "No sufficiently matching sentence was found.",
    abstained: !selected.length,
  };
}
export function checkDraft(text: string, sources: Source[]) {
  const ids = [...text.matchAll(/\[(S\d+)\]/g)].map((m) => m[1]),
    valid = new Set(sources.map((s) => s.id));
  const noIds = text.replace(/\[S\d+\]/g, ""),
    all = sources.map((s) => s.text).join(" ");
  const nums = (t: string) =>
    [...(t.match(/\d[\d,]*(?:\.\d+)?/g) ?? [])].map((s) => s.replace(/,/g, ""));
  const sourceNums = new Set(nums(all));
  return {
    hasCitations: ids.length > 0,
    validIds: ids.every((id) => valid.has(id)),
    numbersSupported: nums(noIds).every((n) => sourceNums.has(n)),
    pass:
      ids.length > 0 &&
      ids.every((id) => valid.has(id)) &&
      nums(noIds).every((n) => sourceNums.has(n)),
  };
}
