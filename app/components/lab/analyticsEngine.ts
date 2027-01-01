export type InventoryRow = {
  product: string;
  category: string;
  units: number;
  price: number;
  stock: number;
  reorder: number;
};
export const inventorySample: InventoryRow[] = [
  {
    product: "Laptop",
    category: "Electronics",
    units: 12,
    price: 65000,
    stock: 8,
    reorder: 10,
  },
  {
    product: "Headphones",
    category: "Electronics",
    units: 84,
    price: 2500,
    stock: 45,
    reorder: 20,
  },
  {
    product: "Monitor",
    category: "Electronics",
    units: 23,
    price: 14000,
    stock: 12,
    reorder: 15,
  },
  {
    product: "Office chair",
    category: "Furniture",
    units: 19,
    price: 8500,
    stock: 8,
    reorder: 8,
  },
  {
    product: "Desk",
    category: "Furniture",
    units: 8,
    price: 12500,
    stock: 14,
    reorder: 6,
  },
  {
    product: "Notebook",
    category: "Stationery",
    units: 142,
    price: 120,
    stock: 220,
    reorder: 60,
  },
  {
    product: "Pen",
    category: "Stationery",
    units: 310,
    price: 25,
    stock: 30,
    reorder: 80,
  },
];
export function csvInventory(rows: InventoryRow[]) {
  return [
    "product,category,units,price,stock,reorder",
    ...rows.map((r) =>
      [r.product, r.category, r.units, r.price, r.stock, r.reorder].join(","),
    ),
  ].join("\n");
}
export function parseInventory(csv: string) {
  const lines = csv
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.trim());
  if (lines.length < 2 || lines.length > 1001)
    throw new Error("Provide 1–1000 product rows.");
  if (
    lines[0].trim().toLowerCase() !==
    "product,category,units,price,stock,reorder"
  )
    throw new Error(
      "Use the exact header: product,category,units,price,stock,reorder",
    );
  const seen = new Set<string>();
  return lines.slice(1).map((line, i) => {
    const a = line.split(",").map((x) => x.trim());
    if (a.length !== 6 || !a[0] || !a[1] || a.some((v) => !v.length))
      throw new Error(
        "Invalid row " +
          (i + 2) +
          ". Use six comma-separated columns (without embedded commas).",
      );
    const [units, price, stock, reorder] = a.slice(2).map(Number);
    if (
      [units, price, stock, reorder].some(
        (n) => !Number.isFinite(n) || n < 0 || n > 1e9,
      ) ||
      ![units, stock, reorder].every(Number.isInteger)
    )
      throw new Error("Invalid numeric values on row " + (i + 2) + ".");
    if (seen.has(a[0].toLowerCase()))
      throw new Error("Product names must be unique.");
    seen.add(a[0].toLowerCase());
    return { product: a[0], category: a[1], units, price, stock, reorder };
  });
}
export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(n);
const qty = (n: number) => n.toLocaleString("en-IN");
export type AnalyticsAnswer = {
  answer: string;
  action: string;
  rows: { name: string; value: number; label: string }[];
  ok: boolean;
};
export function askInventory(
  raw: string,
  data: InventoryRow[],
): AnalyticsAnswer {
  const q = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const no = (answer: string): AnalyticsAnswer => ({
    answer,
    action: "Clarify request",
    rows: [],
    ok: false,
  });
  if (!q) return no("Ask a question about the dataset.");
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .trim();
  const matches = (s: string) =>
    new RegExp(
      "(?:^| )" + norm(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?: |$)",
    ).test(q) ||
    new RegExp(
      "(?:^| )" + norm(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "s(?: |$)",
    ).test(q);
  const names = data.filter((r) => matches(r.product));
  const categories = [...new Set(data.map((r) => r.category))].filter(matches);
  // Refuse unrepresented periods or unsupported forecast/causal questions.
  if (
    /\b(yesterday|today|tomorrow|month|week|year|forecast|predict|why|profit|margin|cost)\b/.test(
      q,
    )
  )
    return no(
      "This snapshot contains units sold, price, stock and reorder level, but no dates, costs or future observations. Ask about revenue, units sold or stock.",
    );
  const scoped = names.length
    ? names
    : categories.length
      ? data.filter((r) => categories.includes(r.category))
      : data;
  const scope = names.length
    ? names.map((r) => r.product).join(", ")
    : categories.length
      ? categories.join(", ")
      : "all products";
  const revenue = (r: InventoryRow) => r.units * r.price;
  const aggregate = (r: InventoryRow) => r.units;
  const rows = (
    rs: InventoryRow[],
    fn: (r: InventoryRow) => number,
    format: (n: number) => string,
  ) => rs.map((r) => ({ name: r.product, value: fn(r), label: format(fn(r)) }));
  const result = (
    answer: string,
    action: string,
    r: AnalyticsAnswer["rows"],
  ): AnalyticsAnswer => ({ answer, action, rows: r, ok: true });
  if (
    /\b(reorder(?:ing)?|restock(?:ing)?|low stock|stockout|out of stock|stock risk)\b/.test(
      q,
    )
  ) {
    const out = /\bout of stock\b/.test(q);
    const low = scoped
      .filter((r) => (out ? r.stock === 0 : r.stock <= r.reorder))
      .sort((a, b) => b.reorder - b.stock - (a.reorder - a.stock));
    return result(
      low.length
        ? `${low.length} ${out ? "out-of-stock" : "at or below reorder level"} product(s) in ${scope}: ${low.map((r) => `${r.product} (${r.stock} in stock, reorder level ${r.reorder})`).join("; ")}.`
        : `No products in ${scope} meet that stock condition.`,
      "Inventory exception query",
      rows(low, (r) => r.stock, qty),
    );
  }
  const rank = /\b(top|bottom|best|highest|most|lowest|least|worst)\b/.test(q);
  const byRevenue = /\b(revenue|sales value|turnover|money|income)\b/.test(q);
  const units = /\b(units|quantity|sold|volume|sales|selling|seller)\b/.test(q);
  const stock = /\b(stock|inventory|available|remaining)\b/.test(q);
  if (
    !rank &&
    !byRevenue &&
    !units &&
    !stock &&
    /\b(help|commands|examples|what can)\b/.test(q)
  )
    return no(
      "Try: total revenue, top three products by revenue, total units sold, inventory for laptops, or which products need reordering.",
    );
  // Explicit unknown target: do not silently return a company total for a missing product.
  if (
    !names.length &&
    !categories.length &&
    /\b(for|of)\s+([a-z]+)\b/.test(q) &&
    !/\b(for|of)\s+(all|the|total|each|every|products?|categories|revenue|units|inventory|stock|sales)\b/.test(
      q,
    )
  )
    return no(
      "I couldn't identify that product or category in the current dataset. Check the product names or ask for all products.",
    );
  if (stock && !byRevenue && !units && !rank) {
    return result(
      `${scope}: ${qty(scoped.reduce((s, r) => s + r.stock, 0))} units currently in stock.`,
      "Sum stock",
      rows(scoped, (r) => r.stock, qty),
    );
  }
  if (rank || byRevenue || units) {
    const value =
        stock && !byRevenue && !units
          ? (r: InventoryRow) => r.stock
          : byRevenue
            ? revenue
            : aggregate,
      format = byRevenue ? money : qty,
      metric = byRevenue ? "revenue" : stock && !units ? "stock" : "units sold";
    const grouped = /\b(category|categories)\b/.test(q) && !names.length;
    const values = grouped
      ? [...new Set(scoped.map((r) => r.category))].map((name) => ({
          name,
          value: scoped
            .filter((r) => r.category === name)
            .reduce((s, r) => s + value(r), 0),
          label: "",
        }))
      : rows(scoped, value, format);
    values.forEach((v) => (v.label = format(v.value)));
    const ascending = /\b(bottom|lowest|least|worst)\b/.test(q);
    values.sort((a, b) => (ascending ? a.value - b.value : b.value - a.value));
    if (rank) {
      const n = Number(
        q.match(/\b(?:top|bottom) (\d+)\b/)?.[1] ??
          (q.includes("two")
            ? 2
            : q.includes("three")
              ? 3
              : q.includes("four")
                ? 4
                : q.includes("five")
                  ? 5
                  : 1),
      );
      const top = values.slice(0, Math.max(1, Math.min(10, n)));
      return result(
        `${ascending ? "Lowest" : "Top"} ${metric} in ${scope}: ${top.map((r) => r.name + " — " + r.label).join("; ")}.`,
        `Rank by ${metric}`,
        top,
      );
    }
    const total = values.reduce((s, v) => s + v.value, 0);
    if (grouped)
      return result(
        `Total ${metric}: ${format(total)}. By category: ${values.map((v) => v.name + " — " + v.label).join("; ")}.`,
        `Group by category · ${metric}`,
        values,
      );
    return result(
      `Total ${metric} for ${scope}: ${format(total)}.`,
      `Aggregate ${metric}`,
      values,
    );
  }
  return no(
    "This assistant can calculate revenue, units sold, rankings, stock and reorder alerts from the current dataset. Try one of the example questions.",
  );
}
