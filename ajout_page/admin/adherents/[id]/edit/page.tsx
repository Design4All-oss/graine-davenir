"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Submission {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address?: string;
  profession?: string;
  membership_type: string;
  amount: number;
}

export default function EditMemberPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<Submission | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const res = await fetch(`/api/admin/submissions/${id}`);
      if (!res.ok) {
        if (res.status === 401) return router.push('/admin/login');
        return;
      }
      const json = await res.json();
      setData(json.submission);
    };
    if (id) load();
  }, [id, router]);

  const onChange = (field: keyof Submission) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setData(prev => prev ? { ...prev, [field]: field === 'amount' ? Number(e.target.value) : e.target.value } as Submission : prev);
  };

  const onSave = async () => {
    if (!data) return;
    setSaving(true);
    const res = await fetch(`/api/admin/submissions/${data.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      phone: data.phone,
      address: data.address,
      profession: data.profession,
      membership_type: data.membership_type,
      amount: data.amount,
    }) });
    setSaving(false);
    if (res.ok) router.push(`/admin/adherents/${data.id}`);
  };

  if (!data) return <div className="p-6">Chargement…</div>;

  return (
    <div className="p-4 sm:p-6">
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Modifier l'adhérent</CardTitle>
            <CardDescription>Mettez à jour les informations essentielles</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input value={data.first_name} onChange={onChange('first_name')} placeholder="Prénom" />
              <Input value={data.last_name} onChange={onChange('last_name')} placeholder="Nom" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input value={data.email} onChange={onChange('email')} placeholder="Email" />
              <Input value={data.phone} onChange={onChange('phone')} placeholder="Téléphone" />
            </div>
            <Input value={data.address || ''} onChange={onChange('address')} placeholder="Adresse" />
            <Input value={data.profession || ''} onChange={onChange('profession')} placeholder="Profession" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input value={data.membership_type} onChange={onChange('membership_type')} placeholder="Type d'adhésion" />
              <Input type="number" value={data.amount} onChange={onChange('amount')} placeholder="Montant" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => router.back()}>Annuler</Button>
              <Button onClick={onSave} disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


