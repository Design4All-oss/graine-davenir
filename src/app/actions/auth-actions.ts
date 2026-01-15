"use server";

import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { revalidatePath } from "next/cache";
import { loginSchema, signupSchema } from "@/lib/schemas/auth-schema";
import { logAuditAction } from "./audit-actions";
import bcrypt from "bcryptjs";

export async function login(formData: FormData) {
    const supabase = await createClient();

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    // Basic validation
    const validated = loginSchema.safeParse({ email, password });
    if (!validated.success) {
        return { error: validated.error.errors[0].message };
    }

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        return { error: "Email ou mot de passe incorrect." };
    }

    revalidatePath("/admin", "layout");
    return { success: true };
}

/**
 * Action pour créer un nouvel administrateur (Nécessite d'être Super Admin)
 */
export async function createAdmin(formData: FormData) {
    const adminSupabase = await createAdminClient();
    const supabase = await createClient();

    // 1. Vérifier si l'utilisateur actuel est super_admin
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (!currentUser) return { error: "Non autorisé." };

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", currentUser.id).single();
    if (profile?.role !== 'super_admin') return { error: "Action réservée aux super-administrateurs." };

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const role = formData.get("role") as string || "moderator";

    // 0. Vérifier si l'email existe DÉJÀ dans les profils
    const { data: profileCheck } = await adminSupabase
        .from("profiles")
        .select("id, role, email")
        .eq("email", email)
        .maybeSingle();

    if (profileCheck) {
        return { error: `Un collaborateur avec l'email ${email} existe déjà (Rôle: ${profileCheck.role}).` };
    }

    // 1. Vérifier si l'utilisateur existe dans Auth (mais sans profil - Cas orphelin)
    // On utilise listUsers car getUser n'est que pour l'user actuel
    const { data: { users }, error: listError } = await adminSupabase.auth.admin.listUsers();
    const existingAuthUser = users?.find(u => u.email === email);

    if (existingAuthUser) {
        console.log("Cleanup orphan auth user:", email);
        await adminSupabase.auth.admin.deleteUser(existingAuthUser.id);
    }

    // Validation
    const validated = signupSchema.safeParse({ email, password });
    if (!validated.success) {
        return { error: validated.error.errors[0].message };
    }

    // 2. Créer l'utilisateur dans Supabase Auth via l'API Admin
    const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { role }
    });

    if (authError) {
        return { error: `Erreur Auth : ${authError.message}` };
    }

    // 3. Créer le profil avec le rôle et le hash du mot de passe
    if (authData.user) {
        const passwordHash = await bcrypt.hash(password, 10);
        const { error: profileError } = await adminSupabase.from("profiles").insert({
            id: authData.user.id,
            email: email,
            role: role,
            password_hash: passwordHash,
            full_name: email.split('@')[0]
        });

        if (profileError) {
            console.error("Profile creation error:", profileError);
            // Nettoyage immédiat si le profil échoue
            await adminSupabase.auth.admin.deleteUser(authData.user.id);
            return { error: `Erreur Base de données : ${profileError.message} (Code: ${profileError.code})` };
        }

        await logAuditAction('Création Compte', `Nouvel administrateur créé : ${email} (${role})`, authData.user.id);
    }

    revalidatePath("/admin", "layout");
    revalidatePath("/admin/parametres");
    return { success: true };
}

export async function getAdmins() {
    const adminSupabase = await createAdminClient();

    const { data, error } = await adminSupabase
        .from("profiles")
        .select("id, email, full_name, role, profile_photo_url, created_at")
        .in("role", ["admin", "super_admin", "moderator", "secretary"])
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error fetching admins:", error);
        return [];
    }

    const admins = data || [];

    // Sign URLs for avatars in private bucket
    const photoPaths = admins
        .map(a => a.profile_photo_url)
        .filter((path): path is string => !!path && !path.startsWith('http'));

    if (photoPaths.length > 0) {
        const { data: signedUrls } = await adminSupabase.storage
            .from("members_documents")
            .createSignedUrls(photoPaths, 3600);

        if (signedUrls) {
            const urlMap = new Map(signedUrls.map(s => [s.path, s.signedUrl]));
            return admins.map(adm => ({
                ...adm,
                profile_photo_url: (adm.profile_photo_url && !adm.profile_photo_url.startsWith('http'))
                    ? urlMap.get(adm.profile_photo_url) || adm.profile_photo_url
                    : adm.profile_photo_url
            }));
        }
    }

    return admins;
}

export async function deleteAdmin(adminId: string) {
    const adminSupabase = await createAdminClient();
    const supabase = await createClient();

    // 1. Vérifier si l'utilisateur actuel est super_admin
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (!currentUser || currentUser.id === adminId) return { error: "Action non autorisée." };

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", currentUser.id).single();
    if (profile?.role !== 'super_admin') return { error: "Action réservée aux super-administrateurs." };

    // Fetch email for logging
    const { data: targetProfile } = await adminSupabase.from("profiles").select("email").eq("id", adminId).single();

    // 2. Supprimer de Auth (Profiles sera supprimé par cascade si configuré, sinon manuellement)
    const { error: deleteError } = await adminSupabase.auth.admin.deleteUser(adminId);

    if (deleteError) return { error: deleteError.message };

    await logAuditAction('Suppression Compte', `Administrateur supprimé : ${targetProfile?.email || adminId}`, adminId);

    revalidatePath("/admin", "layout");
    return { success: true };
}

export async function logout() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    revalidatePath("/admin", "layout");
}
