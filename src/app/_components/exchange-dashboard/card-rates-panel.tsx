import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

import type { CardRate, Currency } from "./types";
import { BreakdownItem } from "./breakdown-item";
import { FiltersBar } from "./filters-bar";

export type CardRatesPanelProps = {
  cards?: CardRate[];
  currencies?: Currency[];
  date: string;
  onDateChange: (value: string) => void;
  currency: string;
  onCurrencyChange: (value: string) => void;
  amount: number;
  onAmountChange: (value: number) => void;
  isLoading: boolean;
};

export function CardRatesPanel(props: CardRatesPanelProps) {
  const {
    cards,
    currencies,
    date,
    onDateChange,
    currency,
    onCurrencyChange,
    amount,
    onAmountChange,
    isLoading,
  } = props;

  return (
    <div className="flex flex-col gap-6">
      <FiltersBar
        date={date}
        onDateChange={onDateChange}
        currency={currency}
        onCurrencyChange={onCurrencyChange}
        currencies={currencies}
        dateLabel="交易日期"
        currencyLabel="交易币种"
        amount={amount}
        onAmountChange={onAmountChange}
      />

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-lg border bg-card py-12 text-sm text-muted-foreground">
          <Spinner />
          正在加载银行卡测算...
        </div>
      ) : cards && cards.length > 0 ? (
        <div className="flex flex-col gap-4">
          {cards.map((card) => (
            <Card key={card.cardId}>
              <CardHeader className="space-y-3 pb-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-col">
                    <CardTitle className="text-base font-semibold">
                      {card.cardName}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {card.bankName} · {card.network.toUpperCase()} · 结算货币 {card.settlementCurrency}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <details className="group rounded-md border border-dashed border-muted px-4 py-3 transition-all">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-muted-foreground">
                    <div className="flex flex-wrap gap-2">
                  <Badge>实际 {card.breakdown.finalCny.toFixed(2)}</Badge>
                  <Badge variant="secondary">
                    汇率 {card.breakdown.effectiveRate.toFixed(4)}
                  </Badge>
                </div>
                    <span className="text-xs text-muted-foreground transition group-open:rotate-180">
                      ▼
                    </span>
                  </summary>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <BreakdownItem
                      label="原始金额"
                      value={`${card.breakdown.originalAmount.toFixed(2)} ${card.transactionCurrency}`}
                    />
                    <BreakdownItem
                      label="卡组织结算金额"
                      value={`${card.breakdown.settlementAmount.toFixed(2)} ${card.settlementCurrency}`}
                    />
                    <BreakdownItem
                      label="购汇成本"
                      value={`${card.breakdown.amountInCny.toFixed(2)} RMB`}
                    />
                    <BreakdownItem
                      label="返现"
                      value={`${card.breakdown.cashbackCny.toFixed(2)} RMB (比例 ${(card.cashbackRate * 100).toFixed(1)}%)`}
                    />
                    <BreakdownItem
                      label="转换手续费"
                      value={`${card.breakdown.conversionFeeCny.toFixed(2)} RMB (比例 ${(card.conversionFeeRate * 100).toFixed(1)}%)`}
                    />
                    <BreakdownItem
                      label="最终支出"
                      value={`${card.breakdown.finalCny.toFixed(2)} RMB`}
                      highlight
                    />
                  </div>
                </details>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
