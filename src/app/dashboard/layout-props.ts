import type { getSellerContext } from "@/lib/supabase/seller-context";
import { isPlatformAdminUser } from "@/lib/admin/access";

type SellerContext = Awaited<ReturnType<typeof getSellerContext>>;

/** The workspace chrome every page under the sidebar shares: account, active shop, switcher, admin link. */
export function dashboardLayoutProps({ user, shop, shops }: Pick<SellerContext, "user" | "shop" | "shops">) {
  return {
    isAdmin: isPlatformAdminUser(user),
    user: {
      email: user.email ?? null,
      fullName: user.user_metadata?.full_name ?? null,
      avatarUrl: user.user_metadata?.avatar_url ?? null,
    },
    shop: shop ? { name: shop.name, slug: shop.slug, avatarUrl: shop.avatar_url } : null,
    shops: shops.map(item => ({ id: item.id, name: item.name, slug: item.slug, avatarUrl: item.avatar_url })),
    activeShopId: shop?.id ?? null,
  };
}
