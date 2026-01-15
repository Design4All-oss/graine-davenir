"use server";

import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { revalidatePath } from "next/cache";
import { logAuditAction } from "./audit-actions";

/**
 * Update an admin's email (Auth + Profiles)
 * Only super-admins can do this
 * Cannot modify another super-admin's email (except your own)
 */
export async function updateAdminEmail(adminId: string, newEmail: string) {
    const adminSupabase = await createAdminClient();
    const supabase = await createClient();

    // 1. Verify current user is super_admin
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (!currentUser) return { error: "Non autorisé." };

    const { data: currentProfile } = await supabase.from("profiles").select("role").eq("id", currentUser.id).single();
    if (currentProfile?.role !== 'super_admin') return { error: "Action réservée aux super-administrateurs." };

    // 2. Get target admin profile
    const { data: targetProfile } = await adminSupabase.from("profiles").select("role, email").eq("id", adminId).single();
    if (!targetProfile) return { error: "Administrateur introuvable." };

    // 3. Security check: cannot modify another super-admin (except yourself)
    if (targetProfile.role === 'super_admin' && adminId !== currentUser.id) {
        return { error: "Impossible de modifier l'email d'un autre super-administrateur." };
    }

    // 4. Check if new email already exists
    const { data: existingEmail } = await adminSupabase
        .from("profiles")
        .select("id")
        .eq("email", newEmail)
        .neq("id", adminId)
        .maybeSingle();

    if (existingEmail) {
        return { error: `L'email ${newEmail} est déjà utilisé par un autre compte.` };
    }

    // 5. Update in Auth
    const { error: authError } = await adminSupabase.auth.admin.updateUserById(adminId, {
        email: newEmail
    });

    if (authError) {
        return { error: `Erreur Auth : ${authError.message}` };
    }

    // 6. Update in Profiles
    const { error: profileError } = await adminSupabase
        .from("profiles")
        .update({ email: newEmail })
        .eq("id", adminId);

    if (profileError) {
        return { error: `Erreur Base de données : ${profileError.message}` };
    }

    // 7. Log the action
    const actionText = adminId === currentUser.id
        ? `Modification de son propre email : ${targetProfile.email} → ${newEmail}`
        : `Modification email administrateur : ${targetProfile.email} → ${newEmail}`;

    await logAuditAction('Modification Email', actionText, adminId);

    revalidatePath("/admin", "layout");
    return { success: true };
}

/**
 * Update an admin's profile information (name, role)
 * Only super-admins can do this
 * Cannot modify another super-admin
 * Cannot promote to super-admin
 */
export async function updateAdminProfile(
    adminId: string,
    data: { full_name?: string; role?: string }
) {
    const adminSupabase = await createAdminClient();
    const supabase = await createClient();

    // 1. Verify current user is super_admin
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (!currentUser) return { error: "Non autorisé." };

    const { data: currentProfile } = await supabase.from("profiles").select("role").eq("id", currentUser.id).single();
    if (currentProfile?.role !== 'super_admin') return { error: "Action réservée aux super-administrateurs." };

    // 2. Get target admin profile
    const { data: targetProfile } = await adminSupabase.from("profiles").select("role, email, full_name").eq("id", adminId).single();
    if (!targetProfile) return { error: "Administrateur introuvable." };

    // 3. Security check: cannot modify another super-admin
    if (targetProfile.role === 'super_admin' && adminId !== currentUser.id) {
        return { error: "Impossible de modifier un autre super-administrateur." };
    }

    // 4. Prepare update data
    const updateData: any = {};
    if (data.full_name !== undefined) updateData.full_name = data.full_name;
    if (data.role !== undefined) updateData.role = data.role;

    // 6. Update in Profiles
    const { error: profileError } = await adminSupabase
        .from("profiles")
        .update(updateData)
        .eq("id", adminId);

    if (profileError) {
        return { error: `Erreur Base de données : ${profileError.message}` };
    }

    // 7. Log the action
    const changes = [];
    if (data.full_name && data.full_name !== targetProfile.full_name) {
        changes.push(`Nom: ${targetProfile.full_name || 'N/A'} → ${data.full_name}`);
    }
    if (data.role && data.role !== targetProfile.role) {
        changes.push(`Rôle: ${targetProfile.role} → ${data.role}`);
    }

    if (changes.length > 0) {
        await logAuditAction(
            'Modification Profil Admin',
            `${targetProfile.email} - ${changes.join(', ')}`,
            adminId
        );
    }

    revalidatePath("/admin", "layout");
    return { success: true };
}
