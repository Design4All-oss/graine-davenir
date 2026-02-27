import * as z from "zod";

const phoneRegex = new RegExp(
    /^([+]?[\s0-9]+)?(\d{3}|[(]?[0-9]+[)])?([-]?[\s]?[0-9])+$/i
);

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const validateFilePresence = (value: any) => {
    if (!value) return false;
    if (typeof FileList !== 'undefined' && value instanceof FileList) {
        return value.length > 0;
    }
    if (value instanceof File) {
        return value.size > 0;
    }
    return false;
};

const validateFileSize = (value: any) => {
    if (!value) return true;
    let size = 0;
    if (typeof FileList !== 'undefined' && value instanceof FileList) {
        size = value[0]?.size || 0;
    } else if (value instanceof File) {
        size = value.size;
    } else {
        return true;
    }
    return size <= MAX_FILE_SIZE;
};

export const contributionFormSchema = z.object({
    // 1. Informations du donateur
    donorName: z.string().min(2, { message: "Le nom ou raison sociale est requis." }),
    phone: z.string().regex(phoneRegex, 'Numéro de téléphone invalide !'),
    email: z.string().email({ message: "Veuillez entrer une adresse email valide." }).optional().or(z.literal("")),
    address: z.string().optional().or(z.literal("")),

    // 2. Contribution
    amount: z.number().min(1000, { message: "Le montant minimum est de 1 000 FCFA." }),
    paymentMethod: z.enum(["cash", "transfer", "mobile_money"], { required_error: "Veuillez sélectionner un mode de paiement." }),
    contributionDate: z.date({ required_error: "La date de la contribution est requise." }),

    // 3. Justificatif
    paymentProofFile: z.any()
        .refine(validateFilePresence, "Le justificatif de paiement est requis.")
        .refine(validateFileSize, `Le fichier est trop volumineux (max 5 Mo).`),

    // 4. Projet soutenu (Fixe pour l'instant)
    projectName: z.string().default("Le Bateau du Peuple"),
    projectGoal: z.string().default("Achat d’un bateau"),

    // 5. Engagement & transparence
    isVoluntary: z.boolean().refine((val) => val === true, {
        message: "Vous devez reconnaître que votre contribution est volontaire.",
    }),
    isExclusive: z.boolean().refine((val) => val === true, {
        message: "Vous devez accepter l'utilisation exclusive pour le projet.",
    }),
    isConsentMention: z.boolean().default(false),
});

export type ContributionFormValues = z.infer<typeof contributionFormSchema>;
