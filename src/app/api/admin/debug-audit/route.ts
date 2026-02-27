import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export async function GET() {
    const supabase = createAdminClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Step 1: Try a raw insert
    const { data: insertData, error: insertError } = await supabase
        .from("audit_logs")
        .insert({
            actor_id: "00000000-0000-0000-0000-000000000000", // placeholder
            action: "TEST",
            details: "Diagnostic test from API"
        })
        .select();

    // Step 2: Try a raw select (no join)
    const { data: selectData, error: selectError } = await supabase
        .from("audit_logs")
        .select("id, action, details, created_at, actor_id")
        .order("created_at", { ascending: false })
        .limit(5);

    // Step 3: Try select with join - check FK name
    const { data: joinData, error: joinError } = await supabase
        .from("audit_logs")
        .select(`
            id, action,
            profiles!audit_logs_actor_id_fkey (
                email, full_name
            )
        `)
        .limit(3);

    return NextResponse.json({
        insert: { data: insertData, error: insertError?.message ?? null },
        select: { count: selectData?.length ?? 0, error: selectError?.message ?? null, sample: selectData?.[0] ?? null },
        joinTest: { error: joinError?.message ?? null, sample: joinData?.[0] ?? null },
    });
}
