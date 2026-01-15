"use client";

import { memo } from 'react';
import { cn } from '@/lib/utils';

interface AdminLoadingSpinnerProps {
  variant?: 'page' | 'card' | 'inline';
  text?: string;
  className?: string;
}

export const AdminLoadingSpinner = memo(function AdminLoadingSpinner({
  variant = 'page',
  text = 'Chargement...',
  className
}: AdminLoadingSpinnerProps) {
  const isPage = variant === 'page';

  return (
    <div className={cn(
      "flex flex-col items-center justify-center gap-6",
      isPage ? "min-h-[60vh] w-full" : "w-full py-8",
      className
    )}>
      <div className="relative flex items-center justify-center">
        {/* Anneau élégant - Très fin et discret */}
        <div className={cn(
          "rounded-full border-t-2 border-primary/80 border-r-transparent border-b-transparent border-l-transparent animate-minimal-spin",
          variant === 'page' ? "h-16 w-16" : "h-10 w-10"
        )}
          style={{
            borderWidth: '2px'
          }}
        />

        {/* Anneau de fond statique pour la structure */}
        <div className={cn(
          "absolute rounded-full border border-primary/5",
          variant === 'page' ? "h-16 w-16" : "h-10 w-10"
        )} />

        {/* Point central pulsing */}
        <div className={cn(
          "absolute rounded-full bg-primary/20 animate-minimal-pulse",
          variant === 'page' ? "h-3 w-3" : "h-2 w-2"
        )}
        />
      </div>

      {text && (
        <div className="flex flex-col items-center gap-2">
          <p className={cn(
            "text-foreground/80 font-medium tracking-[0.1em] text-sm",
            variant === 'inline' && "text-xs"
          )}>
            {text}
          </p>
          {isPage && (
            <div className="h-[1px] w-8 bg-primary/20 rounded-full overflow-hidden">
              <div className="h-full bg-primary/60 w-full animate-minimal-progress" />
            </div>
          )}
        </div>
      )}
    </div>
  );
});

// Composants spécialisés pour différents contextes
export const AdminPageLoading = memo(function AdminPageLoading({
  text = "Chargement en cours",
  className
}: { text?: string; className?: string }) {
  return (
    <AdminLoadingSpinner
      variant="page"
      text={text}
      className={className}
    />
  );
});

export const AdminCardLoading = memo(function AdminCardLoading({
  text = "Chargement...",
  className
}: { text?: string; className?: string }) {
  return (
    <AdminLoadingSpinner
      variant="card"
      text={text}
      className={className}
    />
  );
});

export const AdminInlineLoading = memo(function AdminInlineLoading({
  text = "Chargement...",
  className
}: { text?: string; className?: string }) {
  return (
    <AdminLoadingSpinner
      variant="inline"
      text={text}
      className={className}
    />
  );
});
