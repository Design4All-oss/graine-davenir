"use server";

import { createClient } from "@/utils/supabase/server";

export async function getSidebarCounts() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // 1. Pending members count
    const { count: pendingCount } = await supabase
        .from("members")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

    // 2. Open support tickets count
    const { count: assistanceCount } = await supabase
        .from("support_tickets")
        .select("*", { count: "exact", head: true })
        .eq("status", "ouvert");

    // 3. Unread notifications count
    const { count: notificationsCount } = await supabase
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user?.id || "")
        .eq("is_read", false);

    return {
        pendingCount: pendingCount || 0,
        assistanceCount: assistanceCount || 0,
        notificationsCount: notificationsCount || 0
    };
}
