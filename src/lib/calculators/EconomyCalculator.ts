import { ICalculatorLogic, CalculationInput, CalculationResult } from './types';

const RATES = {
    packageBase: 8000,
    packageAreaLimit: 9, // m2
    packageSpotsLimit: 4,
    packageChandelierLimit: 1,
    packagePipeLimit: 2,

    // Overage rates
    extraAreaPerM2: 560,
    extraSpot: 350,
    extraPipe: 300,
    extraChandelier: 600,

    // Always extra
    ventilation: 500,

    // Legacy/Unused for this package but kept for structure if needed
    profilePerMeter: 0,
    corner: 0,
};

const COMPLEXITY_RATES = {
    concrete: 0,
    tile: 2000,
    granite: 4000, // Now Porcelain (Keramogranit)
};

export class EconomyCalculator implements ICalculatorLogic {
    mode = 'economy' as const;

    calculate(input: CalculationInput): CalculationResult {
        const { room, addons, adjustments } = input;

        // 1. Base Package
        let total = RATES.packageBase;
        const breakdown = [
            { label: `Базовый пакет (до ${RATES.packageAreaLimit}м²)`, value: RATES.packageBase }
        ];

        // 2. Area Overage
        if (room.area > RATES.packageAreaLimit) {
            const extraArea = room.area - RATES.packageAreaLimit;
            const areaCost = Math.ceil(extraArea * RATES.extraAreaPerM2);
            total += areaCost;
            breakdown.push({ label: `Доп. площадь (${extraArea.toFixed(1)} м²)`, value: areaCost });
        }

        // 3. Addons Overages
        // Spotlights
        if (addons.spotlights > RATES.packageSpotsLimit) {
            const extra = addons.spotlights - RATES.packageSpotsLimit;
            const cost = extra * RATES.extraSpot;
            total += cost;
            breakdown.push({ label: `Доп. светильники (${extra} шт)`, value: cost });
        }

        // Chandeliers
        if (addons.chandeliers > RATES.packageChandelierLimit) {
            const extra = addons.chandeliers - RATES.packageChandelierLimit;
            const cost = extra * RATES.extraChandelier;
            total += cost;
            breakdown.push({ label: `Доп. люстры (${extra} шт)`, value: cost });
        }

        // Pipes
        if (addons.pipes > RATES.packagePipeLimit) {
            const extra = addons.pipes - RATES.packagePipeLimit;
            const cost = extra * RATES.extraPipe;
            total += cost;
            breakdown.push({ label: `Доп. трубы (${extra} шт)`, value: cost });
        }

        // Ventilation (Always Extra)
        if (addons.ventilation > 0) {
            const cost = addons.ventilation * RATES.ventilation;
            total += cost;
            breakdown.push({ label: `Вытяжка (${addons.ventilation} шт)`, value: cost });
        }

        // 4. Complexity (Walls)
        const complexityCost = COMPLEXITY_RATES[room.wallType];
        if (complexityCost > 0) {
            total += complexityCost;
            breakdown.push({ label: 'Сложность стен', value: complexityCost });
        }

        // 5. Adjustments
        let adjustmentsCost = 0;
        // Warranty logic: If 8000 is base, do we subtract 3000? 
        // Assumption: Yes, logic remains.
        if (adjustments.noWarranty) {
            adjustmentsCost -= 3000;
            breakdown.push({ label: 'Отказ от гарантии', value: -3000 });
        }
        if (adjustments.selfCleaning) {
            adjustmentsCost -= 500;
            breakdown.push({ label: 'Самовывоз мусора', value: -500 });
        }
        if (adjustments.vacuum) {
            const chunks = Math.ceil(room.area / 15);
            const vacCost = chunks * 500;
            adjustmentsCost += vacCost;
            breakdown.push({ label: 'Чистый монтаж', value: vacCost });
        }
        if (adjustments.wallProtection) {
            const protectCost = Math.ceil(room.perimeter * 200);
            adjustmentsCost += protectCost;
            breakdown.push({ label: 'Защита стен', value: protectCost });
        }

        total += adjustmentsCost;

        // Ensure we don't go below zero (unlikely but safe)
        total = Math.max(0, total);

        return {
            totalPrice: Math.round(total),
            basePrice: RATES.packageBase,
            complexityCost,
            discountAmount: 0, // No volume discount in this package logic mentioned
            adjustmentsCost,
            minOrderApplied: false, // Concept changed to fixed package
            breakdown: breakdown,
        };
    }
}
