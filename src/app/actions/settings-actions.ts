"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

export async function updateProfile(formData: FormData) {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Non authentifié" };

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const avatar = formData.get("avatar") as File | null;

    // 1. Update Profile photo if provided
    let profile_photo_url = null;
    if (avatar && avatar.size > 0) {
        const fileExt = avatar.name.split('.').pop();
        const fileName = `${user.id}-${Math.random()}.${fileExt}`;
        const filePath = `avatars/${fileName}`;

        const { error: uploadError } = await supabase.storage
            .from("members_documents")
            .upload(filePath, avatar);

        if (uploadError) {
            console.error("Upload error:", uploadError);
        } else {
            // Pour un bucket privé, on stocke le chemin relatif 
            profile_photo_url = filePath;
        }
    }

    const { createAdminClient } = await import("@/utils/supabase/admin");
    const adminSupabase = await createAdminClient();

    // 2. Update profiles table
    const updateData: any = { email };
    if (name) updateData.full_name = name;
    if (profile_photo_url) updateData.profile_photo_url = profile_photo_url;

    console.log("[updateProfile] Attempting update for ID:", user.id);
    console.log("[updateProfile] Data:", updateData);

    const { data: updatedRecord, error: updateError } = await adminSupabase
        .from("profiles")
        .update(updateData)
        .eq("id", user.id)
        .select();

    if (updateError) {
        console.error("[updateProfile] DB Update Error:", updateError.message);
        return { error: updateError.message };
    }

    if (!updatedRecord || updatedRecord.length === 0) {
        console.warn("[updateProfile] No record was updated. Check if ID exists in profiles table.");
        return { error: "Aucun profil trouvé pour cet utilisateur." };
    }

    console.log("[updateProfile] Update successful:", updatedRecord[0]);

    revalidatePath("/admin", "layout");
    return { success: true };
}

export async function updatePassword(formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Non authentifié" };

    const newPassword = formData.get("newPassword") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (newPassword !== confirmPassword) {
        return { error: "Les mots de passe ne correspondent pas." };
    }

    // 1. Update in Supabase Auth (System)
    const { error: authError } = await supabase.auth.updateUser({
        password: newPassword
    });

    if (authError) return { error: authError.message };

    // 2. Update Hash in profiles table (Administrative Redundancy)
    const passwordHash = await bcrypt.hash(newPassword, 10);
    const { error: profileError } = await supabase
        .from("profiles")
        .update({ password_hash: passwordHash })
        .eq("id", user.id);

    if (profileError) {
        console.error("Profile hash sync error:", profileError);
    }

    return { success: true };
}

export async function updateNotificationSettings(formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Non authentifié" };

    const emailNotifications = formData.get("emailNotifications") === "true";
    const systemNotifications = formData.get("systemNotifications") === "true";

    const { error } = await supabase
        .from("profiles")
        .update({
            email_notifications: emailNotifications,
            system_notifications: systemNotifications
        })
        .eq("id", user.id);

    if (error) return { error: error.message };

    revalidatePath("/admin", "layout");
    return { success: true };
}
