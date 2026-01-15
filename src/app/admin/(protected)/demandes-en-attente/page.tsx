import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { getMembers } from "@/app/actions/member-list-actions";
import { PendingApplicationsClientView } from "@/components/admin/PendingApplicationsClientView";

export default async function PendingApplicationsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login/admin");
  }

  // Fetch only pending members
  // We fetch a larger amount for this page as it's not paginated in the current card UX
  const result = await getMembers({
    page: 1,
    pageSize: 50,
    status: 'pending'
  });

  return (
    <PendingApplicationsClientView
      initialSubmissions={result.members as any}
    />
  );
}