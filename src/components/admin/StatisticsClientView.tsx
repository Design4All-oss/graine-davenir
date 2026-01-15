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

export function StatisticsClientView({ initialStats }: { initialStats: DashboardStats }) {
    const [activeTab, setActiveTab] = useState("month");

    // Transform membership stats for pie chart
    const membershipTypeData = Object.entries(initialStats.membershipStats).map(([name, value], index) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: value as number,
        fill: ["#2BC069", "#E63030", "#020659", "#FE9110"][index % 4]
    }));

    // Transform status data for bar chart
    const statusData = [
        { name: "Approuvée", value: initialStats.approvedSubmissions, fill: "#2BC069" },
        { name: "En attente", value: initialStats.pendingSubmissions, fill: "#FE9110" },
        { name: "Rejetée", value: initialStats.rejectedSubmissions, fill: "#E63030" },
    ].filter(item => item.value >= 0);

    // Time series transformations
    const membersDataDaily = Object.entries(initialStats.dailyStats)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, total]) => ({
            name: date.split('-').slice(1).reverse().join('/'),
            total: total as number
        }));

    const monthNames = {
        '01': 'Jan', '02': 'Fév', '03': 'Mar', '04': 'Avr',
        '05': 'Mai', '06': 'Juin', '07': 'Juil', '08': 'Août',
        '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Déc'
    };

    const membersDataMonthly = Object.entries(initialStats.monthlyStats)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, total]) => {
            const month = key.split('-')[1];
            return {
                name: `${monthNames[month as keyof typeof monthNames] || month}`,
                total: total as number
            };
        });

    const getCurrentData = () => {
        if (activeTab === "day") return membersDataDaily;
        if (activeTab === "year") return Object.entries(initialStats.yearlyStats).map(([y, t]) => ({ name: y, total: t }));
        return membersDataMonthly;
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-6"
        >
            <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
                <StatsCard
                    title="Membres Totaux"
                    value={initialStats.totalSubmissions}
                    subtext={`+${initialStats.recentSubmissions} ce mois-ci`}
                    icon={Users}
                    variant="green"
                    delay={0.1}
                />
                <StatsCard
                    title="Cotisations"
                    value={`${initialStats.totalRevenue.toLocaleString()}`}
                    subtext="Revenus validés"
                    icon={DollarSign}
                    variant="blue"
                    delay={0.2}
                />
                <StatsCard
                    title="En attente"
                    value={initialStats.pendingSubmissions}
                    subtext="Nouvelles candidatures"
                    icon={Activity}
                    variant="orange"
                    delay={0.3}
                />
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
                <motion.div variants={item} className="lg:col-span-2">
                    <Card className="hover-lift glass h-full">
                        <CardHeader>
                            <CardTitle>Répartition par Type</CardTitle>
                        </CardHeader>
                        <CardContent className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={membershipTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                        {membershipTypeData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} stroke="rgba(255,255,255,0.2)" />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </motion.div>
                <motion.div variants={item} className="lg:col-span-3">
                    <Card className="hover-lift glass h-full">
                        <CardHeader>
                            <CardTitle>Statut des Demandes</CardTitle>
                        </CardHeader>
                        <CardContent className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={statusData} layout="vertical">
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" width={100} tickLine={false} axisLine={false} />
                                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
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

            <motion.div variants={item}>
                <Card className="hover-lift glass">
                    <Tabs defaultValue="month" value={activeTab} onValueChange={setActiveTab}>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Évolution des Adhésions</CardTitle>
                            </div>
                            <TabsList>
                                <TabsTrigger value="day">Jour</TabsTrigger>
                                <TabsTrigger value="month">Mois</TabsTrigger>
                                <TabsTrigger value="year">Année</TabsTrigger>
                            </TabsList>
                        </CardHeader>
                        <CardContent className="h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={getCurrentData()}>
                                    <defs>
                                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#020659" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#020659" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                    <YAxis axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                                    <Area type="monotone" dataKey="total" stroke="#020659" fill="url(#colorTotal)" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Tabs>
                </Card>
            </motion.div>
        </motion.div>
    )
}
