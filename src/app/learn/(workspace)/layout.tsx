import { DashboardLayoutContent } from "@/app/dashboard/DashboardLayoutContent";
import { dashboardLayoutProps } from "@/app/dashboard/layout-props";
import { getSellerContext } from "@/lib/supabase/seller-context";

/** The library and referral pages share the dashboard sidebar; the classroom stays standalone. */
export default async function LearnWorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardLayoutContent {...dashboardLayoutProps(await getSellerContext())}>
      {children}
    </DashboardLayoutContent>
  );
}
