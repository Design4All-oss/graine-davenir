"use client";

import { useState, useMemo, useEffect } from 'react';
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Search, ListFilter } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { PremiumButton } from "@/components/ui/premium-button"

interface AuditLog {
    id: string;
    admin: {
        name: string;
        email: string;
        avatarUrl?: string;
    };
    action: string;
    details: any;
    date: string;
}

const getActionBadgeClassName = (action: string) => {
    const a = action.toLowerCase();
    if (a.includes('suppression') || a.includes('rejet')) return 'bg-red-100 text-red-800 border-red-200';
    if (a.includes('création') || a.includes('approbation')) return 'bg-green-100 text-green-800 border-green-200';
    if (a.includes('connexion')) return 'bg-purple-100 text-purple-800 border-purple-200';
    return 'bg-blue-100 text-blue-800 border-blue-200';
}

export function HistoryClientView({ initialLogs }: { initialLogs: AuditLog[] }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [actionFilter, setActionFilter] = useState('all');
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const filteredLogs = useMemo(() => {
        return initialLogs.filter(log => {
            const matchesSearch =
                log.admin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                JSON.stringify(log.details).toLowerCase().includes(searchQuery.toLowerCase());

            const matchesAction = actionFilter === 'all' || log.action.toLowerCase().includes(actionFilter);

            return matchesSearch && matchesAction;
        });
    }, [initialLogs, searchQuery, actionFilter]);

    if (!isMounted) return null;

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="relative flex-1 w-full">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Rechercher une action, un admin..."
                                className="w-full pl-8"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <PremiumButton variant="outline" size="sm" className="h-8 gap-1">
                                    <ListFilter className="h-3.5 w-3.5" />
                                    Filtrer
                                </PremiumButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Type d'action</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {['all', 'connexion', 'création', 'approbation', 'rejet', 'suppression'].map(a => (
                                    <DropdownMenuCheckboxItem
                                        key={a}
                                        checked={actionFilter === a}
                                        onCheckedChange={() => setActionFilter(a)}
                                    >
                                        {a === 'all' ? 'Tous' : a.charAt(0).toUpperCase() + a.slice(1)}
                                    </DropdownMenuCheckboxItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Administrateur</TableHead>
                                    <TableHead>Action</TableHead>
                                    <TableHead className="w-[45%]">Détails</TableHead>
                                    <TableHead className="text-right">Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredLogs.map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-8 w-8">
                                                    {log.admin.avatarUrl ? (
                                                        <img src={log.admin.avatarUrl} alt={log.admin.name} className="h-full w-full object-cover" />
                                                    ) : (
                                                        <AvatarFallback>{log.admin.name.charAt(0)}</AvatarFallback>
                                                    )}
                                                </Avatar>
                                                <div className="font-medium text-sm">{log.admin.name}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={getActionBadgeClassName(log.action)} variant="outline">
                                                {log.action}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm text-muted-foreground line-clamp-1">
                                                {typeof log.details === 'string' ? log.details : JSON.stringify(log.details)}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right text-xs text-muted-foreground">
                                            {new Date(log.date).toLocaleString('fr-FR')}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
