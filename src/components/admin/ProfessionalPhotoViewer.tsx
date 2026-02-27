"use client";

import { useState, useCallback, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Eye, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ProfessionalPhotoViewerProps {
  firstName: string;
  lastName: string;
  professionalPhotoUrl?: string;
  size?: "sm" | "md" | "lg";
}

// Cache pour éviter les requêtes répétées
const photoUrlCache = new Map<string, { url: string; timestamp: number }>();
const CACHE_DURATION = 50 * 60 * 1000; // 50 minutes (safe margin for 1h signed URLs)

export function ProfessionalPhotoViewer({
  firstName,
  lastName,
  professionalPhotoUrl,
  size = "md"
}: ProfessionalPhotoViewerProps) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const { toast } = useToast();

  // Déterminer la taille de l'avatar
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-12 w-12"
  }[size];

  // Générer les initiales à partir du nom
  const getInitials = useCallback((firstName: string, lastName: string): string => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }, []);

  // Récupérer l'URL de la photo professionnelle
  const fetchPhotoUrl = useCallback(async (photoPath: string) => {
    // Vérifier le cache d'abord
    const cached = photoUrlCache.get(photoPath);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.url;
    }

    try {
      // Appeler l'API pour obtenir l'URL appropriée
      const response = await fetch('/api/admin/storage-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ filePath: photoPath }),
      });

      if (response.ok) {
        const data = await response.json();
        // Mettre en cache le résultat
        photoUrlCache.set(photoPath, { url: data.url, timestamp: Date.now() });
        return data.url;
      } else {
        console.error("Erreur lors de la récupération de l'URL de la photo:", response.status);
        return null;
      }
    } catch (error) {
      console.error("Erreur lors de la récupération de l'URL de la photo:", error);
      return null;
    }
  }, []);

  // Charger l'URL de l'avatar au montage
  useEffect(() => {
    const loadAvatarUrl = async () => {
      if (!professionalPhotoUrl) {
        setAvatarUrl(null);
        return;
      }

      if (professionalPhotoUrl.startsWith('http')) {
        setAvatarUrl(professionalPhotoUrl);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const url = await fetchPhotoUrl(professionalPhotoUrl);
        setAvatarUrl(url);
      } catch (error) {
        console.error("Erreur lors du chargement de l'avatar:", error);
        setAvatarUrl(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadAvatarUrl();
  }, [professionalPhotoUrl, fetchPhotoUrl]);

  // Gérer l'ouverture de l'aperçu
  const handlePreviewOpen = useCallback(async () => {
    // Si pas de photo, ne rien faire
    if (!professionalPhotoUrl) {
      toast({
        title: "Aucune photo",
        description: "Aucune photo professionnelle disponible pour cet utilisateur.",
        variant: "default",
      });
      return;
    }

    // Si l'URL est déjà signée (commence par http), on l'utilise directement
    if (professionalPhotoUrl.startsWith('http')) {
      setPreviewUrl(professionalPhotoUrl);
      setIsPreviewOpen(true);
      return;
    }

    setIsLoading(true);
    try {
      const url = await fetchPhotoUrl(professionalPhotoUrl);

      if (url) {
        setPreviewUrl(url);
        setIsPreviewOpen(true);
      } else {
        throw new Error("Impossible d'obtenir l'URL de la photo");
      }
    } catch (error) {
      console.error("Erreur lors du chargement de la photo:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger la photo professionnelle.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [professionalPhotoUrl, fetchPhotoUrl, toast]);

  // Fermer l'aperçu
  const handleClosePreview = useCallback(() => {
    setIsPreviewOpen(false);
    setPreviewUrl(null);
  }, []);

  return (
    <>
      {/* Avatar cliquable */}
      <div className="relative group">
        <div
          className={`${sizeClasses} rounded-full cursor-pointer overflow-hidden bg-dark-surface flex items-center justify-center relative border border-dark-borderGlass`}
          onClick={handlePreviewOpen}
        >
          {isLoading ? (
            <div className="w-full h-full bg-dark-surface animate-pulse flex items-center justify-center rounded-full">
              <div className="w-4 h-4 rounded-full bg-dark-background"></div>
            </div>
          ) : avatarUrl ? (
            // Utiliser une balise img standard au lieu de next/image pour éviter les problèmes de configuration
            <img
              src={avatarUrl}
              alt={`Photo de ${firstName} ${lastName}`}
              className="w-full h-full object-cover"
              onError={() => setAvatarUrl(null)}
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full bg-dark-primary/20 text-dark-text-primary rounded-full">
              <span className="font-medium">{getInitials(firstName, lastName)}</span>
            </div>
          )}

          {/* Icône d'aperçu au survol */}
          {professionalPhotoUrl && !isLoading && (
            <div
              className="absolute inset-0 bg-dark-primary bg-opacity-70 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                handlePreviewOpen();
              }}
            >
              <Eye className="h-4 w-4 text-white" />
            </div>
          )}
        </div>

        {/* Icône d'aperçu au survol - déplacée dans le conteneur principal */}
      </div>

      {/* Modal d'aperçu */}
      <Dialog open={isPreviewOpen} onOpenChange={(open) => !open && handleClosePreview()}>
        <DialogContent className="max-w-3xl max-h-[90vh] p-0 bg-dark-surface border border-dark-borderGlass backdrop-blur-lg rounded-2xl">
          <DialogHeader className="p-4 border-b border-dark-borderGlass">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-dark-text-primary">
                Photo professionnelle - {firstName} {lastName}
              </DialogTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClosePreview}
                className="h-8 w-8 p-0 text-dark-text-primary hover:bg-dark-surface/50 rounded-full"
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Fermer</span>
              </Button>
            </div>
          </DialogHeader>

          <div className="p-4 flex items-center justify-center min-h-[300px]">
            {isLoading ? (
              <div className="flex items-center justify-center w-full h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-dark-primary"></div>
              </div>
            ) : previewUrl ? (
              <div className="relative w-full flex justify-center">
                {/* Utiliser une balise img standard au lieu de next/image */}
                <img
                  src={previewUrl || ''}
                  alt={`Photo professionnelle de ${firstName} ${lastName}`}
                  className="w-64 h-64 md:w-80 md:h-80 object-cover rounded-full border-4 border-white shadow-none"
                  onError={() => {
                    toast({
                      title: "Erreur",
                      description: "Impossible d'afficher l'image.",
                      variant: "destructive",
                    });
                  }}
                />
              </div>
            ) : (
              <div className="text-center py-12 text-dark-text-secondary">
                <User className="h-12 w-12 mx-auto mb-4 text-dark-text-secondary" />
                <p>Aucune photo disponible</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
