"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, ListFilter, MoreHorizontal, MessageSquare } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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

const getStatusBadgeVariant = (status: string) => {
    switch (status) {
        case 'résolu': return 'default'; // Vert
        case 'en cours': return 'secondary'; // Jaune
        case 'ouvert': return 'destructive'; // Rouge
        default: return 'outline';
    }
}

const getStatusBadgeClassName = (status: string) => {
    switch (status) {
        case 'résolu': return 'bg-green-500 hover:bg-green-500/90 text-white border-transparent'; // Vert
        case 'en cours': return 'bg-yellow-500 hover:bg-yellow-500/90 text-white border-transparent'; // Jaune
        case 'ouvert': return 'bg-red-500 hover:bg-red-500/90 text-white border-transparent'; // Rouge
        default: return 'bg-gray-100 hover:bg-gray-100/90 text-gray-800 border-gray-200';
    }
}

const getStatusBadgeText = (status: string) => {
    switch (status) {
        case 'résolu': return 'Résolu';
        case 'en cours': return 'En cours';
        case 'ouvert': return 'Ouvert';
        default: return status;
    }
}

export default function SupportPage() {
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const router = useRouter();
  const { toast } = useToast();
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [newStatus, setNewStatus] = useState('en cours');

  useEffect(() => {
    fetchSupportTickets();
  }, []);

  useEffect(() => {
    filterTickets();
  }, [supportTickets, searchQuery, statusFilter]);

  const fetchSupportTickets = async () => {
    try {
      const ticketsResponse = await fetch('/api/admin/assistance');
      if (!ticketsResponse.ok) {
        if (ticketsResponse.status === 401) {
          router.push('/admin/login');
          return;
        }
        throw new Error('Erreur lors du chargement');
      }
      
      const data = await ticketsResponse.json();
      setSupportTickets(data.tickets);
    } catch (error) {
      console.error('Error fetching support tickets:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les tickets de support",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterTickets = () => {
    let filtered = supportTickets;

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(ticket => ticket.status === statusFilter);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(ticket => 
        ticket.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredTickets(filtered);
  };

  const handleUpdateTicket = async () => {
    if (!selectedTicket) return;

    try {
      const updateResponse = await fetch('/api/admin/assistance', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          ticketId: selectedTicket.id, 
          response: adminResponse.trim() || undefined,
          status: newStatus
        }),
      });

      if (!updateResponse.ok) {
        throw new Error('Erreur lors de la mise à jour');
      }

      toast({
        title: "Succès",
        description: "Ticket mis à jour avec succès",
        variant: "default",
      });

      // Fermer la modale et réinitialiser les champs
      setSelectedTicket(null);
      setAdminResponse('');
      setNewStatus('en cours');

      // Rafraîchir la liste
      fetchSupportTickets();

    } catch (error) {
      console.error('Update error:', error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le ticket",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const truncateMessage = (message: string, maxLength: number = 100) => {
    if (message.length <= maxLength) return message;
    return message.substring(0, maxLength) + '...';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Chargement des tickets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
       <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Demandes d'Assistance</h1>
            <p className="text-sm text-muted-foreground">Gérez les tickets de support ouverts par les membres.</p>
        </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative flex-1 w-full">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="search" 
                    placeholder="Rechercher par sujet, membre..." 
                    className="w-full pl-8" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
              </div>
               <div className="flex items-center gap-2">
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
                    <DropdownMenuLabel>Filtrer par statut</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem 
                      checked={statusFilter === 'all'}
                      onCheckedChange={() => setStatusFilter('all')}
                    >
                      Tous
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem 
                      checked={statusFilter === 'ouvert'}
                      onCheckedChange={() => setStatusFilter('ouvert')}
                    >
                      Ouvert
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem 
                      checked={statusFilter === 'en cours'}
                      onCheckedChange={() => setStatusFilter('en cours')}
                    >
                      En cours
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem 
                      checked={statusFilter === 'résolu'}
                      onCheckedChange={() => setStatusFilter('résolu')}
                    >
                      Résolu
                    </DropdownMenuCheckboxItem>
                </DropdownMenuContent>
                </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            {filteredTickets.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Aucun ticket trouvé</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Demandeur</TableHead>
                    <TableHead className="w-[40%]">Sujet</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right hidden sm:table-cell">Date</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTickets.map((ticket) => (
                    <TableRow key={ticket.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback>{ticket.full_name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{ticket.full_name}</div>
                            <div className="text-sm text-muted-foreground">{ticket.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{ticket.subject}</div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {truncateMessage(ticket.message)}
                        </div>
                        <div className="text-sm text-muted-foreground sm:hidden">{formatDate(ticket.created_at)}</div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadgeClassName(ticket.status)}>
                          {getStatusBadgeText(ticket.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground hidden sm:table-cell">
                        {formatDate(ticket.created_at)}
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <PremiumButton
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setSelectedTicket(ticket);
                                setAdminResponse(ticket.admin_response || '');
                                setNewStatus(ticket.status);
                              }}
                            >
                              <MessageSquare className="h-4 w-4" />
                              <span className="sr-only">Répondre</span>
                            </PremiumButton>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Répondre au ticket</DialogTitle>
                            </DialogHeader>
                            {selectedTicket && (
                              <div className="space-y-6">
                                <div className="space-y-4">
                                  <div>
                                    <h3 className="font-medium">De: {selectedTicket.full_name}</h3>
                                    <p className="text-sm text-muted-foreground">{selectedTicket.email}</p>
                                    {selectedTicket.whatsapp_number && (
                                      <p className="text-sm text-muted-foreground">
                                        WhatsApp: {selectedTicket.whatsapp_number}
                                      </p>
                                    )}
                                  </div>
                                  
                                  <div>
                                    <h4 className="font-medium">Sujet: {selectedTicket.subject}</h4>
                                    <p className="text-sm mt-2">{selectedTicket.message}</p>
                                  </div>
                                  
                                  {selectedTicket.admin_response && (
                                    <div className="bg-muted p-4 rounded-lg">
                                      <h4 className="font-medium">Réponse précédente:</h4>
                                      <p className="text-sm mt-2">{selectedTicket.admin_response}</p>
                                    </div>
                                  )}
                                </div>
                                
                                <div className="space-y-4">
                                  <div>
                                    <label className="text-sm font-medium">Réponse</label>
                                    <Textarea
                                      placeholder="Votre réponse..."
                                      value={adminResponse}
                                      onChange={(e) => setAdminResponse(e.target.value)}
                                      rows={4}
                                    />
                                  </div>
                                  
                                  <div>
                                    <label className="text-sm font-medium">Statut</label>
                                    <Select value={newStatus} onValueChange={setNewStatus}>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="ouvert">Ouvert</SelectItem>
                                        <SelectItem value="en cours">En cours</SelectItem>
                                        <SelectItem value="résolu">Résolu</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>
                                
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="outline"
                                    onClick={() => {
                                      setSelectedTicket(null);
                                      setAdminResponse('');
                                    }}
                                  >
                                    Annuler
                                  </Button>
                                  <PremiumButton onClick={handleUpdateTicket}>
                                    Envoyer la réponse
                                  </PremiumButton>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}