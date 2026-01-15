import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { getMembers } from "@/app/actions/member-list-actions";
import { MembersClientView } from "@/components/admin/MembersClientView";

export default async function MembersPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/login/admin");
    }

    // Fetch initial data (Page 1)
    const result = await getMembers({ page: 1, pageSize: 10 });

    return (
        <MembersClientView
            initialMembers={result.members}
            initialTotal={result.total}
            initialPage={result.page}
            initialTotalPages={result.totalPages}
        />
    );
}
