import React from 'react';
import { cn } from '@/lib/utils';
import { Wand2, Layers } from 'lucide-react';

interface RoomControlsProps {
    texture: string;
    wallType: string;
    onTextureChange: (val: string) => void;
    onWallChange: (val: string) => void;
}

export function RoomControls({ texture, wallType, onTextureChange, onWallChange }: RoomControlsProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-white p-4 rounded-2xl border border-slate-100">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
                    <Layers size={18} />
                    Фактура полотна
                </label>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                    {['matte', 'satin', 'gloss'].map((t) => (
                        <button
                            key={t}
                            onClick={() => onTextureChange(t)}
                            className={cn(
                                "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                                texture === t ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                            )}
                        >
                            {t === 'matte' ? 'Матовый' : t === 'satin' ? 'Сатин' : 'Глянец'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
                    <Wand2 size={18} />
                    Тип стен
                </label>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                    {['concrete', 'tile', 'granite'].map((t) => (
                        <button
                            key={t}
                            onClick={() => onWallChange(t)}
                            className={cn(
                                "flex-1 py-1 px-1 rounded-lg text-xs font-medium transition-all sm:text-sm sm:py-2",
                                wallType === t ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                            )}
                        >
                            {t === 'concrete' ? 'Бетон' : t === 'tile' ? 'Плитка (+2к)' : 'Керамогр. (+4к)'}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
