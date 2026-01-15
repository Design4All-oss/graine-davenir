
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { HeroSection } from "@/components/home/hero-section";
import { StepsSection } from "@/components/home/steps-section";
import { MissionSection } from "@/components/home/mission-section";
import { DynamicAdhesionForm as AdhesionForm } from "@/components/home/DynamicAdhesionForm";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header showHeader={true} />
      <main className="flex-1 flex flex-col items-center justify-center w-full">
        <div id="ambition" className="w-full">
          <HeroSection />
        </div>
        <div id="steps" className="w-full">
          <StepsSection />
        </div>
        <div id="form" className="w-full">
          <AdhesionForm />
        </div>
        <div id="mission" className="w-full">
          <MissionSection />
        </div>
      </main>
      <footer className="bg-transparent border-t">
        <div className="container mx-auto flex flex-col items-center justify-center gap-2 py-6 px-4 md:px-6">
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Link href="/privacy" className="hover:text-primary transition-colors">
              Politique de confidentialité
            </Link>
            <span>•</span>
            <Link href="/terms" className="hover:text-primary transition-colors">
              Conditions d'utilisation
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Graines d'Avenir. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}

























