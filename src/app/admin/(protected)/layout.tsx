import { createClient } from "@/utils/supabase/server";
import { getSidebarCounts } from "@/app/actions/layout-actions";
import { AdminLayoutClient } from "@/components/admin/AdminLayoutClient";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.log("[AdminLayout] No user found, redirecting to login.");
    redirect("/login/admin");
  }

  // Parallelize profile fetching and sidebar counts after authentication
  const [profileResult, countsResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, role, full_name, profile_photo_url, email_notifications, system_notifications")
      .eq("id", user.id)
      .single(),
    getSidebarCounts()
  ]);

  let profile = profileResult.data;
  let profileError = profileResult.error;
  const { pendingCount, assistanceCount, notificationsCount } = countsResult;

  // DEBUG/FALLBACK: If user exists in Auth but not in Profiles (error PGRST116), create it.
  if (!profile && profileError?.code === 'PGRST116') {
    console.log("[AdminLayout] User has no profile record. Auto-creating default admin profile...");
    const { data: newProfile, error: createError } = await supabase.from("profiles").insert({
      id: user.id,
      email: user.email,
      role: 'admin',
      full_name: user.email?.split('@')[0] || "Admin"
    }).select().single();

    if (createError) {
      console.error("[AdminLayout] Failed to auto-create profile:", createError.message);
    } else {
      profile = newProfile;
      console.log("[AdminLayout] Default profile created successfully.");
    }
  }

  // Double check if profile exists after fallback
  if (!profile) {
    console.error(`[AdminLayout] CRITICAL: Still no profile for ${user.email}. Supabase Error: ${profileError?.message}`);
    await supabase.auth.signOut();
    redirect("/login/admin?error=unauthorized");
  }

  // If user has a profile but is not staff, we log them out and redirect
  const authorizedRoles = ['super_admin', 'admin', 'moderator', 'secretary'];
  if (!authorizedRoles.includes(profile.role)) {
    console.warn(`[AdminLayout] Unauthorized role: ${profile.role} for user ${user.email}`);
    await supabase.auth.signOut();
    redirect("/login/admin?error=unauthorized");
  }

  let avatarUrl = profile.profile_photo_url || undefined;
  console.log("[AdminLayout] Raw avatarUrl from DB:", avatarUrl);

  // Handle private bucket signed URL generation for avatars
  if (avatarUrl) {
    try {
      let filePath = null;

      // Case 1: Legacy Public URL (contains members_documents)
      if (avatarUrl.includes("members_documents") && avatarUrl.startsWith("http")) {
        const pathParts = avatarUrl.split("members_documents/");
        if (pathParts.length > 1) {
          filePath = pathParts[1];
          console.log("[AdminLayout] Extracted path from Legacy URL:", filePath);
        }
      }
      // Case 2: Stored as relative path (e.g. "avatars/xyz.jpg") - New standard
      else if (!avatarUrl.startsWith("http")) {
        filePath = avatarUrl;
        console.log("[AdminLayout] Using relative path from DB:", filePath);
      }

      // If we identified a file path in the private bucket, sign it
      if (filePath) {
        // Nettoyer le chemin des paramètres éventuels
        const cleanPath = filePath.split('?')[0];

        const { data: signedData } = await supabase.storage
          .from("members_documents")
          .createSignedUrl(cleanPath, 60 * 60 * 24); // Valid for 24 hours

        if (signedData?.signedUrl) {
          avatarUrl = signedData.signedUrl;
          console.log("[AdminLayout] Successfully generated signed URL.");
        } else {
          console.warn("[AdminLayout] Signed URL generation returned empty data.");
        }
      }
    } catch (err) {
      console.error("[AdminLayout] Failed to sign avatar URL:", err);
    }
  }

  const adminProfile = {
    name: profile.full_name || user.email?.split('@')[0] || "Admin",
    email: user.email || "",
    role: profile.role,
    avatarUrl: avatarUrl,
    emailNotifications: profile.email_notifications ?? true,
    systemNotifications: profile.system_notifications ?? true
  };

  return (
    <AdminLayoutClient
      user={adminProfile}
      pendingCount={pendingCount}
      assistanceCount={assistanceCount}
      notificationsCount={notificationsCount}
    >
      {children}
    </AdminLayoutClient>
  );
}