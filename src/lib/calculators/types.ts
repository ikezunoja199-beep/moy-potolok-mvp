export type TextureType = 'matte' | 'satin' | 'gloss';
export type WallType = 'concrete' | 'tile' | 'granite';

export interface CalculationInput {
  room: {
    area: number;
    perimeter: number;
    corners: number;
    texture: TextureType;
    wallType: WallType;
  };
  addons: {
    pipes: number;
    ventilation: number;
    spotlights: number;
    chandeliers: number;
  };
  adjustments: {
    noWarranty: boolean; // -3000
    selfCleaning: boolean; // -500
    vacuum: boolean; // +500 per 15m2
    wallProtection: boolean; // +200 per meter
  };
}

export interface CalculationResult {
  totalPrice: number;
  basePrice: number;
  complexityCost: number;
  discountAmount: number;
  adjustmentsCost: number;
  minOrderApplied: boolean;
  breakdown: {
    label: string;
    value: number;
  }[];
}

export interface ICalculatorLogic {
  mode: 'economy' | 'advanced' | 'designer';
  calculate(input: CalculationInput): CalculationResult;
}
