import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Protect this route with a secret key to prevent public abuse
const CRON_SECRET = process.env.CRON_SECRET;

export async function GET(request: NextRequest) {
    // Verify the cron secret header (Vercel sends this automatically)
    const authHeader = request.headers.get("authorization");
    if (CRON_SECRET && authHeader !== `Bearer ${CRON_SECRET}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!,
            { auth: { autoRefreshToken: false, persistSession: false } }
        );

        // Lightweight ping: just fetch 1 row to keep the DB active
        const { error } = await supabase
            .from("profiles")
            .select("id")
            .limit(1);

        if (error) {
            console.error("[keep-alive] Supabase ping failed:", error.message);
            return NextResponse.json(
                { success: false, error: error.message, timestamp: new Date().toISOString() },
                { status: 500 }
            );
        }

        const timestamp = new Date().toISOString();
        console.log(`[keep-alive] Supabase pinged successfully at ${timestamp}`);

        return NextResponse.json({
            success: true,
            message: "Supabase keep-alive ping successful",
            timestamp,
        });

    } catch (err: any) {
        console.error("[keep-alive] Exception:", err.message);
        return NextResponse.json(
            { success: false, error: err.message, timestamp: new Date().toISOString() },
            { status: 500 }
        );
    }
}
