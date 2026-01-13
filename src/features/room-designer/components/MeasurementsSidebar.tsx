import { Point, calculatePolygonArea, calculatePolygonPerimeter, distance, getVertexLabel } from "../utils/geometry";
import { CheckCircle2, Ruler, Square, BoxSelect } from "lucide-react";

interface MeasurementsSidebarProps {
    vertices: Point[];
    selectedWallIndex: number | null;
    onWallSelect: (index: number) => void;
    pixelsPerCm?: number | null;
}

export function MeasurementsSidebar({ vertices, selectedWallIndex, onWallSelect, pixelsPerCm }: MeasurementsSidebarProps) {
    // 1. Calculate Stats
    // Area: sq cm -> sq meters
    // IF pixelsPerCm: AreaCm = areaPx / scale^2.
    // IF !pixelsPerCm: AreaCm = areaPx. (Uncalibrated)

    let areaSqM = "0.00";
    let perimeterM = "0.00";

    const rawAreaPx = calculatePolygonArea(vertices);
    const rawPerimeterPx = calculatePolygonPerimeter(vertices);

    if (pixelsPerCm) {
        const areaCm = rawAreaPx / (pixelsPerCm * pixelsPerCm);
        areaSqM = (areaCm / 10000).toFixed(2);

        const perimeterCm = rawPerimeterPx / pixelsPerCm;
        perimeterM = (perimeterCm / 100).toFixed(2);
    } else {
        // Uncalibrated fallback (1px = 1cm)
        areaSqM = (rawAreaPx / 10000).toFixed(2);
        perimeterM = (rawPerimeterPx / 100).toFixed(2);
    }

    // Helper for walls
    const getLengthCm = (p1: Point, p2: Point) => {
        const dist = distance(p1, p2);
        if (pixelsPerCm) return Math.round(dist / pixelsPerCm);
        return Math.round(dist);
    };

    const isComplete = vertices.length > 2; // Basic check

    return (
        <aside className="w-full h-full flex flex-col gap-6 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
            <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                    Measurements
                </h3>
            </div>

            {/* Global Stats */}
            <div className="grid gap-4">
                <div className="flex items-center gap-4 rounded-lg bg-slate-800 p-4 border border-slate-700">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500">
                        <Square className="h-5 w-5" />
                    </div>
                    <div>
                        <div className="text-xs font-medium text-slate-400 uppercase">Area</div>
                        <div className="text-xl font-bold text-slate-100">{areaSqM} m²</div>
                    </div>
                </div>

                <div className="flex items-center gap-4 rounded-lg bg-slate-800 p-4 border border-slate-700">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                        <Ruler className="h-5 w-5" />
                    </div>
                    <div>
                        <div className="text-xs font-medium text-slate-400 uppercase">Perimeter</div>
                        <div className="text-xl font-bold text-slate-100">{perimeterM} m</div>
                    </div>
                </div>
            </div>
        </aside>
    );
}
