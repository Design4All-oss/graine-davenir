import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export function HeroSection() {
    return (
        <section className="relative w-full pt-24 pb-12 md:pt-32 md:pb-20">
            <div className="absolute inset-0 -z-10 h-full w-full bg-card bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
            <div className="container mx-auto px-4 md:px-6 z-10 relative flex flex-col items-center justify-center">
                <div className="flex flex-col items-center justify-center gap-6 text-center">
                    <div className="space-y-6">
                        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl font-headline text-foreground">
                            Planifions l'avenir, ensemble !
                        </h1>
                        <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">
                            Graines d'avenir est une communauté créée pour faciliter le développement de ses membres à travers des actions sociales et solidaires.
                        </p>
                    </div>
                    <div className="flex flex-row items-center justify-center gap-4">
                        <Button asChild size="default" className="rounded-full sm:size-lg">
                            <Link href="#adhesion-form">Devenir Membre</Link>
                        </Button>
                        <div className="flex items-center justify-center gap-2 sm:gap-3">
                            <div className="flex -space-x-2 overflow-hidden">
                                <Image className="inline-block h-8 w-8 sm:h-10 sm:w-10 rounded-full ring-2 ring-background" src="https://i.pravatar.cc/40?u=a" alt="Membre 1" width={40} height={40} priority />
                                <Image className="inline-block h-8 w-8 sm:h-10 sm:w-10 rounded-full ring-2 ring-background" src="https://i.pravatar.cc/40?u=b" alt="Membre 2" width={40} height={40} priority />
                                <Image className="inline-block h-8 w-8 sm:h-10 sm:w-10 rounded-full ring-2 ring-background" src="https://i.pravatar.cc/40?u=c" alt="Membre 3" width={40} height={40} priority />
                            </div>
                            <div className="text-left">
                                <p className="font-bold text-base sm:text-lg text-foreground">230+</p>
                                <p className="text-xs sm:text-sm text-muted-foreground -mt-1">Membres</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
