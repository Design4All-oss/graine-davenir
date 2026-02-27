"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar as CalendarIcon, Upload, Shield, Heart, Send, CheckCircle2, Loader2, Landmark, Smartphone, Wallet } from 'lucide-react';
import { cn } from "@/lib/utils";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { StepDatePicker } from "@/components/ui/step-date-picker";
import { contributionFormSchema, type ContributionFormValues } from "@/lib/schemas/contribution-schema";
import { submitContribution } from "@/app/actions/contribution-actions";

export function ContributionForm() {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDateOpen, setIsDateOpen] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const form = useForm<ContributionFormValues>({
        resolver: zodResolver(contributionFormSchema),
        defaultValues: {
            donorName: "",
            phone: "",
            email: "",
            address: "",
            amount: 1000,
            paymentMethod: "mobile_money",
            projectName: "Le Bateau du Peuple",
            projectGoal: "Achat d’un bateau",
            isVoluntary: false,
            isExclusive: false,
            isConsentMention: false,
        },
    });

    const processForm = async (values: ContributionFormValues) => {
        setIsSubmitting(true);
        try {
            const formData = new FormData();

            Object.entries(values).forEach(([key, value]) => {
                if (key === 'contributionDate' && value instanceof Date) {
                    formData.append(key, value.toISOString());
                } else if (key === 'paymentProofFile' && value instanceof FileList) {
                    if (value[0]) formData.append(key, value[0]);
                } else {
                    formData.append(key, String(value));
                }
            });

            const result = await submitContribution(formData);

            if (result.error) {
                throw new Error(result.error);
            }

            setIsSuccess(true);
            toast({
                title: "Contribution reçue !",
                description: "Merci pour votre générosité. Votre soutien est précieux.",
            });
            form.reset();
        } catch (error: any) {
            toast({
                title: "Erreur",
                description: error.message || "Une erreur est survenue.",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center p-12 bg-card rounded-3xl border shadow-xl max-w-2xl mx-auto"
            >
                <div className="mb-6 flex justify-center">
                    <div className="p-4 bg-green-100 rounded-full dark:bg-green-900/30">
                        <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" />
                    </div>
                </div>
                <h2 className="text-3xl font-bold mb-4">Merci pour votre don !</h2>
                <p className="text-muted-foreground text-lg mb-8">
                    Votre contribution pour le projet <strong>"Le Bateau du Peuple"</strong> a été enregistrée avec succès.
                    Ensemble, nous construisons un avenir meilleur.
                </p>
                <Button onClick={() => setIsSuccess(false)} variant="outline" className="rounded-full px-8">
                    Faire un autre don
                </Button>
            </motion.div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto px-4 py-12">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(processForm)} className="space-y-12">
                    {/* Section 1: Donor Info */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">1</span>
                            <h3 className="text-2xl font-semibold tracking-tight">Informations du donateur</h3>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="donorName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nom et Prénom / Raison Sociale *</FormLabel>
                                        <FormControl>
                                            <Input placeholder="John Doe ou Entreprise SAS" className="rounded-xl" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Téléphone *</FormLabel>
                                        <FormControl>
                                            <Input placeholder="+221 XX XXX XX XX" className="rounded-xl" {...field} />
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
                                        <FormLabel>Email (facultatif)</FormLabel>
                                        <FormControl>
                                            <Input type="email" placeholder="votre@email.com" className="rounded-xl" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="address"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Adresse (facultatif)</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Dakar, Sénégal" className="rounded-xl" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>

                    {/* Section 2: Contribution Detail */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">2</span>
                            <h3 className="text-2xl font-semibold tracking-tight">Détails de la contribution</h3>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="amount"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Montant (FCFA) *</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    type="number"
                                                    placeholder="50000"
                                                    className="pl-10 rounded-xl"
                                                    {...field}
                                                    onChange={e => field.onChange(Number(e.target.value))}
                                                />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="contributionDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Date de contribution *</FormLabel>
                                        <Popover open={isDateOpen} onOpenChange={setIsDateOpen}>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant="outline"
                                                        className={cn(
                                                            "w-full pl-3 text-left font-normal rounded-xl",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        {field.value ? (
                                                            format(field.value, "PPP", { locale: fr })
                                                        ) : (
                                                            <span>Choisir une date</span>
                                                        )}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <StepDatePicker
                                                    value={field.value}
                                                    onChange={(date) => {
                                                        field.onChange(date);
                                                        setIsDateOpen(false);
                                                    }}
                                                    onClose={() => setIsDateOpen(false)}
                                                />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="paymentMethod"
                            render={({ field }) => (
                                <FormItem className="space-y-4">
                                    <FormLabel>Mode de paiement *</FormLabel>
                                    <FormControl>
                                        <RadioGroup
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                                        >
                                            <FormItem>
                                                <FormControl>
                                                    <RadioGroupItem value="cash" className="sr-only" />
                                                </FormControl>
                                                <FormLabel className={cn(
                                                    "flex flex-col items-center justify-between rounded-2xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary transition-all cursor-pointer",
                                                    field.value === "cash" && "border-primary bg-primary/5"
                                                )}>
                                                    <Wallet className="mb-3 h-6 w-6" />
                                                    <span className="font-semibold text-sm">Espèces</span>
                                                </FormLabel>
                                            </FormItem>

                                            <FormItem>
                                                <FormControl>
                                                    <RadioGroupItem value="transfer" className="sr-only" />
                                                </FormControl>
                                                <FormLabel className={cn(
                                                    "flex flex-col items-center justify-between rounded-2xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary transition-all cursor-pointer",
                                                    field.value === "transfer" && "border-primary bg-primary/5"
                                                )}>
                                                    <Landmark className="mb-3 h-6 w-6" />
                                                    <span className="font-semibold text-sm">Virement</span>
                                                </FormLabel>
                                            </FormItem>

                                            <FormItem>
                                                <FormControl>
                                                    <RadioGroupItem value="mobile_money" className="sr-only" />
                                                </FormControl>
                                                <FormLabel className={cn(
                                                    "flex flex-col items-center justify-between rounded-2xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary transition-all cursor-pointer",
                                                    field.value === "mobile_money" && "border-primary bg-primary/5"
                                                )}>
                                                    <Smartphone className="mb-3 h-6 w-6" />
                                                    <span className="font-semibold text-sm">Mobile Money</span>
                                                </FormLabel>
                                            </FormItem>
                                        </RadioGroup>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="paymentProofFile"
                            render={({ field: { onChange, value, ...fieldProps } }) => {
                                const file = value instanceof FileList ? value[0] : null;
                                return (
                                    <FormItem>
                                        <FormLabel>Justificatif de paiement *</FormLabel>
                                        <FormControl>
                                            <div className="flex items-center justify-center w-full">
                                                <label className={cn(
                                                    "flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-2xl cursor-pointer transition-all",
                                                    file ? "bg-primary/5 border-primary/50" : "bg-muted/50 border-muted-foreground/20 hover:bg-muted"
                                                )}>
                                                    <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4 text-center">
                                                        {file ? (
                                                            <>
                                                                <div className="p-3 bg-primary/10 rounded-full mb-3">
                                                                    <CheckCircle2 className="w-8 h-8 text-primary" />
                                                                </div>
                                                                <p className="mb-1 text-sm font-bold text-primary truncate max-w-xs">{file.name}</p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    {(file.size / (1024 * 1024)).toFixed(2)} Mo • Cliquez pour changer
                                                                </p>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Upload className="w-8 h-8 mb-3 text-muted-foreground" />
                                                                <p className="mb-2 text-sm text-muted-foreground">
                                                                    <span className="font-semibold italic">Cliquez pour télécharger</span> ou glissez-déposez
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">PNG, JPG ou PDF (max. 5Mo)</p>
                                                            </>
                                                        )}
                                                    </div>
                                                    <Input
                                                        type="file"
                                                        accept=".jpg,.jpeg,.png,.pdf"
                                                        className="hidden"
                                                        onChange={(e) => onChange(e.target.files)}
                                                        {...fieldProps}
                                                    />
                                                </label>
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                );
                            }}
                        />
                    </div>

                    {/* Section 3: Project Info (Read Only Visual) */}
                    <div className="p-8 bg-primary/5 rounded-3xl space-y-4 border border-primary/10">
                        <div className="flex items-center gap-3">
                            <Heart className="h-6 w-6 text-primary fill-primary/20" />
                            <h3 className="text-xl font-bold">Projet soutenu</h3>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Nom</p>
                                <p className="text-lg font-semibold text-primary">Le Bateau du Peuple</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Objectif</p>
                                <p className="text-lg font-semibold">Achat d'un bateau</p>
                            </div>
                        </div>
                    </div>

                    {/* Section 4: Engagement */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 mb-2">
                            <Shield className="h-6 w-6 text-primary" />
                            <h3 className="text-2xl font-semibold tracking-tight">Engagement & Transparence</h3>
                        </div>

                        <div className="grid gap-4">
                            <FormField
                                control={form.control}
                                name="isVoluntary"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-2xl border p-4 hover:bg-muted/30 transition-colors">
                                        <FormControl>
                                            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                        </FormControl>
                                        <div className="space-y-1 leading-none">
                                            <FormLabel className="cursor-pointer">
                                                Je reconnais que ma contribution est volontaire, sans exigence de contrepartie financière directe.
                                            </FormLabel>
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="isExclusive"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-2xl border p-4 hover:bg-muted/30 transition-colors">
                                        <FormControl>
                                            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                        </FormControl>
                                        <div className="space-y-1 leading-none">
                                            <FormLabel className="cursor-pointer">
                                                J’accepte que ma contribution soit utilisée exclusivement pour le projet indiqué.
                                            </FormLabel>
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="isConsentMention"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-2xl border p-4 hover:bg-muted/30 transition-colors">
                                        <FormControl>
                                            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                        </FormControl>
                                        <div className="space-y-1 leading-none">
                                            <FormLabel className="cursor-pointer">
                                                Je consens à ce que mon nom soit mentionné dans la liste des contributeurs.
                                            </FormLabel>
                                        </div>
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Traitement en cours...
                            </>
                        ) : (
                            <>
                                Confirmer ma contribution
                                <Send className="ml-2 h-5 w-5" />
                            </>
                        )}
                    </Button>
                </form>
            </Form>
        </div>
    );
}
