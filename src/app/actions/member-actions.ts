"use server";

import { createClient } from "@/utils/supabase/server";
import { memberFormSchema } from "@/lib/schemas/member-schema";
import { revalidatePath } from "next/cache";

export async function submitMemberRegistration(formData: FormData) {
    const supabase = await createClient();

    // 1. Extract and validate data
    const rawData = {
        lastName: formData.get("lastName"),
        firstName: formData.get("firstName"),
        gender: formData.get("gender"),
        birthDate: formData.get("birthDate") ? new Date(formData.get("birthDate") as string) : undefined,
        nationality: formData.get("nationality"),
        profession: formData.get("profession"),
        address: formData.get("address"),
        phone: formData.get("phone"),
        email: formData.get("email"),
        socialNetwork: formData.get("socialNetwork"),
        otherSocialNetwork: formData.get("otherSocialNetwork"),
        membershipType: formData.get("membershipType"),
        otherMembershipType: formData.get("otherMembershipType"),
        paymentMethod: formData.get("paymentMethod"),
        paymentDate: formData.get("paymentDate") ? new Date(formData.get("paymentDate") as string) : undefined,
        amount: Number(formData.get("amount")),
        paymentProofType: formData.get("paymentProofType"),
        paymentReference: formData.get("paymentReference"),
        declaration: formData.get("declaration") === "true",
        professionalPhoto: formData.get("professionalPhoto"),
        paymentProofFile: formData.get("paymentProofFile"),
        idDocument: formData.get("idDocument"),
    };

    const validatedFields = memberFormSchema.safeParse(rawData);

    if (!validatedFields.success) {
        return { error: "Données invalides. Veuillez vérifier le formulaire.", details: validatedFields.error.flatten() };
    }

    const data = validatedFields.data;

    try {
        // 2. Upload Files to Storage (Parallelized)
        const professionalPhoto = formData.get("professionalPhoto") as File;
        const paymentProofFile = formData.get("paymentProofFile") as File;
        const idDocument = formData.get("idDocument") as File;

        const timestamp = Date.now();

        const sanitizeFilename = (filename: string) => {
            return filename
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "") // Supprime les accents
                .replace(/[^a-zA-Z0-9.-]/g, "_")
                .replace(/_{2,}/g, "_");
        };

        const safeLastName = sanitizeFilename(data.lastName);
        const safeFirstName = sanitizeFilename(data.firstName);
        const userFolder = `${safeLastName}_${safeFirstName}_${timestamp}`;

        const uploadPromises = [];

        // a. Professional Photo
        if (professionalPhoto && professionalPhoto.size > 0) {
            const safePhotoName = sanitizeFilename(professionalPhoto.name);
            uploadPromises.push(
                supabase.storage
                    .from("members_documents")
                    .upload(`${userFolder}/photo_${safePhotoName}`, professionalPhoto)
                    .then(({ data, error }) => {
                        if (error) throw error;
                        return { type: 'photo', path: data.path };
                    })
            );
        }

        // b. ID Document
        if (idDocument && idDocument.size > 0) {
            const safeIdName = sanitizeFilename(idDocument.name);
            uploadPromises.push(
                supabase.storage
                    .from("members_documents")
                    .upload(`${userFolder}/id_${safeIdName}`, idDocument)
                    .then(({ data, error }) => {
                        if (error) throw error;
                        return { type: 'id', path: data.path };
                    })
            );
        }

        // c. Payment Proof
        if (data.paymentProofType === "file" && paymentProofFile && paymentProofFile.size > 0) {
            const safeProofName = sanitizeFilename(paymentProofFile.name);
            uploadPromises.push(
                supabase.storage
                    .from("members_documents")
                    .upload(`${userFolder}/proof_${safeProofName}`, paymentProofFile)
                    .then(({ data, error }) => {
                        if (error) throw error;
                        return { type: 'proof', path: data.path };
                    })
            );
        }

        const uploadResults = await Promise.all(uploadPromises);

        let professionalPhotoUrl = uploadResults.find(r => r.type === 'photo')?.path || null;
        let idDocumentUrl = uploadResults.find(r => r.type === 'id')?.path || null;
        let paymentProofUrl = uploadResults.find(r => r.type === 'proof')?.path || null;

        // 3. Insert into Database
        const { error: dbError } = await supabase.from("members").insert({
            last_name: data.lastName,
            first_name: data.firstName,
            gender: data.gender,
            birth_date: data.birthDate.toISOString().split('T')[0],
            nationality: data.nationality,
            profession: data.profession,
            address: data.address,
            phone: data.phone,
            email: data.email,
            social_network: data.socialNetwork || null,
            other_social_network: data.otherSocialNetwork || null,
            membership_type: data.membershipType,
            other_membership_type: data.otherMembershipType || null,
            payment_method: data.paymentMethod,
            payment_date: data.paymentDate.toISOString().split('T')[0],
            amount: data.amount,
            payment_proof_type: data.paymentProofType,
            payment_reference: data.paymentReference || null,
            professional_photo_url: professionalPhotoUrl,
            id_document_url: idDocumentUrl,
            payment_proof_file_url: paymentProofUrl,
            status: "pending",
        });

        if (dbError) throw dbError;

        console.log(`[MemberRegistration] Success for ${data.email}. Status: pending.`);

        // 4. Trigger Notifications and Revalidate in parallel (Non-blocking as much as possible)
        try {
            const { createClient: createAdminClient } = await import('@supabase/supabase-js');
            const adminSupabase = createAdminClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.SUPABASE_SERVICE_ROLE_KEY!,
                { auth: { autoRefreshToken: false, persistSession: false } }
            );

            // Fetch and Insert in parallel-ish
            const adminFetch = adminSupabase.from("profiles").select("id").in("role", ["super_admin", "admin", "moderator", "secretary"]).eq("system_notifications", true);
            const revalidations = [
                revalidatePath("/admin/adherents"),
                revalidatePath("/admin/dashboard"),
                revalidatePath("/admin/demandes-en-attente")
            ];

            const [{ data: admins }] = await Promise.all([adminFetch, ...revalidations]);

            if (admins && admins.length > 0) {
                const notifications = admins.map(admin => ({
                    user_id: admin.id,
                    title: "Nouvelle Adhésion",
                    description: `${data.firstName} ${data.lastName} vient de s'inscrire (${data.membershipType}).`,
                    type: "registration",
                    priority: "medium",
                    link_url: "/admin/demandes-en-attente",
                    is_read: false,
                    created_at: new Date().toISOString()
                }));

                await adminSupabase.from("notifications").insert(notifications);
            }
        } catch (notifError) {
            console.error("Failed to trigger notifications:", notifError);
        }

        return { success: true };
    } catch (error: any) {
        console.error("Registration Action Error:", error);

        // Handle specific Supabase Storage errors for better UX/DX
        if (error.message?.includes('bucket not found') || error.error === 'Bucket not found') {
            return {
                error: "Configuration de stockage manquante. Veuillez créer le bucket 'members_documents' dans votre console Supabase Storage."
            };
        }

        // Handle Postgres Unique Constraint (Duplicate Email)
        if (error.code === '23505' && error.message?.includes('members_email_key')) {
            return {
                error: "Cette adresse email est déjà enregistrée. Veuillez utiliser une autre adresse."
            };
        }

        return { error: error.message || "Une erreur est survenue lors de l'enregistrement." };
    }
}
