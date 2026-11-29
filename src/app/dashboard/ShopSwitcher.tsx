"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BRAND_DOMAIN } from "@/lib/brand";
import { MAX_SHOPS_PER_OWNER } from "@/lib/shops/limits";

export type SwitcherShop = { id: string; name: string; slug: string; avatarUrl: string | null };

/** Makes one of the owner's shops the one the dashboard manages. */
export async function selectActiveShop(shopId: string) {
  const response = await fetch("/api/seller/active-shop", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ shopId }),
  });
  if (!response.ok) throw new Error("เปลี่ยนร้านไม่สำเร็จ กรุณาลองใหม่");
}

function Avatar({ shop }: { shop: SwitcherShop }) {
  return shop.avatarUrl
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={shop.avatarUrl} alt="" className="size-7 shrink-0 rounded-full object-cover" />
    : <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-paper">{shop.name.slice(0, 1).toUpperCase()}</span>;
}

/** The owner's shops, the active one first, and a way to open another until the cap. */
export function ShopSwitcher({ shops, activeId }: { shops: SwitcherShop[]; activeId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const active = shops.find(shop => shop.id === activeId) ?? shops[0];
  if (!active) return null;

  async function choose(shopId: string, close: () => void) {
    if (shopId === active.id) { close(); return; }
    setBusy(shopId); setError("");
    try {
      await selectActiveShop(shopId);
      close();
      router.push("/dashboard/products");
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "เปลี่ยนร้านไม่สำเร็จ");
    } finally { setBusy(null); }
  }

  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-line bg-paper px-2.5 py-2 text-left [&::-webkit-details-marker]:hidden">
        <Avatar shop={active} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-ink">{active.name}</span>
          {/* The mobile header has no room for the URL; the sidebar does. */}
          <span className="hidden truncate text-[10px] text-muted sm:block">{BRAND_DOMAIN}/{active.slug}</span>
        </span>
        <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted transition group-open:rotate-180" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </summary>
      <div className="absolute inset-x-0 top-full z-50 mt-1 rounded-xl border border-line bg-paper p-1.5 shadow-lift-4">
        <ul aria-label="เลือกร้าน">
          {shops.map(shop => <li key={shop.id}>
            <button type="button" disabled={busy !== null} aria-current={shop.id === active.id ? "true" : undefined}
              onClick={event => { const menu = event.currentTarget.closest("details"); choose(shop.id, () => menu?.removeAttribute("open")); }}
              className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition disabled:opacity-60 ${shop.id === active.id ? "bg-accent-soft text-accent" : "text-ink hover:bg-paper-dim"}`}>
              <Avatar shop={shop} />
              <span className="min-w-0 flex-1 truncate">{busy === shop.id ? "กำลังเปลี่ยน..." : shop.name}</span>
            </button>
          </li>)}
        </ul>
        {shops.length < MAX_SHOPS_PER_OWNER
          ? <Link href="/dashboard/products?create=1" className="mt-1 flex items-center gap-2 rounded-lg border-t border-line px-2 py-2 text-sm font-medium text-accent hover:bg-paper-dim">+ เปิดร้านใหม่</Link>
          : <p className="mt-1 border-t border-line px-2 py-2 text-xs text-muted">เปิดครบ {MAX_SHOPS_PER_OWNER} ร้านแล้ว</p>}
        {error && <p role="alert" className="px-2 pb-1 text-xs text-red-600">{error}</p>}
      </div>
    </details>
  );
}
