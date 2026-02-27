"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, CreditCard, User, Phone, Mail, MapPin, Landmark, Calendar, Target, ShieldCheck, FileText } from "lucide-react";
import { useState } from "react";
import Image from "next/image";

interface Contribution {
    id: string;
    donor_name: string;
    phone: string;
    email?: string;
    address?: string;
    amount: number;
    payment_method: string;
    contribution_date: string;
    payment_proof_url?: string;
    project_name: string;
    project_goal: string;
    status: string;
    created_at: string;
    is_voluntary?: boolean;
    is_exclusive?: boolean;
    is_consent_mention?: boolean;
}

interface ContributionDetailsModalProps {
    contribution: Contribution | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function ContributionDetailsModal({ contribution, open, onOpenChange }: ContributionDetailsModalProps) {
    const [previewOpen, setPreviewOpen] = useState(false);

    if (!contribution) return null;

    const isImageUrl = (url?: string) => {
        if (!url) return false;
        // Supprimer les paramètres de requête pour extraire l'extension
        const cleanUrl = url.split('?')[0].toLowerCase();
        return cleanUrl.match(/\.(jpeg|jpg|gif|png|webp)$/);
    };

    const InfoRow = ({ icon: Icon, label, value }: { icon: any; label: string; value?: string | number | boolean }) => (
        value !== undefined && value !== null && value !== "" ? (
            <div className="flex items-start gap-3 py-3 border-b border-primary/5 last:border-0 hover:bg-primary/5 transition-colors rounded-lg px-2">
                <Icon className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                <div className="flex flex-col">
                    <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{label}</span>
                    <span className="font-medium text-foreground">
                        {typeof value === 'boolean' ? (value ? "Oui" : "Non") : value}
                    </span>
                </div>
            </div>
        ) : null
    );

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto border-none shadow-none rounded-3xl pb-10">
                    <DialogHeader className="mb-6 pt-4">
                        <DialogTitle className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/60 flex items-center gap-3">
                            <CreditCard className="h-6 w-6 text-primary" />
                            Détails de la Contribution
                        </DialogTitle>
                    </DialogHeader>

                    <div className="grid md:grid-cols-2 gap-8">
                        {/* Section 1: Donor Info */}
                        <div className="space-y-4">
                            <h4 className="font-bold text-lg border-l-4 border-primary pl-3">Informations du donateur</h4>
                            <div className="bg-muted/30 p-4 rounded-2xl space-y-1">
                                <InfoRow icon={User} label="Nom / Raison Sociale" value={contribution.donor_name} />
                                <InfoRow icon={Phone} label="Téléphone" value={contribution.phone} />
                                <InfoRow icon={Mail} label="Email" value={contribution.email} />
                                <InfoRow icon={MapPin} label="Adresse" value={contribution.address} />
                            </div>

                            <h4 className="font-bold text-lg border-l-4 border-primary pl-3 pt-4">Projet & Engagement</h4>
                            <div className="bg-muted/30 p-4 rounded-2xl space-y-1">
                                <InfoRow icon={Target} label="Projet" value={contribution.project_name} />
                                <InfoRow icon={Target} label="Objectif" value={contribution.project_goal} />
                                <InfoRow icon={ShieldCheck} label="Volontaire" value={contribution.is_voluntary} />
                                <InfoRow icon={ShieldCheck} label="Exclusif" value={contribution.is_exclusive} />
                                <InfoRow icon={ShieldCheck} label="Consentement Mention" value={contribution.is_consent_mention} />
                            </div>
                        </div>

                        {/* Section 2: Contribution Info */}
                        <div className="space-y-4">
                            <h4 className="font-bold text-lg border-l-4 border-primary pl-3">Détails Financiers</h4>
                            <div className="bg-primary/5 p-6 rounded-3xl space-y-4 border border-primary/10">
                                <div className="text-center py-4 bg-background/50 rounded-2xl border border-primary/5">
                                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-1">Montant versé</p>
                                    <p className="text-4xl font-extrabold text-primary font-mono leading-none">
                                        {contribution.amount.toLocaleString('fr-FR')} <span className="text-lg">FCFA</span>
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <InfoRow icon={Landmark} label="Paiement" value={contribution.payment_method.replace('_', ' ')} />
                                    <InfoRow icon={Calendar} label="Date" value={new Date(contribution.contribution_date).toLocaleDateString('fr-FR')} />
                                </div>
                            </div>

                            <h4 className="font-bold text-lg border-l-4 border-primary pl-3 pt-4">Justificatif de paiement</h4>
                            {contribution.payment_proof_url ? (
                                <div className="group relative overflow-hidden rounded-2xl border-2 border-dashed border-primary/20 aspect-video bg-muted flex items-center justify-center cursor-pointer transition-all hover:border-primary/50" onClick={() => setPreviewOpen(true)}>
                                    {isImageUrl(contribution.payment_proof_url) ? (
                                        <img
                                            src={contribution.payment_proof_url}
                                            alt="Justificatif"
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center gap-2">
                                            <FileText className="h-12 w-12 text-primary opacity-30" />
                                            <span className="text-sm font-medium">Voir le Document (PDF)</span>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Button size="sm" variant="secondary" className="rounded-full shadow-none">
                                            <Eye className="h-4 w-4 mr-2" /> Agrandir
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-muted h-32 rounded-2xl flex items-center justify-center text-muted-foreground italic border-2 border-dashed border-muted-foreground/20">
                                    Aucun justificatif fourni
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="col-span-full mt-10 pt-6 border-t border-primary/5 flex flex-col sm:flex-row justify-between items-center gap-4">
                        <div className="text-xs text-muted-foreground">
                            ID: <span className="font-mono">{contribution.id}</span> • Enregistré le {new Date(contribution.created_at).toLocaleString('fr-FR')}
                        </div>
                        <div className="flex gap-3">
                            <Badge className={
                                contribution.status === 'validated' ? 'bg-green-500 hover:bg-green-600' :
                                    contribution.status === 'pending' ? 'bg-orange-500 hover:bg-orange-600' : 'bg-red-500 hover:bg-red-600'
                            }>
                                Statut Actuel : {contribution.status === 'validated' ? 'Validée' : contribution.status === 'pending' ? 'En attente' : 'Rejetée'}
                            </Badge>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Final Preview Dialog */}
            <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
                <DialogContent className="max-w-[95vw] md:max-w-4xl max-h-[90vh] p-1 border-none bg-black/90 rounded-3xl">
                    <div className="relative w-full h-[85vh] flex items-center justify-center p-4">
                        {isImageUrl(contribution.payment_proof_url) ? (
                            <img
                                src={contribution.payment_proof_url}
                                alt="Plein écran"
                                className="max-w-full max-h-full object-contain shadow-none rounded-2xl"
                            />
                        ) : (
                            <embed
                                src={contribution.payment_proof_url}
                                type="application/pdf"
                                className="w-full h-full rounded-2xl"
                            />
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
