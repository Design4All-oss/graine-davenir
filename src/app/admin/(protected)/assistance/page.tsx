import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { getSupportTickets } from "@/app/actions/support-actions";
import { SupportClientView } from "@/components/admin/SupportClientView";

export const dynamic = 'force-dynamic';

export default async function SupportPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login/admin");
  }

  const tickets = await getSupportTickets();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#020659]">Demandes d'Assistance</h1>
        <p className="text-sm text-muted-foreground">Gérez les tickets de support ouverts par les membres.</p>
      </div>

      <SupportClientView initialTickets={tickets as any} />
    </div>
  );
}