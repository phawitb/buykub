import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import SettingsPage from "../page";

const mocks = vi.hoisted(() => ({ getSellerContext: vi.fn(), form: vi.fn() }));
vi.mock("@/lib/supabase/seller-context", () => ({ getSellerContext: mocks.getSellerContext }));
vi.mock("../SettingsForm", () => ({ SettingsForm: (props: unknown) => { mocks.form(props); return <div>Private payout form</div>; } }));
vi.mock("next/navigation", () => ({ redirect: (path: string) => { throw new Error(`redirect:${path}`); }, useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
beforeEach(() => vi.clearAllMocks());

function fixture(data: object[] | object | null, error: Error | null = null, active = "shop") {
  const rows = data === null ? (error ? null : []) : Array.isArray(data) ? data : [{ shop_id: "shop", ...data }];
  const query = { select: vi.fn(), in: vi.fn().mockResolvedValue({ data: rows, error }) };
  query.select.mockReturnValue(query);
  const from = vi.fn().mockReturnValue(query);
  mocks.getSellerContext.mockResolvedValue({ supabase: { from }, user: { id: "owner" }, shop: { id: active }, shops: [{ id: "shop" }, { id: "shop-2" }] });
  return { from, query };
}

it("loads payout identity only from the owned private profile", async () => {
  const { from, query } = fixture({ payout_method: "bank", national_id: "1101700207030" });
  render(await SettingsPage({ searchParams: Promise.resolve({}) }));
  expect(screen.getByText("Private payout form")).toBeInTheDocument();
  expect(from).toHaveBeenCalledWith("seller_payout_profiles");
  // Payout identity never falls back to the public shops row.
  expect(from).not.toHaveBeenCalledWith("shops");
  expect(query.in).toHaveBeenCalledWith("shop_id", ["shop", "shop-2"]);
  expect(mocks.form).toHaveBeenCalledWith(expect.objectContaining({ initial: expect.objectContaining({ id: "shop", payout_method: "bank", national_id: "1101700207030" }) }));
});

it("allows the first profile to be created without falling back to public shop payout fields", async () => {
  const { from } = fixture(null);
  await SettingsPage({ searchParams: Promise.resolve({}) });
  expect(from).toHaveBeenCalledWith("seller_payout_profiles");
  expect(from).not.toHaveBeenCalledWith("shops");
});

it("does not render an empty form when the private profile query fails", async () => {
  fixture(null, new Error("Private profile unavailable"));
  await expect(SettingsPage({ searchParams: Promise.resolve({}) })).rejects.toThrow("Private profile unavailable");
  expect(mocks.form).not.toHaveBeenCalled();
});

it("shows the account's shared profile on a shop that has none and saves to every shop", async () => {
  fixture([{ shop_id: "shop", payout_method: "bank", national_id: "1101700207030" }], null, "shop-2");
  await SettingsPage({ searchParams: Promise.resolve({}) }).then(render);
  expect(mocks.form).toHaveBeenCalledWith(expect.objectContaining({
    shopIds: ["shop", "shop-2"],
    initial: expect.objectContaining({ id: "shop-2", payout_method: "bank", national_id: "1101700207030" }),
  }));
  expect(mocks.form.mock.calls[0][0].initial).not.toHaveProperty("shop_id");
});
