"use server";

import { createClient } from "@/utils/supabase/server";
import { logAuditAction } from "./audit-actions";
import { revalidatePath } from "next/cache";

export async function signContributionDocuments(contributions: any[]) {
    const supabase = await createClient();
    const proofPaths = contributions
        .map(c => c.payment_proof_url)
        .filter((path): path is string => !!path && !path.startsWith('http'));

    if (proofPaths.length === 0) return contributions;

    const { data: signedUrls, error: signedError } = await supabase.storage
        .from("contributions_documents")
        .createSignedUrls(proofPaths, 3600); // 1 hour

    if (signedError || !signedUrls) return contributions;

    const urlMap = new Map(signedUrls.map(s => [s.path, s.signedUrl]));

    return contributions.map(c => {
        if (c.payment_proof_url && urlMap.has(c.payment_proof_url)) {
            return {
                ...c,
                payment_proof_url: urlMap.get(c.payment_proof_url)
            };
        }
        return c;
    });
}

export async function getContributions({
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
        .from("contributions")
        .select("*", { count: "exact" });

    // 1. Filter by status
    if (status !== 'all') {
        const statusMap: Record<string, string> = {
            'validated': 'validated',
            'pending': 'pending',
            'rejected': 'rejected'
        };
        const dbStatus = statusMap[status] || status;
        query = query.eq('status', dbStatus);
    }

    // 2. Search (Donor Name, Phone, Email)
    if (search) {
        query = query.or(`donor_name.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%`);
    }

    // 3. Pagination
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    query = query
        .order('created_at', { ascending: false })
        .range(from, to);

    const { data, error, count } = await query;

    if (error) {
        console.error("Error fetching contributions:", error);
        return { contributions: [], total: 0, error: error.message };
    }

    // 4. Pre-sign proof documents
    const contributions = await signContributionDocuments(data || []);

    return {
        contributions,
        total: count || 0,
        page,
        pageSize,
        totalPages: Math.ceil((count || 0) / pageSize)
    };
}

export async function updateContributionStatus(id: string, status: string) {
    const supabase = await createClient();

    const { data: contrib } = await supabase
        .from("contributions")
        .select("donor_name, amount")
        .eq("id", id)
        .single();

    const name = contrib ? contrib.donor_name : id;
    const amount = contrib ? `${contrib.amount} FCFA` : "";

    const { error } = await supabase
        .from("contributions")
        .update({ status })
        .eq("id", id);

    if (error) throw error;

    const statusLabel = status === 'validated' ? 'Validée' : (status === 'rejected' ? 'Rejetée' : status);

    await logAuditAction(
        'Contribution',
        `Statut ${statusLabel} pour ${name} (${amount})`,
        id
    );

    revalidatePath("/admin");
    revalidatePath("/admin/historique");
    revalidatePath("/admin/contributions");
    return { success: true };
}

export async function deleteContribution(id: string) {
    const supabase = await createClient();

    // Fetch details for audit and potential file cleanup
    const { data: contrib } = await supabase
        .from("contributions")
        .select("donor_name, payment_proof_url")
        .eq("id", id)
        .single();

    const { error } = await supabase
        .from("contributions")
        .delete()
        .eq("id", id);

    if (error) throw error;

    // Optional: Cleanup file in storage
    if (contrib?.payment_proof_url) {
        await supabase.storage
            .from("contributions_documents")
            .remove([contrib.payment_proof_url]);
    }

    await logAuditAction('Contribution', `Suppression de la contribution de ${contrib?.donor_name || id}`, id);

    revalidatePath("/admin");
    revalidatePath("/admin/historique");
    revalidatePath("/admin/contributions");
    return { success: true };
}

export async function updateContribution(id: string, updates: any) {
    const supabase = await createClient();

    const { error } = await supabase
        .from("contributions")
        .update(updates)
        .eq("id", id);

    if (error) throw error;

    await logAuditAction('Contribution', `Modification des informations de la contribution ${id}`, id);

    revalidatePath("/admin/contributions");
    return { success: true };
}
