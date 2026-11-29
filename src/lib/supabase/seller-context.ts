import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isGoogleUser } from "@/lib/auth";
import { ACTIVE_SHOP_COOKIE } from "@/lib/shops/limits";
import { createClient } from "./server";

// React cache is scoped to one server render, never shared between visitors.
export const getSellerContext = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (!isGoogleUser(user)) redirect("/login?error=auth&reason=google_required");
  const { data, error } = await supabase.from("shops")
    .select("id, name, slug, avatar_url").eq("owner_id", user.id)
    .order("created_at", { ascending: true }).order("id", { ascending: true });
  if (error) throw error;
  const shops = data ?? [];
  // The cookie only picks among the owner's own shops; anything else falls back to the oldest.
  const chosen = (await cookies()).get(ACTIVE_SHOP_COOKIE)?.value;
  const shop = shops.find(item => item.id === chosen) ?? shops[0] ?? null;
  return { supabase, user, shop, shops };
});
