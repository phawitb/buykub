import { PurchaseLibrary } from "@/features/purchases/PurchaseLibrary";
import { getPurchaseLibrary, getShopTryouts } from "@/lib/purchases/library";
import type { Purchase, ShopTryout } from "@/lib/purchases/types";

export const dynamic = "force-dynamic";

export default async function PurchasesPage() {
  let purchases: Purchase[] = [];
  let failed = false;
  try {
    purchases = await getPurchaseLibrary();
  } catch {
    failed = true;
  }
  // The seller's own products are a convenience; their failure never hides purchases.
  const tryouts: ShopTryout[] = await getShopTryouts().catch(() => []);

  return <PurchaseLibrary purchases={purchases} failed={failed} tryouts={tryouts} />;
}
