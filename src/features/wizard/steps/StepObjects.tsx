"use client";

import { useWizardStore } from "@/store/wizardStore";
import { CATALOG, CATEGORIES, CatalogItem } from "@/config/catalog";
import { useState } from "react";
import { Lightbulb, LampCeiling, SplitSquareHorizontal, CircleDashed, Fan, Blinds, GalleryHorizontalEnd, ArrowRight } from "lucide-react";
import { RoomCanvas } from "@/features/room-designer/components/RoomCanvas";
import { getPolygonCentroid } from "@/features/room-designer/utils/geometry";

// Simple UUID generator
function uuidv4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

export function StepObjects() {
    const {
        items,
        addItem,
        setItems,
        vertices,
        nextStep
    } = useWizardStore();

    const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].id);

    const handleAddItem = (item: CatalogItem) => {
        // Calculate center of the room to place the item
        let startX = 200;
        let startY = 150;

        if (vertices.length > 2) {
            const centroid = getPolygonCentroid(vertices);
            startX = centroid.x;
            startY = centroid.y;
        }

        addItem({
            ...item,
            uuid: uuidv4(),
            x: startX,
            y: startY,
            rotation: 0
        });
    };

    const filteredItems = CATALOG.filter(item => item.category === activeCategory);

    const getIcon = (name: string) => {
        switch (name) {
            case 'Lightbulb': return <Lightbulb size={24} />;
            case 'LampCeiling': return <LampCeiling size={24} />;
            case 'SplitSquareHorizontal': return <SplitSquareHorizontal size={24} />;
            case 'CircleDashed': return <CircleDashed size={24} />;
            case 'Fan': return <Fan size={24} />;
            case 'Blinds': return <Blinds size={24} />;
            case 'GalleryHorizontalEnd': return <GalleryHorizontalEnd size={24} />;
            default: return <Lightbulb size={24} />;
        }
    };

    return (
        <div className="relative w-full h-full bg-slate-950 overflow-hidden flex">

            {/* 1. MAIN CANVAS AREA */}
            <div className="flex-1 relative cursor-crosshair">
                <RoomCanvas
                    vertices={vertices}
                    onVerticesChange={() => { }} // Read-only geometry
                    readOnly={true} // Walls are read-only

                    // Items are interactive
                    items={items}
                    onItemsChange={setItems}

                    snapToGrid={false} // Maybe true?
                    onWallSelect={() => { }}
                />


            </div>

            {/* 2. FLOATING CATALOG SIDEBAR */}
            <div className="w-80 bg-slate-900/95 backdrop-blur-xl border-l border-slate-800 flex flex-col shadow-2xl z-20">
                <div className="p-6 border-b border-slate-800">
                    <h2 className="text-xl font-light text-white">Каталог Объектов</h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Категория: <span className="text-orange-400">{CATEGORIES.find(c => c.id === activeCategory)?.label}</span>
                    </p>
                </div>

                {/* CATEGORY TABS (Compact) */}
                <div className="flex overflow-x-auto p-2 gap-1 border-b border-slate-800 scrollbar-hide">
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setActiveCategory(cat.id)}
                            className={`whitespace-nowrap px-3 py-2 rounded-lg text-sm transition-all ${activeCategory === cat.id
                                ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                                : "text-slate-400 hover:bg-slate-800"
                                }`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>

                {/* ITEMS GRID */}
                <div className="flex-1 overflow-y-auto p-4 content-start">
                    <div className="grid grid-cols-2 gap-3">
                        {filteredItems.map(item => (
                            <button
                                key={item.id}
                                onClick={() => handleAddItem(item)}
                                className="group bg-slate-800/50 border border-slate-700 rounded-xl p-3 flex flex-col items-center gap-3 transition-all hover:border-orange-500 hover:bg-slate-800 hover:shadow-lg active:scale-95 text-left"
                            >
                                <div className="w-10 h-10 rounded-full bg-slate-950 flex items-center justify-center text-slate-400 group-hover:text-orange-500 transition-colors">
                                    {getIcon(item.icon)}
                                </div>
                                <div className="text-center w-full">
                                    <div className="text-slate-200 text-xs font-medium truncate w-full">{item.name}</div>
                                    <div className="text-slate-500 text-[10px]">{item.price} ₽</div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}
