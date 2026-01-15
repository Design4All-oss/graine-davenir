import { createClient } from '@/utils/supabase/server';
import { DashboardClientView, DashboardStats, Submission, ActivityLog } from '@/components/admin/DashboardClientView';
import { redirect } from 'next/navigation';
import { signMemberPhotos } from '@/app/actions/member-list-actions';

export default async function AdminDashboardPage() {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login/admin');
    }

    // Parallel fetching for performance
    const [
        totalMembersRes,
        pendingMembersRes,
        approvedMembersRes,
        rejectedMembersRes,
        recentMembersRes,
        revenueRes
    ] = await Promise.all([
        supabase.from('members').select('*', { count: 'exact', head: true }),
        supabase.from('members').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('members').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
        supabase.from('members').select('*', { count: 'exact', head: true }).eq('status', 'rejected'),
        supabase.from('members').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('members').select('amount').eq('status', 'approved')
    ]);

    // Pre-sign photos
    const recentMembersRaw = recentMembersRes.data || [];

    // Validated members for badge generation (Last 10 approved)
    const { data: validatedMembersRawData } = await supabase
        .from('members')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(10);

    const validatedMembersRaw = validatedMembersRawData || [];

    // Pre-sign both batches
    const [recentMembersSigned, validatedMembersSigned] = await Promise.all([
        signMemberPhotos(recentMembersRaw),
        signMemberPhotos(validatedMembersRaw)
    ]);

    // Calculate revenue
    const totalRevenue = revenueRes.data?.reduce((sum, member) => sum + (member.amount || 0), 0) || 0;

    // TODO: Implement real audit logs fetching when data is available
    // For now, return empty array as the table is fresh
    const recentActivities: ActivityLog[] = [];

    // Cast members to Submission type
    // Since we are checking types in pure JS/TS without full DB types generation yet, we cast manually
    const recentApplications: Submission[] = recentMembersSigned.map(m => ({
        ...m,
        created_at: m.created_at,
        updated_at: m.updated_at
    })) || [];

    const validatedMembers: Submission[] = validatedMembersSigned.map(m => ({
        ...m,
        created_at: m.created_at,
        updated_at: m.updated_at
    })) || [];

    const stats: DashboardStats = {
        totalSubmissions: totalMembersRes.count || 0,
        pendingSubmissions: pendingMembersRes.count || 0,
        approvedSubmissions: approvedMembersRes.count || 0,
        rejectedSubmissions: rejectedMembersRes.count || 0,
        underReviewSubmissions: 0, // Not implementing specific 'under review' status yet
        totalRevenue: totalRevenue,
        recentSubmissions: recentMembersRes.data?.length || 0, // This month? For now just recent items count. Ideally separate query.
        membershipStats: { 'Active': approvedMembersRes.count || 0 }, // Simplified for now
        monthlyStats: {}
    };

    return (
        <DashboardClientView
            stats={stats}
            recentApplications={recentApplications}
            recentActivities={recentActivities}
            validatedMembers={validatedMembers}
        />
    );
}