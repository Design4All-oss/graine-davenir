"use client";

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Users, FileText, Activity, Download } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from '@/components/ui/button';
import { PremiumButton } from '@/components/ui/premium-button';
import Image from 'next/image';
import { useToast } from "@/hooks/use-toast";
import { FastAvatar } from '@/components/ui/fast-avatar';
import { MemberBadgeAvatar } from '@/components/admin/MemberBadgeAvatar';
import { AdminStatsSkeleton } from '@/components/admin/AdminLoadingSpinner';
import html2canvas from 'html2canvas';

interface DashboardStats {
  totalSubmissions: number;
  pendingSubmissions: number;
  approvedSubmissions: number;
  rejectedSubmissions: number;
  underReviewSubmissions: number;
  totalRevenue: number;
  recentSubmissions: number;
  membershipStats: Record<string, number>;
  monthlyStats: Record<string, number>;
}

interface Submission {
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

interface ActivityLog {
  id: string;
  admin: {
    name: string;
    email: string;
  };
  action: string;
  details: string;
  date: string;
  member_name: string;
  status: string;
}

export default function AdminDashboardPage() {
    const [selectedMember, setSelectedMember] = useState<Submission | null>(null);
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentApplications, setRecentApplications] = useState<Submission[]>([]);
    const [recentActivities, setRecentActivities] = useState<ActivityLog[]>([]);
    const [validatedMembers, setValidatedMembers] = useState<Submission[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const { toast } = useToast();
    const badgeRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Fetch all data in parallel to improve loading speed
        Promise.all([
            fetchDashboardData(),
            fetchRecentApplications(),
            fetchRecentActivities(),
            fetchValidatedMembers()
        ]).finally(() => {
            setIsLoading(false);
        });
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await fetch('/api/admin/dashboard');
            if (!response.ok) {
                if (response.status === 401) {
                    router.push('/admin/login');
                    return;
                }
                throw new Error('Erreur lors du chargement');
            }
            
            const data = await response.json();
            setStats(data.statistics);
        } catch (error) {
            console.error('Dashboard fetch error:', error);
            toast({
                title: "Erreur",
                description: "Impossible de charger les statistiques",
                variant: "destructive",
            });
        }
    };

    const fetchRecentApplications = async () => {
        try {
            const response = await fetch('/api/admin/submissions?status=pending&limit=5');
            if (!response.ok) throw new Error('Erreur lors du chargement');
            
            const data = await response.json();
            setRecentApplications(data.submissions);
        } catch (error) {
            console.error('Recent applications fetch error:', error);
        }
    };

    const fetchRecentActivities = async () => {
        try {
            const response = await fetch('/api/admin/activity?limit=10');
            if (!response.ok) throw new Error('Erreur lors du chargement');
            
            const data = await response.json();
            setRecentActivities(data.activities);
        } catch (error) {
            console.error('Recent activities fetch error:', error);
        }
    };

    const fetchValidatedMembers = async () => {
        try {
            const response = await fetch('/api/admin/submissions?status=approved&limit=10');
            if (!response.ok) throw new Error('Erreur lors du chargement');
            
            const data = await response.json();
            setValidatedMembers(data.submissions);
            if (data.submissions.length > 0) {
                setSelectedMember(data.submissions[0]);
            }
        } catch (error) {
            console.error('Validated members fetch error:', error);
        }
    };

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            pending: { 
                label: 'En attente', 
                color: '#FE9110',
                textColor: 'white'
            },
            approved: { 
                label: 'Approuvé', 
                color: '#2BC069',
                textColor: 'white'
            },
            rejected: { 
                label: 'Rejeté', 
                color: '#E63030',
                textColor: 'white'
            },
            under_review: { 
                label: 'En révision', 
                color: '#FE9110',
                textColor: 'white'
            },
        };

        const config = statusConfig[status as keyof typeof statusConfig] || { 
            label: 'En attente', 
            color: '#FE9110',
            textColor: 'white'
        };
        
        return (
            <Badge 
                className="hover:opacity-90"
                style={{
                    backgroundColor: config.color,
                    color: config.textColor
                }}
            >
                {config.label}
            </Badge>
        );
    };
    
    const getStatusBadgeStyled = (status: string) => {
        const statusConfig = {
            pending: { 
                label: 'En attente', 
                color: '#FE9110',
                textColor: 'white'
            },
            approved: { 
                label: 'Approuvé', 
                color: '#2BC069',
                textColor: 'white'
            },
            rejected: { 
                label: 'Rejeté', 
                color: '#E63030',
                textColor: 'white'
            },
            under_review: { 
                label: 'En révision', 
                color: '#FE9110',
                textColor: 'white'
            },
        };

        const config = statusConfig[status as keyof typeof statusConfig] || { 
            label: 'En attente', 
            color: '#FE9110',
            textColor: 'white'
        };
        
        return (
            <Badge 
                className="hover:opacity-90"
                style={{
                    backgroundColor: config.color,
                    color: config.textColor
                }}
            >
                {config.label}
            </Badge>
        );
    };

    const getMembershipTypeLabel = (type: string) => {
        const typeConfig = {
            'active': { 
                label: 'Membre actif', 
                color: '#E63030',
                textColor: 'white'
            },
            'sympathizer': { 
                label: 'Membre sympathisant', 
                color: '#2BC069',
                textColor: 'white'
            },
            'benefactor': { 
                label: 'Membre bienfaiteur', 
                color: '#020659',
                textColor: 'white'
            },
            'other': { 
                label: 'Membre autre', 
                color: '#FE9110',
                textColor: 'white'
            }
        };
        
        const config = typeConfig[type as keyof typeof typeConfig] || { 
            label: type, 
            color: '#BF1534', 
            textColor: 'white' 
        };
        
        return (
            <Badge 
                className="hover:opacity-90"
                style={{
                    backgroundColor: config.color,
                    color: config.textColor
                }}
            >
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
        if (!badgeRef.current || !selectedMember) {
            toast({
                title: "Erreur",
                description: "Impossible de télécharger la carte de membre",
                variant: "destructive",
            });
            return;
        }

        try {
            // @ts-ignore - Ignorer les erreurs de typage pour les options non reconnues
            const canvas = await html2canvas(badgeRef.current, {
                useCORS: true,
                logging: false,
                allowTaint: true
            });
            
            const image = canvas.toDataURL('image/png', 1.0); // Qualité maximale
            const link = document.createElement('a');
            link.href = image;
            link.download = `carte-membre-${selectedMember.first_name}-${selectedMember.last_name}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Erreur lors du téléchargement:', error);
            toast({
                title: "Erreur",
                description: "Impossible de générer l'image de la carte de membre",
                variant: "destructive",
            });
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="space-y-2">
                    <div className="h-8 bg-muted animate-pulse rounded w-64"></div>
                    <div className="h-4 bg-muted animate-pulse rounded w-96"></div>
                </div>
                <AdminStatsSkeleton count={3} />
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 mt-6">
                    <Card className="col-span-full lg:col-span-4">
                        <CardHeader>
                            <div className="h-6 bg-muted animate-pulse rounded w-48"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="flex items-center space-x-4">
                                        <div className="h-9 w-9 bg-muted animate-pulse rounded-full"></div>
                                        <div className="space-y-2 flex-1">
                                            <div className="h-4 bg-muted animate-pulse rounded w-32"></div>
                                            <div className="h-3 bg-muted animate-pulse rounded w-48"></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="col-span-full lg:col-span-3">
                        <CardHeader>
                            <div className="h-6 bg-muted animate-pulse rounded w-32 mx-auto"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="flex justify-center">
                                <div className="w-64 h-96 bg-muted animate-pulse rounded-2xl"></div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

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
        <>
            <div className="space-y-2">
                <h1 className="text-xl md:text-3xl font-bold tracking-tight text-[#020659] font-headline">Tableau de Bord</h1>
                <p className="text-sm text-muted-foreground">Voici un aperçu de votre organisation.</p>
            </div>
            <div className="grid gap-4 grid-cols-3 mt-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-[#020659]">Membres Totals</CardTitle>
                        <Users className="h-4 w-4" style={{ color: '#F20505' }} />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.totalSubmissions || 0}</div>
                        <p className="text-xs text-muted-foreground">+{stats?.recentSubmissions || 0} depuis le mois dernier</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-[#020659]">Candidatures en Attente</CardTitle>
                        <FileText className="h-4 w-4" style={{ color: '#F20505' }} />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.pendingSubmissions || 0}</div>
                        <p className="text-xs text-muted-foreground">En attente d'examen</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-[#020659]">Activité Récente</CardTitle>
                        <Activity className="h-4 w-4" style={{ color: '#F20505' }} />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.approvedSubmissions || 0}</div>
                        <p className="text-xs text-muted-foreground">+{recentActivities.length} actions aujourd'hui</p>
                    </CardContent>
                </Card>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 mt-6">
                <Card className="col-span-full lg:col-span-4">
                     <Tabs defaultValue="applications">
                        <CardHeader>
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
                             <CardContent className="space-y-4">
                                {recentActivities.map((activity, index) => (
                                    <div className="flex items-start gap-4" key={index}>
                                        <Avatar className="h-9 w-9">
                                            <AvatarFallback>{activity.admin.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div className="space-y-1">
                                            <p className="text-sm">
                                                <span className="font-medium">{activity.admin.name}</span> {activity.details}
                                            </p>
                                            <time className="text-xs text-muted-foreground">{formatRelativeTime(activity.date)}</time>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </TabsContent>
                    </Tabs>
                </Card>

                <Card className="col-span-full lg:col-span-3">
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
                                className="member-badge-container w-full max-w-[280px] h-[400px] bg-card rounded-2xl shadow-lg flex flex-col p-6 relative overflow-hidden transition-all duration-300 mx-auto border shrink-0"
                            >
                                {/* Fond d'image avec opacité */}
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
            </div>
        </>
    );

}