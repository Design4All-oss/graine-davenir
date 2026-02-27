"use server";

export async function getDashboardStats() {
    const { createClient } = await import("@/utils/supabase/server");
    const supabase = await createClient();

    try {
        // 1. Members Counts & Distribution
        const { data: membersRaw, error: membersErr } = await supabase
            .from("members")
            .select("status, membership_type, amount, created_at");

        const totalCount = membersRaw?.length || 0;
        const pendingCount = membersRaw?.filter(m => m.status === 'pending').length || 0;
        const approvedCount = membersRaw?.filter(m => m.status === 'approved').length || 0;
        const rejectedCount = membersRaw?.filter(m => m.status === 'rejected').length || 0;

        const membershipStats: Record<string, number> = {};
        membersRaw?.forEach(m => {
            if (m.membership_type) {
                membershipStats[m.membership_type] = (membershipStats[m.membership_type] || 0) + 1;
            }
        });

        // 2. Contributions Counts & Payment Methods
        const { data: contribsRaw, error: contribsErr } = await supabase
            .from("contributions")
            .select("status, amount, payment_method, created_at");

        const totalContribCount = contribsRaw?.length || 0;
        const pendingContribCount = contribsRaw?.filter(c => c.status === 'pending').length || 0;
        const validatedContribCount = contribsRaw?.filter(c => c.status === 'validated').length || 0;

        const paymentStats: Record<string, number> = {};
        contribsRaw?.forEach(c => {
            const method = c.payment_method || 'other';
            paymentStats[method] = (paymentStats[method] || 0) + 1;
        });

        // 3. Revenue Calculation
        const membersRevenue = membersRaw?.filter(m => m.status === 'approved')
            .reduce((sum, item) => sum + (item.amount || 0), 0) || 0;

        const contributionsRevenue = contribsRaw?.filter(c => c.status === 'validated')
            .reduce((sum, item) => sum + (item.amount || 0), 0) || 0;

        const totalRevenue = membersRevenue + contributionsRevenue;

        // 4. Time series data - Robust Aggregation
        const dailyStats: Record<string, { members: number, contributions: number }> = {};
        const monthlyStats: Record<string, { members: number, contributions: number }> = {};
        const yearlyStats: Record<string, { members: number, contributions: number }> = {};

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        // Process all entries for timeline
        const allEntries = [
            ...(membersRaw || []).map(m => ({ created_at: m.created_at, type: 'member' })),
            ...(contribsRaw || []).map(c => ({ created_at: c.created_at, type: 'contrib' }))
        ];

        allEntries.forEach(entry => {
            const dateObj = new Date(entry.created_at);
            const dateStr = dateObj.toISOString().split('T')[0];
            const monthStr = dateStr.substring(0, 7); // YYYY-MM
            const yearStr = dateStr.substring(0, 4);

            // Helper to safe increment
            const increment = (obj: any, key: string, type: string) => {
                if (!obj[key]) obj[key] = { members: 0, contributions: 0 };
                if (type === 'member') obj[key].members++;
                else obj[key].contributions++;
            };

            // Daily (last 30 days)
            if (dateObj >= thirtyDaysAgo) {
                increment(dailyStats, dateStr, entry.type);
            }

            // Monthly
            increment(monthlyStats, monthStr, entry.type);

            // Yearly
            increment(yearlyStats, yearStr, entry.type);
        });

        return {
            totalSubmissions: totalCount,
            pendingSubmissions: pendingCount,
            approvedSubmissions: approvedCount,
            rejectedSubmissions: rejectedCount,
            totalContributions: totalContribCount,
            pendingContributions: pendingContribCount,
            validatedContributions: validatedContribCount,
            contributionsRevenue,
            membersRevenue,
            totalRevenue,
            paymentStats,
            membershipStats,
            dailyStats,
            monthlyStats,
            yearlyStats,
            recentSubmissions: allEntries.filter(e => new Date(e.created_at) >= thirtyDaysAgo).length
        };
    } catch (error) {
        console.error("Error in getDashboardStats:", error);
        return {
            totalSubmissions: 0,
            pendingSubmissions: 0,
            approvedSubmissions: 0,
            rejectedSubmissions: 0,
            totalContributions: 0,
            pendingContributions: 0,
            validatedContributions: 0,
            contributionsRevenue: 0,
            membersRevenue: 0,
            totalRevenue: 0,
            paymentStats: {},
            membershipStats: {},
            dailyStats: {},
            monthlyStats: {},
            yearlyStats: {},
            recentSubmissions: 0
        };
    }
}
