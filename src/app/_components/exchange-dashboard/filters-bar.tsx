import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { Currency } from "./types";

export type FiltersBarProps = {
  date: string;
  onDateChange: (value: string) => void;
  currency: string;
  onCurrencyChange: (value: string) => void;
  currencies?: Currency[];
  dateLabel: string;
  currencyLabel: string;
  amount?: number;
  onAmountChange?: (value: number) => void;
};

export function FiltersBar(props: FiltersBarProps) {
  const {
    date,
    onDateChange,
    currency,
    onCurrencyChange,
    currencies,
    dateLabel,
    currencyLabel,
    amount,
    onAmountChange,
  } = props;

  return (
    <Card>
      <CardContent className="grid gap-4 p-4 sm:grid-cols-3 sm:p-6">
        <div className="flex flex-col gap-2">
          <label
            htmlFor={`${dateLabel}-input`}
            className="text-sm font-medium text-muted-foreground"
          >
            {dateLabel}
          </label>
          <Input
            id={`${dateLabel}-input`}
            type="date"
            value={date}
            onChange={(event) => onDateChange(event.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor={`${currencyLabel}-select`}
            className="text-sm font-medium text-muted-foreground"
          >
            {currencyLabel}
          </label>
          <Select value={currency} onValueChange={onCurrencyChange}>
            <SelectTrigger id={`${currencyLabel}-select`}>
              <SelectValue placeholder="选择币种" />
            </SelectTrigger>
            <SelectContent>
              {currencies?.map((item) => (
                <SelectItem key={item.code} value={item.code}>
                  {item.code} · {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {onAmountChange ? (
          <div className="flex flex-col gap-2">
            <label
              htmlFor="amount-input"
              className="text-sm font-medium text-muted-foreground"
            >
              金额
            </label>
            <Input
              id="amount-input"
              type="number"
              min={0}
              value={amount?.toString() ?? ""}
              onChange={(event) => {
                const next = Number.parseFloat(event.target.value || "0");
                onAmountChange(Number.isNaN(next) ? 0 : next);
              }}
            />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
