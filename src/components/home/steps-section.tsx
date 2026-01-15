import Image from "next/image";
import { FileText, HandCoins, PartyPopper } from 'lucide-react';

export function StepsSection() {
    return (
        <section className="flex items-center justify-center py-12 w-full">
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex flex-col gap-8 md:gap-12 items-center">
                    <div className="w-full">
                        <Image
                            src="/community-image.jpg"
                            alt="Membres de la communauté travaillant ensemble"
                            width={800}
                            height={400}
                            className="rounded-xl mx-auto aspect-[2/1] object-cover"
                            data-ai-hint="community garden"
                        />
                    </div>
                    <div className="space-y-8 w-full max-w-4xl">
                        <div className="flex flex-col items-center justify-center space-y-4 text-center">
                            <div className="space-y-2">
                                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl text-foreground font-headline">Rejoignez-nous en 3 étapes</h2>
                            </div>
                        </div>
                        <div className="relative grid gap-10 grid-cols-3">
                            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -translate-y-1/2" aria-hidden="true"></div>
                            <div className="relative flex flex-col items-center text-center">
                                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold border-4 border-background z-10">1</div>
                                <FileText className="w-10 h-10 text-primary mt-4 mb-2" />
                                <h3 className="text-base font-bold">Remplissez le formulaire</h3>
                                <p className="text-muted-foreground text-xs mt-1">Simple et rapide.</p>
                            </div>
                            <div className="relative flex flex-col items-center text-center">
                                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold border-4 border-background z-10">2</div>
                                <HandCoins className="w-10 h-10 text-primary mt-4 mb-2" />
                                <h3 className="text-base font-bold">Contribution</h3>
                                <p className="text-muted-foreground text-xs mt-1">Validez votre adhésion.</p>
                            </div>
                            <div className="relative flex flex-col items-center text-center">
                                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold border-4 border-background z-10">3</div>
                                <PartyPopper className="w-10 h-10 text-primary mt-4 mb-2" />
                                <h3 className="text-base font-bold">Bienvenue !</h3>
                                <p className="text-muted-foreground text-xs mt-1">Vous faites partie de l'aventure.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
