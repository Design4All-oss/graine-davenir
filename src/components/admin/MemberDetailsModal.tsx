"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, FileText, Image as ImageIcon, CreditCard } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface Member {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    gender?: string;
    birth_date?: string;
    birth_place?: string;
    nationality?: string;
    profession?: string;
    address?: string;
    city?: string;
    postal_code?: string;
    country?: string;
    membership_type: string;
    amount: number;
    payment_method?: string;
    payment_date?: string;
    payment_reference?: string;
    status: string;
    professional_photo_url?: string;
    id_document_url?: string;
    payment_proof_file_url?: string;
    created_at: string;
    updated_at?: string;
}

interface MemberDetailsModalProps {
    member: Member | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function MemberDetailsModal({ member, open, onOpenChange }: MemberDetailsModalProps) {
    const [previewDoc, setPreviewDoc] = useState<{ url: string; type: string; title: string } | null>(null);
    const [isLoadingPreview, setIsLoadingPreview] = useState(false);
    const { toast } = useToast();

    if (!member) return null;

    const fetchStorageUrl = async (filePath: string): Promise<string | null> => {
        try {
            const response = await fetch('/api/admin/storage-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filePath }),
            });

            if (response.ok) {
                const data = await response.json();
                return data.url;
            } else {
                console.error("Error fetching storage URL:", response.status);
                return null;
            }
        } catch (error) {
            console.error("Error fetching storage URL:", error);
            return null;
        }
    };

    const handlePreview = async (filePath: string, type: string, title: string) => {
        setIsLoadingPreview(true);
        try {
            const url = await fetchStorageUrl(filePath);
            if (url) {
                // Pour les images, afficher dans une modale
                if (type === 'image') {
                    setPreviewDoc({ url, type, title });
                } else {
                    // Pour les documents (PDF, etc.), ouvrir dans un nouvel onglet
                    window.open(url, '_blank');
                }
            } else {
                toast({
                    title: "Erreur",
                    description: "Impossible de charger le document.",
                    variant: "destructive"
                });
            }
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Une erreur est survenue lors du chargement du document.",
                variant: "destructive"
            });
        } finally {
            setIsLoadingPreview(false);
        }
    };

    const InfoRow = ({ label, value }: { label: string; value?: string | number }) => (
        value ? (
            <div className="grid grid-cols-3 gap-4 py-2 border-b">
                <dt className="font-medium text-muted-foreground">{label}</dt>
                <dd className="col-span-2">{value}</dd>
            </div>
        ) : null
    );

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Détails du membre</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-6">
                        {/* En-tête avec statut */}
                        <div className="flex items-center justify-between pb-4 border-b">
                            <div>
                                <h3 className="text-2xl font-bold">{member.first_name} {member.last_name}</h3>
                                <p className="text-sm text-muted-foreground">{member.email}</p>
                            </div>
                            <Badge className={
                                member.status === 'approved' ? 'bg-green-500' :
                                    member.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
                            }>
                                {member.status === 'approved' ? 'Validée' : member.status === 'pending' ? 'En attente' : 'Rejetée'}
                            </Badge>
                        </div>

                        {/* Informations personnelles */}
                        <div>
                            <h4 className="font-semibold mb-3 text-lg">Informations personnelles</h4>
                            <dl className="space-y-1">
                                <InfoRow label="Téléphone" value={member.phone} />
                                <InfoRow label="Genre" value={member.gender === 'M' ? 'Masculin' : member.gender === 'F' ? 'Féminin' : member.gender} />
                                <InfoRow label="Date de naissance" value={member.birth_date} />
                                <InfoRow label="Lieu de naissance" value={member.birth_place} />
                                <InfoRow label="Nationalité" value={member.nationality} />
                                <InfoRow label="Profession" value={member.profession} />
                            </dl>
                        </div>

                        {/* Adresse */}
                        <div>
                            <h4 className="font-semibold mb-3 text-lg">Adresse</h4>
                            <dl className="space-y-1">
                                <InfoRow label="Adresse" value={member.address} />
                                <InfoRow label="Ville" value={member.city} />
                                <InfoRow label="Code postal" value={member.postal_code} />
                                <InfoRow label="Pays" value={member.country} />
                            </dl>
                        </div>

                        {/* Adhésion */}
                        <div>
                            <h4 className="font-semibold mb-3 text-lg">Informations d'adhésion</h4>
                            <dl className="space-y-1">
                                <InfoRow label="Type de membre" value={member.membership_type} />
                                <InfoRow label="Montant" value={`${member.amount} FCFA`} />
                                <InfoRow label="Méthode de paiement" value={member.payment_method} />
                                <InfoRow label="Date de paiement" value={member.payment_date} />
                                <InfoRow label="Référence de paiement" value={member.payment_reference} />
                            </dl>
                        </div>

                        {/* Documents */}
                        <div>
                            <h4 className="font-semibold mb-3 text-lg">Documents</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {member.professional_photo_url && (
                                    <div className="border rounded-lg p-4 space-y-2">
                                        <div className="flex items-center gap-2 text-sm font-medium">
                                            <ImageIcon className="h-4 w-4" />
                                            Photo professionnelle
                                        </div>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="w-full"
                                            onClick={() => handlePreview(member.professional_photo_url!, 'image', 'Photo professionnelle')}
                                            disabled={isLoadingPreview}
                                        >
                                            <Eye className="h-4 w-4 mr-2" />
                                            {isLoadingPreview ? 'Chargement...' : 'Prévisualiser'}
                                        </Button>
                                    </div>
                                )}
                                {member.id_document_url && (
                                    <div className="border rounded-lg p-4 space-y-2">
                                        <div className="flex items-center gap-2 text-sm font-medium">
                                            <FileText className="h-4 w-4" />
                                            Document d'identité
                                        </div>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="w-full"
                                            onClick={() => handlePreview(member.id_document_url!, 'document', 'Document d\'identité')}
                                            disabled={isLoadingPreview}
                                        >
                                            <Eye className="h-4 w-4 mr-2" />
                                            {isLoadingPreview ? 'Chargement...' : 'Prévisualiser'}
                                        </Button>
                                    </div>
                                )}
                                {member.payment_proof_file_url && (
                                    <div className="border rounded-lg p-4 space-y-2">
                                        <div className="flex items-center gap-2 text-sm font-medium">
                                            <CreditCard className="h-4 w-4" />
                                            Preuve de paiement
                                        </div>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="w-full"
                                            onClick={() => handlePreview(member.payment_proof_file_url!, 'document', 'Preuve de paiement')}
                                            disabled={isLoadingPreview}
                                        >
                                            <Eye className="h-4 w-4 mr-2" />
                                            {isLoadingPreview ? 'Chargement...' : 'Prévisualiser'}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Métadonnées */}
                        <div className="pt-4 border-t">
                            <dl className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <dt className="text-muted-foreground">Date d'inscription</dt>
                                    <dd className="font-medium">{new Date(member.created_at).toLocaleDateString('fr-FR')}</dd>
                                </div>
                                {member.updated_at && (
                                    <div>
                                        <dt className="text-muted-foreground">Dernière modification</dt>
                                        <dd className="font-medium">{new Date(member.updated_at).toLocaleDateString('fr-FR')}</dd>
                                    </div>
                                )}
                            </dl>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Preview Modal */}
            {previewDoc && (
                <Dialog open={!!previewDoc} onOpenChange={() => setPreviewDoc(null)}>
                    <DialogContent className="max-w-4xl max-h-[90vh]">
                        <DialogHeader>
                            <DialogTitle>{previewDoc.title}</DialogTitle>
                        </DialogHeader>
                        <div className="flex items-center justify-center min-h-[400px]">
                            {previewDoc.type === 'image' ? (
                                <img
                                    src={previewDoc.url}
                                    alt={previewDoc.title}
                                    className="max-w-full max-h-[70vh] object-contain rounded-lg"
                                />
                            ) : (
                                <iframe
                                    src={previewDoc.url}
                                    className="w-full h-[70vh] border-0 rounded-lg"
                                    title={previewDoc.title}
                                />
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}
