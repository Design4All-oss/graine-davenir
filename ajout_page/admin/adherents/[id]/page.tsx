"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Submission {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address?: string;
  profession?: string;
  nationality?: string;
  membership_type: string;
  amount: number;
  status: string;
  professional_photo_url?: string;
  payment_proof_file_url?: string;
  id_document_url?: string;
  created_at: string;
}

export default function MemberProfilePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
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
        setData(json.submission);
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">Membre introuvable.</p>
        <Button className="mt-4" onClick={() => router.back()}>Retour</Button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="max-w-5xl mx-auto grid gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{data.first_name} {data.last_name}</h1>
            <p className="text-muted-foreground">Adhérent</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge>{data.status}</Badge>
            <Button variant="outline" onClick={() => router.push(`/admin/adherents/${data.id}/edit`)}>Modifier</Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informations personnelles</CardTitle>
            <CardDescription>Détails fournis lors de l'adhésion</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="text-sm text-muted-foreground">Email</div>
              <div className="font-medium">{data.email}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Téléphone</div>
              <div className="font-medium">{data.phone}</div>
            </div>
            {data.address && (
              <div className="sm:col-span-2">
                <div className="text-sm text-muted-foreground">Adresse</div>
                <div className="font-medium">{data.address}</div>
              </div>
            )}
            {data.profession && (
              <div>
                <div className="text-sm text-muted-foreground">Profession</div>
                <div className="font-medium">{data.profession}</div>
              </div>
            )}
            {data.nationality && (
              <div>
                <div className="text-sm text-muted-foreground">Nationalité</div>
                <div className="font-medium">{data.nationality}</div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Adhésion</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="text-sm text-muted-foreground">Type</div>
              <div className="font-medium">{data.membership_type}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Montant</div>
              <div className="font-medium">{data.amount.toLocaleString()} FCFA</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Inscription</div>
              <div className="font-medium">{new Date(data.created_at).toLocaleDateString('fr-FR')}</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


