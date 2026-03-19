import { OrderBuilder } from "@/components/order-builder/order-builder";

export default function Home() {
  return (
    <div className="h-full flex flex-col">
      <header className="h-12 shrink-0 flex items-center justify-between px-6 border-b border-border bg-white">
        <div className="flex items-center gap-3">
          <span className="text-[13px] font-semibold text-foreground tracking-tight">Salesbrick</span>
          <span className="text-muted-foreground font-light text-lg">/</span>
          <span className="text-[13px] text-muted-foreground">New Order</span>
        </div>
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded">Draft</span>
      </header>
      <OrderBuilder />
    </div>
  );
}
