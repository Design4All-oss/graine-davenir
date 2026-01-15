"use client";

import { useState, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getAvatarUrl, getAvatarUrlSync } from '@/lib/storage-utils';
import { cn } from '@/lib/utils';

interface SmartAvatarProps {
  professional_photo_url?: string | null;
  email: string;
  name: string;
  className?: string;
  fallbackClassName?: string;
}

/**
 * Smart Avatar component that handles async loading of professional photos
 * from Supabase storage with proper fallback to initials or generated avatars
 */
export function SmartAvatar({
  professional_photo_url,
  email,
  name,
  className,
  fallbackClassName
}: SmartAvatarProps) {
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Generate initials from name
  const getInitials = (fullName: string): string => {
    const parts = fullName.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
    }
    return fullName.charAt(0).toUpperCase();
  };

  // Load avatar URL
  useEffect(() => {
    let isMounted = true;

    const loadAvatarUrl = async () => {
      try {
        setIsLoading(true);
        setHasError(false);
        
        const url = await getAvatarUrl(professional_photo_url, email);
        
        if (isMounted) {
          setAvatarUrl(url);
        }
      } catch (error) {
        console.error('SmartAvatar: Error loading avatar URL:', error);
        if (isMounted) {
          setHasError(true);
          // Fallback to generated avatar
          setAvatarUrl(getAvatarUrlSync(null, email));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadAvatarUrl();

    return () => {
      isMounted = false;
    };
  }, [professional_photo_url, email]);

  // Handle image load error
  const handleImageError = () => {
    console.log('SmartAvatar: Image failed to load, showing initials');
    setHasError(true);
  };

  // Handle image load success
  const handleImageLoad = () => {
    setHasError(false);
  };

  return (
    <Avatar className={cn(className)}>
      {!isLoading && !hasError && avatarUrl && (
        <AvatarImage
          src={avatarUrl}
          alt={name}
          onError={handleImageError}
          onLoad={handleImageLoad}
        />
      )}
      <AvatarFallback className={cn(fallbackClassName)}>
        {isLoading ? (
          <div className="animate-pulse bg-muted rounded-full w-full h-full flex items-center justify-center">
            <div className="w-4 h-4 bg-muted-foreground/20 rounded-full" />
          </div>
        ) : (
          getInitials(name)
        )}
      </AvatarFallback>
    </Avatar>
  );
}

/**
 * Hook for getting avatar URL asynchronously
 * @param professional_photo_url - Professional photo path from database
 * @param email - User email for fallback avatar generation
 * @returns Object with avatarUrl, isLoading, and error states
 */
export function useAvatarUrl(
  professional_photo_url: string | null | undefined,
  email: string
) {
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadUrl = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const url = await getAvatarUrl(professional_photo_url, email);
        
        if (isMounted) {
          setAvatarUrl(url);
        }
      } catch (err) {
        console.error('useAvatarUrl: Error loading avatar URL:', err);
        if (isMounted) {
          setError(err instanceof Error ? err : new Error('Unknown error'));
          // Fallback URL
          setAvatarUrl(getAvatarUrlSync(null, email));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadUrl();

    return () => {
      isMounted = false;
    };
  }, [professional_photo_url, email]);

  return { avatarUrl, isLoading, error };
}