"use client"

import { useEffect, useState } from "react"
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, DollarSign, Activity, Circle } from "lucide-react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Cell
} from "recharts"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast";
import { AdminPageLoading } from '@/components/admin/AdminLoadingSpinner';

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
  dailyStats: Record<string, number>;
  yearlyStats: Record<string, number>;
}

interface ChartData {
  name: string;
  total?: number;
  value?: number;
  fill?: string;
}

export default function StatisticsPage() {
  const [isClient, setIsClient] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [membershipTypeData, setMembershipTypeData] = useState<ChartData[]>([]);
  const [statusData, setStatusData] = useState<ChartData[]>([]);
  const [membersDataYearly, setMembersDataYearly] = useState<ChartData[]>([]);
  const [membersDataMonthly, setMembersDataMonthly] = useState<ChartData[]>([]);
  const [membersDataDaily, setMembersDataDaily] = useState<ChartData[]>([]);
  const [activeTab, setActiveTab] = useState("month"); // Changé par défaut à "month"
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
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
      const statistics = data.statistics;
      setStats(statistics);
      
      // Transform membership stats for pie chart
      const membershipChart = Object.entries(statistics.membershipStats).map(([name, value], index) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: value as number,
        fill: [
          "hsl(var(--chart-1))",
          "hsl(var(--chart-2))", 
          "hsl(var(--chart-3))",
          "hsl(var(--chart-4))",
          "hsl(var(--chart-5))"
        ][index % 5]
      }));
      setMembershipTypeData(membershipChart);
      
      // Transform status data for bar chart
      const statusChart = [
        { name: "Approuvée", value: statistics.approvedSubmissions, fill: "hsl(var(--chart-2))" },
        { name: "En attente", value: statistics.pendingSubmissions, fill: "hsl(var(--chart-4))" },
        { name: "Rejetée", value: statistics.rejectedSubmissions, fill: "hsl(var(--chart-5))" },
        { name: "En révision", value: statistics.underReviewSubmissions, fill: "hsl(var(--chart-3))" }
      ].filter(item => item.value > 0); // Only show categories with data
      setStatusData(statusChart);
      
      // Transform daily stats for area chart
      const dailyChart = Object.entries(statistics.dailyStats || {})
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-30) // Last 30 days
        .map(([date, total]) => {
          // Format date as DD/MM
          const dateObj = new Date(date);
          const day = dateObj.getDate().toString().padStart(2, '0');
          const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
          return {
            name: `${day}/${month}`,
            total: total as number
          };
        });
      setMembersDataDaily(dailyChart);
      
      // Transform monthly stats for area chart - show all months
      const monthNames = {
        '01': 'Jan', '02': 'Fév', '03': 'Mar', '04': 'Avr',
        '05': 'Mai', '06': 'Juin', '07': 'Juil', '08': 'Août',
        '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Déc'
      };
      
      const monthlyChart = Object.entries(statistics.monthlyStats || {})
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([monthKey, total]) => {
          const year = monthKey.split('-')[0];
          const month = monthKey.split('-')[1];
          // Format as "MMM YYYY" (e.g., "Jan 2023")
          return {
            name: `${monthNames[month as keyof typeof monthNames] || month} ${year}`,
            total: total as number
          };
        });
      setMembersDataMonthly(monthlyChart);
      
      // Transform yearly stats for area chart
      const yearlyChart = Object.entries(statistics.yearlyStats || {})
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([year, total]) => ({
          name: year,
          total: total as number
        }));
      setMembersDataYearly(yearlyChart);
      
    } catch (error) {
      console.error('Statistics fetch error:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les statistiques",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const calculateGrowth = (current: number, previous: number) => {
    if (previous === 0) return current;
    return Math.round(((current - previous) / previous) * 100);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-2 text-sm bg-background/90 border border-border rounded-lg shadow-lg">
          <p className="font-bold text-foreground">{`${label}`}</p>
          <p className="text-primary">{`Total : ${payload[0].value}`}</p>
        </div>
      );
    }
    return null;
  };

  // Get current data based on active tab
  const getCurrentData = () => {
    switch (activeTab) {
      case "day": return membersDataDaily;
      case "month": return membersDataMonthly;
      case "year": return membersDataYearly;
      default: return membersDataMonthly; // Par défaut, on retourne les données mensuelles
    }
  };

  if (isLoading) {
    return (
      <AdminPageLoading text="Chargement des statistiques..." />
    );
  }

  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Statistiques</h1>
            <p className="text-sm text-muted-foreground">Aperçu des données clés de l'association.</p>
        </div>

        <div className="grid gap-4 grid-cols-3">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Membres Totals</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-lg font-bold">{stats?.totalSubmissions || 0}</div>
                    <p className="text-xs text-muted-foreground">+{stats?.recentSubmissions || 0} depuis le mois dernier</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Cotisations Encaissées</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-lg font-bold">{(stats?.totalRevenue || 0).toLocaleString()} FCFA</div>
                    <p className="text-xs text-muted-foreground">Revenus des membres approuvés</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Nouvelles Inscriptions</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-lg font-bold">{stats?.pendingSubmissions || 0}</div>
                    <p className="text-xs text-muted-foreground">En attente de validation</p>
                </CardContent>
            </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle>Répartition par Type</CardTitle>
                    <CardDescription>Types d'adhésion des membres.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isClient && <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                             <Tooltip contentStyle={{ background: "hsl(var(--background))", border: "1px solid hsl(var(--border))" }} />
                            <Pie data={membershipTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                {membershipTypeData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Pie>
                             <Legend iconType="circle" />
                        </PieChart>
                    </ResponsiveContainer>}
                </CardContent>
            </Card>
             <Card className="lg:col-span-3">
                <CardHeader>
                    <CardTitle>Statut des Demandes</CardTitle>
                    <CardDescription>Aperçu des statuts des demandes d'adhésion.</CardDescription>
                </CardHeader>
                <CardContent>
                     {isClient && <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={statusData} layout="vertical" margin={{ left: 20, right: 20 }}>
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" stroke="hsl(var(--foreground))" tickLine={false} axisLine={false} width={80} />
                            <Tooltip cursor={{fill: 'hsl(var(--muted))'}} contentStyle={{ background: "hsl(var(--background))", border: "1px solid hsl(var(--border))" }} />
                            <Bar dataKey="value" barSize={35} radius={[4, 4, 4, 4]}>
                                {statusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>}
                </CardContent>
            </Card>
        </div>

        <Card>
            <Tabs defaultValue="month" onValueChange={setActiveTab} value={activeTab}> {/* Mis à jour la valeur par défaut */}
                 <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div>
                        <CardTitle>Évolution des Adhésions</CardTitle>
                        <CardDescription>Nombre de nouveaux membres.</CardDescription>
                    </div>
                     <TabsList className="grid grid-cols-3 w-full sm:w-auto">
                        <TabsTrigger value="day">Jour</TabsTrigger>
                        <TabsTrigger value="month">Mois</TabsTrigger>
                        <TabsTrigger value="year">Année</TabsTrigger>
                    </TabsList>
                </CardHeader>
                <CardContent>
                    {isClient && (
                      <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={getCurrentData()}>
                          <defs>
                            <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <XAxis 
                            dataKey="name" 
                            stroke="hsl(var(--foreground))" 
                            fontSize={12} 
                            tickLine={false} 
                            axisLine={false}
                            // Pour la vue mensuelle, on utilise un intervalle pour éviter le chevauchement
                            interval={activeTab === "month" ? "preserveStartEnd" : 0}
                          />
                          <YAxis 
                            stroke="hsl(var(--foreground))" 
                            fontSize={12} 
                            tickLine={false} 
                            axisLine={false} 
                            tickFormatter={(value) => `${value}`}
                          />
                          <Tooltip content={<CustomTooltip />} />
                          <Area 
                            type="monotone" 
                            dataKey="total" 
                            stroke="hsl(var(--primary))" 
                            strokeWidth={2} 
                            fillOpacity={1} 
                            fill="url(#colorTotal)" 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    )}
                </CardContent>
            </Tabs>
        </Card>
    </div>
  )
}