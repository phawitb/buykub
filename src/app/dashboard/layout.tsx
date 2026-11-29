import { getSellerContext } from "@/lib/supabase/seller-context";
import { DashboardLayoutContent } from "./DashboardLayoutContent";
import { dashboardLayoutProps } from "./layout-props";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayoutContent {...dashboardLayoutProps(await getSellerContext())}>
      {children}
    </DashboardLayoutContent>
  );
}
