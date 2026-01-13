"use client";

import { useWizardStore } from "@/store/wizardStore";
import { ROOM_TEMPLATES } from "@/features/room-designer/config/shapes";
import { Square, CornerDownRight, PenTool } from "lucide-react";

export function StepShape() {
    const { setVertices, nextStep } = useWizardStore();

    const handleSelect = (vertices: typeof ROOM_TEMPLATES[0]["vertices"]) => {
        setVertices(vertices);
        nextStep();
    };

    const getIcon = (iconName: string) => {
        switch (iconName) {
            case "Square":
                return <Square size={48} className="text-orange-500" />;
            case "CornerDownRight":
                return <CornerDownRight size={48} className="text-orange-500" />;
            case "PenTool":
                return <PenTool size={48} className="text-orange-500" />;
            default:
                return <Square size={48} className="text-orange-500" />;
        }
    };

    return (
        <div className="flex flex-col items-center justify-center p-8 h-full">
            <h2 className="text-3xl font-light text-white mb-8">
                Выберите форму помещения
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full">
                {ROOM_TEMPLATES.map((template) => (
                    <button
                        key={template.id}
                        onClick={() => handleSelect(template.vertices)}
                        className="group flex flex-col items-center justify-center p-8 bg-slate-800 rounded-2xl border border-slate-700 transition-all duration-300 hover:bg-slate-700 hover:border-orange-500 hover:shadow-xl hover:shadow-orange-500/10 active:scale-95"
                    >
                        <div className="mb-6 p-4 bg-slate-900 rounded-full group-hover:bg-slate-800 transition-colors">
                            {getIcon(template.icon)}
                        </div>
                        <span className="text-xl font-medium text-slate-200 group-hover:text-white transition-colors">
                            {template.label}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}
