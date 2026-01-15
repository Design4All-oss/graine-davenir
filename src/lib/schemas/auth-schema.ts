import { z } from "zod";

export const passwordSchema = z.string()
    .min(10, "Le mot de passe doit faire au moins 10 caractères.")
    .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une lettre majuscule.")
    .regex(/[a-z]/, "Le mot de passe doit contenir au moins une lettre minuscule.")
    .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre.")
    .regex(/[^a-zA-Z0-9]/, "Le mot de passe doit contenir au moins un caractère spécial.");

export const loginSchema = z.object({
    email: z.string().email("Veuillez entrer une adresse email valide."),
    password: z.string().min(1, "Le mot de passe est requis."),
});

export const signupSchema = z.object({
    email: z.string().email("Veuillez entrer une adresse email valide."),
    password: passwordSchema,
});
