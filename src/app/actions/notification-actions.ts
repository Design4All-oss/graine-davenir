"use server";

import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { revalidatePath } from "next/cache";
import { logAuditAction } from "./audit-actions";

export async function getNotifications() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return [];

    const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20);

    if (error) {
        console.error("Error fetching notifications:", error);
        return [];
    }
    return data || [];
}

export async function markNotificationAsRead(id: string) {
    const supabase = await createClient();
    const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", id);

    if (error) {
        console.error("Error marking notification as read:", error);
        throw error;
    }

    revalidatePath("/admin/notifications");
    return { success: true };
}

export async function markAllNotificationsAsRead() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false };

    const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", user.id)
        .eq("is_read", false);

    if (error) {
        console.error("Error marking all notifications as read:", error);
        throw error;
    }

    revalidatePath("/admin/notifications");
    return { success: true };
}

export async function deleteNotification(id: string) {
    const supabase = await createClient();

    // Fetch info for logging before delete
    const { data: notif } = await supabase.from("notifications").select("*").eq("id", id).single();

    const { error } = await supabase
        .from("notifications")
        .delete()
        .eq("id", id);

    if (error) {
        console.error("Error deleting notification:", error);
        throw error;
    }

    if (notif) {
        await logAuditAction('Suppression Notification', `Notification supprimée : ${notif.title}`);

        // If the user wants deletion for others too, we MUST use the ADMIN client to bypass RLS
        const adminSupabase = await createAdminClient();
        const fiveMinutesAgo = new Date(new Date(notif.created_at).getTime() - 5 * 60000).toISOString();
        const fiveMinutesAfter = new Date(new Date(notif.created_at).getTime() + 5 * 60000).toISOString();

        await adminSupabase
            .from("notifications")
            .delete()
            .eq("title", notif.title)
            .eq("description", notif.description)
            .neq("id", id)
            .gte("created_at", fiveMinutesAgo)
            .lte("created_at", fiveMinutesAfter);
    }

    revalidatePath("/admin/notifications");
    return { success: true };
}

export async function createNotification(notification: {
    title: string;
    description: string;
    type: string;
    priority?: string;
    link_url?: string;
    user_id: string;
}) {
    const supabase = await createClient();
    const { error } = await supabase.from("notifications").insert({
        ...notification,
        is_read: false,
        created_at: new Date().toISOString()
    });
    if (error) {
        console.error("Error creating notification:", error);
        throw error;
    }

    revalidatePath("/admin/notifications");
    return { success: true };
}
