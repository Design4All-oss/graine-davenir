import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { getDashboardStats } from "@/app/actions/analytics-actions";
import { StatisticsClientView } from "@/components/admin/StatisticsClientView";

export default async function StatisticsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login/admin");
  }

  const stats = await getDashboardStats();

  return (
    <div className="flex flex-col sm:gap-4 sm:py-4">
      <main className="grid flex-1 items-start gap-4 sm:px-6 sm:py-0 md:gap-8">
        <StatisticsClientView initialStats={stats} />
      </main>
    </div>
  );
}