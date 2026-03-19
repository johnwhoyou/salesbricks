import { OrderBuilder } from "@/components/order-builder/order-builder";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border px-8 py-4">
        <h1 className="text-sm font-semibold text-foreground">Order Builder</h1>
      </header>
      <OrderBuilder />
    </main>
  );
}
