"use client";

import Link from "next/link";
import { Header } from "@/components/layout/header";
import { ArrowLeft, FileText, Scale, AlertCircle, UserX, Gavel, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TermsPage() {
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
                <Scale className="h-10 w-10 text-primary" />
              </div>
              <h1 className="text-4xl font-bold text-foreground">Conditions d'Utilisation</h1>
              <p className="text-muted-foreground">
                Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Préambule
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  Les présentes Conditions Générales d'Utilisation (ci-après "CGU") régissent l'utilisation du site web
                  de l'association Graines d'Avenir (ci-après "le Site") ainsi que les conditions d'adhésion à l'association.
                </p>
                <p>
                  En accédant au Site et/ou en devenant membre de l'association, vous acceptez sans réserve les présentes
                  CGU. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser le Site ni soumettre de demande d'adhésion.
                </p>
                <p className="font-semibold">
                  L'association se réserve le droit de modifier ces CGU à tout moment. Les modifications entreront en vigueur
                  dès leur publication sur le Site.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Article 1 - Mentions Légales</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <h3 className="font-semibold text-lg">Éditeur du Site</h3>
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <p><strong>Nom :</strong> Graines d'Avenir</p>
                  <p><strong>Forme juridique :</strong> Association à but non lucratif</p>
                  <p><strong>Siège social :</strong> [Adresse complète]</p>
                  <p><strong>Email :</strong> contact@grainesavenir.org</p>
                  <p><strong>Téléphone :</strong> +221 XX XXX XX XX</p>
                </div>

                <h3 className="font-semibold text-lg mt-6">Hébergement</h3>
                <p>
                  Le Site est hébergé par [Nom de l'hébergeur], dont le siège social est situé à [Adresse de l'hébergeur].
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Article 2 - Objet du Site</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>Le Site a pour objet de :</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Présenter l'association Graines d'Avenir, ses missions et ses valeurs</li>
                  <li>Permettre aux visiteurs de soumettre une demande d'adhésion en ligne</li>
                  <li>Informer les membres et le public des activités et événements de l'association</li>
                  <li>Faciliter la communication entre l'association et ses membres</li>
                  <li>Promouvoir les actions sociales et solidaires de l'association</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Article 3 - Accès au Site</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  Le Site est accessible gratuitement à tout utilisateur disposant d'un accès à Internet.
                  Tous les coûts afférents à l'accès au Site, que ce soient les frais matériels, logiciels
                  ou d'accès à Internet, sont exclusivement à la charge de l'utilisateur.
                </p>
                <p>
                  L'association met en œuvre tous les moyens raisonnables à sa disposition pour assurer un
                  accès de qualité au Site, mais n'est tenue à aucune obligation d'y parvenir.
                </p>
                <p>
                  L'association se réserve le droit de suspendre, d'interrompre ou de limiter l'accès à tout
                  ou partie du Site, notamment pour des raisons de maintenance, de mise à jour ou pour toute
                  autre raison technique, sans préavis ni indemnité.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Article 4 - Conditions d'Adhésion</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <h3 className="font-semibold text-lg">4.1 Procédure d'Adhésion</h3>
                <p>
                  Pour devenir membre de l'association, le candidat doit :
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Remplir intégralement le formulaire d'adhésion en ligne</li>
                  <li>Fournir tous les documents requis (photo d'identité, pièce d'identité)</li>
                  <li>Accepter le règlement intérieur et la charte éthique de l'association</li>
                  <li>Verser la contribution d'adhésion fixée par l'association</li>
                </ul>

                <h3 className="font-semibold text-lg mt-6">4.2 Types d'Adhésion</h3>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li><strong>Membre Actif :</strong> Participe activement aux activités et peut voter en assemblée générale</li>
                  <li><strong>Membre Sympathisant :</strong> Soutient l'association sans participation active obligatoire</li>
                  <li><strong>Membre Bienfaiteur :</strong> Apporte un soutien financier significatif à l'association</li>
                </ul>

                <h3 className="font-semibold text-lg mt-6">4.3 Validation de l'Adhésion</h3>
                <p>
                  L'adhésion n'est définitive qu'après validation par le bureau de l'association.
                  L'association se réserve le droit de refuser toute demande d'adhésion sans avoir à justifier sa décision.
                </p>

                <h3 className="font-semibold text-lg mt-6">4.4 Contribution d'Adhésion</h3>
                <p>
                  La contribution d'adhésion est fixée à <strong>10 000 Francs CFA minimum</strong>.
                  Cette contribution est unique et non remboursable, sauf en cas de refus de la demande d'adhésion.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Article 5 - Obligations des Membres</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>En devenant membre, vous vous engagez à :</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Respecter les statuts, le règlement intérieur et la charte éthique de l'association</li>
                  <li>Fournir des informations exactes, complètes et à jour lors de votre adhésion</li>
                  <li>Informer l'association de tout changement dans vos coordonnées</li>
                  <li>Participer de bonne foi aux activités de l'association</li>
                  <li>Respecter les autres membres et les valeurs de l'association</li>
                  <li>Ne pas utiliser l'association à des fins personnelles ou commerciales</li>
                  <li>Préserver la réputation et l'image de l'association</li>
                  <li>Respecter la confidentialité des informations partagées au sein de l'association</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Article 6 - Droits des Membres</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>En tant que membre, vous bénéficiez des droits suivants :</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Participer aux activités et événements organisés par l'association</li>
                  <li>Être informé des décisions et orientations de l'association</li>
                  <li>Voter en assemblée générale (pour les membres actifs)</li>
                  <li>Accéder aux ressources et services proposés par l'association</li>
                  <li>Proposer des projets et initiatives conformes aux objectifs de l'association</li>
                  <li>Démissionner à tout moment par écrit</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserX className="h-5 w-5 text-primary" />
                  Article 7 - Résiliation et Exclusion
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <h3 className="font-semibold text-lg">7.1 Démission</h3>
                <p>
                  Tout membre peut démissionner à tout moment en adressant sa démission par écrit
                  (courrier ou email) au bureau de l'association. La démission prend effet immédiatement
                  et n'ouvre droit à aucun remboursement de la contribution d'adhésion.
                </p>

                <h3 className="font-semibold text-lg mt-6">7.2 Exclusion</h3>
                <p>
                  Un membre peut être exclu de l'association dans les cas suivants :
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Non-respect des statuts, du règlement intérieur ou de la charte éthique</li>
                  <li>Comportement portant atteinte à l'image ou aux intérêts de l'association</li>
                  <li>Fourniture d'informations fausses ou trompeuses</li>
                  <li>Non-paiement de la contribution d'adhésion</li>
                  <li>Activités contraires aux objectifs de l'association</li>
                </ul>
                <p className="mt-4">
                  Avant toute décision d'exclusion, le membre concerné sera convoqué pour être entendu
                  par le bureau de l'association. La décision d'exclusion sera prise par le bureau et
                  pourra faire l'objet d'un recours devant l'assemblée générale.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Article 8 - Propriété Intellectuelle</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  L'ensemble des éléments du Site (textes, images, graphismes, logo, icônes, sons, logiciels, etc.)
                  sont la propriété exclusive de l'association Graines d'Avenir ou de ses partenaires,
                  et sont protégés par les lois relatives à la propriété intellectuelle.
                </p>
                <p>
                  Toute reproduction, représentation, modification, publication, adaptation de tout ou partie
                  des éléments du Site, quel que soit le moyen ou le procédé utilisé, est interdite, sauf
                  autorisation écrite préalable de l'association.
                </p>
                <p>
                  Toute exploitation non autorisée du Site ou de l'un de ses éléments sera considérée comme
                  constitutive d'une contrefaçon et poursuivie conformément aux dispositions légales en vigueur.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Article 9 - Responsabilité</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <h3 className="font-semibold text-lg">9.1 Responsabilité de l'Association</h3>
                <p>
                  L'association s'efforce d'assurer l'exactitude et la mise à jour des informations diffusées
                  sur le Site, mais ne peut garantir l'exactitude, la précision ou l'exhaustivité des informations
                  mises à disposition.
                </p>
                <p>
                  L'association ne saurait être tenue responsable :
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Des dommages directs ou indirects résultant de l'utilisation du Site</li>
                  <li>Des interruptions ou dysfonctionnements du Site</li>
                  <li>De la perte de données ou d'informations</li>
                  <li>Des virus ou programmes malveillants transmis via le Site</li>
                  <li>Du contenu des sites tiers vers lesquels le Site pourrait renvoyer</li>
                </ul>

                <h3 className="font-semibold text-lg mt-6">9.2 Responsabilité de l'Utilisateur</h3>
                <p>
                  L'utilisateur est seul responsable :
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>De l'utilisation qu'il fait du Site</li>
                  <li>De la protection de son équipement et de ses données</li>
                  <li>De l'exactitude des informations qu'il fournit</li>
                  <li>Des conséquences de ses actions sur le Site</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-primary" />
                  Article 10 - Protection des Données Personnelles
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  Les données personnelles collectées via le Site sont traitées conformément à notre
                  <Link href="/privacy" className="text-primary hover:underline ml-1">
                    Politique de Confidentialité
                  </Link>.
                </p>
                <p>
                  En utilisant le Site et en soumettant vos données personnelles, vous consentez à la
                  collecte et au traitement de ces données conformément à la Politique de Confidentialité.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Article 11 - Liens Hypertextes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  Le Site peut contenir des liens hypertextes vers d'autres sites web. L'association
                  n'exerce aucun contrôle sur ces sites et décline toute responsabilité quant à leur
                  contenu, leur disponibilité ou leurs pratiques en matière de protection des données.
                </p>
                <p>
                  La création de liens hypertextes vers le Site est soumise à l'autorisation préalable
                  écrite de l'association.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Article 12 - Force Majeure</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  L'association ne saurait être tenue responsable de tout manquement à ses obligations
                  résultant d'un événement de force majeure, tel que défini par la jurisprudence,
                  notamment en cas de :
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Catastrophe naturelle</li>
                  <li>Incendie, inondation</li>
                  <li>Panne de réseau ou de serveur</li>
                  <li>Acte de guerre, émeute, insurrection</li>
                  <li>Décision gouvernementale ou réglementaire</li>
                  <li>Grève générale ou partielle</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gavel className="h-5 w-5 text-primary" />
                  Article 13 - Droit Applicable et Juridiction
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  Les présentes CGU sont régies par le droit sénégalais (ou le droit applicable dans
                  le pays où l'association est enregistrée).
                </p>
                <p>
                  En cas de litige relatif à l'interprétation ou à l'exécution des présentes CGU,
                  les parties s'efforceront de le résoudre à l'amiable. À défaut d'accord amiable,
                  le litige sera porté devant les tribunaux compétents.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-primary" />
                  Article 14 - Dispositions Diverses
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <h3 className="font-semibold text-lg">14.1 Nullité Partielle</h3>
                <p>
                  Si une ou plusieurs stipulations des présentes CGU sont tenues pour non valides ou
                  déclarées comme telles en application d'une loi, d'un règlement ou à la suite d'une
                  décision définitive d'une juridiction compétente, les autres stipulations garderont
                  toute leur force et leur portée.
                </p>

                <h3 className="font-semibold text-lg mt-6">14.2 Non-Renonciation</h3>
                <p>
                  Le fait pour l'association de ne pas se prévaloir d'un manquement par l'utilisateur
                  à l'une quelconque des obligations visées dans les présentes CGU ne saurait être
                  interprété comme une renonciation à se prévaloir ultérieurement de ce manquement.
                </p>

                <h3 className="font-semibold text-lg mt-6">14.3 Langue</h3>
                <p>
                  Les présentes CGU sont rédigées en langue française. En cas de traduction, seule
                  la version française fait foi.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Article 15 - Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  Pour toute question relative aux présentes Conditions d'Utilisation, vous pouvez
                  nous contacter :
                </p>

                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <p><strong>Graines d'Avenir</strong></p>
                  <p>Email : contact@grainesavenir.org</p>
                  <p>Téléphone : +221 XX XXX XX XX</p>
                  <p>Adresse : [Adresse complète de l'association]</p>
                </div>
              </CardContent>
            </Card>

            <div className="bg-primary/10 border border-primary/20 rounded-lg p-6 mt-8">
              <p className="text-center font-semibold">
                En utilisant ce site et/ou en devenant membre de l'association Graines d'Avenir,
                vous reconnaissez avoir lu, compris et accepté les présentes Conditions d'Utilisation.
              </p>
            </div>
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
