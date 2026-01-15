import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Leaf, ShieldCheck } from 'lucide-react';

export function MissionSection() {
    return (
        <section id="mission" className="w-full py-12 md:py-20 lg:py-24 bg-card">
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm text-secondary-foreground">Pourquoi nous rejoindre ?</div>
                        <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-foreground font-headline">Faites partie de la solution</h2>
                        <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
                            En devenant membre, vous accédez à une plateforme d'entraide, participez à des projets concrets et donnez vie à vos idées pour un monde meilleur.
                        </p>
                    </div>
                </div>
                <div className="mx-auto grid max-w-5xl items-stretch gap-8 sm:grid-cols-2 md:grid-cols-3 mt-12">
                    <Card className="bg-background shadow-lg rounded-xl h-full flex flex-col hover:-translate-y-2 transition-transform duration-300 w-full">
                        <CardHeader>
                            <div className="flex items-start gap-4">
                                <div className="bg-primary/10 p-3 rounded-full">
                                    <Users className="w-6 h-6 text-primary" />
                                </div>
                                <CardTitle className="text-lg font-bold mt-1">Une Communauté Forte</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col flex-1 pt-0">
                            <p className="text-sm text-muted-foreground flex-1">Échangez avec des personnes qui partagent vos valeurs et collaborez sur des projets qui ont du sens.</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-background shadow-lg rounded-xl h-full flex flex-col hover:-translate-y-2 transition-transform duration-300 w-full">
                        <CardHeader>
                            <div className="flex items-start gap-4">
                                <div className="bg-primary/10 p-3 rounded-full">
                                    <Leaf className="w-6 h-6 text-primary" />
                                </div>
                                <CardTitle className="text-lg font-bold mt-1">Un Impact Concret</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col flex-1 pt-0">
                            <p className="text-sm text-muted-foreground flex-1">Participez à des ateliers, des événements et des actions locales pour un impact direct sur notre environnement.</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-background shadow-lg rounded-xl h-full flex flex-col hover:-translate-y-2 transition-transform duration-300 w-full">
                        <CardHeader>
                            <div className="flex items-start gap-4">
                                <div className="bg-primary/10 p-3 rounded-full">
                                    <ShieldCheck className="w-6 h-6 text-primary" />
                                </div>
                                <CardTitle className="text-lg font-bold mt-1">Un Cadre Bienveillant</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col flex-1 pt-0">
                            <p className="text-sm text-muted-foreground flex-1">Notre association est un espace sûr et transparent où chaque membre peut s'épanouir et contribuer.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>
    );
}
