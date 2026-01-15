"use client";

import { useState, useMemo } from 'react';
import { cn } from "@/lib/utils";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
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
import { Button } from "@/components/ui/button"
import { Search, ListFilter, MessageSquare, Trash2, Mail, Phone, Calendar } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
// Avatar imports removed as requested
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { PremiumButton } from "@/components/ui/premium-button"
import { updateTicketStatus, deleteSupportTicket } from '@/app/actions/support-actions';

interface SupportTicket {
    id: string;
    full_name: string;
    email: string;
    subject: string;
    message: string;
    status: string;
    admin_response?: string;
    created_at: string;
    updated_at: string;
    whatsapp_number?: string;
}

const getStatusBadgeClassName = (status: string) => {
    switch (status) {
        case 'résolu': return 'bg-green-500 hover:bg-green-500/90 text-white border-transparent';
        case 'en cours': return 'bg-yellow-500 hover:bg-yellow-500/90 text-white border-transparent';
        case 'ouvert': return 'bg-red-500 hover:bg-red-500/90 text-white border-transparent';
        default: return 'bg-gray-100 text-gray-800';
    }
}

export function SupportClientView({ initialTickets }: { initialTickets: SupportTicket[] }) {
    const [tickets, setTickets] = useState<SupportTicket[]>(initialTickets);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
    const [adminResponse, setAdminResponse] = useState('');
    const [newStatus, setNewStatus] = useState('en cours');
    const [isUpdating, setIsUpdating] = useState(false);
    const { toast } = useToast();

    const filteredTickets = useMemo(() => {
        return tickets.filter(ticket => {
            const matchesSearch =
                ticket.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                ticket.email.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [tickets, searchQuery, statusFilter]);

    const handleUpdateTicket = async () => {
        if (!selectedTicket) return;
        setIsUpdating(true);

        try {
            await updateTicketStatus(selectedTicket.id, newStatus, adminResponse);

            setTickets(prev => prev.map(t =>
                t.id === selectedTicket.id
                    ? { ...t, status: newStatus, admin_response: adminResponse, updated_at: new Date().toISOString() }
                    : t
            ));

            toast({ title: "Succès", description: "Le ticket a été mis à jour." });
            setSelectedTicket(null);
        } catch (error: any) {
            toast({ title: "Erreur", description: error.message, variant: "destructive" });
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDeleteTicket = async (id: string) => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce ticket ?")) return;

        try {
            await deleteSupportTicket(id);
            setTickets(prev => prev.filter(t => t.id !== id));
            toast({ title: "Succès", description: "Le ticket a été supprimé." });
        } catch (error: any) {
            toast({ title: "Erreur", description: error.message, variant: "destructive" });
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            day: '2-digit', month: '2-digit', year: 'numeric'
        });
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="relative flex-1 w-full">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Rechercher par sujet, membre..."
                                className="w-full pl-8"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <PremiumButton variant="outline" size="sm" className="h-8 gap-1">
                                    <ListFilter className="h-3.5 w-3.5" />
                                    Filtre
                                </PremiumButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Filtrer par statut</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {['all', 'ouvert', 'en cours', 'résolu'].map((s) => (
                                    <DropdownMenuCheckboxItem
                                        key={s}
                                        checked={statusFilter === s}
                                        onCheckedChange={() => setStatusFilter(s)}
                                    >
                                        {s === 'all' ? 'Tous' : s.charAt(0).toUpperCase() + s.slice(1)}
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
                                    <TableHead>Demandeur</TableHead>
                                    <TableHead className="w-[40%]">Sujet</TableHead>
                                    <TableHead>Statut</TableHead>
                                    <TableHead className="text-right">Date</TableHead>
                                    <TableHead><span className="sr-only">Actions</span></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredTickets.map((ticket) => (
                                    <TableRow key={ticket.id}>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <div className="font-medium text-foreground">{ticket.full_name}</div>
                                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                    <Mail className="h-3 w-3" /> {ticket.email}
                                                </div>
                                                {ticket.whatsapp_number && (
                                                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <Phone className="h-3 w-3" /> {ticket.whatsapp_number}
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">{ticket.subject}</div>
                                            <div className="text-sm text-muted-foreground line-clamp-1">{ticket.message}</div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={getStatusBadgeClassName(ticket.status)}>
                                                {ticket.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right text-muted-foreground">
                                            {formatDate(ticket.created_at)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-end gap-2">
                                                <Dialog>
                                                    <DialogTrigger asChild>
                                                        <PremiumButton
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-blue-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                                            onClick={() => {
                                                                setSelectedTicket(ticket);
                                                                setAdminResponse(ticket.admin_response || '');
                                                                setNewStatus(ticket.status);
                                                            }}
                                                        >
                                                            <MessageSquare className="h-4 w-4" />
                                                        </PremiumButton>
                                                    </DialogTrigger>
                                                    <DialogContent className="max-w-2xl bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden rounded-xl">
                                                        <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
                                                            <DialogTitle className="text-xl font-bold flex items-center gap-2 text-primary">
                                                                <MessageSquare className="h-5 w-5" /> Détails du Ticket
                                                            </DialogTitle>
                                                        </DialogHeader>
                                                        {selectedTicket && (
                                                            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-800">
                                                                    <div className="space-y-1">
                                                                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Demandeur</span>
                                                                        <div className="font-bold text-slate-900 dark:text-slate-100">{selectedTicket.full_name}</div>
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Coordonnées</span>
                                                                        <div className="space-y-1">
                                                                            <div className="text-sm flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                                                                <Mail className="h-3.5 w-3.5 text-primary/70" /> {selectedTicket.email}
                                                                            </div>
                                                                            {selectedTicket.whatsapp_number && (
                                                                                <div className="text-sm flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                                                                    <Phone className="h-3.5 w-3.5 text-green-500" /> {selectedTicket.whatsapp_number}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Date création</span>
                                                                        <div className="text-sm flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                                                            <Calendar className="h-3.5 w-3.5 text-orange-500" /> {formatDate(selectedTicket.created_at)}
                                                                        </div>
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Statut Actuel</span>
                                                                        <div>
                                                                            <Badge className={cn("text-[10px] uppercase font-bold", getStatusBadgeClassName(selectedTicket.status))}>
                                                                                {selectedTicket.status}
                                                                            </Badge>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div className="space-y-2">
                                                                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                                                        Objet : <span className="text-primary">{selectedTicket.subject}</span>
                                                                    </h4>
                                                                    <div className="bg-white dark:bg-slate-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800 text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap shadow-inner">
                                                                        {selectedTicket.message}
                                                                    </div>
                                                                </div>

                                                                <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                                                                    <div className="space-y-2">
                                                                        <label className="text-sm font-bold text-slate-900 dark:text-slate-100">Votre Réponse</label>
                                                                        <Textarea
                                                                            value={adminResponse}
                                                                            onChange={(e) => setAdminResponse(e.target.value)}
                                                                            placeholder="Saisissez votre réponse ici..."
                                                                            className="min-h-[120px] bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 focus:ring-primary/20 transition-all text-sm"
                                                                        />
                                                                    </div>

                                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                                                                        <div className="space-y-2">
                                                                            <label className="text-sm font-bold text-slate-900 dark:text-slate-100">Changer le statut</label>
                                                                            <Select value={newStatus} onValueChange={setNewStatus}>
                                                                                <SelectTrigger className="bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 h-10">
                                                                                    <SelectValue />
                                                                                </SelectTrigger>
                                                                                <SelectContent>
                                                                                    <SelectItem value="ouvert">🔴 Ouvert</SelectItem>
                                                                                    <SelectItem value="en cours">🟡 En cours</SelectItem>
                                                                                    <SelectItem value="résolu">🟢 Résolu</SelectItem>
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>

                                                                        <div className="flex gap-2">
                                                                            <PremiumButton
                                                                                onClick={handleUpdateTicket}
                                                                                disabled={isUpdating}
                                                                                className="flex-1 shadow-lg shadow-primary/20"
                                                                            >
                                                                                {isUpdating ? "Action en cours..." : "Enregistrer les modifications"}
                                                                            </PremiumButton>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </DialogContent>
                                                </Dialog>

                                                <PremiumButton
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                                                    onClick={() => handleDeleteTicket(ticket.id)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </PremiumButton>
                                            </div>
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
