import crypto from "node:crypto";

export type BankId =
  | "icbc"
  | "ccb"
  | "abc"
  | "boc"
  | "cmb"
  | "spdb"
  | "citic"
  | "cmbc"
  | "ceb"
  | "psbc";

export type CurrencyCode =
  | "USD"
  | "HKD"
  | "EUR"
  | "JPY"
  | "GBP"
  | "AUD"
  | "CAD"
  | "SGD";

export type BankRate = {
  bankId: BankId;
  bankName: string;
  currency: CurrencyCode;
  date: string;
  unit: number;
  buyRate: number;
  sellRate: number;
};

type BankMeta = {
  id: BankId;
  name: string;
};

type CurrencyMeta = {
  code: CurrencyCode;
  name: string;
  unit: number;
  baseMid: number;
};

const BANKS: BankMeta[] = [
  { id: "icbc", name: "中国工商银行" },
  { id: "ccb", name: "中国建设银行" },
  { id: "abc", name: "中国农业银行" },
  { id: "boc", name: "中国银行" },
  { id: "cmb", name: "招商银行" },
  { id: "spdb", name: "浦发银行" },
  { id: "citic", name: "中信银行" },
  { id: "cmbc", name: "民生银行" },
  { id: "ceb", name: "光大银行" },
  { id: "psbc", name: "邮储银行" },
];

const CURRENCIES: CurrencyMeta[] = [
  { code: "USD", name: "美元", unit: 1, baseMid: 7.12 },
  { code: "HKD", name: "港币", unit: 1, baseMid: 0.91 },
  { code: "EUR", name: "欧元", unit: 1, baseMid: 7.75 },
  { code: "JPY", name: "日元", unit: 100, baseMid: 4.82 },
  { code: "GBP", name: "英镑", unit: 1, baseMid: 9.01 },
  { code: "AUD", name: "澳大利亚元", unit: 1, baseMid: 4.73 },
  { code: "CAD", name: "加拿大元", unit: 1, baseMid: 5.28 },
  { code: "SGD", name: "新加坡元", unit: 1, baseMid: 5.24 },
];

export const BANK_LIST = BANKS;
export const CURRENCY_LIST = CURRENCIES;

export function listBanks() {
  return BANKS;
}

export function listCurrencies() {
  return CURRENCIES;
}

export function generateBankRate(args: {
  bankId: BankId;
  currency: CurrencyCode;
  date: string;
}): BankRate {
  const bank = BANKS.find((item) => item.id === args.bankId);
  if (!bank) throw new Error(`Unknown bank ${args.bankId}`);

  const currency = CURRENCIES.find((item) => item.code === args.currency);
  if (!currency) throw new Error(`Unknown currency ${args.currency}`);

  const seedBase = `${args.bankId}:${args.currency}:${args.date}`;

  const mid =
    currency.baseMid +
    randomWithin(seedBase + ":middelta", {
      min: -0.08,
      max: 0.08,
    });

  const spread = randomWithin(seedBase + ":spread", { min: 0.015, max: 0.11 });

  const buyRate =
    mid - randomWithin(seedBase + ":bidOffset", { min: 0.01, max: 0.05 });
  const sellRate = buyRate + spread;

  return {
    bankId: bank.id,
    bankName: bank.name,
    currency: currency.code,
    date: args.date,
    unit: currency.unit,
    buyRate: roundTo4(buyRate),
    sellRate: roundTo4(sellRate),
  };
}

export function generateRatesForBank(args: {
  bankId: BankId;
  date: string;
}): BankRate[] {
  return CURRENCIES.map((currency) =>
    generateBankRate({
      bankId: args.bankId,
      currency: currency.code,
      date: args.date,
    }),
  );
}

function roundTo4(value: number) {
  return Number.parseFloat(value.toFixed(4));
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
