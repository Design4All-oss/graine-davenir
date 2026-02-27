"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar as CalendarIcon, Handshake, Upload, Shield, Sprout, ArrowLeft, ArrowRight, User, Briefcase, FileCheck } from 'lucide-react';
import { cn } from "@/lib/utils";
import { useState } from "react";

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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { StepDatePicker } from "@/components/ui/step-date-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { nationalities } from "@/lib/nationalities";
import { Progress } from "@/components/ui/progress";
import { memberFormSchema, type MemberFormValues } from "@/lib/schemas/member-schema";
import { submitMemberRegistration } from "@/app/actions/member-actions";

const STEPS = [
    {
        title: "Identité",
        icon: User,
        fields: ["lastName", "firstName", "gender", "birthDate", "nationality", "professionalPhoto"]
    },
    {
        title: "Coordonnées & Activité",
        icon: Briefcase,
        fields: ["profession", "address", "phone", "email", "socialNetwork", "otherSocialNetwork"]
    },
    {
        title: "Adhésion & Contribution",
        icon: Handshake,
        fields: ["membershipType", "otherMembershipType", "paymentMethod", "paymentDate", "amount"]
    },
    {
        title: "Justificatifs",
        icon: FileCheck,
        fields: ["paymentProofType", "paymentReference", "paymentProofFile", "idDocument", "declaration"]
    }
];

export function AdhesionForm() {
    const { toast } = useToast();
    const [currentStep, setCurrentStep] = useState(0);
    const [isBirthDateOpen, setIsBirthDateOpen] = useState(false);
    const [isPaymentDateOpen, setIsPaymentDateOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<MemberFormValues>({
        resolver: zodResolver(memberFormSchema),
        defaultValues: {
            lastName: "",
            firstName: "",
            email: "",
            profession: "",
            address: "",
            phone: "",
            socialNetwork: "",
            otherSocialNetwork: "",
            otherMembershipType: "",
            amount: 10000,
            paymentReference: "",
            declaration: false,
        },
    });

    const membershipType = form.watch("membershipType");
    const socialNetwork = form.watch("socialNetwork");
    const paymentProofType = form.watch("paymentProofType");

    const [compressionProgress, setCompressionProgress] = useState<string | null>(null);

    const processForm = async (values: MemberFormValues) => {
        setIsSubmitting(true);
        setCompressionProgress("Optimisation des documents...");

        try {
            const formData = new FormData();

            // Dynamic import to keep initial bundle small
            const imageCompression = (await import('browser-image-compression')).default;

            const compressionOptions = {
                maxSizeMB: 1,
                maxWidthOrHeight: 1920,
                useWebWorker: true
            };

            // Add all form fields to FormData
            formData.append('lastName', values.lastName);
            formData.append('firstName', values.firstName);
            formData.append('gender', values.gender);
            formData.append('birthDate', values.birthDate.toISOString());
            formData.append('nationality', values.nationality);
            formData.append('profession', values.profession);
            formData.append('address', values.address);
            formData.append('phone', values.phone);
            formData.append('email', values.email);
            formData.append('socialNetwork', values.socialNetwork || '');
            formData.append('otherSocialNetwork', values.otherSocialNetwork || '');
            formData.append('membershipType', values.membershipType);
            formData.append('otherMembershipType', values.otherMembershipType || '');
            formData.append('paymentMethod', values.paymentMethod);
            formData.append('paymentDate', values.paymentDate.toISOString());
            formData.append('amount', values.amount.toString());
            formData.append('paymentProofType', values.paymentProofType);
            formData.append('paymentReference', values.paymentReference || '');
            formData.append('declaration', values.declaration.toString());

            // Compress and add files
            if (values.professionalPhoto && values.professionalPhoto[0]) {
                const photo = values.professionalPhoto[0];
                setCompressionProgress("Optimisation de la photo...");
                const compressedPhoto = await imageCompression(photo, compressionOptions);
                formData.append('professionalPhoto', compressedPhoto, photo.name);
            }

            if (values.idDocument && values.idDocument[0]) {
                const idDoc = values.idDocument[0];
                if (idDoc.type.startsWith('image/')) {
                    setCompressionProgress("Optimisation de la pièce d'identité...");
                    const compressedId = await imageCompression(idDoc, compressionOptions);
                    formData.append('idDocument', compressedId, idDoc.name);
                } else {
                    formData.append('idDocument', idDoc);
                }
            }

            if (values.paymentProofFile && values.paymentProofFile[0]) {
                const proof = values.paymentProofFile[0];
                if (proof.type.startsWith('image/')) {
                    setCompressionProgress("Optimisation du reçu...");
                    const compressedProof = await imageCompression(proof, compressionOptions);
                    formData.append('paymentProofFile', compressedProof, proof.name);
                } else {
                    formData.append('paymentProofFile', proof);
                }
            }

            setCompressionProgress("Envoi final...");
            const result = await submitMemberRegistration(formData);

            if (result.error) {
                throw new Error(result.error);
            }

            toast({
                title: "Adhésion soumise !",
                description: "Merci d'avoir rejoint Graine d'Avenir. Nous examinerons votre demande.",
            });

            // Reset form
            form.reset();
            setCurrentStep(0);
        } catch (error: any) {
            console.error('Form submission error:', error);
            toast({
                title: "Erreur",
                description: error.message || "Une erreur est survenue lors de la soumission.",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
            setCompressionProgress(null);
        }
    };


    const nextStep = async () => {
        // Validate current step fields before proceeding
        const stepFields = STEPS[currentStep].fields;
        const isValid = await form.trigger(stepFields as any);

        if (isValid) {
            if (currentStep < STEPS.length - 1) {
                setCurrentStep(currentStep + 1);
            } else {
                // Final step - submit form
                form.handleSubmit(processForm)();
            }
        }
    };

    const prevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const getProgressPercentage = () => {
        return ((currentStep + 1) / STEPS.length) * 100;
    };

    return (
        <div className="max-w-4xl mx-auto py-8 px-4 w-full md:min-w-[800px]">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-foreground mb-2">Formulaire d&apos;Adhésion</h1>
                <p className="text-muted-foreground">
                    Rejoignez notre mouvement pour un avenir meilleur
                </p>
            </div>

            <Card className="shadow-lg w-full">
                <CardHeader className="flex flex-col items-center space-y-6 pb-2">
                    <div className="flex flex-col items-center space-y-4">
                        <div className="p-3 bg-primary/10 rounded-full ring-2 ring-primary/20 ring-offset-2">
                            {React.createElement(STEPS[currentStep].icon, { className: "h-6 w-6 text-primary" })}
                        </div>
                        <CardTitle className="text-2xl font-bold text-center">
                            {STEPS[currentStep].title}
                        </CardTitle>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                        {STEPS.map((_, index) => (
                            <div
                                key={index}
                                className={cn(
                                    "h-1.5 rounded-full transition-all duration-500 ease-in-out",
                                    index === currentStep ? "w-8 bg-primary shadow-sm" : "w-2 bg-muted",
                                    index < currentStep && "bg-primary/50"
                                )}
                            />
                        ))}
                    </div>
                </CardHeader>
                <CardContent className="pt-6">

                    <Form {...form}>
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            if (currentStep === STEPS.length - 1) {
                                form.handleSubmit(processForm)(e);
                            } else {
                                nextStep();
                            }
                        }} className="space-y-6">

                            {/* Step 1: Identity */}
                            {currentStep === 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField
                                        control={form.control}
                                        name="lastName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Nom *</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Votre nom de famille" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="firstName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Prénom *</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Votre prénom" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="gender"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Sexe *</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionnez votre sexe" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="male">Homme</SelectItem>
                                                        <SelectItem value="female">Femme</SelectItem>
                                                        <SelectItem value="other">Autre</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="birthDate"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-col">
                                                <FormLabel>Date de naissance *</FormLabel>
                                                <Popover open={isBirthDateOpen} onOpenChange={setIsBirthDateOpen}>
                                                    <PopoverTrigger asChild>
                                                        <FormControl>
                                                            <Button
                                                                variant={"outline"}
                                                                className={cn(
                                                                    "w-full pl-3 text-left font-normal",
                                                                    !field.value && "text-muted-foreground"
                                                                )}
                                                            >
                                                                {field.value ? (
                                                                    format(field.value, "PPP", { locale: fr })
                                                                ) : (
                                                                    <span>Sélectionnez une date</span>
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
                                                                setIsBirthDateOpen(false);
                                                            }}
                                                            minYear={1900}
                                                            maxYear={new Date().getFullYear()}
                                                            onClose={() => setIsBirthDateOpen(false)}
                                                        />
                                                    </PopoverContent>
                                                </Popover>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="nationality"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Nationalité *</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionnez votre nationalité" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {nationalities.map((nation) => (
                                                            <SelectItem key={nation} value={nation}>
                                                                {nation}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="professionalPhoto"
                                        render={({ field: { onChange, value, ...fieldProps } }) => (
                                            <FormItem>
                                                <FormLabel>Photo professionnelle *</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(e) => {
                                                            if (e.target.files && e.target.files[0]) {
                                                                onChange(e.target.files);
                                                            }
                                                        }}
                                                        {...fieldProps}
                                                    />
                                                </FormControl>
                                                <FormDescription>
                                                    Photo d'identité professionnelle (format JPG, PNG, max 5MB)
                                                </FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            )}

                            {/* Step 2: Contact & Activity */}
                            {currentStep === 1 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField
                                        control={form.control}
                                        name="profession"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Profession *</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Votre profession" {...field} />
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
                                                <FormLabel>Adresse complète *</FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="Votre adresse postale complète"
                                                        className="resize-none"
                                                        {...field}
                                                    />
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
                                                    <Input placeholder="+221 XX XXX XX XX" {...field} />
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
                                                <FormLabel>Email *</FormLabel>
                                                <FormControl>
                                                    <Input type="email" placeholder="votre@email.com" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="socialNetwork"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Réseau social principal (facultatif)</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionnez un réseau" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="facebook">Facebook</SelectItem>
                                                        <SelectItem value="linkedin">LinkedIn</SelectItem>
                                                        <SelectItem value="twitter">Twitter / X</SelectItem>
                                                        <SelectItem value="instagram">Instagram</SelectItem>
                                                        <SelectItem value="other">Autre</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    {socialNetwork === 'other' && (
                                        <FormField
                                            control={form.control}
                                            name="otherSocialNetwork"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Précisez l'autre réseau social</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="Ex: TikTok" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    )}
                                </div>
                            )}

                            {/* Step 3: Membership */}
                            {currentStep === 2 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField
                                        control={form.control}
                                        name="membershipType"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Type d&apos;adhésion *</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionnez un type" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="actif">Membre Actif</SelectItem>
                                                        <SelectItem value="sympathisant">Sympathisant</SelectItem>
                                                        <SelectItem value="bienfaiteur">Membre Bienfaiteur</SelectItem>
                                                        <SelectItem value="autre">Autre</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    {membershipType === "autre" && (
                                        <FormField
                                            control={form.control}
                                            name="otherMembershipType"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Précisez le type d&apos;adhésion</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="Type d'adhésion" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    )}

                                    <FormField
                                        control={form.control}
                                        name="paymentMethod"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Mode de versement *</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionnez un mode" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="transfer">Virement bancaire</SelectItem>
                                                        <SelectItem value="mobile_money">Mobile money</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="paymentDate"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-col">
                                                <FormLabel>Date du versement *</FormLabel>
                                                <Popover open={isPaymentDateOpen} onOpenChange={setIsPaymentDateOpen}>
                                                    <PopoverTrigger asChild>
                                                        <FormControl>
                                                            <Button
                                                                variant={"outline"}
                                                                className={cn(
                                                                    "w-full pl-3 text-left font-normal",
                                                                    !field.value && "text-muted-foreground"
                                                                )}
                                                            >
                                                                {field.value ? (
                                                                    format(field.value, "PPP", { locale: fr })
                                                                ) : (
                                                                    <span>Sélectionnez une date</span>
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
                                                                setIsPaymentDateOpen(false);
                                                            }}
                                                            minYear={new Date().getFullYear() - 5}
                                                            maxYear={new Date().getFullYear()}
                                                            onClose={() => setIsPaymentDateOpen(false)}
                                                        />
                                                    </PopoverContent>
                                                </Popover>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="amount"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Montant de la contribution (FCFA) *</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="number"
                                                        placeholder="10000"
                                                        {...field}
                                                        onChange={event => field.onChange(+event.target.value)}
                                                    />
                                                </FormControl>
                                                <FormDescription>Minimum : 10 000 FCFA</FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            )}

                            {/* Step 4: Documents */}
                            {currentStep === 3 && (
                                <div className="space-y-6">
                                    <FormField
                                        control={form.control}
                                        name="idDocument"
                                        render={({ field: { onChange, value, ...fieldProps } }) => (
                                            <FormItem>
                                                <FormLabel>Pièce d&apos;identité *</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="file"
                                                        accept=".pdf,.jpg,.jpeg,.png"
                                                        onChange={(e) => {
                                                            if (e.target.files && e.target.files[0]) {
                                                                onChange(e.target.files);
                                                            }
                                                        }}
                                                        {...fieldProps}
                                                    />
                                                </FormControl>
                                                <FormDescription>
                                                    CNI, passeport ou permis (PDF, JPG, PNG, max 5MB)
                                                </FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="paymentProofType"
                                        render={({ field }) => (
                                            <FormItem className="space-y-3 border p-4 rounded-md">
                                                <FormLabel>Justificatif de paiement *</FormLabel>
                                                <FormControl>
                                                    <RadioGroup
                                                        onValueChange={field.onChange}
                                                        defaultValue={field.value}
                                                        className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4"
                                                    >
                                                        <FormItem className="flex items-center space-x-2 space-y-0">
                                                            <FormControl>
                                                                <RadioGroupItem value="reference" />
                                                            </FormControl>
                                                            <FormLabel className="font-normal">
                                                                Saisir une référence
                                                            </FormLabel>
                                                        </FormItem>
                                                        <FormItem className="flex items-center space-x-2 space-y-0">
                                                            <FormControl>
                                                                <RadioGroupItem value="file" />
                                                            </FormControl>
                                                            <FormLabel className="font-normal">
                                                                Télécharger un fichier
                                                            </FormLabel>
                                                        </FormItem>
                                                    </RadioGroup>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    {paymentProofType === 'reference' && (
                                        <FormField
                                            control={form.control}
                                            name="paymentReference"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Référence du paiement *</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="Ex: A1B2C3D4" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    )}

                                    {paymentProofType === 'file' && (
                                        <FormField
                                            control={form.control}
                                            name="paymentProofFile"
                                            render={({ field: { onChange, value, ...fieldProps } }) => (
                                                <FormItem>
                                                    <FormLabel>Fichier justificatif *</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            type="file"
                                                            accept="image/*,.pdf"
                                                            onChange={(e) => {
                                                                if (e.target.files && e.target.files[0]) {
                                                                    onChange(e.target.files);
                                                                }
                                                            }}
                                                            {...fieldProps}
                                                        />
                                                    </FormControl>
                                                    <FormDescription>
                                                        Reçu ou capture d'écran du paiement
                                                    </FormDescription>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    )}

                                    <FormField
                                        control={form.control}
                                        name="declaration"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                                <FormControl>
                                                    <Checkbox
                                                        checked={field.value}
                                                        onCheckedChange={field.onChange}
                                                    />
                                                </FormControl>
                                                <div className="space-y-1 leading-none">
                                                    <FormLabel>
                                                        Je déclare sur l&apos;honneur que les informations fournies sont sincères et véridiques *
                                                    </FormLabel>
                                                    <FormDescription>
                                                        En cochant cette case, vous acceptez nos conditions d&apos;adhésion
                                                    </FormDescription>
                                                </div>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            )}

                            <div className="flex justify-between pt-6">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={prevStep}
                                    disabled={currentStep === 0 || isSubmitting}
                                    className="flex items-center gap-2"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                    Précédent
                                </Button>

                                {currentStep < STEPS.length - 1 ? (
                                    <Button
                                        type="button"
                                        onClick={nextStep}
                                        disabled={isSubmitting}
                                        className="flex items-center gap-2"
                                    >
                                        Suivant
                                        <ArrowRight className="h-4 w-4" />
                                    </Button>
                                ) : (
                                    <Button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="flex items-center gap-2"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                                {compressionProgress || "Envoi en cours..."}
                                            </>
                                        ) : (
                                            <>
                                                <Handshake className="h-4 w-4" />
                                                Soumettre l&apos;adhésion
                                            </>
                                        )}
                                    </Button>
                                )}
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}