"use client";

import { memo } from 'react';
import { Button } from "@/components/ui/button"
import { PremiumButton } from "@/components/ui/premium-button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { CheckCircle2, XCircle, Mail, FileText, User, Calendar, Download, Eye } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { ProfessionalPhotoViewer } from '@/components/admin/ProfessionalPhotoViewer';

interface SubmissionCardProps {
  submission: {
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
  };
  processingSubmissions: Set<string>;
  previewingFiles: Set<string>;
  isPreviewLoading: boolean;
  onUpdateStatus: (id: string, status: 'approved' | 'rejected') => void;
  onPreviewDocument: (fileUrl: string, fileName: string) => void;
  onDownloadFile: (fileUrl: string, fileName: string) => void;
  getMembershipTypeLabel: (type: string) => React.ReactNode;
}

export const SubmissionCard = memo(function SubmissionCard({
  submission,
  processingSubmissions,
  previewingFiles,
  isPreviewLoading,
  onUpdateStatus,
  onPreviewDocument,
  onDownloadFile,
  getMembershipTypeLabel
}: SubmissionCardProps) {
  // Guard clause pour éviter les erreurs si submission est null/undefined
  if (!submission) {
    return null;
  }

  const isProcessing = processingSubmissions.has(submission.id);

  return (
    <Card className="relative overflow-hidden">
      <div className="relative z-10">
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <ProfessionalPhotoViewer
              firstName={submission.first_name}
              lastName={submission.last_name}
              professionalPhotoUrl={submission.professional_photo_url}
              size="md"
            />
            <div>
              <CardTitle className="text-lg md:text-xl">{submission.first_name} {submission.last_name}</CardTitle>
              <CardDescription asChild>
                <div className="flex items-center gap-1 text-sm">
                  <span className="hidden sm:inline">Demande de type</span>
                  <Badge variant="outline">{getMembershipTypeLabel(submission.membership_type)}</Badge>
                </div>
              </CardDescription>
            </div>
          </div>
          <div className="text-sm text-muted-foreground self-start sm:self-center">
            <div className="flex items-center"><Calendar className="mr-2 h-4 w-4" /> {new Date(submission.created_at).toLocaleDateString('fr-FR')}</div>
          </div>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <h4 className="font-semibold flex items-center"><User className="mr-2 h-4 w-4 text-primary" />Coordonnées</h4>
            <p className="text-sm text-muted-foreground break-all">{submission.email}</p>
            <p className="text-sm text-muted-foreground">{submission.phone}</p>
            <p className="text-sm text-muted-foreground">{submission.profession}</p>
            <p className="text-sm text-muted-foreground text-xs">{submission.address}</p>
            <p className="text-sm font-medium">{submission.amount.toLocaleString()} FCFA ({submission.payment_method})</p>
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold flex items-center"><FileText className="mr-2 h-4 w-4 text-primary" />Documents</h4>
            <div className="flex flex-col space-y-2">
              {submission.id_document_url && (
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 justify-start"
                    onClick={() => onPreviewDocument(submission.id_document_url!, `ID_${submission.first_name}_${submission.last_name}.pdf`)}
                    disabled={isPreviewLoading || previewingFiles.has(`${submission.id_document_url}-ID_${submission.first_name}_${submission.last_name}.pdf`)}
                  >
                    <Eye className="mr-2 h-4 w-4" /> 
                    {previewingFiles.has(`${submission.id_document_url}-ID_${submission.first_name}_${submission.last_name}.pdf`) ? 'Chargement...' : 'Aperçu ID'}
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => onDownloadFile(submission.id_document_url!, `ID_${submission.first_name}_${submission.last_name}.pdf`)}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
              {submission.payment_proof_file_url && (
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 justify-start"
                    onClick={() => onPreviewDocument(submission.payment_proof_file_url!, `Recu_${submission.first_name}_${submission.last_name}.pdf`)}
                    disabled={isPreviewLoading || previewingFiles.has(`${submission.payment_proof_file_url}-Recu_${submission.first_name}_${submission.last_name}.pdf`)}
                  >
                    <Eye className="mr-2 h-4 w-4" /> 
                    {previewingFiles.has(`${submission.payment_proof_file_url}-Recu_${submission.first_name}_${submission.last_name}.pdf`) ? 'Chargement...' : 'Aperçu Reçu'}
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => onDownloadFile(submission.payment_proof_file_url!, `Recu_${submission.first_name}_${submission.last_name}.pdf`)}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
              {submission.professional_photo_url && (
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 justify-start"
                    onClick={() => onPreviewDocument(submission.professional_photo_url!, `Photo_${submission.first_name}_${submission.last_name}.jpg`)}
                    disabled={isPreviewLoading || previewingFiles.has(`${submission.professional_photo_url}-Photo_${submission.first_name}_${submission.last_name}.jpg`)}
                  >
                    <Eye className="mr-2 h-4 w-4" /> 
                    {previewingFiles.has(`${submission.professional_photo_url}-Photo_${submission.first_name}_${submission.last_name}.jpg`) ? 'Chargement...' : 'Aperçu Photo'}
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => onDownloadFile(submission.professional_photo_url!, `Photo_${submission.first_name}_${submission.last_name}.jpg`)}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row justify-end gap-2">
          <Button variant="ghost" className="w-full sm:w-auto" style={{ backgroundColor: 'transparent', color: '#2BC069' }} asChild>
            <a href={`mailto:${submission.email}`}>
              <Mail className="mr-2 h-4 w-4" style={{ color: '#2BC069' }} /> Envoyer un email
            </a>
          </Button>
          <div className="flex w-full sm:w-auto gap-2">
            <PremiumButton 
              className="flex-1 sm:flex-grow-0"
              style={{ backgroundColor: '#A61C28' }}
              onClick={() => onUpdateStatus(submission.id, 'rejected')}
              disabled={isProcessing}
            >
              <XCircle className="mr-2 h-4 w-4" /> 
              {isProcessing ? 'Traitement...' : 'Rejeter'}
            </PremiumButton>
            <PremiumButton 
              className="flex-1 sm:flex-grow-0"
              style={{ backgroundColor: '#2BC069' }}
              onClick={() => onUpdateStatus(submission.id, 'approved')}
              disabled={isProcessing}
            >
              <CheckCircle2 className="mr-2 h-4 w-4" /> 
              {isProcessing ? 'Traitement...' : 'Valider'}
            </PremiumButton>
          </div>
        </CardFooter>
      </div>
    </Card>
  );
});