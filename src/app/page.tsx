import { api, HydrateClient } from "@/trpc/server";
import { ExchangeDashboard } from "./_components/exchange-dashboard";

export default async function Home() {
  const todayISO = new Date().toISOString().slice(0, 10);

  await prefetchHomeData(todayISO);

  return (
    <HydrateClient>
      <ExchangeDashboard />
    </HydrateClient>
  );
}

async function prefetchHomeData(date: string) {
  const tasks: Array<Promise<unknown>> = [
    api.rates.listBanks.prefetch(),
    api.rates.listCurrencies.prefetch(),
    api.rates.bankRates.prefetch({ date, currency: "USD" }),
    api.rates.bankCurrencyRates.prefetch({
      date,
      bankId: "icbc",
    }),
    api.rates.cardRates.prefetch({
      date,
      transactionCurrency: "HKD",
      amount: 100,
    }),
  ];

  const results = await Promise.allSettled(tasks);
  const failures = results.filter(
    (result): result is PromiseRejectedResult =>
      result.status === "rejected",
  );

  if (failures.length > 0) {
    console.warn(
      `[home] Prefetch skipped (${failures.length} failure${failures.length > 1 ? "s" : ""}); falling back to client queries.`,
    );
  }
}
