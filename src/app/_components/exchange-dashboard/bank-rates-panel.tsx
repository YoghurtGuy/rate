import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type {
  Bank,
  Currency,
  BankRate,
  BankCurrencyRates,
} from "./types";
import { FiltersBar } from "./filters-bar";

export type BankRatesPanelProps = {
  banks?: Bank[];
  currencies?: Currency[];
  bankRates?: BankRate[];
  bankDetail?: BankCurrencyRates;
  isLoadingRates: boolean;
  isLoadingDetail: boolean;
  selectedBankId: string | null;
  onSelectBank: (bankId: string) => void;
  date: string;
  onDateChange: (value: string) => void;
  currency: string;
  onCurrencyChange: (value: string) => void;
  isDetailOpen: boolean;
  onOpenDetail: () => void;
  onCloseDetail: () => void;
};

export function BankRatesPanel(props: BankRatesPanelProps) {
  const {
    banks,
    currencies,
    bankRates,
    bankDetail,
    isLoadingRates,
    isLoadingDetail,
    selectedBankId,
    onSelectBank,
    date,
    onDateChange,
    currency,
    onCurrencyChange,
    isDetailOpen,
    onOpenDetail,
    onCloseDetail,
  } = props;

  const selectedBankMeta = useMemo(
    () => banks?.find((bank) => bank.id === selectedBankId),
    [banks, selectedBankId],
  );

  const handleRowClick = (bankId: string) => {
    onSelectBank(bankId);
    onOpenDetail();
  };

  return (
    <div className="flex flex-col gap-6">
      <FiltersBar
        date={date}
        onDateChange={onDateChange}
        currency={currency}
        onCurrencyChange={onCurrencyChange}
        currencies={currencies}
        dateLabel="结算日期"
        currencyLabel="币种"
      />

      <div className="overflow-hidden rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-1/3">银行</TableHead>
              <TableHead className="text-center">购汇</TableHead>
              <TableHead className="text-center">结汇</TableHead>
              {/* <TableHead className="text-center">日期</TableHead> */}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoadingRates ? (
              <TableRow>
                <TableCell colSpan={4}>
                  <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                    <Spinner />
                    正在加载银行汇率...
                  </div>
                </TableCell>
              </TableRow>
            ) : bankRates && bankRates.length > 0 ? (
              bankRates.map((rate) => (
                <TableRow
                  key={rate.bankId}
                  data-state={
                    selectedBankId === rate.bankId ? "selected" : undefined
                  }
                  onClick={() => handleRowClick(rate.bankId)}
                  className="cursor-pointer"
                >
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{rate.bankName}</span>
                      {/* <span className="text-xs text-muted-foreground">
                        {rate.currency} · {rate.unit}单位
                      </span> */}
                    </div>
                  </TableCell>
                  <TableCell className="text-center text-emerald-600">
                    {rate.buyRate.toFixed(4)}
                  </TableCell>
                  <TableCell className="text-center text-rose-600">
                    {rate.sellRate.toFixed(4)}
                  </TableCell>
                  {/* <TableCell className="text-center text-muted-foreground">
                    {rate.date}
                  </TableCell> */}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-6 text-center text-sm text-muted-foreground"
                >
                  暂无银行数据
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog
        open={isDetailOpen}
        onOpenChange={(open) => {
          if (open) onOpenDetail();
          else onCloseDetail();
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedBankMeta?.name ?? "银行币种详情"}</DialogTitle>
            <DialogDescription>{date}</DialogDescription>
          </DialogHeader>

          {isLoadingDetail ? (
            <div className="flex items-center justify-center py-6">
              <Spinner />
            </div>
          ) : bankDetail && bankDetail.length > 0 ? (
            <div className="overflow-hidden rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-1/2">币种</TableHead>
                    <TableHead className="text-center">购汇</TableHead>
                    <TableHead className="text-center">结汇</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bankDetail.map((item) => (
                    <TableRow key={item.currency}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {item.currency}{/* （{item.unit}单位） */}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center text-emerald-600">
                        {item.buyRate.toFixed(4)}
                      </TableCell>
                      <TableCell className="text-center text-rose-600">
                        {item.sellRate.toFixed(4)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              暂无该银行的币种数据。
            </p>
          )}

          <DialogFooter className="pt-4">
            <Button variant="secondary" onClick={onCloseDetail}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
