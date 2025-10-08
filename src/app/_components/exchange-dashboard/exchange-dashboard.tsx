"use client";

import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, type RouterOutputs } from "@/trpc/react";

import { BankRatesPanel } from "./bank-rates-panel";
import { CardRatesPanel } from "./card-rates-panel";

const todayISO = new Date().toISOString().slice(0, 10);

type Bank = RouterOutputs["rates"]["listBanks"][number];
type Currency = RouterOutputs["rates"]["listCurrencies"][number];

export function ExchangeDashboard() {
  const [activeTab, setActiveTab] = useState<"bank" | "card">("bank");
  const [bankDate, setBankDate] = useState(todayISO);
  const [bankCurrency, setBankCurrency] = useState("USD");
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const [cardDate, setCardDate] = useState(todayISO);
  const [cardCurrency, setCardCurrency] = useState("HKD");
  const [cardAmount, setCardAmount] = useState(100);

  const { data: banks } = api.rates.listBanks.useQuery(undefined, {
    staleTime: 1000 * 60 * 60,
  });
  const { data: currencies } = api.rates.listCurrencies.useQuery(undefined, {
    staleTime: 1000 * 60 * 60,
  });

  useEffect(() => {
    if (!selectedBank && banks?.length) {
      setSelectedBank(banks[0]!.id);
    }
  }, [banks, selectedBank]);

  const bankRatesQuery = api.rates.bankRates.useQuery(
    { date: bankDate, currency: bankCurrency as Currency["code"] },
    {
      enabled: Boolean(bankDate && bankCurrency),
      refetchOnWindowFocus: false,
    },
  );

  const bankCurrencyRatesQuery = api.rates.bankCurrencyRates.useQuery(
    {
      date: bankDate,
      bankId: (selectedBank ??
        banks?.[0]?.id ??
        "icbc") as Bank["id"],
    },
    {
      enabled: Boolean(
        isDetailOpen && bankDate && (selectedBank ?? banks?.[0]?.id),
      ),
      refetchOnWindowFocus: false,
    },
  );

  const cardRatesQuery = api.rates.cardRates.useQuery(
    {
      date: cardDate,
      transactionCurrency: cardCurrency as Currency["code"],
      amount: cardAmount,
    },
    {
      enabled: Boolean(cardDate && cardCurrency && cardAmount > 0),
      refetchOnWindowFocus: false,
    },
  );

  const handleOpenDetail = () => setIsDetailOpen(true);
  const handleCloseDetail = () => setIsDetailOpen(false);

  return (
    <section className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-4 pb-16 pt-8">
      <header className="flex flex-col gap-2">
        <Badge variant="secondary" className="w-fit">
          实时汇率工具
        </Badge>
        <h1 className="text-2xl font-semibold sm:text-3xl">
          银行与银行卡汇率测算
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          快速比较购汇/结汇价格、卡组织换汇成本与返现收益。
        </p>
      </header>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as "bank" | "card")}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-2 gap-2 sm:inline-flex sm:w-max sm:gap-0">
          <TabsTrigger value="bank" className="sm:min-w-[160px]">
            银行汇率
          </TabsTrigger>
          <TabsTrigger value="card" className="sm:min-w-[160px]">
            银行卡测算
          </TabsTrigger>
        </TabsList>
        <TabsContent value="bank">
          <BankRatesPanel
            banks={banks}
            currencies={currencies}
            bankRates={bankRatesQuery.data}
            bankDetail={bankCurrencyRatesQuery.data}
            isLoadingRates={bankRatesQuery.isLoading}
            isLoadingDetail={bankCurrencyRatesQuery.isLoading}
            selectedBankId={selectedBank}
            onSelectBank={setSelectedBank}
            date={bankDate}
            onDateChange={setBankDate}
            currency={bankCurrency}
            onCurrencyChange={setBankCurrency}
            isDetailOpen={isDetailOpen}
            onOpenDetail={handleOpenDetail}
            onCloseDetail={handleCloseDetail}
          />
        </TabsContent>
        <TabsContent value="card">
          <CardRatesPanel
            cards={cardRatesQuery.data}
            currencies={currencies}
            date={cardDate}
            onDateChange={setCardDate}
            currency={cardCurrency}
            onCurrencyChange={setCardCurrency}
            amount={cardAmount}
            onAmountChange={setCardAmount}
            isLoading={cardRatesQuery.isLoading}
          />
        </TabsContent>
      </Tabs>
    </section>
  );
}
