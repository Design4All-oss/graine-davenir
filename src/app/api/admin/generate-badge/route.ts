import { NextRequest, NextResponse } from "next/server";
import { generateMemberBadge } from "@/app/actions/badge-actions";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();

        // Check authentication
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { memberId } = await request.json();

        if (!memberId) {
            return NextResponse.json({ error: "Member ID required" }, { status: 400 });
        }

        // Generate badge
        const badgeBuffer = await generateMemberBadge(memberId);

        // Return as PNG image
        return new NextResponse(badgeBuffer, {
            headers: {
                "Content-Type": "image/png",
                "Content-Disposition": `attachment; filename="badge-membre-${memberId}.png"`,
                "Cache-Control": "no-cache",
            },
        });
    } catch (error: any) {
        console.error("Badge generation error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to generate badge" },
            { status: 500 }
        );
    }
}
