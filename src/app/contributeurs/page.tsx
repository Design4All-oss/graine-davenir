import Link from "next/link";
import { Header } from "@/components/layout/header";
import { DynamicContributionForm } from "@/components/contributeurs/DynamicContributionForm";
import { Ship, Anchor, Globe, ShieldCheck, ArrowRight, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ContributeursPage() {
    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
            <Header showHeader={true} />

            <main className="flex-1">
                {/* Hero Section - Apple Style */}
                <section className="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
                    <div className="container px-4 mx-auto relative z-10 text-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                            <Ship className="h-4 w-4" />
                            <span>Projet : Le Bateau du Peuple</span>
                        </div>
                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
                            Naviguons ensemble vers l'avenir.
                        </h1>
                        <p className="max-w-2xl mx-auto text-xl md:text-2xl text-muted-foreground mb-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                            Votre contribution permet l'acquisition d'un navire dédié au service du peuple. Une initiative concrète, transparente et solidaire.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
                            <Button size="lg" className="rounded-full px-8 text-lg h-14 group" asChild>
                                <Link href="#form">
                                    Contribuer maintenant
                                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </Button>
                            <Button variant="outline" size="lg" className="rounded-full px-8 text-lg h-14" asChild>
                                <Link href="#project">En savoir plus</Link>
                            </Button>
                        </div>
                    </div>

                    {/* Background Decorative Elements */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-5xl -z-0 opacity-20 pointer-events-none">
                        <div className="absolute top-0 left-0 w-72 h-72 bg-primary rounded-full blur-[128px] animate-pulse" />
                        <div className="absolute bottom-0 right-0 w-72 h-72 bg-blue-500 rounded-full blur-[128px] animate-pulse delay-700" />
                    </div>
                </section>

                {/* Project Details Section - Google/Modern Style */}
                <section id="project" className="py-24 bg-muted/30">
                    <div className="container px-4 mx-auto">
                        <div className="grid md:grid-cols-2 gap-16 items-center">
                            <div className="space-y-8">
                                <h2 className="text-4xl font-bold tracking-tight">Le Projet "Bateau du Peuple"</h2>
                                <p className="text-lg text-muted-foreground leading-relaxed">
                                    L'acquisition de ce navire n'est pas seulement un achat matériel, c'est l'affirmation d'une souveraineté partagée. Ce bateau servira de lien, de ressource et d'outil pour des missions d'intérêt général.
                                </p>

                                <div className="space-y-6">
                                    <div className="flex gap-4">
                                        <div className="flex-shrink-0 h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                            <Anchor className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-semibold mb-1">Impact Concret</h4>
                                            <p className="text-muted-foreground">Une logistique maritime facilitée pour le développement local et solidaire.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="flex-shrink-0 h-12 w-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                            <Globe className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-semibold mb-1">Ressources Partagées</h4>
                                            <p className="text-muted-foreground">Un bien commun accessible aux initiatives de développement communautaire.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="flex-shrink-0 h-12 w-12 rounded-2xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
                                            <ShieldCheck className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-semibold mb-1">Transparence Totale</h4>
                                            <p className="text-muted-foreground">Chaque franc investi est traçable et dédié exclusivement à l'acquisition du navire.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="relative aspect-square md:aspect-video rounded-3xl overflow-hidden shadow-2xl ring-1 ring-border">
                                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-black/40 z-10" />
                                <div className="absolute inset-0 bg-muted flex items-center justify-center overflow-hidden">
                                    <Ship className="h-48 w-48 text-primary/10 animate-pulse" />
                                    <div className="absolute bottom-8 left-8 right-8 p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 text-white z-20">
                                        <p className="text-sm font-bold uppercase tracking-widest opacity-70 mb-1">Objectif Actuel</p>
                                        <p className="text-2xl font-bold italic">Acquisition & Armement Naval</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Contribution Impact Section */}
                <section className="py-24 border-y">
                    <div className="container px-4 mx-auto text-center">
                        <HeartHandshake className="h-16 w-16 text-primary mx-auto mb-8 animate-bounce" />
                        <h2 className="text-4xl font-bold mb-12">Chaque geste compte.</h2>
                        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-8">
                            {[
                                { amount: "10 000 FCFA", label: "Contribution Solidaire", desc: "Soutenez les frais logistiques de base." },
                                { amount: "50 000 FCFA", label: "Donateur Actif", desc: "Aidez directement au financement des pièces du navire." },
                                { amount: "100 000 FCFA+", label: "Membre Bâtisseur", desc: "Un impact majeur sur l'acquisition finale." },
                            ].map((item, i) => (
                                <div key={i} className="p-8 rounded-3xl bg-card border shadow-sm hover:shadow-md transition-shadow">
                                    <p className="text-3xl font-bold text-primary mb-2 line-through opacity-20 decoration-red-500/0">{item.amount}</p>
                                    <p className="text-2xl font-bold mb-4">{item.amount}</p>
                                    <h4 className="text-lg font-semibold mb-2">{item.label}</h4>
                                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Form Section */}
                <section id="form" className="py-24">
                    <div className="container px-4 mx-auto">
                        <div className="max-w-4xl mx-auto text-center mb-16">
                            <h2 className="text-4xl font-bold mb-4">Remplir la fiche de contribution</h2>
                            <p className="text-xl text-muted-foreground">
                                Vos données sont sécurisées et traitées selon notre politique de confidentialité.
                            </p>
                        </div>
                        <DynamicContributionForm />
                    </div>
                </section>
            </main>

            <footer className="bg-muted/30 border-t py-12">
                <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex flex-col gap-2 items-center md:items-start">
                        <h3 className="text-xl font-bold">Graine d'Avenir</h3>
                        <p className="text-sm text-muted-foreground">Construisons ensemble un avenir durable.</p>
                    </div>
                    <div className="flex gap-8 text-sm font-medium">
                        <Link href="/privacy" className="hover:text-primary transition-colors">Confidentialité</Link>
                        <Link href="/terms" className="hover:text-primary transition-colors">Mentions Légales</Link>
                        <Link href="/contact" className="hover:text-primary transition-colors">Contact</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
