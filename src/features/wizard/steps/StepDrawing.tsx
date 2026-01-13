"use client";

import { useWizardStore } from "@/store/wizardStore";
import { RoomCanvas } from "@/features/room-designer/components/RoomCanvas";
import { useState } from "react";
import { Magnet, RotateCcw } from "lucide-react";

export function StepDrawing() {
    const { vertices, setVertices } = useWizardStore();
    const [snapToGrid, setSnapToGrid] = useState(true);

    const handleReset = () => {
        // Reset to a basic rectangle
        setVertices([
            { x: 0, y: 0 },
            { x: 400, y: 0 },
            { x: 400, y: 300 },
            { x: 0, y: 300 },
        ]);
    };

    return (
        <div className="relative w-full h-full bg-slate-950 overflow-hidden">
            {/* TOOLBAR */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex gap-2 bg-slate-900/80 backdrop-blur p-2 rounded-xl border border-slate-700 shadow-xl">
                <button
                    onClick={() => setSnapToGrid(!snapToGrid)}
                    className={`p-2 rounded-lg transition-colors ${snapToGrid
                            ? "bg-orange-500/20 text-orange-500 border border-orange-500/50"
                            : "bg-transparent text-slate-400 hover:bg-slate-800"
                        }`}
                    title="Прилипание к сетке (Магнит)"
                >
                    <Magnet size={20} />
                </button>

                <div className="w-px bg-slate-700 mx-1" />

                <button
                    onClick={handleReset}
                    className="p-2 rounded-lg bg-transparent text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                    title="Сбросить форму"
                >
                    <RotateCcw size={20} />
                </button>
            </div>

            {/* CANVAS */}
            <RoomCanvas
                vertices={vertices}
                onVerticesChange={setVertices}
                snapToGrid={snapToGrid}
                pixelsPerCm={5} // Fixed scale for now
            />
        </div>
    );
}
