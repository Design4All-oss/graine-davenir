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
import { Search, ListFilter, User, Calendar } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast";
import { AdminPageLoading } from '@/components/admin/AdminLoadingSpinner';
import { PremiumButton } from "@/components/ui/premium-button"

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

const getActionBadgeVariant = (action: string) => {
    switch (action) {
        case 'création': return 'default';
        case 'modification': return 'secondary';
        case 'suppression': return 'destructive';
        case 'connexion': return 'outline';
        case 'réponse': return 'default';
        case 'paramètre': return 'outline';
        default: return 'outline';
    }
}

const getActionBadgeClassName = (action: string) => {
    switch (action) {
        case 'création': return 'bg-green-100 text-green-800 border-green-200';
        case 'modification': return 'bg-blue-100 text-blue-800 border-blue-200';
        case 'suppression': return 'bg-red-100 text-red-800 border-red-200';
        case 'connexion': return 'bg-purple-100 text-purple-800 border-purple-200';
        case 'réponse': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case 'paramètre': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
        default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
}

export default function HistoryPage() {
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);
  const [filteredLog, setFilteredLog] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionTypeFilter, setActionTypeFilter] = useState('all');
  const [adminFilter, setAdminFilter] = useState('all');
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    fetchActivityLog();
  }, []);

  useEffect(() => {
    filterLog();
  }, [activityLog, searchQuery, actionTypeFilter, adminFilter]);

  const fetchActivityLog = async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (actionTypeFilter !== 'all') params.append('actionType', actionTypeFilter);
      if (adminFilter !== 'all') params.append('admin', adminFilter);

      const response = await fetch(`/api/admin/activity?${params.toString()}`);
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/admin/login');
          return;
        }
        throw new Error('Erreur lors du chargement');
      }
      
      const data = await response.json();
      setActivityLog(data.activities);
    } catch (error) {
      console.error('Error fetching activity log:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger l'historique des activités",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterLog = () => {
    let filtered = activityLog;

    if (searchQuery) {
      filtered = filtered.filter(log => 
        log.admin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (log.member_name && log.member_name.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    if (actionTypeFilter !== 'all') {
      filtered = filtered.filter(log => log.action === actionTypeFilter);
    }

    if (adminFilter !== 'all') {
      filtered = filtered.filter(log => log.admin.name === adminFilter);
    }

    setFilteredLog(filtered);
  };

  // Get unique admin names for filter
  const getUniqueAdmins = () => {
    const admins = activityLog.map(log => log.admin.name);
    return Array.from(new Set(admins));
  };

  if (isLoading) {
    return (
      <AdminPageLoading text="Chargement de l'historique..." />
    );
  }
  return (
    <div className="space-y-6">
       <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Historique des Actions</h1>
            <p className="text-sm text-muted-foreground">Suivez toutes les activités des administrateurs sur la plateforme.</p>
        </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative flex-1 w-full">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="search" 
                    placeholder="Rechercher par action, admin..." 
                    className="w-full pl-8 sm:w-full" 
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
                <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Filtrer par</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem 
                      checked={actionTypeFilter === 'all'}
                      onCheckedChange={() => setActionTypeFilter('all')}
                    >
                      Tous les types
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem 
                      checked={actionTypeFilter === 'création'}
                      onCheckedChange={() => setActionTypeFilter('création')}
                    >
                      Création
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem 
                      checked={actionTypeFilter === 'modification'}
                      onCheckedChange={() => setActionTypeFilter('modification')}
                    >
                      Modification
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem 
                      checked={actionTypeFilter === 'suppression'}
                      onCheckedChange={() => setActionTypeFilter('suppression')}
                    >
                      Suppression
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem 
                      checked={actionTypeFilter === 'connexion'}
                      onCheckedChange={() => setActionTypeFilter('connexion')}
                    >
                      Connexion
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem 
                      checked={actionTypeFilter === 'réponse'}
                      onCheckedChange={() => setActionTypeFilter('réponse')}
                    >
                      Réponse
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem 
                      checked={actionTypeFilter === 'paramètre'}
                      onCheckedChange={() => setActionTypeFilter('paramètre')}
                    >
                      Paramètre
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Administrateurs</DropdownMenuLabel>
                    <DropdownMenuCheckboxItem 
                      checked={adminFilter === 'all'}
                      onCheckedChange={() => setAdminFilter('all')}
                    >
                      Tous les admins
                    </DropdownMenuCheckboxItem>
                    {getUniqueAdmins().map((adminName) => (
                      <DropdownMenuCheckboxItem 
                        key={adminName}
                        checked={adminFilter === adminName}
                        onCheckedChange={() => setAdminFilter(adminName)}
                      >
                        <User className="mr-2 h-4 w-4" />
                        {adminName}
                      </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuContent>
                </DropdownMenu>
                <PremiumButton 
                  variant="outline" 
                  size="sm" 
                  className="h-8 gap-1"
                  onClick={fetchActivityLog}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Actualiser
                  </span>
                </PremiumButton>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            {filteredLog.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Aucune activité trouvée</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Administrateur</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead className="w-[40%] hidden sm:table-cell">Détails</TableHead>
                    <TableHead className="text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLog.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback>{log.admin.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="font-medium">{log.admin.name}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getActionBadgeClassName(log.action)}>
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <div className="max-w-md truncate">
                          {log.details}
                          {log.member_name && (
                            <span className="text-muted-foreground ml-2">
                              ({log.member_name})
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {new Date(log.date).toLocaleString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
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
  )
}