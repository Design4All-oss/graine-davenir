"use client";

import { useState, useCallback } from 'react';
import { useToast } from "@/hooks/use-toast";
import { SubmissionCard } from '@/components/admin/SubmissionCard';
import { getMembers, updateMemberStatus } from "@/app/actions/member-list-actions";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PremiumButton } from "@/components/ui/premium-button";
import { Button } from "@/components/ui/button";
import { Download, FileText } from "lucide-react";
import { getStorageUrlClient } from '@/lib/storage-utils';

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
    status: string;
}

interface PendingApplicationsClientViewProps {
    initialSubmissions: PendingSubmission[];
}

export function PendingApplicationsClientView({ initialSubmissions }: PendingApplicationsClientViewProps) {
    const [submissions, setSubmissions] = useState<PendingSubmission[]>(initialSubmissions);
    const [processingSubmissions, setProcessingSubmissions] = useState<Set<string>>(new Set());
    const [previewFile, setPreviewFile] = useState<{ url: string, type: string, name: string } | null>(null);
    const [previewingFiles, setPreviewingFiles] = useState<Set<string>>(new Set());
    const [isPreviewLoading, setIsPreviewLoading] = useState(false);
    const { toast } = useToast();

    const handleUpdateStatus = async (id: string, status: 'approved' | 'rejected') => {
        setProcessingSubmissions(prev => new Set(prev).add(id));
        try {
            await updateMemberStatus(id, status);
            setSubmissions(prev => prev.filter(s => s.id !== id));
            toast({
                title: "Succès",
                description: `Demande ${status === 'approved' ? 'approuvée' : 'rejetée'} avec succès`,
            });
        } catch (error: any) {
            toast({
                title: "Erreur",
                description: error.message || "Impossible de mettre à jour le statut",
                variant: "destructive",
            });
        } finally {
            setProcessingSubmissions(prev => {
                const next = new Set(prev);
                next.delete(id);
                return next;
            });
        }
    };

    const previewDocument = async (fileUrl: string, fileName: string) => {
        const fileKey = `${fileUrl}-${fileName}`;
        try {
            setIsPreviewLoading(true);
            setPreviewingFiles(prev => new Set(prev).add(fileKey));

            if (!fileUrl) throw new Error('Chemin de fichier invalide');

            // 1. Appeler notre proxy local (évite CORS et les restrictions X-Frame)
            const proxyUrl = `/api/admin/proxy-document?path=${encodeURIComponent(fileUrl)}`;
            const response = await fetch(proxyUrl);

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Impossible de charger le fichier");
            }

            // 2. Convertir en Blob local pour forcer l'affichage dans l'iframe/img
            const blob = await response.blob();
            const blobUrl = URL.createObjectURL(blob);

            setPreviewFile({
                url: blobUrl,
                type: blob.type || 'application/octet-stream',
                name: fileName,
            });
        } catch (error: any) {
            console.error("Preview Error:", error);
            toast({
                title: "Erreur d'affichage",
                description: error.message || "Impossible de prévisualiser le fichier directement.",
                variant: "destructive",
            });
        } finally {
            setIsPreviewLoading(false);
            setPreviewingFiles(prev => {
                const next = new Set(prev);
                next.delete(fileKey);
                return next;
            });
        }
    };

    const downloadFile = async (fileUrl: string, fileName: string) => {
        try {
            const proxyUrl = `/api/admin/proxy-document?path=${encodeURIComponent(fileUrl)}`;
            const response = await fetch(proxyUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            toast({ title: "Erreur", description: "Échec du téléchargement", variant: "destructive" });
        }
    };

    const getMembershipTypeLabel = (type: string) => {
        const labels: Record<string, string> = {
            'actif': 'Actif',
            'sympathisant': 'Sympathisant',
            'bienfaiteur': 'Bienfaiteur'
        };
        return labels[type] || type;
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#020659]">Demandes en attente ({submissions.length})</h1>
                <p className="text-sm text-muted-foreground">Examinez, validez ou rejetez les nouvelles demandes d'adhésion.</p>
            </div>

            <div className="grid gap-6">
                {submissions.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">Aucune demande en attente</p>
                    </div>
                ) : (
                    submissions.map((submission) => (
                        <SubmissionCard
                            key={submission.id}
                            submission={submission}
                            processingSubmissions={processingSubmissions}
                            previewingFiles={previewingFiles}
                            isPreviewLoading={isPreviewLoading}
                            onUpdateStatus={handleUpdateStatus}
                            onPreviewDocument={previewDocument}
                            onDownloadFile={downloadFile}
                            getMembershipTypeLabel={getMembershipTypeLabel}
                        />
                    ))
                )}
            </div>

            {/* Preview Modal */}
            <Dialog open={!!previewFile} onOpenChange={(open) => {
                if (!open && previewFile) {
                    URL.revokeObjectURL(previewFile.url);
                    setPreviewFile(null);
                }
            }}>
                <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden bg-white border-2 border-primary/20 shadow-none">
                    <DialogHeader className="p-4 border-b bg-muted/30">
                        <DialogTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-primary" />
                            {previewFile?.name}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="flex-1 w-full bg-[#f8f9fa] flex items-center justify-center min-h-[60vh]">
                        {previewFile?.type.startsWith('image/') ? (
                            <div className="p-4 h-full flex items-center justify-center">
                                <img
                                    src={previewFile.url}
                                    alt={previewFile.name}
                                    className="max-w-full max-h-[75vh] object-contain rounded shadow-none border-4 border-white"
                                />
                            </div>
                        ) : previewFile?.type === 'application/pdf' ? (
                            <iframe
                                src={`${previewFile.url}#toolbar=0&navpanes=0&scrollbar=0`}
                                className="w-full h-[75vh] border-0"
                                title="PDF Preview"
                            />
                        ) : (
                            <div className="text-center py-20">
                                <FileText className="mx-auto h-16 w-16 text-muted-foreground mb-4 opacity-20" />
                                <p className="text-lg font-medium">Aperçu non disponible pour ce format</p>
                                <Button className="mt-6" onClick={() => downloadFile(previewFile!.url, previewFile!.name)}>
                                    <Download className="mr-2 h-4 w-4" />
                                    Télécharger pour voir
                                </Button>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
