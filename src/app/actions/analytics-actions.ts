"use server";

import { createClient } from "@/utils/supabase/server";

export async function getDashboardStats() {
    const supabase = await createClient();

    // 1. Basic Counts
    const { count: totalCount } = await supabase
        .from("members")
        .select("*", { count: "exact", head: true });

    const { count: pendingCount } = await supabase
        .from("members")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

    const { count: approvedCount } = await supabase
        .from("members")
        .select("*", { count: "exact", head: true })
        .eq("status", "approved");

    const { count: rejectedCount } = await supabase
        .from("members")
        .select("*", { count: "exact", head: true })
        .eq("status", "rejected");

    // 2. Revenue (Sum of amount for approved members)
    const { data: revenueData } = await supabase
        .from("members")
        .select("amount")
        .eq("status", "approved");

    const totalRevenue = revenueData?.reduce((sum, item) => sum + (item.amount || 0), 0) || 0;

    // 3. Membership Type distribution
    const { data: typeData } = await supabase
        .from("members")
        .select("membership_type");

    const membershipStats: Record<string, number> = {};
    typeData?.forEach(item => {
        const type = item.membership_type || 'other';
        membershipStats[type] = (membershipStats[type] || 0) + 1;
    });

    // 4. Time series data (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: recentMembers } = await supabase
        .from("members")
        .select("created_at")
        .gte("created_at", thirtyDaysAgo.toISOString());

    const dailyStats: Record<string, number> = {};
    recentMembers?.forEach(item => {
        const date = new Date(item.created_at).toISOString().split('T')[0];
        dailyStats[date] = (dailyStats[date] || 0) + 1;
    });

    // 5. Monthly Stats (Current Year)
    const startOfYear = new Date(new Date().getFullYear(), 0, 1);
    const { data: yearMembers } = await supabase
        .from("members")
        .select("created_at")
        .gte("created_at", startOfYear.toISOString());

    const monthlyStats: Record<string, number> = {};
    yearMembers?.forEach(item => {
        const date = new Date(item.created_at);
        const key = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        monthlyStats[key] = (monthlyStats[key] || 0) + 1;
    });

    return {
        totalSubmissions: totalCount || 0,
        pendingSubmissions: pendingCount || 0,
        approvedSubmissions: approvedCount || 0,
        rejectedSubmissions: rejectedCount || 0,
        totalRevenue,
        membershipStats,
        dailyStats,
        monthlyStats,
        yearlyStats: { [new Date().getFullYear().toString()]: totalCount || 0 }, // Simplified
        recentSubmissions: recentMembers?.length || 0
    };
}
