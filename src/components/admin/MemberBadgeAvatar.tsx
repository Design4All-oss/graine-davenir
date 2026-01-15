"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { User } from "lucide-react";

// Cache pour éviter les requêtes répétées
const avatarCache = new Map<string, { url: string; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

interface MemberBadgeAvatarProps {
  firstName: string;
  lastName: string;
  professionalPhotoUrl?: string;
  size?: "sm" | "md" | "lg";
}

export function MemberBadgeAvatar({
  firstName,
  lastName,
  professionalPhotoUrl,
  size = "md"
}: MemberBadgeAvatarProps) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Déterminer la taille de l'avatar
  const sizeClasses = {
    sm: "h-16 w-16",
    md: "h-20 w-20",
    lg: "h-32 w-32"
  }[size];

  // Générer les initiales à partir du nom
  const getInitials = (firstName: string, lastName: string): string => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  // Récupérer l'URL de la photo professionnelle
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    const loadPhotoUrl = async () => {
      if (!professionalPhotoUrl) {
        setPhotoUrl(null);
        return;
      }

      // Vérifier le cache d'abord
      const cached = avatarCache.get(professionalPhotoUrl);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        setPhotoUrl(cached.url);
        return;
      }

      setIsLoading(true);

      try {
        // Appeler l'API pour obtenir l'URL appropriée
        const response = await fetch('/api/admin/storage-url', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ filePath: professionalPhotoUrl }),
          signal
        });

        if (response.ok) {
          const data = await response.json();
          if (!signal.aborted) {
            setPhotoUrl(data.url);
            // Mettre en cache le résultat
            avatarCache.set(professionalPhotoUrl, { url: data.url, timestamp: Date.now() });
          }
        } else {
          console.warn(`[Avatar] Failed to load: ${professionalPhotoUrl} (${response.status})`);
          if (!signal.aborted) setPhotoUrl(null);
        }
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error("Avatar fetch error:", error);
          setPhotoUrl(null);
        }
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    };

    loadPhotoUrl();

    return () => controller.abort();
  }, [professionalPhotoUrl]);

  // Si on est en train de charger, on affiche un spinner
  if (isLoading) {
    return (
      <div className={`${sizeClasses} rounded-lg bg-muted animate-pulse flex items-center justify-center`}>
        <div className="w-6 h-6 rounded-full bg-gray-300"></div>
      </div>
    );
  }

  return (
    <div className={`${sizeClasses} rounded-lg overflow-hidden bg-muted flex items-center justify-center relative`}>
      {photoUrl ? (
        <img
          src={photoUrl}
          alt={`Photo de ${firstName} ${lastName}`}
          className="w-full h-full object-cover"
          onError={() => setPhotoUrl(null)}
        />
      ) : (
        <div className="flex items-center justify-center w-full h-full bg-primary/10 text-primary">
          <span className="font-medium text-lg">{getInitials(firstName, lastName)}</span>
        </div>
      )}
    </div>
  );
}