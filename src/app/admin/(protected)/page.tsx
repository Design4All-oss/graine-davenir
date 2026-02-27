import { createClient } from '@/utils/supabase/server';
import { DashboardClientView, DashboardStats, Submission } from '@/components/admin/DashboardClientView';
import { redirect } from 'next/navigation';
import { signMemberPhotos } from '@/app/actions/member-list-actions';
import { getDashboardStats } from '@/app/actions/analytics-actions';
import { getAuditLogs, cleanupAuditLogs } from '@/app/actions/audit-actions';

export default async function AdminDashboardPage() {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login/admin');
    }

    // Parallel fetching for performance
    const [
        stats,
        recentMembersRes,
        validatedMembersRes,
        activitiesRes
    ] = await Promise.all([
        getDashboardStats(),
        supabase.from('members').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('members').select('*').eq('status', 'approved').order('created_at', { ascending: false }).limit(10),
        getAuditLogs(1, 10)
    ]);

    const { logs: recentActivities, total: activityTotal } = activitiesRes;

    // Cleanup old logs (background-ish in server components)
    cleanupAuditLogs().catch(console.error);

    // Pre-sign photos
    const recentMembersRaw = recentMembersRes.data || [];
    const validatedMembersRaw = validatedMembersRes.data || [];

    // Pre-sign both batches
    const [recentMembersSigned, validatedMembersSigned] = await Promise.all([
        signMemberPhotos(recentMembersRaw),
        signMemberPhotos(validatedMembersRaw)
    ]);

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

    return (
        <DashboardClientView
            stats={stats}
            recentApplications={recentApplications}
            recentActivities={recentActivities as any}
            initialActivityTotal={activityTotal}
            validatedMembers={validatedMembers}
        />
    );
}