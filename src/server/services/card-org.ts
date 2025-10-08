import crypto from "node:crypto";

import { cacheGetJSON, cacheSetJSON } from "@/server/redis";

const CARD_RATE_TTL_SECONDS = 60 * 30; // 30 minutes

export type CardNetwork = "visa" | "mastercard" | "unionpay" | "amex";

export type CardOrgRateInput = {
  network: CardNetwork;
  transactionCurrency: string;
  settlementCurrency: string;
  date: string; // YYYY-MM-DD
};

export type CardOrgRateQuote = {
  rate: number;
  provider: "mock";
  settlementCurrency: string;
  transactionCurrency: string;
  asOf: string;
};

const normalizeCurrency = (value: string) => value.trim().toUpperCase();

const BASE_TO_USD: Record<string, number> = {
  USD: 1,
  HKD: 0.128,
  EUR: 1.08,
  JPY: 0.0066,
  GBP: 1.27,
  AUD: 0.66,
  CAD: 0.74,
  SGD: 0.73,
  CNY: 0.14,
};

const NETWORK_ADJUSTMENT: Record<CardNetwork, number> = {
  visa: 1,
  mastercard: 0.999,
  unionpay: 1.003,
  amex: 1.007,
};

export async function getCardOrgRate(
  input: CardOrgRateInput,
): Promise<CardOrgRateQuote> {
  const transactionCurrency = normalizeCurrency(input.transactionCurrency);
  const settlementCurrency = normalizeCurrency(input.settlementCurrency);
  const date = input.date;

  const cacheKey = [
    "cardorg",
    "v1",
    input.network,
    transactionCurrency,
    settlementCurrency,
    date,
  ].join(":");

  const cached = await cacheGetJSON<CardOrgRateQuote>(cacheKey);
  if (cached) return cached;

  const baseRate = deriveBaseRate(transactionCurrency, settlementCurrency);
  const syntheticRate = synthesizeRate({
    baseRate,
    network: input.network,
    transactionCurrency,
    settlementCurrency,
    date,
  });

  const quote: CardOrgRateQuote = {
    rate: syntheticRate,
    provider: "mock",
    settlementCurrency,
    transactionCurrency,
    asOf: date,
  };

  await cacheSetJSON(cacheKey, quote, CARD_RATE_TTL_SECONDS);

  return quote;
}

function deriveBaseRate(from: string, to: string) {
  if (from === to) return 1;

  const fromToUsd = BASE_TO_USD[from] ?? 1;
  const toToUsd = BASE_TO_USD[to] ?? 1;

  // Convert transaction currency -> USD -> settlement currency.
  const usdToSettlement = 1 / toToUsd;
  return fromToUsd * usdToSettlement;
}

function synthesizeRate(args: {
  baseRate: number;
  network: CardNetwork;
  transactionCurrency: string;
  settlementCurrency: string;
  date: string;
}) {
  const { baseRate, network, transactionCurrency, settlementCurrency, date } =
    args;

  const seed = `${network}:${transactionCurrency}:${settlementCurrency}:${date}`;
  const variation = randomWithin(seed, { min: -0.025, max: 0.03 });
  const networkBias = NETWORK_ADJUSTMENT[network] ?? 1;

  const rate = baseRate * (1 + variation) * networkBias;
  return Number.parseFloat(rate.toFixed(6));
}

function randomWithin(
  seed: string,
  range: { min: number; max: number },
): number {
  const hash = crypto.createHash("sha256").update(seed).digest("hex");
  const int = Number.parseInt(hash.slice(0, 8), 16);
  const normalized = int / 0xffffffff;
  return range.min + normalized * (range.max - range.min);
}
