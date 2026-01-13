export type ItemCategory = 'lighting' | 'cornice' | 'engineering';
export type ItemType = 'point' | 'line';

export interface CatalogItem {
    id: string;
    name: string;
    category: ItemCategory;
    type: ItemType;
    price: number;
    icon: string; // Lucide icon name
    previewUrl?: string;
    description?: string;
}

export const CATALOG: CatalogItem[] = [
    // Lighting
    {
        id: "spot-gx53",
        name: "Светильник GX-53",
        category: "lighting",
        type: "point",
        price: 600,
        icon: "Lightbulb",
    },
    {
        id: "chandelier",
        name: "Люстра",
        category: "lighting",
        type: "point",
        price: 1500,
        icon: "LampCeiling",
    },
    {
        id: "track-overlay",
        name: "Трек накладной",
        category: "lighting",
        type: "line",
        price: 2000,
        icon: "SplitSquareHorizontal",
    },

    // Engineering
    {
        id: "pipe-bypass",
        name: "Обвод трубы",
        category: "engineering",
        type: "point",
        price: 300,
        icon: "CircleDashed",
    },
    {
        id: "vent",
        name: "Вытяжка",
        category: "engineering",
        type: "point",
        price: 500,
        icon: "Fan",
    },

    // Cornice
    {
        id: "cornice-pk5",
        name: "Карниз ПК-5",
        category: "cornice",
        type: "line",
        price: 2500,
        icon: "Blinds",
    },
    {
        id: "cornice-pk14",
        name: "Карниз ПК-14",
        category: "cornice",
        type: "line",
        price: 3000,
        icon: "GalleryHorizontalEnd",
    },
];

export const CATEGORIES: { id: ItemCategory; label: string }[] = [
    { id: 'lighting', label: 'Освещение' },
    { id: 'cornice', label: 'Карнизы' },
    { id: 'engineering', label: 'Инженерные системы' },
];
