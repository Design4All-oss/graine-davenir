"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import Link from "next/link";
import { useState } from "react";
import { Sprout, Mail, User, BookText, Send, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/layout/header";
import { submitSupportTicket } from "@/app/actions/support-actions";

const phoneRegex = new RegExp(
  /^([+]?[\s0-9]+)?(\d{3}|[(]?[0-9]+[)])?([-]?[\s]?[0-9])+$/
);

const formSchema = z.object({
  name: z.string().min(2, { message: "Le nom doit comporter au moins 2 caractères." }),
  email: z.string().email({ message: "Veuillez entrer une adresse email valide." }),
  whatsapp: z.string().regex(phoneRegex, 'Numéro de téléphone invalide !').optional().or(z.literal('')),
  subject: z.string().min(5, { message: "L'objet doit comporter au moins 5 caractères." }),
  message: z.string().min(10, { message: "Le message doit comporter au moins 10 caractères." }),
});

export default function AssistancePage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      whatsapp: "",
      subject: "",
      message: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);

    try {
      // Créer un FormData pour l'envoi
      const formData = new FormData();
      formData.append('full_name', values.name);
      formData.append('email', values.email);
      if (values.whatsapp) {
        formData.append('whatsapp_number', values.whatsapp);
      }
      formData.append('subject', values.subject);
      formData.append('message', values.message);

      const result = await submitSupportTicket(formData);

      if (result.error) {
        throw new Error(result.error);
      }

      toast({
        title: "Message envoyé !",
        description: "Nous avons bien reçu votre message et nous vous répondrons dans les plus brefs délais.",
      });

      form.reset();
    } catch (error) {
      console.error('Error submitting assistance form:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Une erreur est survenue lors de l'envoi du message.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header showHeader={true} />
      <main className="flex-1 flex justify-center pt-20 pb-24">
        <div className="container px-4 md:px-6 w-full max-w-2xl mx-auto">
          <div className="text-center">
            <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-4">
              <Mail className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground font-headline">Contactez-nous</h1>
            <p className="text-sm text-muted-foreground">
              Besoin d'aide ? Remplissez le formulaire ci-dessous et notre équipe vous recontactera.
            </p>
          </div>
          <div className="mt-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center"><User className="mr-2 h-4 w-4" />Nom complet</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: Jean Dupont" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center"><Mail className="mr-2 h-4 w-4" />Adresse email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="jean.dupont@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="whatsapp"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center"><Phone className="mr-2 h-4 w-4" />Numéro WhatsApp (facultatif)</FormLabel>
                        <FormControl>
                          <Input type="tel" placeholder="+221 77 123 45 67" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center"><BookText className="mr-2 h-4 w-4" />Objet</FormLabel>
                        <FormControl>
                          <Input placeholder="Objet de votre message" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Votre message</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Décrivez votre demande ici..." {...field} rows={6} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Envoi en cours..." : <><Send className="mr-2 h-4 w-4" /> Envoyer le message</>}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </main>
      <footer className="bg-transparent mt-auto">
        <div className="container mx-auto flex h-16 items-center justify-center px-4 md:px-6 border-t">
          <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Graines d'Avenir. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}