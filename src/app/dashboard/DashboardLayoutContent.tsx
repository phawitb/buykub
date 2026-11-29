import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { BRAND_NAME } from "@/lib/brand";
import { DashboardMain } from "./DashboardMain";
import { DashboardNavigation } from "./DashboardNavigation";
import { SignOutButton } from "./SignOutButton";
import { ShopSwitcher, type SwitcherShop } from "./ShopSwitcher";

type DashboardUser = {
  email: string | null;
  fullName: string | null;
  avatarUrl: string | null;
};

type DashboardShop = {
  name: string;
  slug: string;
  avatarUrl: string | null;
} | null;

export function DashboardLayoutContent({
  children,
  user,
  shop,
  shops = [],
  activeShopId = null,
  isAdmin = false,
}: {
  children: React.ReactNode;
  user: DashboardUser;
  shop: DashboardShop;
  shops?: SwitcherShop[];
  activeShopId?: string | null;
  isAdmin?: boolean;
}) {
  // The footer is the signed-in Google account; the shop lives in the switcher above.
  const displayName = user.fullName ?? user.email ?? BRAND_NAME;
  const avatarUrl = user.avatarUrl;

  return (
    <div className="flex min-h-screen flex-col sm:flex-row">
      <header className="flex items-center justify-between border-b border-line bg-paper px-5 py-3 sm:hidden">
        <Link href="/" aria-label="BUYKUB"><BrandLogo className="text-lg" /></Link>
        {activeShopId && <div className="mx-3 min-w-0 max-w-[14rem] flex-1"><ShopSwitcher shops={shops} activeId={activeShopId} /></div>}
        <SignOutButton />
      </header>
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col overflow-y-auto border-r border-line bg-paper-dim px-5 py-6 sm:flex">
        <Link
          href="/"
          className="mb-10 text-ink"
        >
          <BrandLogo className="text-lg" />
        </Link>

        {activeShopId && <div className="-mt-6 mb-4"><ShopSwitcher shops={shops} activeId={activeShopId} /></div>}

        <DashboardNavigation hasShop={Boolean(shop)} isAdmin={isAdmin} />

        <div className="mt-auto border-t border-line pt-4">
          <div className="flex items-center gap-3">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-xs font-bold text-paper">
                {displayName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-ink">{displayName}</p>
              {user.email && user.email !== displayName && (
                <p className="mt-0.5 truncate text-[10px] text-muted">{user.email}</p>
              )}
            </div>
          </div>
          <div className="mt-3">
            <SignOutButton />
          </div>
        </div>
      </aside>

      <DashboardMain>
        {children}
      </DashboardMain>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
        <DashboardNavigation mobile hasShop={Boolean(shop)} isAdmin={isAdmin} />
      </div>
    </div>
  );
}
