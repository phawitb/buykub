import { createClient } from "@/lib/supabase/server";
import { isGoogleUser } from "@/lib/auth";
import { ACTIVE_SHOP_COOKIE } from "@/lib/shops/limits";

/** Picks which of the caller's shops the dashboard manages. */
export async function POST(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return Response.json({ error: "Forbidden" }, { status: 403, headers });
  }
  const body = await request.json().catch(() => null) as { shopId?: unknown } | null;
  const shopId = typeof body?.shopId === "string" ? body.shopId : "";
  if (!/^[0-9a-f-]{36}$/i.test(shopId)) return Response.json({ error: "Invalid shop" }, { status: 400, headers });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isGoogleUser(user)) return Response.json({ error: "Unauthorized" }, { status: 401, headers });
  const { data: shop, error } = await supabase.from("shops").select("id").eq("id", shopId).eq("owner_id", user.id).maybeSingle();
  if (error) return Response.json({ error: "Unavailable" }, { status: 503, headers });
  if (!shop) return Response.json({ error: "Forbidden" }, { status: 403, headers });
  const response = Response.json({ shopId: shop.id }, { headers });
  response.headers.append("Set-Cookie", `${ACTIVE_SHOP_COOKIE}=${shop.id}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${new URL(request.url).protocol === "https:" ? "; Secure" : ""}`);
  return response;
}
