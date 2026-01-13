"use client";

import { useWizardStore } from "@/store/wizardStore";
import { PROFILES } from "@/config/profiles";
import { RoomCanvas } from "@/features/room-designer/components/RoomCanvas";
import { useState } from "react";
import { Check, Info } from "lucide-react";

export function StepProfile() {
    const {
        vertices,
        wallProfiles,
        setWallProfile,
        setAllWallsProfile
    } = useWizardStore();

    const [selectedProfileId, setSelectedProfileId] = useState<string>(PROFILES[0].id);

    const handleWallClick = (wallIndex: number) => {
        setWallProfile(wallIndex, selectedProfileId);
    };

    const handleApplyAll = () => {
        setAllWallsProfile(selectedProfileId);
    };

    const activeProfile = PROFILES.find(p => p.id === selectedProfileId);

    return (
        <div className="relative w-full h-full bg-slate-950 overflow-hidden">

            {/* LAYER 1: CANVAS (Background) */}
            <div className="absolute inset-0">
                <RoomCanvas
                    vertices={vertices}
                    wallProfiles={wallProfiles}
                    onWallClick={handleWallClick}
                    readOnly={true} // Locks geometry
                    activeProfileId={selectedProfileId}
                    snapToGrid={false}
                    isDrawing={false}
                    pixelsPerCm={5}
                />
            </div>

            {/* LAYER 2: FLOATING MENU (Top Left) */}
            <div className="absolute top-4 left-4 z-10 w-72 bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-2xl p-4 shadow-2xl flex flex-col gap-4 max-h-[calc(100%-2rem)] overflow-y-auto">
                <div>
                    <h2 className="text-lg font-medium text-white mb-1">Профили</h2>
                    <p className="text-xs text-slate-400">
                        Выберите профиль и нажмите на стену
                    </p>
                </div>

                <div className="flex flex-col gap-2">
                    {PROFILES.map((profile) => {
                        const isSelected = selectedProfileId === profile.id;
                        return (
                            <button
                                key={profile.id}
                                onClick={() => setSelectedProfileId(profile.id)}
                                className={`text-left p-3 rounded-xl border transition-all duration-200 relative group ${isSelected
                                        ? "bg-slate-800 border-orange-500 shadow-lg shadow-orange-500/10"
                                        : "bg-slate-950/50 border-slate-700 hover:border-slate-500 hover:bg-slate-800"
                                    }`}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className={`font-medium text-sm ${isSelected ? "text-orange-400" : "text-slate-200"}`}>
                                        {profile.name}
                                    </span>
                                    {isSelected && <Check size={14} className="text-orange-500" />}
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full border border-slate-600/50" style={{ backgroundColor: profile.color }} />
                                    <span className="text-xs text-slate-500 group-hover:text-slate-400 transition-colors">
                                        {profile.price} ₽/м
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>

                <div className="pt-2 border-t border-slate-700/50">
                    <button
                        onClick={handleApplyAll}
                        className="w-full py-2.5 rounded-xl bg-slate-800 border border-slate-600 text-slate-200 text-sm hover:bg-slate-700 hover:text-white hover:border-orange-500/50 transition font-medium active:scale-95"
                    >
                        Применить ко всем стенам
                    </button>
                </div>
            </div>

            {/* LAYER 3: LEGEND / INFO (Top Right) */}
            {activeProfile && (
                <div className="absolute top-4 right-4 z-10 bg-slate-900/80 backdrop-blur px-4 py-2 rounded-lg border border-slate-700 text-slate-300 text-sm shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
                    <Info size={16} className="text-orange-500" />
                    <span>Выбран инструмент: <span className="text-white font-medium">{activeProfile.name}</span></span>
                </div>
            )}

            {/* HINT OVERLAY (Bottom Center - Optional) */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-0 opacity-50">
                <p className="text-xs text-slate-500 bg-slate-950/50 px-3 py-1 rounded-full backdrop-blur">
                    Кликните на стену для окрашивания
                </p>
            </div>

        </div>
    );
}
