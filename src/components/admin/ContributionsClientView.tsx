"use client";

import { useState, useCallback, useEffect } from 'react';
import {
    File,
    ListFilter,
    MoreHorizontal,
    Search,
    ChevronLeft,
    ChevronRight,
    Eye,
    Trash2,
    CheckCircle,
    XCircle,
    Download
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import * as XLSX from 'xlsx';
import { motion } from "framer-motion";

import { PremiumButton } from "@/components/ui/premium-button";
import { getContributions, deleteContribution, updateContributionStatus } from "@/app/actions/contribution-admin-actions";
import { ContributionDetailsModal } from '@/components/admin/ContributionDetailsModal';

interface Contribution {
    id: string;
    donor_name: string;
    phone: string;
    email?: string;
    amount: number;
    payment_method: string;
    contribution_date: string;
    payment_proof_url?: string;
    project_name: string;
    project_goal: string;
    status: string;
    created_at: string;
}

interface ContributionsClientViewProps {
    initialContributions: Contribution[];
    initialTotal: number;
    initialPage: number;
    initialTotalPages: number;
}

export function ContributionsClientView({
    initialContributions,
    initialTotal,
    initialPage,
    initialTotalPages
}: ContributionsClientViewProps) {
    const [contributions, setContributions] = useState<Contribution[]>(initialContributions);
    const [total, setTotal] = useState(initialTotal);
    const [page, setPage] = useState(initialPage);
    const [totalPages, setTotalPages] = useState(initialTotalPages);
    const [pageSize] = useState(10);

    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    const [openView, setOpenView] = useState(false);
    const [selectedData, setSelectedData] = useState<Contribution | null>(null);

    const { toast } = useToast();

    const fetchFilteredContributions = useCallback(async (
        currentPage: number,
        currentStatus: string,
        currentSearch: string
    ) => {
        setIsLoading(true);
        try {
            const result = await getContributions({
                page: currentPage,
                pageSize,
                status: currentStatus,
                search: currentSearch
            });
            setContributions(result.contributions);
            setTotal(result.total);
            setTotalPages(result.totalPages);
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Impossible de charger les contributions.",
                variant: "destructive"
            });
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, toast]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (page !== 1) setPage(1);
            else fetchFilteredContributions(1, activeTab, searchQuery);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    useEffect(() => {
        fetchFilteredContributions(page, activeTab, searchQuery);
    }, [page, activeTab]);

    const getStatusBadge = (status: string) => {
        const statusConfig: Record<string, any> = {
            validated: { label: 'Validée', color: '#2BC069', icon: CheckCircle },
            pending: { label: 'En attente', color: '#FE9110', icon: ListFilter },
            rejected: { label: 'Rejetée', color: '#E63030', icon: XCircle },
        };
        const config = statusConfig[status] || statusConfig.pending;
        const Icon = config.icon;
        return (
            <Badge style={{ backgroundColor: config.color, color: 'white' }} className="gap-1 px-2 border-none">
                <Icon className="h-3 w-3" />
                {config.label}
            </Badge>
        );
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        setIsDeleting(true);
        try {
            await deleteContribution(deleteId);
            setContributions(prev => prev.filter(c => c.id !== deleteId));
            setTotal(prev => prev - 1);
            toast({ title: 'Supprimé', description: 'La contribution a été supprimée.' });
        } catch (error) {
            toast({ title: 'Erreur', description: 'Erreur lors de la suppression.', variant: 'destructive' });
        } finally {
            setIsDeleting(false);
            setDeleteId(null);
        }
    };

    const handleUpdateStatus = async (id: string, newStatus: string) => {
        try {
            await updateContributionStatus(id, newStatus);
            await fetchFilteredContributions(page, activeTab, searchQuery);
            toast({ title: 'Succès', description: `Statut mis à jour : ${newStatus}` });
        } catch (error) {
            toast({ title: 'Erreur', description: 'Erreur lors de la mise à jour.', variant: 'destructive' });
        }
    };

    const handleExport = async () => {
        setIsExporting(true);
        try {
            // Simplified export for this version
            const exportData = contributions.map(c => ({
                'ID': c.id,
                'Donateur': c.donor_name,
                'Téléphone': c.phone,
                'Email': c.email || '-',
                'Montant (FCFA)': c.amount,
                'Méthode': c.payment_method,
                'Date Contribution': c.contribution_date,
                'Projet': c.project_name,
                'Objectif': c.project_goal,
                'Statut': c.status,
                'Date Création': new Date(c.created_at).toLocaleString('fr-FR')
            }));

            const ws = XLSX.utils.json_to_sheet(exportData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Contributions");
            XLSX.writeFile(wb, `contributions_${new Date().toISOString().split('T')[0]}.xlsx`);

            toast({ title: 'Exportation réussie' });
        } catch (error) {
            toast({ title: 'Erreur', description: 'Erreur lors de l\'exportation.', variant: 'destructive' });
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="flex flex-col sm:gap-4 sm:py-4">
            <motion.main
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="grid flex-1 items-start gap-4 sm:px-6 sm:py-0 md:gap-8"
            >
                <Tabs value={activeTab} onValueChange={(val) => { setActiveTab(val); setPage(1); }}>
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                        <TabsList>
                            <TabsTrigger value="all">Toutes</TabsTrigger>
                            <TabsTrigger value="validated">Validées</TabsTrigger>
                            <TabsTrigger value="pending">En attente</TabsTrigger>
                            <TabsTrigger value="rejected">Rejetées</TabsTrigger>
                        </TabsList>
                        <div className="ml-auto flex items-center gap-2">
                            <PremiumButton size="sm" variant="outline" className="h-8 gap-1" onClick={handleExport} disabled={isExporting}>
                                <Download className="h-3.5 w-3.5" />
                                <span>{isExporting ? 'Exportation...' : 'Exporter'}</span>
                            </PremiumButton>
                        </div>
                    </div>

                    <TabsContent value={activeTab}>
                        <Card className="mt-4 border-none shadow-none bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/60">
                                    Contributions au "Bateau du Peuple" ({total})
                                </CardTitle>
                                <div className="relative mt-2">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="search"
                                        placeholder="Rechercher un donateur..."
                                        className="w-full pl-10 sm:w-[350px] rounded-full bg-background/50"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto min-h-[400px]">
                                    {isLoading ? (
                                        <div className="flex items-center justify-center py-20">
                                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                                        </div>
                                    ) : contributions.length === 0 ? (
                                        <div className="text-center py-20 text-muted-foreground italic text-lg">Aucune contribution trouvée.</div>
                                    ) : (
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="hover:bg-transparent border-b border-primary/10">
                                                    <TableHead className="font-bold">Donateur</TableHead>
                                                    <TableHead className="hidden md:table-cell font-bold text-center">Montant</TableHead>
                                                    <TableHead className="hidden lg:table-cell font-bold text-center">Méthode</TableHead>
                                                    <TableHead className="font-bold text-center">Statut</TableHead>
                                                    <TableHead className="hidden lg:table-cell font-bold">Date</TableHead>
                                                    <TableHead className="text-right font-bold">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {contributions.map((c) => (
                                                    <TableRow key={c.id} className="hover:bg-primary/5 transition-colors border-b border-primary/5">
                                                        <TableCell>
                                                            <div className="flex flex-col">
                                                                <span className="font-bold text-base">{c.donor_name}</span>
                                                                <span className="text-xs text-muted-foreground">{c.phone}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="hidden md:table-cell text-center font-mono font-semibold">
                                                            {c.amount.toLocaleString('fr-FR')} FCFA
                                                        </TableCell>
                                                        <TableCell className="hidden lg:table-cell text-center">
                                                            <Badge variant="outline" className="capitalize text-xs">
                                                                {c.payment_method.replace('_', ' ')}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="text-center">
                                                            {getStatusBadge(c.status)}
                                                        </TableCell>
                                                        <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                                                            {new Date(c.contribution_date).toLocaleDateString('fr-FR')}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild>
                                                                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10">
                                                                        <MoreHorizontal className="h-5 w-5" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent align="end" className="w-52 p-2 rounded-xl">
                                                                    <DropdownMenuItem className="rounded-lg gap-2" onClick={() => { setSelectedData(c); setOpenView(true); }}>
                                                                        <Eye className="h-4 w-4" /> Voir détails
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem className="rounded-lg text-green-600 gap-2" onClick={() => handleUpdateStatus(c.id, 'validated')}>
                                                                        <CheckCircle className="h-4 w-4" /> Valider
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem className="rounded-lg text-orange-600 gap-2" onClick={() => handleUpdateStatus(c.id, 'rejected')}>
                                                                        <XCircle className="h-4 w-4" /> Rejeter
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem className="rounded-lg text-destructive gap-2" onClick={() => setDeleteId(c.id)}>
                                                                        <Trash2 className="h-4 w-4" /> Supprimer
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    )}
                                </div>

                                {totalPages > 1 && (
                                    <div className="flex items-center justify-between mt-8 border-t border-primary/10 pt-6">
                                        <p className="text-sm text-muted-foreground italic">
                                            Page {page} sur {totalPages} — {total} contributions
                                        </p>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline" size="sm" className="rounded-full h-10 w-10 p-0"
                                                disabled={page === 1 || isLoading}
                                                onClick={() => setPage(p => p - 1)}
                                            >
                                                <ChevronLeft className="h-5 w-5" />
                                            </Button>
                                            <Button
                                                variant="outline" size="sm" className="rounded-full h-10 w-10 p-0"
                                                disabled={page >= totalPages || isLoading}
                                                onClick={() => setPage(p => p + 1)}
                                            >
                                                <ChevronRight className="h-5 w-5" />
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </motion.main>

            <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
                <AlertDialogContent className="rounded-3xl border-none shadow-none">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-xl font-bold text-destructive">Confirmer la suppression ?</AlertDialogTitle>
                        <AlertDialogDescription className="text-base">
                            Cette action est définitive. Les données de cette contribution et le justificatif de paiement seront effacés.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2">
                        <AlertDialogCancel className="rounded-full px-6">Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-full px-6" disabled={isDeleting}>
                            {isDeleting ? "Suppression..." : "Supprimer définitivement"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <ContributionDetailsModal
                contribution={selectedData}
                open={openView}
                onOpenChange={setOpenView}
            />
        </div>
    );
}
