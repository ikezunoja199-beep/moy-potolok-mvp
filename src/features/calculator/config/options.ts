export type OptionType = 'discount' | 'surcharge';

export interface EstimateOption {
    id: string;
    label: string;
    description?: string;
    type: OptionType;
    value: number; // Percentage (e.g. 0.1 for 10%, -0.05 for -5%)
    exclusiveGroup?: string; // If set, only one option from this group can be active
}

export const ESTIMATE_OPTIONS: EstimateOption[] = [
    // Warranty Group
    {
        id: 'no_warranty',
        label: 'Отказ от гарантии',
        description: 'Скидка за отказ от гарантийного обслуживания',
        type: 'discount',
        value: -0.10,
        exclusiveGroup: 'warranty'
    },
    {
        id: 'ext_warranty',
        label: 'Расширенная гарантия 10 лет',
        description: 'Приоритетное обслуживание и полная защита',
        type: 'surcharge',
        value: 0.20,
        exclusiveGroup: 'warranty'
    },

    // Other Options
    {
        id: 'self_prep',
        label: 'Своя подготовка стен',
        description: 'Вы сами готовите помещение к монтажу',
        type: 'discount',
        value: -0.05
    },
    {
        id: 'no_cleaning',
        label: 'Без уборки',
        description: 'Мы не вывозим мусор после работ',
        type: 'discount',
        value: -0.03
    },
    {
        id: 'urgent',
        label: 'Срочный выезд',
        description: 'Монтаж в день обращения или на следующий',
        type: 'surcharge',
        value: 0.20
    },
    {
        id: 'high_ceiling',
        label: 'Высокие потолки (>3м)',
        description: 'Наценка за сложность работ на высоте',
        type: 'surcharge',
        value: 0.10
    }
];
