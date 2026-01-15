"use server";

import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";

export async function getAuditLogs() {
    const supabase = await createAdminClient();

    const { data, error } = await supabase
        .from("audit_logs")
        .select(`
            id,
            action,
            details,
            created_at,
            actor_id,
            profiles!audit_logs_actor_id_fkey (
                email,
                role,
                full_name,
                profile_photo_url
            )
        `)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("[getAuditLogs] Error:", error.message);
        return [];
    }

    // Sign URLs for avatars stored in private bucket
    const photoPaths = (data || [])
        .map(log => {
            const profile = Array.isArray(log.profiles) ? log.profiles[0] : log.profiles;
            return (profile as any)?.profile_photo_url;
        })
        .filter((path): path is string => !!path && !path.startsWith('http'));

    let urlMap = new Map<string, string>();
    if (photoPaths.length > 0) {
        const { data: signedUrls } = await supabase.storage
            .from("members_documents") // Bucket shared for profiles too
            .createSignedUrls(photoPaths, 3600);

        if (signedUrls) {
            signedUrls.forEach(s => {
                if (s.signedUrl && s.path) urlMap.set(s.path, s.signedUrl);
            });
        }
    }

    // Transform for the UI
    return (data || []).map(log => {
        const profile = Array.isArray(log.profiles) ? log.profiles[0] : log.profiles;
        let avatarUrl = (profile as any)?.profile_photo_url;

        if (avatarUrl && !avatarUrl.startsWith('http') && urlMap.has(avatarUrl)) {
            avatarUrl = urlMap.get(avatarUrl);
        }

        return {
            id: log.id,
            action: log.action,
            details: log.details,
            date: log.created_at,
            admin: {
                name: (profile as any)?.full_name || (profile as any)?.email?.split('@')[0] || "Admin",
                email: (profile as any)?.email || "N/A",
                avatarUrl: avatarUrl
            }
        };
    });
}

export async function logAuditAction(action: string, details: any, resourceId?: string) {
    try {
        // Use admin client to bypass RLS for system actions
        const supabase = await createAdminClient();
        const authClient = await createClient();
        const { data: { user } } = await authClient.auth.getUser();

        if (!user) {
            console.error("[logAuditAction] No user found");
            return;
        }

        const { error } = await supabase.from("audit_logs").insert({
            actor_id: user.id,
            action,
            details,
            resource_id: resourceId
        });

        if (error) {
            console.error("[logAuditAction] Error:", error.message, error);
        }
    } catch (err: any) {
        console.error("[logAuditAction] Exception:", err.message);
    }
}
