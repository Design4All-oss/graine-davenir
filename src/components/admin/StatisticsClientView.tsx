"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, DollarSign, Activity } from "lucide-react"
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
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
import { motion } from "framer-motion"
import { StatsCard } from "@/components/admin/StatsCard";
import { cn } from "@/lib/utils";

const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
}

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
}

interface DashboardStats {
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
    monthlyStats: Record<string, { members: number, contributions: number }>;
    dailyStats: Record<string, { members: number, contributions: number }>;
    yearlyStats: Record<string, { members: number, contributions: number }>;
    paymentStats: Record<string, number>;
}

interface ChartData {
    name: string;
    total?: number;
    value?: number;
    fill?: string;
}

export function StatisticsClientView({ initialStats }: { initialStats: DashboardStats }) {
    const [activeTab, setActiveTab] = useState("month");

    // Human readable mapping for membership types
    const membershipTypeNames: Record<string, string> = {
        'member_standard': 'Membre Standard',
        'member_vip': 'Membre VIP',
        'member_honor': 'Membre d’Honneur',
        'beneficiary': 'Bénéficiaire',
        'active_member': 'Membre Actif',
        'donor': 'Donateur'
    };

    // Transform membership stats for pie chart
    const membershipTypeData = Object.entries(initialStats.membershipStats).map(([name, value], index) => ({
        name: membershipTypeNames[name] || name.charAt(0).toUpperCase() + name.slice(1).replace('_', ' '),
        value: value as number,
        fill: ["#2BC069", "#E63030", "#020659", "#FE9110", "#BF1534"][index % 5]
    }));

    // Transform status data for bar chart
    const statusData = [
        { name: "Approuvée", value: initialStats.approvedSubmissions, fill: "#2BC069" },
        { name: "En attente", value: initialStats.pendingSubmissions, fill: "#FE9110" },
        { name: "Rejetée", value: initialStats.rejectedSubmissions, fill: "#E63030" },
    ].filter(item => item.value > 0);

    // Time series transformations
    const membersDataDaily = Object.entries(initialStats.dailyStats)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, stats]) => ({
            name: date.split('-').slice(1).reverse().join('/'),
            members: stats.members,
            contributions: stats.contributions
        }));

    const monthNames = {
        '01': 'Jan', '02': 'Fév', '03': 'Mar', '04': 'Avr',
        '05': 'Mai', '06': 'Juin', '07': 'Juil', '08': 'Août',
        '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Déc'
    };

    const membersDataMonthly = Object.entries(initialStats.monthlyStats)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, stats]) => {
            const parts = key.split('-');
            const month = parts[1];
            return {
                name: `${monthNames[month as keyof typeof monthNames] || month} ${parts[0]}`,
                members: stats.members,
                contributions: stats.contributions
            };
        });

    const getCurrentData = () => {
        if (activeTab === "day") return membersDataDaily;
        if (activeTab === "year") return Object.entries(initialStats.yearlyStats)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([y, s]) => ({
                name: y,
                members: s.members,
                contributions: s.contributions
            }));
        return membersDataMonthly;
    };

    // Revenue distribution (Members vs Contributions)
    const revenueDistribution = [
        { name: "Adhésions", value: initialStats.membersRevenue, fill: "#020659" },
        { name: "Contributions", value: initialStats.contributionsRevenue, fill: "#BF1534" }
    ].filter(d => d.value > 0);

    // Payment methods (for contributions)
    const paymentMethodNames: Record<string, string> = {
        'cash': 'Espèces',
        'transfer': 'Virement',
        'mobile_money': 'Mobile Money',
        'orange_money': 'Orange Money',
        'wave': 'Wave',
        'moov': 'Moov'
    };
    const paymentMethodData = Object.entries(initialStats.paymentStats).map(([method, value], index) => ({
        name: paymentMethodNames[method] || method.charAt(0).toUpperCase() + method.slice(1).replace('_', ' '),
        value: value as number,
        fill: ["#FE9110", "#020659", "#2BC069", "#BF1534"][index % 4]
    }));

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-6"
        >
            <div className="grid gap-4 grid-cols-1 md:grid-cols-4 mt-8">
                <StatsCard
                    title="Total Collecté"
                    value={`${initialStats.totalRevenue.toLocaleString()} FCFA`}
                    subtext="Revenus globaux"
                    icon={DollarSign}
                    variant="blue"
                    delay={0.1}
                />
                <StatsCard
                    title="Adhésions"
                    value={`${initialStats.membersRevenue.toLocaleString()} FCFA`}
                    subtext="Montant des cotisations"
                    icon={Users}
                    variant="green"
                    delay={0.2}
                />
                <StatsCard
                    title="Dons Libres"
                    value={`${initialStats.contributionsRevenue.toLocaleString()} FCFA`}
                    subtext="Montant des dons"
                    icon={Activity}
                    variant="orange"
                    delay={0.3}
                />
                <StatsCard
                    title="En attente"
                    value={initialStats.pendingSubmissions + initialStats.pendingContributions}
                    subtext="Actions nécessaires"
                    icon={Activity}
                    variant="red"
                    delay={0.4}
                />
            </div>

            <Tabs defaultValue="overview" className="space-y-6">
                <div className="flex justify-center">
                    <TabsList className="bg-muted/50 p-1 rounded-xl">
                        <TabsTrigger value="overview" className="rounded-lg px-8">Vue d'ensemble</TabsTrigger>
                        <TabsTrigger value="members" className="rounded-lg px-8">Membres</TabsTrigger>
                        <TabsTrigger value="contributions" className="rounded-lg px-8">Contributions</TabsTrigger>
                    </TabsList>
                </div>

                <TabsContent value="overview" className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        <motion.div variants={item} className="lg:col-span-2">
                            <Card className="glass h-full border-none shadow-none">
                                <CardHeader>
                                    <CardTitle>Sources des Revenus</CardTitle>
                                    <CardDescription>Répartition Adhésions vs Dons</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[300px] flex items-center justify-center">
                                    {revenueDistribution.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie data={revenueDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5}>
                                                    {revenueDistribution.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.fill} stroke="none" />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    formatter={(value: number) => `${value.toLocaleString()} FCFA`}
                                                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '12px', border: 'none', boxShadow: 'none' }}
                                                />
                                                <Legend verticalAlign="bottom" height={36} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="text-muted-foreground text-sm flex flex-col items-center gap-2">
                                            <Activity className="h-8 w-8 opacity-20" />
                                            <span>Aucune donnée de revenu disponible</span>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </motion.div>
                        <motion.div variants={item} className="lg:col-span-2">
                            <Card className="glass border-none shadow-none">
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Évolution de l'Activité</CardTitle>
                                    <div className="flex bg-muted/30 p-1 rounded-lg">
                                        {["day", "month", "year"].map((t) => (
                                            <button
                                                key={t}
                                                onClick={() => setActiveTab(t)}
                                                className={cn(
                                                    "px-3 py-1 text-xs rounded-md transition-all",
                                                    activeTab === t ? "bg-white text-primary font-bold" : "text-muted-foreground"
                                                )}
                                            >
                                                {t === "day" ? "Jour" : t === "month" ? "Mois" : "An"}
                                            </button>
                                        ))}
                                    </div>
                                </CardHeader>
                                <CardContent className="h-[300px] flex items-center justify-center">
                                    {getCurrentData().length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={getCurrentData()}>
                                                <defs>
                                                    <linearGradient id="colorMembers" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#020659" stopOpacity={0.3} />
                                                        <stop offset="95%" stopColor="#020659" stopOpacity={0} />
                                                    </linearGradient>
                                                    <linearGradient id="colorContribs" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#BF1534" stopOpacity={0.3} />
                                                        <stop offset="95%" stopColor="#BF1534" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} />
                                                <YAxis axisLine={false} tickLine={false} fontSize={12} />
                                                <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '12px', border: 'none', boxShadow: 'none' }} />
                                                <Legend verticalAlign="top" height={36} />
                                                <Area type="monotone" name="Membres" dataKey="members" stroke="#020659" fill="url(#colorMembers)" strokeWidth={3} />
                                                <Area type="monotone" name="Contributions" dataKey="contributions" stroke="#BF1534" fill="url(#colorContribs)" strokeWidth={3} />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="text-muted-foreground text-sm flex flex-col items-center gap-2">
                                            <Activity className="h-8 w-8 opacity-20" />
                                            <span>Aucune activité enregistrée pour cette période</span>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>
                </TabsContent>

                <TabsContent value="members" className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
                        <motion.div variants={item} className="lg:col-span-2">
                            <Card className="glass h-full border-none shadow-none">
                                <CardHeader>
                                    <CardTitle>Répartition par Type</CardTitle>
                                    <CardDescription>Catégories d'adhésion</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[300px] flex items-center justify-center">
                                    {membershipTypeData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie data={membershipTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                                    {membershipTypeData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.fill} stroke="rgba(255,255,255,0.2)" />
                                                    ))}
                                                </Pie>
                                                <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '12px', border: 'none', boxShadow: 'none' }} />
                                                <Legend />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="text-muted-foreground text-sm flex flex-col items-center gap-2">
                                            <Users className="h-8 w-8 opacity-20" />
                                            <span>Aucun membre enregistré</span>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </motion.div>
                        <motion.div variants={item} className="lg:col-span-3">
                            <Card className="glass h-full border-none shadow-none">
                                <CardHeader>
                                    <CardTitle>Statut des Demandes d'Adhésion</CardTitle>
                                    <CardDescription>Flux de validation des membres</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[300px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={statusData} layout="vertical">
                                            <XAxis type="number" hide />
                                            <YAxis dataKey="name" type="category" width={100} tickLine={false} axisLine={false} fontSize={12} />
                                            <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '12px', border: 'none', boxShadow: 'none' }} />
                                            <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={40}>
                                                {statusData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>
                </TabsContent>

                <TabsContent value="contributions" className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                        <motion.div variants={item}>
                            <Card className="glass h-full border-none shadow-none">
                                <CardHeader>
                                    <CardTitle>Modes de Paiement</CardTitle>
                                    <CardDescription>Préférences pour les dons</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[300px] flex items-center justify-center">
                                    {paymentMethodData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={paymentMethodData}>
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} />
                                                <YAxis hide />
                                                <Tooltip
                                                    cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                                                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '12px', border: 'none', boxShadow: 'none' }}
                                                />
                                                <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={60}>
                                                    {paymentMethodData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="text-muted-foreground text-sm flex flex-col items-center gap-2">
                                            <Activity className="h-8 w-8 opacity-20" />
                                            <span>Aucun paiement enregistré</span>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </motion.div>
                        <motion.div variants={item}>
                            <Card className="glass h-full border-none shadow-none">
                                <CardHeader>
                                    <CardTitle>Volume des Contributions</CardTitle>
                                    <CardDescription>Nombre de dons par statut</CardDescription>
                                </CardHeader>
                                <CardContent className="flex flex-col justify-center items-center h-[300px] space-y-8">
                                    {[
                                        { label: "Validées", value: initialStats.validatedContributions, color: "bg-green-500" },
                                        { label: "En attente", value: initialStats.pendingContributions, color: "bg-orange-500" },
                                        { label: "Total", value: initialStats.totalContributions, color: "bg-[#020659]" },
                                    ].map((s) => (
                                        <div key={s.label} className="w-full max-w-xs flex items-center justify-between p-4 bg-muted/20 rounded-2xl border border-primary/5">
                                            <div className="flex items-center gap-3">
                                                <div className={cn("w-3 h-3 rounded-full", s.color)} />
                                                <span className="font-medium">{s.label}</span>
                                            </div>
                                            <span className="text-2xl font-black text-primary">{s.value}</span>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>
                </TabsContent>
            </Tabs>
        </motion.div>
    )
}
