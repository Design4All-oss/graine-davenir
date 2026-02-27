"use server";

import { createClient } from "@/utils/supabase/server";
import { logAuditAction } from "./audit-actions";
import { generateMemberBadge, sendBadgeEmail } from "./badge-actions";
import { revalidatePath } from "next/cache";

export async function signMemberPhotos(members: any[]) {
    const supabase = await createClient();
    const photoPaths = members
        .map(m => m.professional_photo_url)
        .filter((path): path is string => !!path && !path.startsWith('http'));

    if (photoPaths.length === 0) return members;

    const { data: signedUrls, error: signedError } = await supabase.storage
        .from("members_documents")
        .createSignedUrls(photoPaths, 3600); // 1 hour

    if (signedError || !signedUrls) return members;

    const urlMap = new Map(signedUrls.map(s => [s.path, s.signedUrl]));

    return members.map(m => {
        if (m.professional_photo_url && urlMap.has(m.professional_photo_url)) {
            return {
                ...m,
                professional_photo_url: urlMap.get(m.professional_photo_url)
            };
        }
        return m;
    });
}

export async function getMembers({
    page = 1,
    pageSize = 10,
    status = 'all',
    search = ''
}: {
    page?: number;
    pageSize?: number;
    status?: string;
    search?: string;
}) {
    const supabase = await createClient();

    let query = supabase
        .from("members")
        .select("*", { count: "exact" });

    // 1. Filter by status
    if (status !== 'all') {
        // Map UI tabs to DB status
        const statusMap: Record<string, string> = {
            'validated': 'approved',
            'pending': 'pending',
            'rejected': 'rejected'
        };
        const dbStatus = statusMap[status] || status;
        query = query.eq('status', dbStatus);
    }

    // 2. Search (First Name, Last Name, Email)
    if (search) {
        query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    // 3. Pagination
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    query = query
        .order('created_at', { ascending: false })
        .range(from, to);

    const { data, error, count } = await query;

    if (error) {
        console.error("Error fetching members:", error);
        return { members: [], total: 0, error: error.message };
    }

    // 4. Pre-sign professional photo URLs if they exist
    const members = await signMemberPhotos(data || []);

    return {
        members,
        total: count || 0,
        page,
        pageSize,
        totalPages: Math.ceil((count || 0) / pageSize)
    };
}

export async function exportMembers(status = 'all', search = '') {
    const supabase = await createClient();

    let query = supabase
        .from("members")
        .select("*");

    if (status !== 'all') {
        const statusMap: Record<string, string> = {
            'validated': 'approved',
            'pending': 'pending',
            'rejected': 'rejected'
        };
        const dbStatus = statusMap[status] || status;
        query = query.eq('status', dbStatus);
    }

    if (search) {
        query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
        console.error("Error exporting members:", error);
        return [];
    }

    return data || [];
}

export async function updateMemberStatus(id: string, status: string) {
    const supabase = await createClient();

    // Fetch member details for better audit log
    const { data: member } = await supabase
        .from("members")
        .select("first_name, last_name, membership_type")
        .eq("id", id)
        .single();

    const name = member ? `${member.first_name} ${member.last_name}` : id;
    const type = member?.membership_type || "Type inconnu";

    const { error } = await supabase
        .from("members")
        .update({ status })
        .eq("id", id);

    if (error) throw error;

    const statusLabel = status === 'approved' ? 'Approuvé' : (status === 'rejected' ? 'Rejeté' : status);
    const actionLabel = status === 'approved' ? 'Approbation' : (status === 'rejected' ? 'Rejet' : 'Modification Statut');

    await logAuditAction(
        actionLabel,
        `${statusLabel} : ${name} (${type})`,
        id
    );

    // Send badge email if member is approved
    if (status === 'approved') {
        try {
            const badgeBuffer = await generateMemberBadge(id);
            await sendBadgeEmail(id, badgeBuffer);
            console.log(`Badge email sent to ${name}`);
        } catch (error) {
            console.error(`Failed to send badge email to ${name}:`, error);
            // Don't fail the approval if email fails
        }
    }

    revalidatePath("/admin");
    revalidatePath("/admin/historique");
    revalidatePath("/admin/adherents");
    revalidatePath("/admin/demandes-en-attente");

    return { success: true };
}

export async function updateMember(id: string, updates: {
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string;
    address?: string;
    profession?: string;
    membership_type?: string;
    status?: string;
}) {
    const supabase = await createClient();

    // Fetch member name for audit log
    const { data: member } = await supabase.from("members").select("first_name, last_name").eq("id", id).single();
    const name = member ? `${member.first_name} ${member.last_name}` : id;

    const { error } = await supabase
        .from("members")
        .update(updates)
        .eq("id", id);

    if (error) throw error;

    await logAuditAction('Modification', `Informations de ${name} modifiées`, id);

    revalidatePath("/admin");
    revalidatePath("/admin/historique");
    revalidatePath("/admin/adherents");

    return { success: true };
}

export async function deleteMember(id: string) {
    const supabase = await createClient();

    // Fetch name before delete
    const { data: member } = await supabase.from("members").select("first_name, last_name").eq("id", id).single();
    const name = member ? `${member.first_name} ${member.last_name}` : id;

    const { error } = await supabase
        .from("members")
        .delete()
        .eq("id", id);

    if (error) throw error;

    await logAuditAction('Suppression', `Membre supprimé : ${name}`, id);

    revalidatePath("/admin");
    revalidatePath("/admin/historique");
    revalidatePath("/admin/adherents");

    return { success: true };
}
