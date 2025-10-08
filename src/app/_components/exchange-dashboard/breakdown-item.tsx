import { cn } from "@/lib/utils";

export type BreakdownItemProps = {
  label: string;
  value: string;
  highlight?: boolean;
};

export function BreakdownItem({ label, value, highlight }: BreakdownItemProps) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-dashed border-muted p-3">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span
        className={cn(
          "text-sm font-medium text-foreground",
          highlight && "text-primary",
        )}
      >
        {value}
      </span>
    </div>
  );
}
