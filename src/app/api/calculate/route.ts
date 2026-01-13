import { NextResponse } from 'next/server';
import { EconomyCalculator } from '@/lib/calculators/EconomyCalculator';
import { CalculationInput } from '@/lib/calculators/types';
import { z } from 'zod';

// Optional: Zod validation for API input (Security First)
const CalculatorInputSchema = z.object({
    room: z.object({
        area: z.number().positive(),
        perimeter: z.number().positive(),
        corners: z.number().min(4),
        texture: z.enum(['matte', 'satin', 'gloss']),
        wallType: z.enum(['concrete', 'tile', 'granite']),
    }),
    addons: z.object({
        pipes: z.number().min(0),
        ventilation: z.number().min(0),
        spotlights: z.number().min(0),
        chandeliers: z.number().min(0),
    }),
    adjustments: z.object({
        noWarranty: z.boolean(),
        selfCleaning: z.boolean(),
        vacuum: z.boolean(),
        wallProtection: z.boolean(),
    }),
});

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Validate Input
        const parseResult = CalculatorInputSchema.safeParse(body);
        if (!parseResult.success) {
            return NextResponse.json(
                {
                    error: 'Invalid Input',
                    details: parseResult.error.format()
                },
                { status: 400 }
            );
        }

        const input = parseResult.data as CalculationInput;

        // Polymorphism: Select Calculator (Future proofing)
        // currently hardcoded to Economy
        const calculator = new EconomyCalculator();
        const result = calculator.calculate(input);

        return NextResponse.json(result);

    } catch (error) {
        console.error('Calculation Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
