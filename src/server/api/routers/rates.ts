import { z } from "zod";

import {
  generateBankRate,
  generateRatesForBank,
  listBanks,
  listCurrencies,
  type BankId,
  type CurrencyCode,
} from "@/server/services/bank-rates";
import {
  getCardOrgRate,
  type CardNetwork,
} from "@/server/services/card-org";
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";

const banksEnum = z.enum(
  listBanks().map((bank) => bank.id) as [BankId, ...BankId[]],
);

const currencyEnum = z.enum(
  listCurrencies().map((currency) => currency.code) as [
    CurrencyCode,
    ...CurrencyCode[],
  ],
);

const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "日期格式应为YYYY-MM-DD");

type CardDefinition = {
  id: string;
  bankId: BankId;
  bankName: string;
  name: string;
  network: CardNetwork;
  settlementCurrency: CurrencyCode;
  cashbackRate: number;
  conversionFeeRate: number;
};

const CARD_DEFINITIONS: CardDefinition[] = [
  {
    id: "icbc-mastercard-global",
    bankId: "icbc",
    bankName: "中国工商银行",
    name: "工银环球旅行世界卡",
    network: "mastercard",
    settlementCurrency: "USD",
    cashbackRate: 0.01,
    conversionFeeRate: 0,
  },
  {
    id: "ccb-visa-infinite",
    bankId: "ccb",
    bankName: "中国建设银行",
    name: "建行Visa无限卡",
    network: "visa",
    settlementCurrency: "USD",
    cashbackRate: 0.012,
    conversionFeeRate: 0.005,
  },
  {
    id: "cmb-unionpay-elite",
    bankId: "cmb",
    bankName: "招商银行",
    name: "招商银行全币种白金卡",
    network: "unionpay",
    settlementCurrency: "USD",
    cashbackRate: 0.008,
    conversionFeeRate: 0.002,
  },
  {
    id: "boc-amex-premium",
    bankId: "boc",
    bankName: "中国银行",
    name: "中行运通高端卡",
    network: "amex",
    settlementCurrency: "USD",
    cashbackRate: 0.015,
    conversionFeeRate: 0.008,
  },
  {
    id: "abc-mastercard-young",
    bankId: "abc",
    bankName: "中国农业银行",
    name: "农行青春Mastercard",
    network: "mastercard",
    settlementCurrency: "USD",
    cashbackRate: 0.006,
    conversionFeeRate: 0.003,
  },
];

export const ratesRouter = createTRPCRouter({
  listBanks: publicProcedure.query(() => listBanks()),
  listCurrencies: publicProcedure.query(() => listCurrencies()),
  bankRates: publicProcedure
    .input(
      z.object({
        date: isoDateSchema,
        currency: currencyEnum.default("USD"),
      }),
    )
    .query(({ input }) => {
      return listBanks().map((bank) =>
        generateBankRate({
          bankId: bank.id,
          currency: input.currency,
          date: input.date,
        }),
      );
    }),
  bankCurrencyRates: publicProcedure
    .input(
      z.object({
        date: isoDateSchema,
        bankId: banksEnum,
      }),
    )
    .query(({ input }) => {
      return generateRatesForBank({
        bankId: input.bankId,
        date: input.date,
      });
    }),
  cardRates: publicProcedure
    .input(
      z.object({
        date: isoDateSchema,
        transactionCurrency: currencyEnum.default("HKD"),
        amount: z.number().positive().default(100),
      }),
    )
    .query(async ({ input }) => {
      const cards = await Promise.all(
        CARD_DEFINITIONS.map(async (card) => {
          const orgQuote = await getCardOrgRate({
            network: card.network,
            transactionCurrency: input.transactionCurrency,
            settlementCurrency: card.settlementCurrency,
            date: input.date,
          });

          const bankRate = generateBankRate({
            bankId: card.bankId,
            currency: card.settlementCurrency,
            date: input.date,
          });

          const settlementAmount = orgQuote.rate * input.amount;
          const amountInCny = settlementAmount * bankRate.buyRate;
          const cashbackSettlement = settlementAmount * card.cashbackRate;
          const cashbackCny = cashbackSettlement * bankRate.sellRate;
          const conversionFeeTransaction =
            input.amount * card.conversionFeeRate;
          const conversionFeeSettlement =
            conversionFeeTransaction * orgQuote.rate;
          const conversionFeeCny = conversionFeeSettlement * bankRate.sellRate;
          const finalCny =
            amountInCny - cashbackCny - conversionFeeCny;

          return {
            cardId: card.id,
            cardName: card.name,
            bankId: card.bankId,
            bankName: card.bankName,
            network: card.network,
            settlementCurrency: card.settlementCurrency,
            transactionCurrency: input.transactionCurrency,
            cardOrgRate: roundTo4(orgQuote.rate),
            bankBuyRate: roundTo4(bankRate.buyRate),
            bankSellRate: roundTo4(bankRate.sellRate),
            cashbackRate: card.cashbackRate,
            conversionFeeRate: card.conversionFeeRate,
            breakdown: {
              originalAmount: input.amount,
              settlementAmount: roundTo2(settlementAmount),
              amountInCny: roundTo2(amountInCny),
              cashbackSettlement: roundTo2(cashbackSettlement),
              cashbackCny: roundTo2(cashbackCny),
              conversionFeeTransaction: roundTo2(conversionFeeTransaction),
              conversionFeeCny: roundTo2(conversionFeeCny),
              finalCny: roundTo2(finalCny),
              effectiveRate: roundTo4(finalCny / input.amount),
            },
            rateProvider: orgQuote.provider,
            rateAsOf: orgQuote.asOf,
          };
        }),
      );

      return cards;
    }),
});

function roundTo4(value: number) {
  return Number.parseFloat(value.toFixed(4));
}

function roundTo2(value: number) {
  return Number.parseFloat(value.toFixed(2));
}
