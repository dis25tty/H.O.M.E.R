import { z } from "zod";
import { Store, hash, localDate } from "./db.js";
export const currencies: Record<string, number> = {
  INR: 2,
  USD: 2,
  EUR: 2,
  GBP: 2,
  AUD: 2,
  CAD: 2,
  SGD: 2,
  AED: 2,
  JPY: 0,
  KWD: 3,
};
export function minor(amount: string, currency: string) {
  const digits = currencies[currency];
  if (digits === undefined)
    throw new Error("Unsupported currency exponent; configure currency first.");
  if (!/^\d+(\.\d+)?$/.test(amount))
    throw new Error("Amount must be a positive decimal string.");
  const [whole, fraction = ""] = amount.split(".");
  if (fraction.length > digits)
    throw new Error(`Too many decimal places for ${currency}`);
  return (
    BigInt(whole) * 10n ** BigInt(digits) +
    BigInt(fraction.padEnd(digits, "0") || "0")
  ).toString();
}
export function decimal(value: string | bigint, currency: string) {
  const n = BigInt(value);
  const sign = n < 0n ? "-" : "";
  const x = n < 0n ? -n : n;
  const d = currencies[currency];
  const str = x.toString().padStart(d + 1, "0");
  return sign + (d ? str.slice(0, -d) + "." + str.slice(-d) : str);
}
export const transactionSchema = z.object({
  amount: z.string().max(30),
  currency: z.enum([
    "INR",
    "USD",
    "EUR",
    "GBP",
    "AUD",
    "CAD",
    "SGD",
    "AED",
    "JPY",
    "KWD",
  ]),
  merchant: z.string().min(1).max(200),
  timestamp: z.iso.datetime({ offset: true }),
  timezone: z.string().default("Asia/Kolkata"),
  account: z
    .string()
    .max(30)
    .regex(/^(?:[*xX• -]*\d{0,4})?$/, "Use only a masked account reference")
    .default(""),
  reference: z.string().max(200).default(""),
  type: z.enum([
    "purchase",
    "transfer",
    "card repayment",
    "income",
    "refund",
    "reversal",
    "failed",
    "pending",
  ]),
  status: z.enum(["posted", "pending", "failed"]).default("posted"),
  category: z.string().max(100).default("Uncategorized"),
  source: z.string().max(200).default("Manual"),
  sourceId: z.string().max(300).default(""),
  confidence: z.number().min(0).max(1).default(1),
  reviewed: z.boolean().default(false),
});
export function addTransaction(s: Store, input: unknown) {
  const data = transactionSchema.parse(input);
  try {
    new Intl.DateTimeFormat("en", { timeZone: data.timezone });
  } catch {
    throw new Error("Invalid timezone");
  }
  const amountMinor = minor(data.amount, data.currency);
  const keys = [
    data.sourceId ? `source:${data.source}:${data.sourceId}` : "",
    data.reference
      ? `ref:${data.currency}:${data.account}:${data.reference}:${data.type}`
      : "",
    `exact:${hash([amountMinor, data.currency, data.merchant.toLowerCase(), data.timestamp, data.account, data.type])}`,
  ].filter(Boolean);
  for (const key of keys) {
    const id = s.key("transaction", key);
    if (id) {
      const old = s.get(id, "transaction");
      if (
        old.status === "pending" &&
        data.status === "posted" &&
        old.amountMinor === amountMinor
      ) {
        const updated = s.put(
          "transaction",
          {
            ...old,
            status: "posted",
            reviewed: false,
            statusSource: data.source,
            possibleDuplicates: old.possibleDuplicates || [],
          },
          id,
        );
        return { transaction: updated, duplicate: true };
      }
      return { transaction: old, duplicate: true };
    }
  }
  const day = localDate(new Date(data.timestamp), data.timezone);
  const candidates = s
    .all("transaction")
    .filter(
      (t) =>
        t.amountMinor === amountMinor &&
        t.currency === data.currency &&
        localDate(new Date(t.timestamp), data.timezone) === day &&
        t.type === data.type,
    );
  const rule = s
    .all("categoryRule")
    .find((r) => r.merchant.toLowerCase() === data.merchant.toLowerCase());
  return s.transaction(() => {
    const transaction = s.put("transaction", {
      ...data,
      category: rule?.category || data.category,
      amountMinor,
      possibleDuplicates: candidates.map((t) => t.id),
      reviewed: candidates.length ? false : data.reviewed,
      excluded: false,
    });
    keys.forEach((key) => s.unique("transaction", key, transaction.id));
    s.audit("transaction.ingested", transaction.id);
    return { transaction, duplicate: false };
  });
}
export function reviewTransaction(s: Store, id: string, input: unknown) {
  const v = z
    .object({
      merchant: z.string().min(1).max(200),
      category: z.string().min(1).max(100),
      type: transactionSchema.shape.type,
      status: transactionSchema.shape.status,
      excluded: z.boolean(),
      duplicateChecked: z.boolean().default(false),
      learn: z.boolean().default(false),
    })
    .parse(input);
  const t = s.get(id, "transaction");
  if (t.possibleDuplicates.length && !v.excluded && !v.duplicateChecked)
    throw new Error(
      "Resolve possible duplicates before including this transaction.",
    );
  if (v.learn) {
    const rule = s
      .all("categoryRule")
      .find((r) => r.merchant.toLowerCase() === v.merchant.toLowerCase());
    s.put(
      "categoryRule",
      { merchant: v.merchant, category: v.category },
      rule?.id,
    );
  }
  return s.put("transaction", { ...t, ...v, reviewed: true }, id);
}
export function spending(s: Store, from: string, to: string) {
  const tz = s.setting("profile", { timezone: "Asia/Kolkata" }).timezone;
  const tx = s.all("transaction");
  const records = tx.filter((t) => {
    const d = localDate(new Date(t.timestamp), tz);
    return (
      d >= from &&
      d <= to &&
      t.reviewed &&
      !t.excluded &&
      t.status === "posted" &&
      ["purchase", "refund", "reversal"].includes(t.type)
    );
  });
  const totals: Record<string, bigint> = Object.create(null);
  const categories: Record<string, Record<string, bigint>> = Object.create(
    null,
  );
  const merchants: Record<string, Record<string, bigint>> = Object.create(null);
  const daily: Record<string, Record<string, bigint>> = Object.create(null);
  for (const t of records) {
    const n = BigInt(t.amountMinor) * (t.type === "purchase" ? 1n : -1n);
    totals[t.currency] = (totals[t.currency] || 0n) + n;
    for (const [map, key] of [
      [categories, t.category],
      [merchants, t.merchant],
      [daily, localDate(new Date(t.timestamp), tz)],
    ] as [Record<string, Record<string, bigint>>, string][]) {
      map[key] ??= Object.create(null);
      map[key][t.currency] = (map[key][t.currency] || 0n) + n;
    }
  }
  const convert = (m: Record<string, bigint>) =>
    Object.fromEntries(Object.entries(m).map(([c, n]) => [c, decimal(n, c)]));
  const grouped = (m: Record<string, Record<string, bigint>>) =>
    Object.fromEntries(Object.entries(m).map(([k, v]) => [k, convert(v)]));
  return {
    from,
    to,
    totals: convert(totals),
    categories: grouped(categories),
    merchants: grouped(merchants),
    daily: grouped(daily),
    count: records.length,
    unreviewed: tx.filter((t) => !t.reviewed).length,
    coverage:
      "Tracked spending from reviewed, imported records only. Cash, missing alerts and unconnected accounts are not covered. Refunds and reversals reduce spending; transfers and card repayments are excluded.",
  };
}
export function recurring(s: Store) {
  const groups: Record<string, any[]> = Object.create(null);
  for (const t of s
    .all("transaction")
    .filter(
      (t) =>
        t.reviewed &&
        !t.excluded &&
        t.type === "purchase" &&
        t.status === "posted",
    ))
    (groups[`${t.merchant}|${t.currency}|${t.amountMinor}`] ??= []).push(t);
  return Object.values(groups)
    .filter((v) => v.length >= 2)
    .flatMap((v) => {
      v.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
      const gaps = v
        .slice(1)
        .map(
          (t, i) =>
            (Date.parse(t.timestamp) - Date.parse(v[i].timestamp)) / 86400000,
        );
      return gaps.some((g) => g >= 25 && g <= 35)
        ? [
            {
              merchant: v[0].merchant,
              amount: v[0].amount,
              currency: v[0].currency,
              occurrences: v.length,
              note: "Monthly recurring candidate; confirm before treating as a subscription.",
            },
          ]
        : [];
    });
}
export function parseTransactionAlert(
  text: string,
  sourceId: string,
  timestamp: string,
) {
  const match = text.match(
    /(?:INR|Rs\.?|₹|USD|EUR|GBP)\s*([\d,]+(?:\.\d{1,3})?)/i,
  );
  if (!match) return null;
  const currency = /USD/i.test(match[0])
    ? "USD"
    : /EUR/i.test(match[0])
      ? "EUR"
      : /GBP/i.test(match[0])
        ? "GBP"
        : "INR";
  const type = /fail|declin/i.test(text)
    ? "failed"
    : /pending/i.test(text)
      ? "pending"
      : /revers/i.test(text)
        ? "reversal"
        : /refund/i.test(text)
          ? "refund"
          : /credit card.*(?:payment|paid)|(?:payment|paid).*credit card/i.test(
                text,
              )
            ? "card repayment"
            : /transfer|\bNEFT\b|\bIMPS\b/i.test(text)
              ? "transfer"
              : /credited|salary received/i.test(text)
                ? "income"
                : "purchase";
  const merchant =
    text
      .match(
        /(?:at|to|from)\s+([A-Za-z][\w .&-]{1,60}?)(?:\s+(?:on|using|via|ref)|[,.\n]|$)/i,
      )?.[1]
      ?.trim() || "Needs merchant review";
  return {
    amount: match[1].replaceAll(",", ""),
    currency,
    merchant,
    timestamp,
    timezone: "Asia/Kolkata",
    account: text.match(/(?:XX+|\*\*+)(\d{4})/i)?.[0] || "",
    reference:
      text.match(
        /(?:ref(?:erence)?|txn(?: id)?)[: #.-]*([A-Za-z0-9-]{5,})/i,
      )?.[1] || "",
    type,
    status:
      type === "failed" ? "failed" : type === "pending" ? "pending" : "posted",
    category: "Uncategorized",
    source: "Gmail",
    sourceId,
    confidence: 0.55,
    reviewed: false,
  };
}
