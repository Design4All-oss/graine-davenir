"use server";

import { createClient } from "@/utils/supabase/server";
import { contributionFormSchema } from "@/lib/schemas/contribution-schema";
import { revalidatePath } from "next/cache";

export async function submitContribution(formData: FormData) {
    const supabase = await createClient();

    // 1. Extract and validate data
    const rawData = {
        donorName: formData.get("donorName"),
        phone: formData.get("phone"),
        email: formData.get("email"),
        address: formData.get("address"),
        amount: Number(formData.get("amount")),
        paymentMethod: formData.get("paymentMethod"),
        contributionDate: formData.get("contributionDate") ? new Date(formData.get("contributionDate") as string) : undefined,
        paymentProofFile: formData.get("paymentProofFile"),
        projectName: formData.get("projectName") || "Le Bateau du Peuple",
        projectGoal: formData.get("projectGoal") || "Achat d’un bateau",
        isVoluntary: formData.get("isVoluntary") === "true",
        isExclusive: formData.get("isExclusive") === "true",
        isConsentMention: formData.get("isConsentMention") === "true",
    };

    const validatedFields = contributionFormSchema.safeParse(rawData);

    if (!validatedFields.success) {
        return { error: "Données invalides. Veuillez vérifier le formulaire.", details: validatedFields.error.flatten() };
    }

    const data = validatedFields.data;

    try {
        // 2. Upload Justificatif to Storage
        const paymentProofFile = formData.get("paymentProofFile") as File;
        const timestamp = Date.now();

        const sanitizeFilename = (filename: string) => {
            return filename
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/[^a-zA-Z0-9.-]/g, "_")
                .replace(/_{2,}/g, "_");
        };

        const safeDonorName = sanitizeFilename(data.donorName);
        const folder = `contributions/${safeDonorName}_${timestamp}`;

        let paymentProofUrl = null;
        if (paymentProofFile && paymentProofFile.size > 0) {
            const safeFileName = sanitizeFilename(paymentProofFile.name);
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from("contributions_documents")
                .upload(`${folder}/proof_${safeFileName}`, paymentProofFile);

            if (uploadError) throw uploadError;
            paymentProofUrl = uploadData.path;
        }

        // 3. Insert into Database
        const { error: dbError } = await supabase.from("contributions").insert({
            donor_name: data.donorName,
            phone: data.phone,
            email: data.email || null,
            address: data.address || null,
            amount: data.amount,
            payment_method: data.paymentMethod,
            contribution_date: data.contributionDate.toISOString().split('T')[0],
            payment_proof_url: paymentProofUrl,
            project_name: data.projectName,
            project_goal: data.projectGoal,
            is_voluntary: data.isVoluntary,
            is_exclusive: data.isExclusive,
            is_consent_mention: data.isConsentMention,
            status: "pending",
        });

        if (dbError) throw dbError;

        // 4. Notifications (Admin)
        try {
            const { createClient: createAdminClient } = await import('@supabase/supabase-js');
            const adminSupabase = createAdminClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.SUPABASE_SERVICE_ROLE_KEY!,
                { auth: { autoRefreshToken: false, persistSession: false } }
            );

            const { data: admins } = await adminSupabase.from("profiles")
                .select("id")
                .in("role", ["super_admin", "admin", "moderator"])
                .eq("system_notifications", true);

            if (admins && admins.length > 0) {
                const notifications = admins.map(admin => ({
                    user_id: admin.id,
                    title: "Nouvelle Contribution",
                    description: `${data.donorName} a contribué ${data.amount} FCFA pour ${data.projectName}.`,
                    type: "contribution",
                    priority: "high",
                    link_url: "/admin/contributions", // Path for future admin page
                    is_read: false,
                    created_at: new Date().toISOString()
                }));

                await adminSupabase.from("notifications").insert(notifications);
            }
        } catch (notifError) {
            console.error("Failed to trigger contribution notifications:", notifError);
        }

        revalidatePath("/admin/contributions");

        return { success: true };
    } catch (error: any) {
        console.error("Contribution Action Error:", error);
        return { error: error.message || "Une erreur est survenue lors de l'enregistrement de votre contribution." };
    }
}
