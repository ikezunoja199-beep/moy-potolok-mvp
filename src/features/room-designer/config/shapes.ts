import { Point } from "@/store/wizardStore";

export interface RoomTemplate {
    id: string;
    label: string;
    icon: string; // lucide icon name or visual description
    vertices: Point[];
}

export const ROOM_TEMPLATES: RoomTemplate[] = [
    {
        id: "rect",
        label: "Прямоугольник",
        icon: "Square",
        vertices: [
            { x: 0, y: 0 },
            { x: 400, y: 0 },
            { x: 400, y: 300 },
            { x: 0, y: 300 },
        ],
    },
    {
        id: "l-shape",
        label: "Г-образная",
        icon: "CornerDownRight",
        vertices: [
            { x: 0, y: 0 },
            { x: 400, y: 0 },
            { x: 400, y: 200 },
            { x: 200, y: 200 },
            { x: 200, y: 400 },
            { x: 0, y: 400 }
        ],
    },
    {
        id: "custom",
        label: "Свой вариант",
        icon: "PenTool",
        vertices: [
            { x: 0, y: 0 },
            { x: 400, y: 0 },
            { x: 400, y: 300 },
            { x: 0, y: 300 },
        ],
    },
];
