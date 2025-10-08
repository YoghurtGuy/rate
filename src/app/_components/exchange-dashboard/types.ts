import { type RouterOutputs } from "@/trpc/react";

export type Bank = RouterOutputs["rates"]["listBanks"][number];
export type Currency = RouterOutputs["rates"]["listCurrencies"][number];
export type BankRate = RouterOutputs["rates"]["bankRates"][number];
export type BankCurrencyRates = RouterOutputs["rates"]["bankCurrencyRates"];
export type CardRate = RouterOutputs["rates"]["cardRates"][number];
