import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    try {
        const supabase = await createClient();
        const { searchParams } = new URL(request.url);
        const filePath = searchParams.get("path");

        if (!filePath) {
            return new Response("Path is required", { status: 400 });
        }

        // 1. Authentification Check
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return new Response("Unauthorized", { status: 401 });
        }

        // 2. Role Check
        const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

        const authorizedRoles = ['super_admin', 'admin', 'moderator', 'secretary'];
        if (!profile || !authorizedRoles.includes(profile.role)) {
            return new Response("Forbidden", { status: 403 });
        }

        // 3. Download from Storage
        const { data, error } = await supabase.storage
            .from("members_documents")
            .download(filePath);

        if (error || !data) {
            console.error("Storage Download Error:", error);
            return new Response("Fichier non trouvé", { status: 404 });
        }

        // 4. Return response with specific headers
        const extension = filePath.split('.').pop()?.toLowerCase();
        let contentType = data.type || 'application/octet-stream';

        if (extension === 'pdf') contentType = 'application/pdf';
        else if (['jpg', 'jpeg'].includes(extension || '')) contentType = 'image/jpeg';
        else if (extension === 'png') contentType = 'image/png';
        else if (extension === 'webp') contentType = 'image/webp';

        return new Response(data, {
            status: 200,
            headers: {
                'Content-Type': contentType,
                'Content-Disposition': 'inline',
                'Cache-Control': 'public, max-age=3600',
            }
        });

    } catch (error: any) {
        console.error("Proxy Error:", error);
        return new Response("Internal Server Error", { status: 500 });
    }
}
