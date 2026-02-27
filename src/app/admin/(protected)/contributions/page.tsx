import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { getContributions } from "@/app/actions/contribution-admin-actions";
import { ContributionsClientView } from "@/components/admin/ContributionsClientView";

export default async function AdminContributionsPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/login/admin");
    }

    // Fetch initial data (Page 1)
    const result = await getContributions({ page: 1, pageSize: 10 });

    return (
        <ContributionsClientView
            initialContributions={result.contributions}
            initialTotal={result.total}
            initialPage={result.page}
            initialTotalPages={result.totalPages}
        />
    );
}
