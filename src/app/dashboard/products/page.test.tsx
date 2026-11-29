import { describe, expect, it, vi, beforeEach } from "vitest";
import ProductsPage from "./page";

const mocks = vi.hoisted(() => ({ getSellerContext: vi.fn(), redirect: vi.fn((url: string) => { throw new Error(`redirect:${url}`); }) }));
vi.mock("@/lib/supabase/seller-context", () => ({ getSellerContext: mocks.getSellerContext }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("./MyShop", () => ({ MyShop: () => null }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getSellerContext.mockResolvedValue({ user: { id: "buyer" }, shop: null, shops: [], supabase: { from: vi.fn() } });
});

describe("shop entry for a buyer", () => {
  it("sends an account without a shop to its purchases by default", async () => {
    await expect(ProductsPage({ searchParams: Promise.resolve({}) })).rejects.toThrow("redirect:/learn");
  });
  it("only opens creation when the buyer chooses to open a shop", async () => {
    const page = await ProductsPage({ searchParams: Promise.resolve({ create: "1" }) });
    expect(mocks.redirect).not.toHaveBeenCalled();
    expect(page.props.initial).toBeNull();
    expect(page.props.userId).toBe("buyer");
  });
  it("preserves a chosen shop link from the landing page", async () => {
    const page = await ProductsPage({ searchParams: Promise.resolve({ slug: "my-new-shop" }) });
    expect(page.props.desiredSlug).toBe("my-new-shop");
    expect(mocks.redirect).not.toHaveBeenCalled();
  });
});

describe("more than one shop", () => {
  const owned = (count: number) => Array.from({ length: count }, (_, i) => ({ id: `s${i}`, name: `Shop ${i}`, slug: `shop-${i}`, avatar_url: null }));
  it("lets an owner open another shop below the cap", async () => {
    mocks.getSellerContext.mockResolvedValue({ user: { id: "owner" }, shop: owned(2)[0], shops: owned(2), supabase: { from: vi.fn() } });
    const page = await ProductsPage({ searchParams: Promise.resolve({ create: "1" }) });
    expect(page.props.initial).toBeNull();
  });
  it("keeps showing the active shop once the account has five", async () => {
    const single = vi.fn().mockRejectedValue(new Error("loaded active shop"));
    const from = vi.fn(() => ({ select: () => ({ eq: () => ({ eq: () => ({ single }) }) }) }));
    mocks.getSellerContext.mockResolvedValue({ user: { id: "owner" }, shop: owned(5)[0], shops: owned(5), supabase: { from } });
    await expect(ProductsPage({ searchParams: Promise.resolve({ create: "1" }) })).rejects.toThrow("loaded active shop");
    expect(from).toHaveBeenCalledWith("shops");
  });
});
