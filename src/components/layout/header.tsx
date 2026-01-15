
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LifeBuoy } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Image from "next/image";

export function Header({ showHeader = true }: { showHeader?: boolean }) {
  const pathname = usePathname();

  if (!showHeader) {
    return null;
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-20 bg-transparent py-4">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6 relative">
        <Link href="/" className="flex items-center gap-2 bg-background/50 backdrop-blur-sm rounded-full px-4 py-2 border border-transparent hover:border-border transition-colors">
          <Image src="/logo.png" alt="Graines d'Avenir Logo" width={28} height={28} className="sm:h-8 sm:w-8" />
          <span className="text-lg sm:text-xl font-bold text-foreground">Graines d'Avenir</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 absolute left-1/2 transform -translate-x-1/2 bg-background/80 backdrop-blur-md border shadow-sm rounded-full px-8 py-3">
          <Link
            href={pathname === "/" ? "#ambition" : "/#ambition"}
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors hover:font-semibold"
          >
            Notre Ambition
          </Link>
          <Link
            href={pathname === "/" ? "#steps" : "/#steps"}
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors hover:font-semibold"
          >
            Étapes pour joindre
          </Link>
          <Link
            href={pathname === "/" ? "#form" : "/#form"}
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors hover:font-semibold"
          >
            Formulaire
          </Link>
          <Link
            href={pathname === "/" ? "#mission" : "/#mission"}
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors hover:font-semibold"
          >
            Pourquoi joindre
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-4">
          <Button asChild size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-md">
            <Link href="/assistance">
              <LifeBuoy className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Assistance</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
