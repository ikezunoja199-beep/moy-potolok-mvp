import { z } from 'zod';

export const MasterRegistrationSchema = z.object({
    telegramId: z.string().min(1, "Telegram ID is required"),
    name: z.string().min(2, "Name must be at least 2 characters"),
    bio: z.string().max(500, "Bio max 500 characters").optional(),
    role: z.enum(['private', 'company']),

    // Tags (simplified for Wizard output)
    tags: z.object({
        hasGasGun: z.boolean().default(false), // Gas_Native
        usesVacuum: z.boolean().default(false), // Clean_Culture
        isLegalEntity: z.boolean().default(false), // Legal_Verified
        isSolo: z.boolean().default(true), // Solo_Master
        acceptsNoWarranty: z.boolean().default(false),
    }),

    companyDetails: z.object({
        markupPercent: z.number().min(0).max(100).optional(),
        companyName: z.string().optional(),
    }).optional(),

    // Verification
    passportUrl: z.string().url("Invalid passport image URL"), // Encrypted path in real DB

    registrationStep: z.number().int(), // To track wizard progress
});

export type MasterRegistrationData = z.infer<typeof MasterRegistrationSchema>;
