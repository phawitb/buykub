import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ShopSwitcher } from "./ShopSwitcher";

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
const shops = (count: number) => Array.from({ length: count }, (_, i) => ({ id: `s${i}`, name: `Shop ${i}`, slug: `shop-${i}`, avatarUrl: null }));

describe("ShopSwitcher", () => {
  it("shows the active shop and offers another until the cap", () => {
    render(<ShopSwitcher shops={shops(2)} activeId="s1" />);
    expect(screen.getAllByText("Shop 1")[0]).toBeInTheDocument();
    expect(screen.queryByText(/ร้านของคุณ/)).toBeNull();
    expect(screen.getByRole("link", { name: "+ เปิดร้านใหม่" })).toHaveAttribute("href", "/dashboard/products?create=1");
  });
  it("stops offering new shops at five", () => {
    render(<ShopSwitcher shops={shops(5)} activeId="s0" />);
    expect(screen.queryByRole("link", { name: "+ เปิดร้านใหม่" })).toBeNull();
    expect(screen.getByText("เปิดครบ 5 ร้านแล้ว")).toBeInTheDocument();
  });
  it("switches through the server and reloads the dashboard", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<ShopSwitcher shops={shops(2)} activeId="s0" />);
    container.querySelector("details")!.open = true;
    await userEvent.click(screen.getByRole("button", { name: /Shop 1$/ }));
    expect(fetchMock).toHaveBeenCalledWith("/api/seller/active-shop", expect.objectContaining({ body: JSON.stringify({ shopId: "s1" }) }));
    expect(router.push).toHaveBeenCalledWith("/dashboard/products");
    vi.unstubAllGlobals();
  });
});

it("shows the active shop's URL under its name on wide screens only", () => {
  render(<ShopSwitcher shops={[{ id: "a", name: "Shop 1", slug: "shop-one", avatarUrl: null }]} activeId="a" />);
  expect(screen.getByText("buykub.com/shop-one")).toHaveClass("hidden", "sm:block");
});
