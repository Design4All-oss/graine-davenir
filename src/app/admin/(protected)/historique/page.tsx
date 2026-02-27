import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { getAuditLogs } from "@/app/actions/audit-actions";
import { HistoryClientView } from "@/components/admin/HistoryClientView";

export default async function HistoryPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login/admin");
  }

  const { logs } = await getAuditLogs(1, 100); // Fetch up to 100 for full history view

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#020659]">Historique des Actions</h1>
        <p className="text-sm text-muted-foreground">Suivez toutes les activités des administrateurs sur la plateforme.</p>
      </div>

      <HistoryClientView initialLogs={logs as any} />
    </div>
  );
}