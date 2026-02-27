
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LifeBuoy, Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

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

        <nav className="hidden md:flex items-center gap-6 absolute left-1/2 transform -translate-x-1/2 bg-background/80 backdrop-blur-md border shadow-sm rounded-full px-8 py-3">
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
            Étapes
          </Link>
          <Link
            href={pathname === "/" ? "#form" : "/#form"}
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors hover:font-semibold"
          >
            Formulaire
          </Link>
          <Link
            href="/contributeurs"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary hover:font-semibold",
              pathname === "/contributeurs" ? "text-primary font-semibold" : "text-muted-foreground"
            )}
          >
            Contributions
          </Link>
          <Link
            href={pathname === "/" ? "#mission" : "/#mission"}
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors hover:font-semibold"
          >
            Mission
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {/* Assistance button - Desktop only */}
          <Button asChild size="sm" className="hidden md:flex bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-md">
            <Link href="/assistance">
              <LifeBuoy className="h-4 w-4 mr-2" />
              <span>Assistance</span>
            </Link>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden rounded-full bg-background/50 backdrop-blur-sm border">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85%] sm:w-[400px] border-l bg-background/80 backdrop-blur-xl p-0">
              <div className="flex flex-col h-full bg-gradient-to-b from-transparent via-primary/5 to-transparent">
                <SheetHeader className="p-5 border-b bg-background/20">
                  <SheetTitle className="text-left flex items-center gap-3">
                    <Image src="/logo.png" alt="Logo" width={24} height={24} />
                    <span className="font-bold text-lg tracking-tight">Graines d'Avenir</span>
                  </SheetTitle>
                </SheetHeader>

                <nav className="flex flex-col py-8 px-8 gap-2 overflow-y-auto">
                  {[
                    { name: "Notre Ambition", href: pathname === "/" ? "#ambition" : "/#ambition" },
                    { name: "Étapes", href: pathname === "/" ? "#steps" : "/#steps" },
                    { name: "Formulaire", href: pathname === "/" ? "#form" : "/#form" },
                    { name: "Contributions", href: "/contributeurs", active: pathname === "/contributeurs" },
                    { name: "Mission", href: pathname === "/" ? "#mission" : "/#mission" }
                  ].map((item) => (
                    <SheetClose asChild key={item.name}>
                      <Link
                        href={item.href}
                        className={cn(
                          "py-3 text-base font-medium border-b border-white/10 transition-all hover:pl-2 hover:text-primary active:scale-95",
                          item.active ? "text-primary font-bold" : "text-foreground/80"
                        )}
                      >
                        {item.name}
                      </Link>
                    </SheetClose>
                  ))}

                  <div className="mt-8">
                    <SheetClose asChild>
                      <Link
                        href="/assistance"
                        className="flex items-center justify-center gap-2 p-4 rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 active:scale-95 transition-all"
                      >
                        <span className="font-bold text-sm">Besoin d'aide ?</span>
                        <LifeBuoy className="h-5 w-5" />
                      </Link>
                    </SheetClose>
                  </div>
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
