"use client";

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, FileText, Activity, Download, UserX } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getAuditLogs } from '@/app/actions/audit-actions';
import {
    Table,
    TableBody,
    TableCell,
    TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { useToast } from "@/hooks/use-toast";
import { FastAvatar } from '@/components/ui/fast-avatar';
import { MemberBadgeAvatar } from '@/components/admin/MemberBadgeAvatar';
import { StatsCard } from "@/components/admin/StatsCard";
import html2canvas from 'html2canvas';
import { motion } from "framer-motion";

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
};

export interface DashboardStats {
    totalSubmissions: number;
    pendingSubmissions: number;
    approvedSubmissions: number;
    rejectedSubmissions: number;
    // Contributions
    totalContributions: number;
    pendingContributions: number;
    validatedContributions: number;
    contributionsRevenue: number;
    membersRevenue: number;
    // Global
    totalRevenue: number;
    recentSubmissions: number;
    membershipStats: Record<string, number>;
    monthlyStats: Record<string, number>;
}

export interface Submission {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    status: string;
    membership_type: string;
    amount: number;
    created_at: string;
    updated_at: string;
    professional_photo_url?: string;
}

export interface ActivityLog {
    id: string;
    admin: {
        name: string;
        email: string;
        avatarUrl?: string;
    };
    action: string;
    details: string;
    date: string;
}

interface DashboardClientViewProps {
    stats: DashboardStats;
    recentApplications: Submission[];
    recentActivities: ActivityLog[];
    initialActivityTotal: number;
    validatedMembers: Submission[];
}

export function DashboardClientView({
    stats,
    recentApplications,
    recentActivities: initialActivities,
    initialActivityTotal,
    validatedMembers
}: DashboardClientViewProps) {
    const [selectedMember, setSelectedMember] = useState<Submission | null>(validatedMembers.length > 0 ? validatedMembers[0] : null);
    const [activities, setActivities] = useState<ActivityLog[]>(initialActivities);
    const [totalActivities, setTotalActivities] = useState(initialActivityTotal);
    const [currentActivityPage, setCurrentActivityPage] = useState(1);
    const [isLoadingActivities, setIsLoadingActivities] = useState(false);

    const { toast } = useToast();
    const badgeRef = useRef<HTMLDivElement>(null);

    const pageSize = 10;
    const totalPages = Math.ceil(totalActivities / pageSize);

    const handlePageChange = async (newPage: number) => {
        if (newPage < 1 || newPage > totalPages || isLoadingActivities) return;

        setIsLoadingActivities(true);
        try {
            const { logs, total } = await getAuditLogs(newPage, pageSize);
            setActivities(logs as any);
            setTotalActivities(total);
            setCurrentActivityPage(newPage);
        } catch (error) {
            console.error("Failed to fetch logs:", error);
            toast({
                title: "Erreur",
                description: "Impossible de charger les logs d'activité",
                variant: "destructive",
            });
        } finally {
            setIsLoadingActivities(false);
        }
    };

    // Update selected member if list changes and nothing selected
    useEffect(() => {
        if (!selectedMember && validatedMembers.length > 0) {
            setSelectedMember(validatedMembers[0]);
        }
    }, [validatedMembers, selectedMember]);

    const getStatusBadge = (status: string) => {
        const statusConfig: Record<string, { label: string; color: string; textColor: string }> = {
            pending: { label: 'En attente', color: '#FE9110', textColor: 'white' },
            approved: { label: 'Approuvé', color: '#2BC069', textColor: 'white' },
            rejected: { label: 'Rejeté', color: '#E63030', textColor: 'white' },
            under_review: { label: 'En révision', color: '#FE9110', textColor: 'white' },
        };

        const config = statusConfig[status] || { label: 'En attente', color: '#FE9110', textColor: 'white' };

        return (
            <Badge className="hover:opacity-90" style={{ backgroundColor: config.color, color: config.textColor }}>
                {config.label}
            </Badge>
        );
    };

    const getMembershipTypeLabel = (type: string) => {
        const typeConfig: Record<string, { label: string; color: string; textColor: string }> = {
            'active': { label: 'Membre actif', color: '#E63030', textColor: 'white' },
            'sympathizer': { label: 'Membre sympathisant', color: '#2BC069', textColor: 'white' },
            'benefactor': { label: 'Membre bienfaiteur', color: '#020659', textColor: 'white' },
            'other': { label: 'Membre autre', color: '#FE9110', textColor: 'white' }
        };

        const config = typeConfig[type] || { label: type, color: '#BF1534', textColor: 'white' };

        return (
            <Badge className="hover:opacity-90" style={{ backgroundColor: config.color, color: config.textColor }}>
                {config.label}
            </Badge>
        );
    };

    const formatRelativeTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

        if (diffInHours < 1) return 'Il y a moins d\'une heure';
        if (diffInHours < 24) return `Il y a ${diffInHours} heure${diffInHours > 1 ? 's' : ''}`;

        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays === 1) return 'Hier';
        if (diffInDays < 7) return `Il y a ${diffInDays} jours`;

        return date.toLocaleDateString('fr-FR');
    };

    const downloadBadge = async () => {
        if (!selectedMember) {
            toast({
                title: "Erreur",
                description: "Aucun membre sélectionné",
                variant: "destructive",
            });
            return;
        }

        try {
            toast({
                title: "Génération en cours...",
                description: "Veuillez patienter",
            });

            const response = await fetch('/api/admin/generate-badge', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ memberId: selectedMember.id }),
            });

            if (!response.ok) {
                throw new Error('Failed to generate badge');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `badge-membre-${selectedMember.first_name}-${selectedMember.last_name}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            toast({
                title: "Succès",
                description: "Badge téléchargé avec succès",
            });
        } catch (error) {
            console.error('Erreur lors du téléchargement:', error);
            toast({
                title: "Erreur",
                description: "Impossible de générer le badge",
                variant: "destructive",
            });
        }
    };

    const Pattern = () => (
        <div
            className="absolute right-0 top-0 h-full w-1/3 opacity-100"
            style={{
                backgroundImage: "url('/pattern.png')",
                backgroundRepeat: "no-repeat",
                backgroundSize: "120%",
                backgroundPosition: "center",
                zIndex: 1
            }}
        />
    );

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-6"
        >
            <motion.div variants={item} className="space-y-2">
                <h1 className="text-xl md:text-3xl font-bold tracking-tight text-[#020659] font-headline">Tableau de Bord</h1>
                <p className="text-sm text-muted-foreground">Voici un aperçu de votre organisation.</p>
            </motion.div>
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4 mt-8">
                <StatsCard
                    title="Membres"
                    value={stats.approvedSubmissions}
                    subtext={`${stats.totalSubmissions} inscriptions`}
                    icon={Users}
                    variant="blue"
                    delay={0.1}
                />
                <StatsCard
                    title="Contributions"
                    value={stats.validatedContributions}
                    subtext={`${stats.totalContributions} dons reçus`}
                    icon={FileText}
                    variant="green"
                    delay={0.2}
                />
                <StatsCard
                    title="Total Collecté"
                    value={`${stats.totalRevenue.toLocaleString()} FCFA`}
                    subtext="Revenu global validé"
                    icon={Activity}
                    variant="orange"
                    delay={0.3}
                />
                <StatsCard
                    title="En Attente"
                    value={stats.pendingSubmissions + stats.pendingContributions}
                    subtext="Demandes à valider"
                    icon={UserX}
                    variant="red"
                    delay={0.4}
                />
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 mt-8">
                <motion.div variants={item} className="col-span-full lg:col-span-4">
                    <Card className="h-full glass border-none shadow-none">
                        <Tabs defaultValue="applications">
                            <CardHeader className="pb-4">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="applications" className="text-[#020659]">Candidatures Récentes</TabsTrigger>
                                    <TabsTrigger value="activity" className="text-[#020659]">Activité Récente</TabsTrigger>
                                </TabsList>
                            </CardHeader>

                            <TabsContent value="applications">
                                <CardContent>
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableBody>
                                                {recentApplications.map((candidat, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell>
                                                            <div className="flex items-center">
                                                                <FastAvatar
                                                                    name={`${candidat.first_name} ${candidat.last_name}`}
                                                                    photo_path={candidat.professional_photo_url}
                                                                />
                                                                <div className="ml-4 space-y-1">
                                                                    <p className="text-sm font-medium leading-none">{candidat.first_name} {candidat.last_name}</p>
                                                                    <p className="text-sm text-muted-foreground hidden sm:block">{candidat.email}</p>
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            {getStatusBadge(candidat.status)}
                                                        </TableCell>
                                                        <TableCell className="text-right text-muted-foreground">{formatRelativeTime(candidat.created_at)}</TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </CardContent>
                            </TabsContent>
                            <TabsContent value="activity">
                                <CardContent className="space-y-4 pt-4">
                                    <div className={isLoadingActivities ? "opacity-50 pointer-events-none transition-opacity" : "transition-opacity"}>
                                        {activities.length > 0 ? (
                                            activities.map((activity, index) => (
                                                <div className="flex items-start gap-4 p-2 rounded-xl hover:bg-muted/30 transition-colors" key={index}>
                                                    <FastAvatar
                                                        name={activity.admin.name}
                                                        photo_path={activity.admin.avatarUrl}
                                                    />
                                                    <div className="space-y-1">
                                                        <p className="text-sm">
                                                            <span className="font-bold text-[#020659]">{activity.admin.name}</span>
                                                            <span className="mx-1 text-muted-foreground">•</span>
                                                            <span className="font-semibold text-primary">{activity.action}</span>
                                                        </p>
                                                        <p className="text-sm text-slate-600 dark:text-slate-400">
                                                            {activity.details}
                                                        </p>
                                                        <time className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground/60">{formatRelativeTime(activity.date)}</time>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="py-8 text-center text-muted-foreground flex flex-col items-center gap-2">
                                                <Activity className="h-8 w-8 opacity-20" />
                                                <span>Aucune activité récente</span>
                                            </div>
                                        )}
                                    </div>

                                    {totalPages > 1 && (
                                        <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-2">
                                            <p className="text-xs text-muted-foreground font-medium">
                                                Page {currentActivityPage} sur {totalPages}
                                            </p>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-8 w-8 rounded-full border-slate-200"
                                                    disabled={currentActivityPage === 1 || isLoadingActivities}
                                                    onClick={() => handlePageChange(currentActivityPage - 1)}
                                                >
                                                    <ChevronLeft className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-8 w-8 rounded-full border-slate-200"
                                                    disabled={currentActivityPage === totalPages || isLoadingActivities}
                                                    onClick={() => handlePageChange(currentActivityPage + 1)}
                                                >
                                                    <ChevronRight className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </TabsContent>
                        </Tabs>
                    </Card>
                </motion.div>

                <motion.div variants={item} className="col-span-full lg:col-span-3">
                    <Card className="h-full glass border-none shadow-none">
                        <CardHeader className="text-center pt-6 pb-2">
                            <div className="flex items-center justify-center gap-2">
                                <Download
                                    className="h-4 w-4 cursor-pointer text-muted-foreground hover:text-primary transition-colors"
                                    onClick={downloadBadge}
                                />
                                <CardTitle className="text-[#020659]">Badge de Membre</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col md:flex-row items-center pt-2 gap-4">
                            <div className="w-full md:w-auto flex flex-row md:flex-col items-center justify-center gap-2 overflow-x-auto pb-2 md:pb-0">
                                {validatedMembers.map(member => (
                                    <Button key={member.id} variant="ghost" size="sm" className="h-auto p-1 shrink-0" onClick={() => setSelectedMember(member)}>
                                        <FastAvatar
                                            name={`${member.first_name} ${member.last_name}`}
                                            photo_path={member.professional_photo_url}
                                        />
                                    </Button>
                                ))}
                            </div>
                            {selectedMember && (
                                <div
                                    ref={badgeRef}
                                    className="member-badge-container w-full max-w-[280px] h-[400px] bg-card rounded-2xl flex flex-col p-6 relative overflow-hidden transition-all duration-300 mx-auto border shrink-0"
                                >
                                    <div
                                        className="absolute inset-0 bg-cover bg-center opacity-25 pointer-events-none"
                                        style={{
                                            backgroundImage: "url('/bg.jpg')",
                                            zIndex: 0
                                        }}
                                    />
                                    <div className="absolute top-4 h-3 w-3 rounded-full border-2 border-muted-foreground/50 z-10 left-6"></div>
                                    <Pattern />

                                    <div className="mt-8 relative z-10">
                                        <MemberBadgeAvatar
                                            firstName={selectedMember.first_name}
                                            lastName={selectedMember.last_name}
                                            professionalPhotoUrl={selectedMember.professional_photo_url}
                                            size="lg"
                                        />
                                    </div>

                                    <div className="text-left mt-2 z-10 relative">
                                        <p className="text-xl md:text-2xl font-bold text-primary">{selectedMember.first_name} {selectedMember.last_name}</p>
                                    </div>

                                    <div className="w-8/12 h-px bg-border my-3 z-10 relative"></div>

                                    <div className="z-10 relative">
                                        <Badge
                                            className="bg-[#BF1534] text-white hover:bg-[#BF1534]/90"
                                            style={{
                                                backgroundColor: '#BF1534',
                                                color: 'white'
                                            }}
                                        >
                                            {getMembershipTypeLabel(selectedMember.membership_type)}
                                        </Badge>
                                    </div>

                                    <div className="flex-1 z-10 relative"></div>

                                    <div className="flex items-center w-full z-10 relative gap-14">
                                        <div className="flex items-center gap-2">
                                            <Image src="/logo.png" alt="Logo" width={32} height={32} />
                                            <div className="text-left">
                                                <p className="font-semibold text-muted-foreground text-xs leading-tight">GRAINE</p>
                                                <p className="font-semibold text-muted-foreground text-xs leading-tight">D'AVENIR</p>
                                            </div>
                                        </div>
                                        <div className="relative -left-2">
                                            <Image
                                                src={`https://api.qrserver.com/v1/create-qr-code/?size=40x40&data=${selectedMember.id}&color=BF1534`}
                                                alt="QR Code"
                                                width={40}
                                                height={40}
                                                className="relative z-10"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </motion.div>
    );
}
