"use client";

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { CheckCircle2, XCircle, Mail, FileText, User, Calendar, Phone, Download, Eye, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import Image from 'next/image';
import { supabase } from '@/supabase/config';
import { getStorageUrlClient } from '@/lib/storage-utils';
import { useApiCache } from '@/hooks/use-api-cache';
import { SubmissionCard } from '@/components/admin/SubmissionCard';
import { AdminPageLoading } from '@/components/admin/AdminLoadingSpinner';



import { useEnvironment } from '@/components/ui/client-only';
import { ProfessionalPhotoViewer } from '@/components/admin/ProfessionalPhotoViewer';

// Fonctions de traduction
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

const getStatusLabel = (status: string) => {
  const statusMap = {
    'pending': 'En attente',
    'approved': 'Validée',
    'rejected': 'Rejetée',
    'under_review': 'En révision'
  };
  return statusMap[status as keyof typeof statusMap] || status;
};

interface PendingSubmission {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  membership_type: string;
  created_at: string;
  professional_photo_url?: string;
  payment_proof_file_url?: string;
  id_document_url?: string;
  amount: number;
  payment_method: string;
  profession: string;
  address: string;
}

function PendingApplicationsPage() {
  const [previewFile, setPreviewFile] = useState<{url: string, type: string, name: string} | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [processingSubmissions, setProcessingSubmissions] = useState<Set<string>>(new Set());
  const [previewingFiles, setPreviewingFiles] = useState<Set<string>>(new Set());
  const environment = useEnvironment();
  
  // Clé pour le stockage local des demandes traitées
  const PROCESSED_SUBMISSIONS_KEY = 'graine_davenir_processed_submissions';
  const router = useRouter();
  const { toast } = useToast();

  // Fonction de fetch avec cache
  const fetchPendingSubmissions = useCallback(async () => {
    try {
      // Récupérer les demandes déjà traitées du stockage local
      let processedSubmissionIds: string[] = [];
      try {
        if (typeof window !== 'undefined') {
          const stored = localStorage.getItem(PROCESSED_SUBMISSIONS_KEY);
          if (stored) {
            const processedSubmissions = JSON.parse(stored);
            processedSubmissionIds = Array.isArray(processedSubmissions) 
              ? processedSubmissions.map((sub: any) => sub.id)
              : [];
          }
        }
      } catch (e) {
        console.error('Erreur lors de la récupération des demandes traitées:', e);
      }
      
      const response = await fetch('/api/admin/submissions?status=pending');
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/admin/login');
          return [];
        }
        throw new Error('Erreur lors du chargement');
      }
      
      const data = await response.json();
      
      // Vérifier que data.submissions existe et est un tableau
      if (!data || !Array.isArray(data.submissions)) {
        console.warn('Format de données inattendu:', data);
        return [];
      }
      
      // Filtrer les demandes déjà traitées
      const filteredSubmissions = data.submissions.filter(
        (submission: any) => !processedSubmissionIds.includes(submission.id)
      );
      
      return filteredSubmissions;
    } catch (error) {
      console.error('Erreur dans fetchPendingSubmissions:', error);
      return []; // Retourner un tableau vide en cas d'erreur
    }
  }, [router]);

  // Utiliser le cache pour les données
  const { data: pendingSubmissionsData, isLoading, refresh } = useApiCache(
    fetchPendingSubmissions,
    { 
      cacheKey: 'pending-submissions',
      cacheDuration: 2 * 60 * 1000, // 2 minutes
      staleWhileRevalidate: true
    }
  );

  // S'assurer que pendingSubmissions est toujours un tableau
  const pendingSubmissions = Array.isArray(pendingSubmissionsData) ? pendingSubmissionsData : [];

  // Fonction utilitaire pour gérer les erreurs réseau de manière cohérente
  const handleNetworkError = (error: any, actionName: string) => {
    console.error(`${actionName} error:`, error);
    
    // Gestion des timeouts
    if (error instanceof Error && error.name === 'AbortError') {
      toast({
        title: "Timeout",
        description: "La requête a expiré. Veuillez réessayer.",
        variant: "destructive",
      });
      return true;
    }
    
    // Si l'erreur est une erreur réseau
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      toast({
        title: "Erreur de connexion",
        description: `Impossible de ${actionName}. Veuillez vérifier votre connexion.`,
        variant: "destructive",
      });
      return true;
    }
    
    // Erreur générique
    toast({
      title: "Erreur",
      description: error instanceof Error ? error.message : `Erreur lors de l'opération: ${actionName}`,
      variant: "destructive",
    });
    return false;
  };

  // Fonction optimisée pour mettre à jour le statut
  const updateSubmissionStatus = useCallback(async (submissionId: string, status: 'approved' | 'rejected') => {
    try {
      console.log('🔄 Updating submission:', { submissionId, status });
      
      // Marquer comme en cours de traitement
      setProcessingSubmissions(prev => new Set(prev).add(submissionId));
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      console.log('📡 Making API call to /api/admin/submissions/[id] with Authorization header');

      const response = await fetch(`/api/admin/submissions/${submissionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
        signal: controller.signal,
        credentials: 'include',
      });
      
      clearTimeout(timeoutId);

      console.log('📊 Response status:', response.status);
      console.log('📊 Response ok:', response.ok);
      console.log('📊 Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        console.error('❌ Response not ok, status:', response.status);
        
        if (response.status === 401) {
          console.error('❌ Authentication error - redirecting to login');
          toast({
            title: "Erreur d'authentification",
            description: "Session expirée. Veuillez vous reconnecter.",
            variant: "destructive",
          });
          router.push('/admin/login');
          return;
        }
      
        let errorMessage = 'Erreur lors de la mise à jour';
        let errorDetails = '';
        
        try {
          const errorData = await response.json();
          console.error('❌ Error data:', errorData);
          errorMessage = errorData.error || `Erreur HTTP ${response.status}`;
          errorDetails = errorData.details || '';
        } catch (parseError) {
          console.error('❌ Parse error:', parseError);
          errorMessage = `Erreur HTTP ${response.status}: ${response.statusText}`;
        }
        
        console.error('❌ Final error message:', errorMessage);
        throw new Error(`${errorMessage}${errorDetails ? ` - ${errorDetails}` : ''}`);
      }

      const result = await response.json();
      console.log('✅ Update result:', result);
    
      toast({
        title: "Succès",
        description: `Demande ${status === 'approved' ? 'approuvée' : 'rejetée'} avec succès`,
        variant: "default",
      });

      // Rafraîchir le cache au lieu de mettre à jour localement
      console.log('🔄 Refreshing cache...');
      refresh();

      // Marquer comme traitée localement (éviter de la revoir au prochain chargement)
      try {
        const stored = localStorage.getItem(PROCESSED_SUBMISSIONS_KEY);
        const processedSubmissions = stored ? JSON.parse(stored) : [];
        processedSubmissions.push({ id: submissionId, status, processedAt: new Date().toISOString() });
        localStorage.setItem(PROCESSED_SUBMISSIONS_KEY, JSON.stringify(processedSubmissions));
        console.log('✅ Marked as processed locally');
      } catch (e) {
        console.error('❌ Erreur lors de l\'écriture des demandes traitées:', e);
      }

    } catch (error) {
      console.error('❌ Update error:', error);
      
      // Gestion des timeouts
      if (error instanceof Error && error.name === 'AbortError') {
        console.error('❌ Request timeout');
        toast({
          title: "Timeout",
          description: "La requête a expiré. Veuillez réessayer.",
          variant: "destructive",
        });
        return;
      }
      
      // Si l'erreur est une erreur réseau
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        console.error('❌ Network error');
        toast({
          title: "Erreur de connexion",
          description: "Impossible de mettre à jour le statut. Veuillez vérifier votre connexion.",
          variant: "destructive",
        });
        return;
      }
      
      console.error('❌ Generic error:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Impossible de mettre à jour le statut",
        variant: "destructive",
      });
    } finally {
      // Retirer du traitement en cours
      setProcessingSubmissions(prev => {
        const newSet = new Set(prev);
        newSet.delete(submissionId);
        return newSet;
      });
      console.log('🏁 Processing finished for submission:', submissionId);
    }
  }, [router, toast, refresh]);

  const downloadFile = async (fileUrl: string, fileName: string) => {
    try {
      // Vérifier si le fileUrl est valide
      if (!fileUrl || fileUrl === 'null' || fileUrl === 'undefined') {
        throw new Error('Chemin de fichier invalide');
      }
      
      // Essayer d'abord d'obtenir une URL signée depuis Supabase
      let downloadUrl: string;
      try {
        const signedUrl = await getStorageUrlClient(fileUrl);
        downloadUrl = (signedUrl as string) || `/api/admin/download?file=${encodeURIComponent(fileUrl)}`;
      } catch (error) {
        console.warn('Impossible d\'obtenir l\'URL signée, utilisation de l\'API de téléchargement:', error);
        downloadUrl = `/api/admin/download?file=${encodeURIComponent(fileUrl)}`;
      }
      
      // Ajout d'un timeout pour éviter les erreurs de connexion
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 secondes timeout
      
      const response = await fetch(downloadUrl, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      // Vérifier si c'est une erreur d'authentification
      if (!response.ok) {
        if (response.status === 401) {
          toast({
            title: "Erreur d'authentification",
            description: "Impossible de télécharger le fichier. Veuillez rafraîchir la page.",
            variant: "destructive",
          });
          return;
        }
        
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors du téléchargement');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Téléchargement réussi",
        description: `Le fichier ${fileName} a été téléchargé.`,
        variant: "default",
      });
    } catch (error) {
      handleNetworkError(error, "télécharger le fichier");
    }
  };

  const previewDocument = async (fileUrl: string, fileName: string) => {
    const fileKey = `${fileUrl}-${fileName}`;
    try {
      setIsPreviewLoading(true);
      setPreviewingFiles(prev => new Set(prev).add(fileKey));

      // Vérifier si le fileUrl est valide
      if (!fileUrl || fileUrl === 'null' || fileUrl === 'undefined' || fileUrl.trim() === '') {
        throw new Error('Chemin de fichier invalide');
      }
      
      // Obtenir une URL accessible (signée ou publique) depuis Supabase
      const accessibleUrl = await getStorageUrlClient(fileUrl);
      const previewSource = accessibleUrl || `/api/admin/download?file=${encodeURIComponent(fileUrl)}`;

      // Télécharger en blob pour éviter les problèmes de domaine avec next/image
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(previewSource, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) {
        let msg = 'Erreur lors du chargement du fichier';
        try {
          const err = await response.json();
          msg = err.error || msg;
        } catch {}
        throw new Error(msg);
      }

          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
      const contentType = blob.type || 'application/octet-stream';

      setPreviewFile({
        url,
        type: contentType,
        name: fileName,
      });
      
      setIsPreviewModalOpen(true);
    } catch (error) {
      console.error("Erreur de prévisualisation :", error);
      toast({
        title: "Erreur",
        description: "Impossible de prévisualiser le fichier. Veuillez réessayer plus tard.",
        variant: "destructive",
      });
    } finally {
      setIsPreviewLoading(false);
      setPreviewingFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(fileKey);
        return newSet;
      });
    }
  };

const closePreview = () => {
    if (previewFile?.url) {
      window.URL.revokeObjectURL(previewFile.url);
    }
    setPreviewFile(null);
    setIsPreviewModalOpen(false);
  };

  if (isLoading) {
    return <AdminPageLoading text="Chargement des demandes..." />;
  }

  return (
    <div className="space-y-6">
        <div className="flex justify-between items-center">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#020659]">Demandes en attente</h1>
                <p className="text-sm text-muted-foreground">Examinez, validez ou rejetez les nouvelles demandes d'adhésion.</p>
            </div>
        </div>

        <div className="grid gap-6">
            {!pendingSubmissions || pendingSubmissions.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Aucune demande en attente</p>
              </div>
            ) : (
              pendingSubmissions.map((submission: PendingSubmission) => (
                <SubmissionCard
                  key={submission.id}
                  submission={submission}
                  processingSubmissions={processingSubmissions}
                  previewingFiles={previewingFiles}
                  isPreviewLoading={isPreviewLoading}
                  onUpdateStatus={updateSubmissionStatus}
                  onPreviewDocument={previewDocument}
                  onDownloadFile={downloadFile}
                  getMembershipTypeLabel={getMembershipTypeLabel}
                />
              ))
            )}
        </div>
    
    {/* Modale de prévisualisation */}
    <Dialog open={!!previewFile} onOpenChange={() => closePreview()}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <DialogHeader className="p-6 pb-2">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold">
              Aperçu - {previewFile?.name}
            </DialogTitle>
            <div className="flex items-center gap-2">
              {previewFile && (
                <PremiumButton
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const a = document.createElement('a');
                    a.href = previewFile.url;
                    a.download = previewFile.name;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                  }}
                  className="h-8 px-2"
                >
                  <Download className="h-4 w-4" />
                </PremiumButton>
              )}

            </div>
          </div>
        </DialogHeader>
        
        <div className="px-6 pb-6">
          {isPreviewLoading ? (
            <div className="flex items-center justify-center h-96">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : previewFile ? (
            <div className="bg-muted rounded-lg p-4">
              {previewFile.type.startsWith('image/') ? (
                <div className="flex justify-center">
                  <Image
                    src={previewFile.url}
                    alt={previewFile.name}
                    width={600}
                    height={800}
                    className="max-w-full max-h-[70vh] object-contain rounded"
                  />
                </div>
              ) : previewFile.type === 'application/pdf' ? (
                <iframe
                  src={previewFile.url}
                  className="w-full h-[70vh] rounded border"
                  title={previewFile.name}
                />
              ) : (
                <div className="text-center py-12">
                  <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">
                    Aperçu non disponible pour ce type de fichier.
                  </p>
                  <PremiumButton 
                    onClick={() => {
                      const a = document.createElement('a');
                      a.href = previewFile.url;
                      a.download = previewFile.name;
                      a.click();
                    }}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Télécharger le fichier
                  </PremiumButton>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
    </div>
  );
}

export default PendingApplicationsPage;