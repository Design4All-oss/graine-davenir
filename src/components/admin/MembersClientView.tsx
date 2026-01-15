"use client";

import { useState, useCallback, useEffect } from 'react';
import {
    File,
    PlusCircle,
    ListFilter,
    MoreHorizontal,
    Search,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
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
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import * as XLSX from 'xlsx';
import { motion } from "framer-motion";

import { ProfessionalPhotoViewer } from '@/components/admin/ProfessionalPhotoViewer';
import { PremiumButton } from "@/components/ui/premium-button";
import { getMembers, deleteMember, updateMember, exportMembers } from "@/app/actions/member-list-actions";
import { MemberDetailsModal } from '@/components/admin/MemberDetailsModal';
import { MemberEditModal } from '@/components/admin/MemberEditModal';

interface Member {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    membership_type: string;
    status: string;
    professional_photo_url?: string;
    payment_proof_file_url?: string;
    id_document_url?: string;
    created_at: string;
    updated_at?: string;
    amount: number;
    address?: string;
    city?: string;
    postal_code?: string;
    country?: string;
    profession?: string;
    nationality?: string;
    gender?: string;
    birth_date?: string;
    birth_place?: string;
    social_network?: string;
    other_social_network?: string;
    other_membership_type?: string;
    payment_method?: string;
    payment_date?: string;
    payment_proof_type?: string;
    payment_reference?: string;
}

interface MembersClientViewProps {
    initialMembers: Member[];
    initialTotal: number;
    initialPage: number;
    initialTotalPages: number;
}

export function MembersClientView({
    initialMembers,
    initialTotal,
    initialPage,
    initialTotalPages
}: MembersClientViewProps) {
    const [members, setMembers] = useState<Member[]>(initialMembers);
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
    const [selectedData, setSelectedData] = useState<Member | null>(null);
    const [viewLoading, setViewLoading] = useState(false);

    const [openEdit, setOpenEdit] = useState(false);
    const [editMember, setEditMember] = useState<Member | null>(null);

    const { toast } = useToast();

    const fetchFilteredMembers = useCallback(async (
        currentPage: number,
        currentStatus: string,
        currentSearch: string
    ) => {
        setIsLoading(true);
        try {
            const result = await getMembers({
                page: currentPage,
                pageSize,
                status: currentStatus,
                search: currentSearch
            });
            setMembers(result.members);
            setTotal(result.total);
            setTotalPages(result.totalPages);
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Impossible de charger les membres.",
                variant: "destructive"
            });
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, toast]);

    // Handle Search Debounce
    useEffect(() => {
        const timer = setTimeout(() => {
            if (page !== 1) setPage(1);
            else fetchFilteredMembers(1, activeTab, searchQuery);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Handle tab or page change
    useEffect(() => {
        fetchFilteredMembers(page, activeTab, searchQuery);
    }, [page, activeTab]);

    const getStatusBadge = (status: string) => {
        const statusConfig: Record<string, any> = {
            approved: { label: 'Validée', color: '#2BC069' },
            pending: { label: 'En attente', color: '#FE9110' },
            rejected: { label: 'Rejetée', color: '#E63030' },
        };
        const config = statusConfig[status] || statusConfig.pending;
        return (
            <Badge style={{ backgroundColor: config.color, color: 'white' }}>
                {config.label}
            </Badge>
        );
    };

    const getMembershipTypeLabel = (type: string) => {
        const typeConfig: Record<string, any> = {
            'actif': { label: 'Actif', color: '#E63030' },
            'sympathisant': { label: 'Sympathisant', color: '#2BC069' },
            'bienfaiteur': { label: 'Bienfaiteur', color: '#020659' },
            'autre': { label: 'Autre', color: '#FE9110' }
        };
        const config = typeConfig[type] || { label: type, color: '#BF1534' };
        return (
            <Badge style={{ backgroundColor: config.color, color: 'white' }}>
                {config.label}
            </Badge>
        );
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        setIsDeleting(true);
        try {
            await deleteMember(deleteId);
            setMembers(prev => prev.filter(m => m.id !== deleteId));
            setTotal(prev => prev - 1);
            toast({ title: 'Supprimé', description: 'Le membre a été supprimé avec succès.' });
            setDeleteId(null);
        } catch (error) {
            toast({ title: 'Erreur', description: 'Erreur lors de la suppression.', variant: 'destructive' });
        } finally {
            setIsDeleting(false);
        }
    };

    const handleUpdateMember = async (id: string, updates: Partial<Member>) => {
        try {
            await updateMember(id, updates);
            // Refresh the list
            await fetchFilteredMembers(page, activeTab, searchQuery);
            toast({ title: 'Succès', description: 'Membre mis à jour avec succès.' });
        } catch (error) {
            toast({ title: 'Erreur', description: 'Erreur lors de la mise à jour.', variant: 'destructive' });
        }
    };

    const handleExport = async (format: 'xlsx' | 'csv') => {
        setIsExporting(true);
        try {
            const data = await exportMembers(activeTab, searchQuery);

            if (!data || data.length === 0) {
                toast({ title: 'Exportation impossible', description: 'Aucune donnée à exporter avec ces filtres.' });
                return;
            }

            // Formater les données pour l'export - TOUTES les colonnes
            const exportData = data.map(m => ({
                'ID': m.id,
                'Nom': m.last_name,
                'Prénom': m.first_name,
                'Email': m.email,
                'Téléphone': m.phone,
                'Genre': m.gender === 'M' ? 'Masculin' : (m.gender === 'F' ? 'Féminin' : m.gender),
                'Date de naissance': m.birth_date,
                'Lieu de naissance': m.birth_place || '',
                'Nationalité': m.nationality,
                'Profession': m.profession,
                'Adresse': m.address,
                'Ville': m.city || '',
                'Code postal': m.postal_code || '',
                'Pays': m.country || '',
                'Type d\'adhésion': m.membership_type,
                'Montant': m.amount,
                'Méthode de paiement': m.payment_method,
                'Date de paiement': m.payment_date,
                'Référence de paiement': m.payment_reference || '',
                'Statut': m.status === 'approved' ? 'Validée' : (m.status === 'pending' ? 'En attente' : 'Rejetée'),
                'Photo professionnelle': m.professional_photo_url || '',
                'Document d\'identité': m.id_document_url || '',
                'Preuve de paiement': m.payment_proof_file_url || '',
                'Date d\'inscription': new Date(m.created_at).toLocaleDateString('fr-FR'),
                'Date de mise à jour': m.updated_at ? new Date(m.updated_at).toLocaleDateString('fr-FR') : '',
                'Notes': m.notes || '',
                'Commentaires': m.comments || ''
            }));

            const ws = XLSX.utils.json_to_sheet(exportData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Adhérents");

            const fileName = `export_adherents_${activeTab}_${new Date().toISOString().split('T')[0]}`;

            if (format === 'xlsx') {
                XLSX.writeFile(wb, `${fileName}.xlsx`);
            } else {
                XLSX.writeFile(wb, `${fileName}.csv`, { bookType: 'csv' });
            }

            toast({ title: 'Exportation réussie', description: `Le fichier ${format.toUpperCase()} a été généré.` });
        } catch (error) {
            console.error("Export error:", error);
            toast({ title: 'Erreur', description: 'Une erreur est survenue lors de l\'exportation.', variant: 'destructive' });
        } finally {
            setIsExporting(false);
        }
    };

    const openProfile = (member: Member) => {
        setSelectedData(member);
        setOpenView(true);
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
                            <TabsTrigger value="all">Tous</TabsTrigger>
                            <TabsTrigger value="validated">Validés</TabsTrigger>
                            <TabsTrigger value="pending">En attente</TabsTrigger>
                            <TabsTrigger value="rejected">Rejetés</TabsTrigger>
                        </TabsList>
                        <div className="ml-auto flex items-center gap-2">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <PremiumButton size="sm" variant="ghost" className="h-8 gap-1" disabled={isExporting}>
                                        <File className="h-3.5 w-3.5" />
                                        <span>{isExporting ? 'Exportation...' : 'Exporter'}</span>
                                    </PremiumButton>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => handleExport('csv')}>CSV</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleExport('xlsx')}>Excel</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>

                    <TabsContent value={activeTab}>
                        <Card className="mt-4">
                            <CardHeader>
                                <CardTitle className="text-[#020659]">Gestion des Adhérents ({total})</CardTitle>
                                <div className="relative mt-2">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="search"
                                        placeholder="Rechercher (Nom, Email...)"
                                        className="w-full pl-8 sm:w-[300px]"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto min-h-[400px]">
                                    {isLoading ? (
                                        <div className="flex items-center justify-center py-20">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                        </div>
                                    ) : members.length === 0 ? (
                                        <div className="text-center py-20 text-muted-foreground">Aucun membre trouvé.</div>
                                    ) : (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Nom</TableHead>
                                                    <TableHead className="hidden md:table-cell">Contact</TableHead>
                                                    <TableHead className="hidden lg:table-cell">Type</TableHead>
                                                    <TableHead>Statut</TableHead>
                                                    <TableHead className="hidden lg:table-cell">Date</TableHead>
                                                    <TableHead className="text-right">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {members.map((member) => (
                                                    <TableRow key={member.id}>
                                                        <TableCell>
                                                            <div className="flex items-center gap-3">
                                                                <ProfessionalPhotoViewer
                                                                    firstName={member.first_name}
                                                                    lastName={member.last_name}
                                                                    professionalPhotoUrl={member.professional_photo_url}
                                                                    size="sm"
                                                                />
                                                                <div>
                                                                    <div className="font-medium">{member.first_name} {member.last_name}</div>
                                                                    <div className="text-xs text-muted-foreground md:hidden">{member.email}</div>
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="hidden md:table-cell text-sm">
                                                            {member.email}<br />
                                                            <span className="text-muted-foreground">{member.phone}</span>
                                                        </TableCell>
                                                        <TableCell className="hidden lg:table-cell">
                                                            {getMembershipTypeLabel(member.membership_type)}
                                                        </TableCell>
                                                        <TableCell>{getStatusBadge(member.status)}</TableCell>
                                                        <TableCell className="hidden lg:table-cell text-sm">
                                                            {new Date(member.created_at).toLocaleDateString('fr-FR')}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild>
                                                                    <Button variant="ghost" size="icon">
                                                                        <MoreHorizontal className="h-4 w-4" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent align="end">
                                                                    <DropdownMenuItem onClick={() => { setSelectedData(member); setOpenView(true); }}>Détails</DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={() => { setEditMember(member); setOpenEdit(true); }}>Modifier</DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(member.id)}>Supprimer</DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    )}
                                </div>

                                {/* Pagination UI */}
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-between mt-4 border-t pt-4">
                                        <p className="text-sm text-muted-foreground">
                                            Page {page} sur {totalPages} ({total} membres)
                                        </p>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline" size="sm"
                                                disabled={page === 1 || isLoading}
                                                onClick={() => setPage(p => p - 1)}
                                            >
                                                <ChevronLeft className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline" size="sm"
                                                disabled={page >= totalPages || isLoading}
                                                onClick={() => setPage(p => p + 1)}
                                            >
                                                <ChevronRight className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </motion.main>

            {/* Modals are simplified for the client view refactor */}
            <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Confirmer la suppression ?</AlertDialogTitle>
                        <AlertDialogDescription>Cette action effacera définitivement ce membre de la base de données.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={isDeleting}>
                            {isDeleting ? "Suppression..." : "Confirmer"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Dialog open={openView} onOpenChange={setOpenView}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Détails de l'adhérent</DialogTitle>
                    </DialogHeader>
                    {selectedData && (
                        <div className="grid grid-cols-2 gap-4 text-sm pt-4">
                            <div><span className="text-muted-foreground">Nom :</span> {selectedData.last_name}</div>
                            <div><span className="text-muted-foreground">Prénom :</span> {selectedData.first_name}</div>
                            <div><span className="text-muted-foreground">Email :</span> {selectedData.email}</div>
                            <div><span className="text-muted-foreground">Téléphone :</span> {selectedData.phone}</div>
                            <div className="col-span-2"><span className="text-muted-foreground">Adresse :</span> {selectedData.address || "-"}</div>
                            <div><span className="text-muted-foreground">Profession :</span> {selectedData.profession || "-"}</div>
                            <div><span className="text-muted-foreground">Type :</span> {selectedData.membership_type}</div>
                            <div><span className="text-muted-foreground">Statut :</span> {selectedData.status}</div>
                            <div><span className="text-muted-foreground">Inscrit le :</span> {new Date(selectedData.created_at).toLocaleString()}</div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Member Details Modal */}
            <MemberDetailsModal
                member={selectedData}
                open={openView}
                onOpenChange={setOpenView}
            />

            {/* Member Edit Modal */}
            <MemberEditModal
                member={editMember}
                open={openEdit}
                onOpenChange={setOpenEdit}
                onSave={handleUpdateMember}
            />
        </div>
    );
}
