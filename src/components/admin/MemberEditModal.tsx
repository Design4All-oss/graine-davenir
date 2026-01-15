import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useEffect } from "react";

interface Member {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    address?: string;
    profession?: string;
    membership_type: string;
    status: string;
}

interface MemberEditModalProps {
    member: Member | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (id: string, updates: Partial<Member>) => Promise<void>;
}

export function MemberEditModal({ member, open, onOpenChange, onSave }: MemberEditModalProps) {
    const [formData, setFormData] = useState<Partial<Member>>({});
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (member && open) {
            console.log("[MemberEditModal] Member data:", member);
            setFormData({
                first_name: member.first_name,
                last_name: member.last_name,
                email: member.email,
                phone: member.phone,
                address: member.address,
                profession: member.profession,
                membership_type: member.membership_type,
                status: member.status
            });
        }
    }, [member, open]);

    if (!member) return null;

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await onSave(member.id, formData);
            onOpenChange(false);
        } catch (error) {
            console.error('Error saving member:', error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Modifier le membre</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* Informations de base */}
                    <div className="grid gap-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="first_name">Prénom</Label>
                                <Input
                                    id="first_name"
                                    value={formData.first_name || ''}
                                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="last_name">Nom</Label>
                                <Input
                                    id="last_name"
                                    value={formData.last_name || ''}
                                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={formData.email || ''}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="phone">Téléphone</Label>
                            <Input
                                id="phone"
                                value={formData.phone || ''}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="address">Adresse</Label>
                            <Input
                                id="address"
                                value={formData.address || ''}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="profession">Profession</Label>
                            <Input
                                id="profession"
                                value={formData.profession || ''}
                                onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="membership_type">Type de membre</Label>
                            <Select
                                value={formData.membership_type}
                                onValueChange={(value) => setFormData({ ...formData, membership_type: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="actif">Actif</SelectItem>
                                    <SelectItem value="sympathisant">Sympathisant</SelectItem>
                                    <SelectItem value="bienfaiteur">Bienfaiteur</SelectItem>
                                    <SelectItem value="autre">Autre</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="status">Statut</Label>
                            <Select
                                value={formData.status}
                                onValueChange={(value) => setFormData({ ...formData, status: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="approved">Validée</SelectItem>
                                    <SelectItem value="pending">En attente</SelectItem>
                                    <SelectItem value="rejected">Rejetée</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
                        Annuler
                    </Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? 'Enregistrement...' : 'Enregistrer'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
