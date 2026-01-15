"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  File,
  PlusCircle,
  ListFilter,
  MoreHorizontal,
  Search,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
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
import { Badge } from "@/components/ui/badge"
import { 
    DropdownMenu, 
    DropdownMenuCheckboxItem, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuLabel, 
    DropdownMenuSeparator, 
    DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast";
import { AdminPageLoading } from '@/components/admin/AdminLoadingSpinner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { MemberForm } from "@/components/forms/MemberForm"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import * as XLSX from 'xlsx'

import { ProfessionalPhotoViewer } from '@/components/admin/ProfessionalPhotoViewer';
import { PremiumButton } from "@/components/ui/premium-button"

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
  amount: number;
  address?: string;
  profession?: string;
  nationality?: string;
  gender?: string;
  birth_date?: string;
  social_network?: string;
  other_social_network?: string;
  other_membership_type?: string;
  payment_method?: string;
  payment_date?: string;
  payment_proof_type?: string;
  payment_reference?: string;
  ip_address?: string;
  user_agent?: string;
  updated_at?: string;
}

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [filteredMembers, setFilteredMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [openCreate, setOpenCreate] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedData, setSelectedData] = useState<any | null>(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editData, setEditData] = useState<any | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    fetchMembers();
  }, []);

  useEffect(() => {
    filterMembers();
  }, [members, activeTab, searchQuery]);

  const fetchMembers = async () => {
    try {
      const response = await fetch('/api/admin/submissions?limit=100');
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/admin/login');
          return;
        }
        throw new Error('Erreur lors du chargement');
      }
      
      const data = await response.json();
      setMembers(data.submissions);
    } catch (error) {
      console.error('Error fetching members:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger la liste des membres",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  

  const filterMembers = () => {
    let filtered = members;

    // Filter by tab
    if (activeTab !== 'all') {
      const statusMap = {
        'validated': 'approved',
        'pending': 'pending',
        'rejected': 'rejected'
      };
      filtered = filtered.filter(member => member.status === statusMap[activeTab as keyof typeof statusMap]);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(member => 
        member.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.last_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredMembers(filtered);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      approved: { 
        label: 'Validée', 
        color: '#2BC069',
        textColor: 'white'
      },
      pending: { 
        label: 'En attente', 
        color: '#FE9110',
        textColor: 'white'
      },
      rejected: { 
        label: 'Rejetée', 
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
        label: 'Actif', 
        color: '#E63030',
        textColor: 'white'
      },
      'sympathizer': { 
        label: 'Sympathisant', 
        color: '#2BC069',
        textColor: 'white'
      },
      'benefactor': { 
        label: 'Bienfaiteur', 
        color: '#020659',
        textColor: 'white'
      },
      'other': { 
        label: 'Autre', 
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

  const exportToCSV = () => {
    const csvContent = [
      [
        'ID', 'Nom', 'Prénom', 'Email', 'Téléphone', 'Adresse', 'Profession', 'Nationalité',
        'Sexe', 'Date de naissance', 'Réseau social', 'Autre réseau social',
        'Type d\'adhésion', 'Autre type d\'adhésion', 'Mode de paiement', 'Date de paiement',
        'Montant', 'Type de justificatif', 'Référence de paiement', 'Statut',
        'Photo professionnelle', 'Justificatif de paiement', 'Pièce d\'identité',
        'Adresse IP', 'User Agent', 'Date d\'inscription', 'Date de mise à jour'
      ],
      ...filteredMembers.map(member => [
        member.id,
        member.last_name || '',
        member.first_name || '',
        member.email || '',
        member.phone || '',
        member.address || '',
        member.profession || '',
        member.nationality || '',
        member.gender || '',
        member.birth_date ? new Date(member.birth_date).toLocaleDateString('fr-FR') : '',
        member.social_network || '',
        member.other_social_network || '',
        getMembershipTypeLabel(member.membership_type),
        member.other_membership_type || '',
        member.payment_method || '',
        member.payment_date ? new Date(member.payment_date).toLocaleDateString('fr-FR') : '',
        member.amount || '',
        member.payment_proof_type || '',
        member.payment_reference || '',
        getStatusBadge(member.status).props.children,
        member.professional_photo_url || '',
        member.payment_proof_file_url || '',
        member.id_document_url || '',
        member.ip_address || '',
        member.user_agent || '',
        new Date(member.created_at).toLocaleDateString('fr-FR'),
        member.updated_at ? new Date(member.updated_at).toLocaleDateString('fr-FR') : ''
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'membres_graine_avenir.csv';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const exportToExcel = () => {
    // Create worksheet data with all submission fields
    const worksheetData = [
      [
        'ID', 'Nom', 'Prénom', 'Email', 'Téléphone', 'Adresse', 'Profession', 'Nationalité',
        'Sexe', 'Date de naissance', 'Réseau social', 'Autre réseau social',
        'Type d\'adhésion', 'Autre type d\'adhésion', 'Mode de paiement', 'Date de paiement',
        'Montant', 'Type de justificatif', 'Référence de paiement', 'Statut',
        'Photo professionnelle', 'Justificatif de paiement', 'Pièce d\'identité',
        'Adresse IP', 'User Agent', 'Date d\'inscription', 'Date de mise à jour'
      ],
      ...filteredMembers.map(member => [
        member.id,
        member.last_name || '',
        member.first_name || '',
        member.email || '',
        member.phone || '',
        member.address || '',
        member.profession || '',
        member.nationality || '',
        member.gender || '',
        member.birth_date ? new Date(member.birth_date).toLocaleDateString('fr-FR') : '',
        member.social_network || '',
        member.other_social_network || '',
        getMembershipTypeLabel(member.membership_type),
        member.other_membership_type || '',
        member.payment_method || '',
        member.payment_date ? new Date(member.payment_date).toLocaleDateString('fr-FR') : '',
        member.amount || '',
        member.payment_proof_type || '',
        member.payment_reference || '',
        getStatusBadge(member.status).props.children,
        member.professional_photo_url || '',
        member.payment_proof_file_url || '',
        member.id_document_url || '',
        member.ip_address || '',
        member.user_agent || '',
        new Date(member.created_at).toLocaleDateString('fr-FR'),
        member.updated_at ? new Date(member.updated_at).toLocaleDateString('fr-FR') : ''
      ])
    ];

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Membres');
    
    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
    // Download file
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'membres_graine_avenir.xlsx';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setIsDeleting(true);
      const response = await fetch(`/api/admin/submissions/${deleteId}`, { method: 'DELETE' });
      if (!response.ok) {
        throw new Error('Suppression échouée');
      }
      setMembers(prev => prev.filter(m => m.id !== deleteId));
      toast({ title: 'Supprimé', description: 'Le membre a été supprimé.' });
    } catch (e) {
      toast({ title: 'Erreur', description: "Impossible de supprimer ce membre", variant: 'destructive' });
    } finally {
      setIsDeleting(false);
      setDeleteId(null);
    }
  };

  const openProfile = async (id: string) => {
    setSelectedId(id);
    setOpenView(true);
    setViewLoading(true);
    try {
      const res = await fetch(`/api/admin/submissions/${id}`);
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/admin/login');
          return;
        }
        throw new Error('Erreur de chargement');
      }
      const json = await res.json();
      setSelectedData(json.submission);
    } catch (e) {
      toast({ title: 'Erreur', description: "Impossible de charger le profil", variant: 'destructive' });
      setOpenView(false);
    } finally {
      setViewLoading(false);
    }
  };

  const openEditModal = async (id: string) => {
    setSelectedId(id);
    setOpenEdit(true);
    try {
      const res = await fetch(`/api/admin/submissions/${id}`);
      if (!res.ok) throw new Error('Erreur');
      const json = await res.json();
      setEditData(json.submission);
    } catch {
      toast({ title: 'Erreur', description: "Impossible de charger les données à modifier", variant: 'destructive' });
      setOpenEdit(false);
    }
  };

  const saveEdit = async () => {
    if (!selectedId || !editData) return;
    try {
      setEditSaving(true);
      const res = await fetch(`/api/admin/submissions/${selectedId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: editData.first_name,
          last_name: editData.last_name,
          email: editData.email,
          phone: editData.phone,
          address: editData.address,
          profession: editData.profession,
          nationality: editData.nationality,
          membership_type: editData.membership_type,
          amount: editData.amount,
        })
      });
      if (!res.ok) throw new Error('Erreur lors de la mise à jour');
      const json = await res.json();
      const updated = json.submission;
      setMembers(prev => prev.map(m => m.id === updated.id ? { ...m, ...updated } : m));
      toast({ title: 'Enregistré', description: 'Le membre a été mis à jour.' });
      setOpenEdit(false);
    } catch (e) {
      toast({ title: 'Erreur', description: "La mise à jour a échoué", variant: 'destructive' });
    } finally {
      setEditSaving(false);
    }
  };

  if (isLoading) {
    return (
      <AdminPageLoading text="Chargement des membres..." />
    );
  }
  return (
    <div className="flex flex-col sm:gap-4 sm:py-4">
      <main className="grid flex-1 items-start gap-4 sm:px-6 sm:py-0 md:gap-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <TabsList>
                <TabsTrigger value="all">Tous ({members.length})</TabsTrigger>
                <TabsTrigger value="validated">Validée ({members.filter(m => m.status === 'approved').length})</TabsTrigger>
                <TabsTrigger value="pending">En attente ({members.filter(m => m.status === 'pending').length})</TabsTrigger>
                <TabsTrigger value="rejected" className="hidden sm:flex">Rejetée ({members.filter(m => m.status === 'rejected').length})</TabsTrigger>
            </TabsList>
            <div className="ml-auto flex items-center gap-2">
                <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <PremiumButton variant="outline" size="sm" className="h-8 gap-1">
                    <ListFilter className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                        Filtre
                    </span>
                    </PremiumButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Filtrer par</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem checked>
                    Statut
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem>Type d'adhésion</DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem>Période</DropdownMenuCheckboxItem>
                </DropdownMenuContent>
                </DropdownMenu>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <PremiumButton size="sm" variant="ghost" className="h-8 gap-1" style={{ color: '#020659', backgroundColor: 'transparent' }}>
                      <File className="h-3.5 w-3.5" style={{ color: '#020659' }} />
                      <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Exporter</span>
                    </PremiumButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Format d'export</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={exportToCSV}>CSV</DropdownMenuItem>
                    <DropdownMenuItem onClick={exportToExcel}>Excel (.xlsx)</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Dialog open={openCreate} onOpenChange={setOpenCreate}>
                  <DialogTrigger asChild>
                    <PremiumButton size="sm" variant="ghost" className="h-8 gap-1" style={{ color: '#E63030', backgroundColor: 'transparent' }}>
                      <PlusCircle className="h-3.5 w-3.5" style={{ color: '#E63030' }} />
                      <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Ajouter</span>
                    </PremiumButton>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Ajouter un membre</DialogTitle>
                      <DialogDescription>Formulaire complet d’adhésion</DialogDescription>
                    </DialogHeader>
                    <MemberForm onSuccess={() => { setOpenCreate(false); fetchMembers(); }} />
                  </DialogContent>
                </Dialog>
            </div>
        </div>
        <TabsContent value={activeTab}>
            <Card className="mt-4">
            <CardHeader>
                <CardTitle className="text-[#020659]">Liste des Adhérents</CardTitle>
                <CardDescription>
                Retrouvez, gérez et exportez la liste complète des membres de l'association.
                </CardDescription>
                <div className="relative mt-2">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      type="search" 
                      placeholder="Rechercher par nom, email..." 
                      className="w-full pl-8 sm:w-[300px]" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    {filteredMembers.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-muted-foreground">Aucun membre trouvé</p>
                      </div>
                    ) : (
                      <Table>
                      <TableHeader>
                          <TableRow>
                          <TableHead className="w-12">#</TableHead>
                          <TableHead>Nom</TableHead>
                          <TableHead className="hidden md:table-cell">Contact</TableHead>
                          <TableHead className="hidden lg:table-cell">Type</TableHead>
                          <TableHead>Statut</TableHead>
                          <TableHead className="hidden lg:table-cell">Date</TableHead>
                          <TableHead>
                              <span className="sr-only">Actions</span>
                          </TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {filteredMembers.map((member, index) => (
                              <TableRow key={member.id}>
                                  <TableCell className="w-12 align-middle">
                                      {index + 1}
                                  </TableCell>
                                  <TableCell>
                                      <div className="flex items-center gap-2">
                                        <ProfessionalPhotoViewer
                                          firstName={member.first_name}
                                          lastName={member.last_name}
                                          professionalPhotoUrl={member.professional_photo_url}
                                          size="sm"
                                        />
                                        <div>
                                          <div className="font-medium">{member.first_name} {member.last_name}</div>
                                          <div className="text-sm text-muted-foreground md:hidden">{member.email}</div>
                                        </div>
                                      </div>
                              </TableCell>
                              <TableCell className="hidden md:table-cell">
                                  <div className="font-medium">{member.email}</div>
                                  <div className="text-sm text-muted-foreground">{member.phone}</div>
                              </TableCell>
                              <TableCell className="hidden lg:table-cell">
                                <div>{getMembershipTypeLabel(member.membership_type)}</div>
                                <div className="text-sm text-muted-foreground">{member.amount.toLocaleString()} FCFA</div>
                              </TableCell>
                              <TableCell>
                                  {getStatusBadge(member.status)}
                              </TableCell>
                              <TableCell className="hidden lg:table-cell">
                                  {new Date(member.created_at).toLocaleDateString('fr-FR')}
                              </TableCell>
                              <TableCell>
                                  <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                      <PremiumButton
                                      aria-haspopup="true"
                                      size="icon"
                                      variant="ghost"
                                      >
                                      <MoreHorizontal className="h-4 w-4" />
                                      <span className="sr-only">Toggle menu</span>
                                      </PremiumButton>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                      <DropdownMenuItem onClick={() => openProfile(member.id)}>
                                        Voir le profil
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => openEditModal(member.id)}>
                                        Modifier
                                      </DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(member.id)}>
                                        Supprimer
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
            </CardContent>
            </Card>
        </TabsContent>
       </Tabs>
      </main>
      <AlertDialog open={!!deleteId} onOpenChange={(open) => { if (!open) setDeleteId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce membre ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le membre sera supprimé de la base de données.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Annuler</AlertDialogCancel>
            <PremiumButton onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? 'Suppression…' : 'Confirmer'}
            </PremiumButton>

          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Modal: Voir le profil */}
      <Dialog open={openView} onOpenChange={setOpenView}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Profil du membre</DialogTitle>
            <DialogDescription>Informations complètes de la soumission</DialogDescription>
          </DialogHeader>
          {viewLoading ? (
            <div className="py-10 text-center text-muted-foreground">Chargement…</div>
          ) : selectedData ? (
            <div className="grid gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="text-sm text-muted-foreground">Nom complet</div>
                  <div className="font-medium">{selectedData.first_name} {selectedData.last_name}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Email</div>
                  <div className="font-medium">{selectedData.email}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Téléphone</div>
                  <div className="font-medium">{selectedData.phone}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Nationalité</div>
                  <div className="font-medium">{selectedData.nationality || '-'}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Adresse</div>
                  <div className="font-medium">{selectedData.address || '-'}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Profession</div>
                  <div className="font-medium">{selectedData.profession || '-'}</div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <div className="text-sm text-muted-foreground">Type d'adhésion</div>
                  <div className="font-medium">{getMembershipTypeLabel(selectedData.membership_type)}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Montant</div>
                  <div className="font-medium">{(selectedData.amount || 0).toLocaleString()} FCFA</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Statut</div>
                  <div className="font-medium">{getStatusBadge(selectedData.status).props.children}</div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="text-sm text-muted-foreground">Date d'inscription</div>
                  <div className="font-medium">{new Date(selectedData.created_at).toLocaleDateString('fr-FR')}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Réseaux</div>
                  <div className="font-medium">{selectedData.social_network || selectedData.other_social_network || '-'}</div>
                </div>
              </div>
              {/* Liens de fichiers si disponibles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <div className="text-sm text-muted-foreground">Photo</div>
                  <div className="font-medium break-all">{selectedData.professional_photo_url || '-'}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Justificatif paiement</div>
                  <div className="font-medium break-all">{selectedData.payment_proof_file_url || selectedData.payment_reference || '-'}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Pièce d'identité</div>
                  <div className="font-medium break-all">{selectedData.id_document_url || '-'}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center text-muted-foreground">Aucune donnée</div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal: Modifier (champs essentiels) */}
      <Dialog open={openEdit} onOpenChange={setOpenEdit}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Modifier le membre</DialogTitle>
            <DialogDescription>Mettez à jour les informations essentielles</DialogDescription>
          </DialogHeader>
          {editData ? (
            <div className="grid gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input value={editData.first_name || ''} onChange={(e) => setEditData({ ...editData, first_name: e.target.value })} placeholder="Prénom" />
                <Input value={editData.last_name || ''} onChange={(e) => setEditData({ ...editData, last_name: e.target.value })} placeholder="Nom" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input value={editData.email || ''} onChange={(e) => setEditData({ ...editData, email: e.target.value })} placeholder="Email" />
                <Input value={editData.phone || ''} onChange={(e) => setEditData({ ...editData, phone: e.target.value })} placeholder="Téléphone" />
              </div>
              <Input value={editData.address || ''} onChange={(e) => setEditData({ ...editData, address: e.target.value })} placeholder="Adresse" />
              <Input value={editData.profession || ''} onChange={(e) => setEditData({ ...editData, profession: e.target.value })} placeholder="Profession" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input value={editData.membership_type || ''} onChange={(e) => setEditData({ ...editData, membership_type: e.target.value })} placeholder="Type d'adhésion" />
                <Input type="number" value={editData.amount || 0} onChange={(e) => setEditData({ ...editData, amount: Number(e.target.value) })} placeholder="Montant" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setOpenEdit(false)}>Annuler</Button>
                <PremiumButton onClick={saveEdit} disabled={editSaving}>{editSaving ? 'Enregistrement…' : 'Enregistrer'}</PremiumButton>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center text-muted-foreground">Chargement…</div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
