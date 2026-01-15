"use client";

import Link from "next/link";
import { Header } from "@/components/layout/header";
import { ArrowLeft, Shield, Eye, Lock, Database, UserCheck, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PrivacyPage() {
    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <Header showHeader={true} />
            <main className="flex-1 pt-20 pb-12">
                <div className="container mx-auto px-4 md:px-6 max-w-4xl">
                    <Button asChild variant="ghost" className="mb-6">
                        <Link href="/">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Retour à l'accueil
                        </Link>
                    </Button>

                    <div className="space-y-8">
                        <div className="text-center space-y-4">
                            <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                                <Shield className="h-10 w-10 text-primary" />
                            </div>
                            <h1 className="text-4xl font-bold text-foreground">Politique de Confidentialité</h1>
                            <p className="text-muted-foreground">
                                Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </p>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Eye className="h-5 w-5 text-primary" />
                                    Introduction
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p>
                                    Graines d'Avenir (ci-après "nous", "notre" ou "l'Association") s'engage à protéger la vie privée
                                    et les données personnelles de ses membres, visiteurs et utilisateurs de son site web. Cette politique
                                    de confidentialité décrit comment nous collectons, utilisons, stockons et protégeons vos informations
                                    personnelles conformément aux lois applicables en matière de protection des données.
                                </p>
                                <p>
                                    En utilisant notre site web ou en devenant membre de notre association, vous acceptez les pratiques
                                    décrites dans cette politique de confidentialité.
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Database className="h-5 w-5 text-primary" />
                                    Données Collectées
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <h3 className="font-semibold text-lg">1. Informations d'Identité</h3>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Nom et prénom</li>
                                    <li>Date de naissance</li>
                                    <li>Sexe</li>
                                    <li>Nationalité</li>
                                    <li>Photo professionnelle</li>
                                    <li>Pièce d'identité (carte nationale, passeport, permis de conduire)</li>
                                </ul>

                                <h3 className="font-semibold text-lg mt-6">2. Coordonnées</h3>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Adresse postale complète</li>
                                    <li>Numéro de téléphone</li>
                                    <li>Adresse e-mail</li>
                                    <li>Profession</li>
                                </ul>

                                <h3 className="font-semibold text-lg mt-6">3. Informations d'Adhésion</h3>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Type d'adhésion (actif, sympathisant, bienfaiteur)</li>
                                    <li>Date d'adhésion</li>
                                    <li>Statut de membre</li>
                                </ul>

                                <h3 className="font-semibold text-lg mt-6">4. Données de Navigation</h3>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Adresse IP</li>
                                    <li>Type de navigateur</li>
                                    <li>Pages visitées</li>
                                    <li>Durée de visite</li>
                                    <li>Cookies techniques</li>
                                </ul>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <UserCheck className="h-5 w-5 text-primary" />
                                    Utilisation des Données
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p>Nous utilisons vos données personnelles pour les finalités suivantes :</p>

                                <h3 className="font-semibold text-lg">1. Gestion des Adhésions</h3>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Traitement et validation de votre demande d'adhésion</li>
                                    <li>Création et gestion de votre compte membre</li>
                                    <li>Émission de votre carte de membre</li>
                                    <li>Renouvellement de votre adhésion</li>
                                </ul>

                                <h3 className="font-semibold text-lg mt-6">2. Communication</h3>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Envoi d'informations sur nos activités et événements</li>
                                    <li>Newsletters et bulletins d'information</li>
                                    <li>Réponses à vos demandes et questions</li>
                                    <li>Notifications importantes concernant l'association</li>
                                </ul>

                                <h3 className="font-semibold text-lg mt-6">3. Obligations Légales</h3>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Respect des obligations comptables et fiscales</li>
                                    <li>Tenue des registres obligatoires</li>
                                    <li>Conformité avec les lois applicables</li>
                                </ul>

                                <h3 className="font-semibold text-lg mt-6">4. Amélioration des Services</h3>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Analyse statistique anonymisée</li>
                                    <li>Amélioration de l'expérience utilisateur</li>
                                    <li>Développement de nouveaux services</li>
                                </ul>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Lock className="h-5 w-5 text-primary" />
                                    Protection et Sécurité
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p>
                                    Nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour protéger
                                    vos données personnelles contre tout accès non autorisé, modification, divulgation ou destruction :
                                </p>

                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>Chiffrement des données sensibles (SSL/TLS)</li>
                                    <li>Accès restreint aux données personnelles (principe du moindre privilège)</li>
                                    <li>Authentification sécurisée pour les administrateurs</li>
                                    <li>Sauvegardes régulières et sécurisées</li>
                                    <li>Surveillance et détection des incidents de sécurité</li>
                                    <li>Formation du personnel sur la protection des données</li>
                                </ul>

                                <p className="mt-4">
                                    Malgré ces mesures, aucune transmission de données sur Internet n'est totalement sécurisée.
                                    Nous ne pouvons garantir la sécurité absolue des informations transmises via notre site web.
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Partage des Données</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p>
                                    Nous ne vendons, ne louons ni ne partageons vos données personnelles avec des tiers à des fins
                                    commerciales. Vos données peuvent être partagées uniquement dans les cas suivants :
                                </p>

                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li><strong>Prestataires de services :</strong> Hébergement web, services de messagerie (sous contrat de confidentialité strict)</li>
                                    <li><strong>Obligations légales :</strong> Autorités compétentes en cas de demande légale</li>
                                    <li><strong>Partenaires autorisés :</strong> Uniquement avec votre consentement explicite</li>
                                </ul>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Conservation des Données</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p>Nous conservons vos données personnelles pendant les durées suivantes :</p>

                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li><strong>Membres actifs :</strong> Pendant toute la durée de votre adhésion</li>
                                    <li><strong>Anciens membres :</strong> 3 ans après la fin de l'adhésion (obligations comptables)</li>
                                    <li><strong>Données comptables :</strong> 10 ans (conformément aux obligations légales)</li>
                                    <li><strong>Demandes non abouties :</strong> 1 an maximum</li>
                                    <li><strong>Données de navigation :</strong> 13 mois maximum</li>
                                </ul>

                                <p className="mt-4">
                                    À l'expiration de ces délais, vos données sont supprimées ou anonymisées de manière irréversible.
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Vos Droits</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p>Conformément aux lois applicables, vous disposez des droits suivants :</p>

                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li><strong>Droit d'accès :</strong> Obtenir une copie de vos données personnelles</li>
                                    <li><strong>Droit de rectification :</strong> Corriger vos données inexactes ou incomplètes</li>
                                    <li><strong>Droit à l'effacement :</strong> Demander la suppression de vos données (sous conditions)</li>
                                    <li><strong>Droit à la limitation :</strong> Limiter le traitement de vos données</li>
                                    <li><strong>Droit à la portabilité :</strong> Recevoir vos données dans un format structuré</li>
                                    <li><strong>Droit d'opposition :</strong> Vous opposer au traitement de vos données</li>
                                    <li><strong>Droit de retrait du consentement :</strong> Retirer votre consentement à tout moment</li>
                                </ul>

                                <p className="mt-4">
                                    Pour exercer ces droits, contactez-nous à l'adresse : <strong>contact@grainesavenir.org</strong>
                                </p>
                                <p>
                                    Nous nous engageons à répondre à votre demande dans un délai d'un mois maximum.
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Cookies</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p>
                                    Notre site web utilise des cookies pour améliorer votre expérience de navigation. Les cookies
                                    sont de petits fichiers texte stockés sur votre appareil.
                                </p>

                                <h3 className="font-semibold text-lg mt-4">Types de cookies utilisés :</h3>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li><strong>Cookies essentiels :</strong> Nécessaires au fonctionnement du site</li>
                                    <li><strong>Cookies de performance :</strong> Analyse de l'utilisation du site (anonymisés)</li>
                                    <li><strong>Cookies de préférence :</strong> Mémorisation de vos choix</li>
                                </ul>

                                <p className="mt-4">
                                    Vous pouvez gérer ou désactiver les cookies via les paramètres de votre navigateur.
                                    Notez que cela peut affecter certaines fonctionnalités du site.
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Modifications de la Politique</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p>
                                    Nous nous réservons le droit de modifier cette politique de confidentialité à tout moment.
                                    Toute modification sera publiée sur cette page avec une date de mise à jour actualisée.
                                </p>
                                <p>
                                    Nous vous encourageons à consulter régulièrement cette page pour rester informé de nos
                                    pratiques en matière de protection des données.
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Mail className="h-5 w-5 text-primary" />
                                    Contact
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p>
                                    Pour toute question concernant cette politique de confidentialité ou pour exercer vos droits,
                                    vous pouvez nous contacter :
                                </p>

                                <div className="bg-muted p-4 rounded-lg space-y-2">
                                    <p><strong>Graines d'Avenir</strong></p>
                                    <p>Email : contact@grainesavenir.org</p>
                                    <p>Téléphone : +221 XX XXX XX XX</p>
                                    <p>Adresse : [Adresse complète de l'association]</p>
                                </div>

                                <p className="mt-4">
                                    Si vous estimez que vos droits ne sont pas respectés, vous avez également le droit de déposer
                                    une plainte auprès de l'autorité de protection des données compétente.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>

            <footer className="bg-transparent border-t mt-12">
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
