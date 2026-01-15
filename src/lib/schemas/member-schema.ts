import * as z from "zod";

const phoneRegex = new RegExp(
    /^([+]?[\s0-9]+)?(\d{3}|[(]?[0-9]+[)])?([-]?[\s]?[0-9])+$/i
);

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Helper to handle both FileList (client) and File (server)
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

export const memberFormSchema = z.object({
    // Step 1: Identity
    lastName: z.string().min(2, { message: "Le nom doit comporter au moins 2 caractères." }),
    firstName: z.string().min(2, { message: "Le prénom doit comporter au moins 2 caractères." }),
    gender: z.enum(["male", "female", "other"], { required_error: "Veuillez sélectionner votre sexe." }),
    birthDate: z.date({
        required_error: "La date de naissance est requise.",
    }),
    nationality: z.string({ required_error: "Veuillez sélectionner votre nationalité." }),
    professionalPhoto: z.any()
        .refine(validateFilePresence, "La photo professionnelle est requise.")
        .refine(validateFileSize, `Le fichier est trop volumineux (max 5 Mo).`),

    // Step 2: Contact & Activity
    profession: z.string().min(2, { message: "La profession est requise." }),
    address: z.string().min(10, { message: "L'adresse complète est requise." }),
    phone: z.string().regex(phoneRegex, 'Numéro de téléphone invalide !'),
    email: z.string().email({ message: "Veuillez entrer une adresse email valide." }),
    socialNetwork: z.string().optional(),
    otherSocialNetwork: z.string().optional(),

    // Step 3: Membership & Contribution
    membershipType: z.enum(["actif", "sympathisant", "bienfaiteur", "autre"], { required_error: "Veuillez sélectionner un type d'adhésion." }),
    otherMembershipType: z.string().optional(),
    paymentMethod: z.enum(["transfer", "mobile_money"], { required_error: "Veuillez sélectionner un mode de versement." }),
    paymentDate: z.date({ required_error: "La date de versement est requise." }),
    amount: z.number().min(10000, { message: "Le montant minimum est de 10 000 FCFA." }).default(10000),

    // Step 4: Documents & Payment Proof
    paymentProofType: z.enum(['reference', 'file'], { required_error: 'Veuillez choisir une option.' }),
    paymentReference: z.string().optional(),
    paymentProofFile: z.any().optional(),
    idDocument: z.any()
        .refine(validateFilePresence, "La pièce d'identité est requise.")
        .refine(validateFileSize, `Le fichier est trop volumineux (max 5 Mo).`),
    declaration: z.boolean().refine((val) => val === true, {
        message: "Vous devez accepter la déclaration et l'engagement.",
    }),
}).refine(data => !(data.socialNetwork === 'other' && !data.otherSocialNetwork), {
    message: "Veuillez préciser le réseau social",
    path: ["otherSocialNetwork"],
}).refine(data => !(data.membershipType === 'autre' && !data.otherMembershipType), {
    message: "Veuillez préciser le type d'adhésion",
    path: ["otherMembershipType"],
}).refine(data => !(data.paymentProofType === 'reference' && !data.paymentReference), {
    message: 'La référence de paiement est requise.',
    path: ['paymentReference'],
}).refine(data => !(data.paymentProofType === 'file' && !validateFilePresence(data.paymentProofFile)), {
    message: 'Le fichier justificatif est requis.',
    path: ['paymentProofFile'],
}).refine(data => !(data.paymentProofType === 'file' && !validateFileSize(data.paymentProofFile)), {
    message: 'Le fichier justificatif est trop volumineux (max 5 Mo).',
    path: ['paymentProofFile'],
});

export type MemberFormValues = z.infer<typeof memberFormSchema>;
