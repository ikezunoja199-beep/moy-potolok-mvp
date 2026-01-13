import { Point, PlacedItem } from "@/store/wizardStore";
import { ESTIMATE_OPTIONS } from "@/features/calculator/config/options";

// Pricing Constants
const PRICE_PER_SQM = 500;
const PRICE_PER_METER_PERIMETER = 300;

export interface PriceBreakdown {
    areaSqM: number;
    perimeterM: number;

    baseMaterialCost: number;
    baseWorkCost: number;

    itemsCost: number;

    modifiers: {
        id: string;
        label: string;
        amount: number; // Positive (surcharge) or Negative (discount)
    }[];

    total: number;
}



function calculatePolygonArea(vertices: Point[]): number {
    let area = 0;
    for (let i = 0; i < vertices.length; i++) {
        const j = (i + 1) % vertices.length;
        area += vertices[i].x * vertices[j].y;
        area -= vertices[j].x * vertices[i].y;
    }
    return Math.abs(area) / 2;
}

function calculatePerimeter(vertices: Point[]): number {
    let perimeter = 0;
    for (let i = 0; i < vertices.length; i++) {
        const j = (i + 1) % vertices.length;
        const dx = vertices[j].x - vertices[i].x;
        const dy = vertices[j].y - vertices[i].y;
        perimeter += Math.sqrt(dx * dx + dy * dy);
    }
    return perimeter;
}

export function calculateEstimate(
    vertices: Point[],
    items: PlacedItem[],
    selectedOptions: string[],
    pixelsPerCm: number = 5 // Default scale assumption, should be passed from store or config
): PriceBreakdown {

    // 1. Geometry
    const areaPx = calculatePolygonArea(vertices);
    const perimeterPx = calculatePerimeter(vertices);

    // Convert to Meters (assuming pixelsPerCm is correct, normally 100px = 1m if pixelsPerCm=1?? No.
    // In RoomCanvas, we usually used 5px = 2cm => 2.5px = 1cm? 
    // Let's rely on standard scale. RoomCanvas has internal `pixelsPerCm`.
    // If we assume coordinates are in "display pixels" and we need "real world meters".
    // Let's assume the standard 1px = 1cm for simplicity in "model space" if we didn't scale?
    // Wait, in StepDrawing we defined `pixelsPerCm` as `5` (5 pixels = 1 cm).
    // So 100 cm = 500 pixels.

    const cmPerPixel = 1 / pixelsPerCm;
    const areaSqCm = areaPx * (cmPerPixel * cmPerPixel);
    const areaSqM = areaSqCm / 10000;

    const perimeterCm = perimeterPx * cmPerPixel;
    const perimeterM = perimeterCm / 100;

    // 2. Base Costs
    const baseMaterialCost = Math.ceil(areaSqM * PRICE_PER_SQM);
    const baseWorkCost = Math.ceil(perimeterM * PRICE_PER_METER_PERIMETER);

    // 3. Items Cost
    const itemsCost = items.reduce((sum, item) => {
        return sum + item.price;
    }, 0);

    // 4. Subtotal
    let currentTotal = baseMaterialCost + baseWorkCost + itemsCost;

    // 5. Modifiers
    const modifiers = [];

    const allConfiguredOptions = ESTIMATE_OPTIONS.filter(o => selectedOptions.includes(o.id));

    // Sort: Surcharges first
    allConfiguredOptions.sort((a, b) => {
        if (a.type === 'surcharge' && b.type === 'discount') return -1;
        if (a.type === 'discount' && b.type === 'surcharge') return 1;
        return 0;
    });

    for (const option of allConfiguredOptions) {
        const amount = Math.round(currentTotal * option.value);
        modifiers.push({ id: option.id, label: option.label, amount });
        currentTotal += amount;
    }

    return {
        areaSqM: parseFloat(areaSqM.toFixed(2)),
        perimeterM: parseFloat(perimeterM.toFixed(2)),
        baseMaterialCost,
        baseWorkCost,
        itemsCost,
        modifiers,
        total: Math.max(0, Math.round(currentTotal))
    };
}
