"use server";

import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { revalidatePath } from "next/cache";
import { logAuditAction } from "./audit-actions";

export async function submitSupportTicket(formData: FormData) {
    try {
        const full_name = formData.get('full_name') as string;
        const email = formData.get('email') as string;
        const subject = formData.get('subject') as string;
        const message = formData.get('message') as string;
        const whatsapp_number = formData.get('whatsapp_number') as string || null;

        if (!full_name || !email || !subject || !message) {
            return { error: "Tous les champs obligatoires doivent être remplis." };
        }

        const supabase = await createAdminClient();

        const { error } = await supabase
            .from("support_tickets")
            .insert({
                full_name,
                email,
                subject,
                message,
                whatsapp_number,
                status: "ouvert"
            });

        if (error) {
            console.error("[submitSupportTicket] Database error:", error);
            return { error: error.message };
        }

        // Trigger notification for admins
        try {
            const { data: admins } = await supabase
                .from("profiles")
                .select("id")
                .in("role", ["super_admin", "admin", "moderator", "secretary"])
                .eq("system_notifications", true);

            if (admins && admins.length > 0) {
                for (const admin of admins) {
                    await supabase.from("notifications").insert({
                        user_id: admin.id,
                        title: "Nouveau Ticket d'Assistance",
                        description: `${full_name} a envoyé une demande : ${subject}`,
                        type: "support",
                        priority: "medium",
                        link_url: "/admin/assistance",
                        is_read: false,
                        created_at: new Date().toISOString()
                    });
                }
            }
        } catch (notifError) {
            console.error("[submitSupportTicket] Failed to trigger notifications:", notifError);
        }

        revalidatePath("/admin/assistance");
        return { success: true };

    } catch (err: any) {
        console.error("[submitSupportTicket] Server error:", err);
        return { error: "Une erreur interne est survenue." };
    }
}

export async function getSupportTickets() {
    const supabase = await createClient();
    console.log("[getSupportTickets] Fetching tickets...");
    const { data, error } = await supabase
        .from("support_tickets")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("[getSupportTickets] Error fetching tickets:", error);
        return [];
    }
    console.log("[getSupportTickets] Found tickets:", data?.length);
    return data || [];
}

export async function updateTicketStatus(id: string, status: string, response?: string) {
    const adminSupabase = await createAdminClient();
    console.log("[updateTicketStatus] Updating ticket:", id, "New status:", status);

    const { data: updated, error } = await adminSupabase
        .from("support_tickets")
        .update({
            status,
            admin_response: response,
            updated_at: new Date().toISOString()
        })
        .eq("id", id)
        .select();

    if (error) {
        console.error("[updateTicketStatus] Error:", error.message);
        throw new Error(error.message);
    }

    console.log("[updateTicketStatus] Update successful:", updated);

    await logAuditAction('Réponse Ticket', `Ticket "${updated?.[0]?.subject}" mis à jour (${status})`, id);

    revalidatePath("/admin/assistance");
    return { success: true };
}

export async function deleteSupportTicket(id: string) {
    const adminSupabase = await createAdminClient();
    console.log("[deleteSupportTicket] Deleting ticket:", id);

    const { error } = await adminSupabase
        .from("support_tickets")
        .delete()
        .eq("id", id);

    if (error) {
        console.error("[deleteSupportTicket] Error:", error.message);
        throw new Error(error.message);
    }

    console.log("[deleteSupportTicket] Deletion successful");

    await logAuditAction('Suppression Ticket', `Ticket d'assistance supprimé`, id);

    revalidatePath("/admin/assistance");
    return { success: true };
}
