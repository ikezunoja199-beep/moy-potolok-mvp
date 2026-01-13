export interface Profile {
    id: string;
    name: string;
    color: string;
    price: number;
}

export const PROFILES: Profile[] = [
    {
        id: "standard",
        name: "Стандарт (ПВХ)",
        color: "#94a3b8", // Light Slate
        price: 300,
    },
    {
        id: "shadow",
        name: "Теневой (EuroKraab)",
        color: "#0f172a", // Dark Slate
        price: 1200,
    },
    {
        id: "floating",
        name: "Парящий (С подсветкой)",
        color: "#f59e0b", // Amber/Gold
        price: 1500,
    },
];
