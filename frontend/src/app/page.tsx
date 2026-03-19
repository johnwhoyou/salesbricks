import { OrderBuilder } from "@/components/order-builder/order-builder";

export default function Home() {
  return (
    <div className="h-full flex flex-col">
      {/* Vercel-style top bar */}
      <header className="h-12 shrink-0 flex items-center px-6 border-b border-[#222]">
        <div className="flex items-center gap-3">
          <svg width="18" height="18" viewBox="0 0 76 65" fill="white">
            <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" />
          </svg>
          <div className="w-px h-4 bg-[#333] -rotate-[20deg]" />
          <span className="text-[13px] font-medium text-[#ededed]">
            Order Builder
          </span>
        </div>
      </header>
      <OrderBuilder />
    </div>
  );
}
