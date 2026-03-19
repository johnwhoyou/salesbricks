import { OrderBuilder } from "@/components/order-builder/order-builder";

export default function Home() {
  return (
    <div className="h-full flex flex-col">
      <header className="h-11 shrink-0 flex items-center px-5 border-b border-border/60">
        <div className="flex items-center gap-2">
          <div className="w-[14px] h-[14px] rounded-[3px] bg-foreground/85" />
          <span className="text-[13px] font-semibold tracking-tight text-foreground/90">
            Salesbrick
          </span>
          <span className="text-[13px] text-muted-foreground/50">/</span>
          <span className="text-[13px] text-muted-foreground">New Order</span>
        </div>
      </header>
      <OrderBuilder />
    </div>
  );
}
