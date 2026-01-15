import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const supabase = await createClient();

        // 1. Vérifier l'authentification
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
        }

        // 2. Vérifier le rôle admin (optionnel mais recommandé)
        const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

        const authorizedRoles = ['super_admin', 'admin', 'moderator', 'secretary'];
        if (!profile || !authorizedRoles.includes(profile.role)) {
            return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
        }

        // 3. Récupérer le chemin du fichier
        const { filePath } = await request.json();
        if (!filePath) {
            return NextResponse.json({ error: "Chemin de fichier manquant" }, { status: 400 });
        }

        // 4. Générer une URL signée (valide 60 secondes)
        const { data, error } = await supabase.storage
            .from("members_documents")
            .createSignedUrl(filePath, 60 * 60); // 1 hour (much better for modals)

        if (error) {
            console.error("Storage Error:", error.message);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ url: data.signedUrl });
    } catch (error: any) {
        console.error("API Error [storage-url]:", error.message);
        return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
    }
}
