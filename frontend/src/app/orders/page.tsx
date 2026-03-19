import { RecentOrders } from "@/components/order-builder/recent-orders";

export default function OrdersPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-[1200px] mx-auto p-8">
        <RecentOrders />
      </div>
    </main>
  );
}
