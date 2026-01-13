"use client";

import { ArrowLeft, Pencil, Check, Trash2, Magnet } from 'lucide-react';
import { useState, useRef, useEffect } from "react";
import { RoomCanvas } from "@/features/room-designer/components/RoomCanvas";
import { ShapeSelector } from "@/features/room-designer/components/ShapeSelector";
import { MeasurementsSidebar } from "@/features/room-designer/components/MeasurementsSidebar";
import { Point, distance, centerPolygon, simplifyPoints } from "@/features/room-designer/utils/geometry";

type DesignerMode = 'selection' | 'designer';

export default function RoomDesignerLabPage() {
    const [mode, setMode] = useState<DesignerMode>('selection');
    const [vertices, setVertices] = useState<Point[]>([]);
    const [selectedWallIndex, setSelectedWallIndex] = useState<number | null>(null);
    const canvasContainerRef = useRef<HTMLDivElement>(null);

    // Scale Factor: How many pixels represent 1 cm. Initial is null (calibrated on first input)
    const [pixelsPerCm, setPixelsPerCm] = useState<number | null>(null);
    const [snapToGrid, setSnapToGrid] = useState(true);

    const handleShapeSelect = (template: any) => {
        // [NEW] Free Draw Entry Point
        if (template.id === 'custom') {
            setVertices([]);
            setPixelsPerCm(null);
            setMode('designer');
            setIsDrawing(true);
            return;
        }

        const safeWidth = window.innerWidth > 1200 ? 1200 : window.innerWidth - 400;
        const safeHeight = window.innerHeight > 600 ? 600 : window.innerHeight - 200;

        const centeredPath = centerPolygon(template.defaultPath, safeWidth, safeHeight);

        setVertices(centeredPath);
        setPixelsPerCm(null); // Reset scale for new shape
        setMode('designer');
    };

    const handleBackToSelection = () => {
        setMode('selection');
        setVertices([]);
        setSelectedWallIndex(null);
        setPixelsPerCm(null);
    };

    const handleWallSelect = (index: number | null) => {
        console.log(`[Page] handleWallSelect called with index: ${index}`);
        setSelectedWallIndex(index);
    };

    const handleWallUpdate = (newLengthCm: number) => {
        if (selectedWallIndex === null || vertices.length < 3) return;

        const p1 = vertices[selectedWallIndex];
        const p2Index = (selectedWallIndex + 1) % vertices.length;
        const p2 = vertices[p2Index];

        const currentDistPx = distance(p1, p2);
        if (currentDistPx === 0) return;

        // CASE 1: No Scale Set -> Establish Scale
        if (pixelsPerCm === null) {
            // User says "This wall is 300cm". It is currently X pixels.
            // Scale = X px / 300 cm
            const newScale = currentDistPx / newLengthCm;
            setPixelsPerCm(newScale);
            // Geometry doesn't change, just the meaning of the pixels
        }
        // CASE 2: Scale Exists -> Resize Geometry
        else {
            // Target length in pixels
            const targetLengthPx = newLengthCm * pixelsPerCm;

            // Calculate shift vector
            // Direction: p1 -> p2
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const length = Math.sqrt(dx * dx + dy * dy);

            const unitX = dx / length;
            const unitY = dy / length;

            // New P2 position
            // We actually need the diff to shift everything
            const diffLen = targetLengthPx - currentDistPx;
            const shiftX = unitX * diffLen;
            const shiftY = unitY * diffLen;

            // Apply shift to P2 and ALL subsequent vertices to maintain angles/rigid body
            // Note: If we are modifying the last segment (closing loop), this acts weirdly 
            // but requirements say "shift all subsequent".
            // If p2Index is 0 (last wall closing to start), we iterate from 0 to ...?
            // "Subsequent" usually means indices > p1Index.

            const newVertices = [...vertices];

            // If we are at the end, wrapping around
            if (p2Index === 0) {
                // The "second vertex" is 0. If we move 0, we should move everything?
                // Or typically, we consider the wall to be p[i] -> p[i+1].
                // If i=last, scale the wall by moving p[0]?? No, typically we move p[i+1] (which doesn't exist, it's 0).
                // Let's assume we simply can't "push" the start point if we are working on the closing wall without rotating the whole thing.
                // For now, let's just move p2Index (0) and everything else stays? That breaks the shape.
                // Let's Skip this edge case or handle smoothly:
                // Move p[0] means shifting the whole shape's origin relative to p[last].
                // Let's shift p[0] and ALL other points (1...N-1)? That's just moving the whole shape.
                // Let's shift p[0] ONLY? That changes p[0]->p[1] wall too.
                // Simplest Lab Logic: Shift p2 and everything after it in the array.
                // If p2Index is 0, we shift 0, 1, 2... end. (Whole shape moves).
            }

            // Standard Logic: Shift vertices from p2Index to end of array
            // If p2Index < selectedWallIndex (wrapped), we are adjusting the loop closer.
            // Simplest interpretation of "Shift subsequent":

            if (p2Index > selectedWallIndex) {
                // Normal case: p1=i, p2=i+1. Shift i+1, i+2... end.
                for (let i = p2Index; i < newVertices.length; i++) {
                    newVertices[i] = {
                        x: newVertices[i].x + shiftX,
                        y: newVertices[i].y + shiftY
                    };
                }
            } else {
                // Wrapped case (Last wall). p1=end, p2=0.
                // We move p2 (0). And subsequent (1, 2...)?
                // Yes, effectively moving the whole shape "away" from the last point.
                for (let i = 0; i < newVertices.length; i++) {
                    newVertices[i] = {
                        x: newVertices[i].x + shiftX,
                        y: newVertices[i].y + shiftY
                    };
                }
            }

            setVertices(newVertices);
        }

        setSelectedWallIndex(null);
    };

    // Draw Mode State
    const [isDrawing, setIsDrawing] = useState(false);
    const [drawStartPoint, setDrawStartPoint] = useState<Point | null>(null);
    const [cursorPos, setCursorPos] = useState<Point | null>(null);

    const handleToggleDrawMode = () => {
        setIsDrawing(!isDrawing);
        setDrawStartPoint(null);
        setCursorPos(null);
        // Deselect any selected wall when entering draw mode
        if (!isDrawing) setSelectedWallIndex(null);
    };

    const handleCanvasMouseMove = (point: Point) => {
        if (!isDrawing) return;

        let target = point;

        // SNAP LOGIC: If we have enough points to close the loop
        if (vertices.length >= 3) {
            const startNode = vertices[0];
            const dist = Math.sqrt(
                Math.pow(point.x - startNode.x, 2) +
                Math.pow(point.y - startNode.y, 2)
            );

            // Snap distance: 25 pixels
            if (dist < 25) {
                target = startNode;
            }
        }

        setCursorPos(target);
    };

    const handleCanvasClick = (point: Point) => {
        if (!isDrawing) return;

        // 1. TRY CLOSING LOOP
        if (vertices.length >= 3) {
            const startNode = vertices[0];
            const dist = Math.sqrt(
                Math.pow(point.x - startNode.x, 2) +
                Math.pow(point.y - startNode.y, 2)
            );

            if (dist < 25) {
                // Clicked near start -> Close shape

                // OPTIMIZE: Remove collinear points (simplify straight walls)
                const simplified = simplifyPoints(vertices);
                setVertices(simplified);

                setIsDrawing(false);
                setDrawStartPoint(null);
                setCursorPos(null);
                return;
            }
        }

        // 2. ADD NEW POINT
        const newVertices = [...vertices];

        if (newVertices.length === 0 && !drawStartPoint) {
            // Very first click
            setDrawStartPoint(point);
            setVertices([point]);
        } else {
            // Subsequent clicks
            newVertices.push(point);
            setVertices(newVertices);
            setDrawStartPoint(point);
        }
    };

    const handleClear = () => {
        if (confirm('Очистить чертеж?')) {
            setVertices([]);
            setDrawStartPoint(null);
            setCursorPos(null);
            setIsDrawing(true); // Usually clear implies restart drawing
            setPixelsPerCm(null);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 p-2 md:p-6 text-slate-100 flex flex-col">
            <header className="mb-2 flex items-center justify-between shrink-0">

                {mode === 'designer' && (
                    <div className="flex flex-row flex-wrap gap-2">
                        <button
                            onClick={handleBackToSelection}
                            className="px-3 py-1 text-sm font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-lg transition-colors border border-slate-700 flex items-center gap-2"
                        >
                            <ArrowLeft size={16} />
                            <span>Назад</span>
                        </button>

                        <button
                            onClick={() => setSnapToGrid(!snapToGrid)}
                            className={`px-3 py-1 text-sm font-medium rounded-lg transition-colors border flex items-center gap-2 ${snapToGrid
                                ? "bg-blue-600 text-white border-blue-500 hover:bg-blue-700"
                                : "text-slate-300 bg-slate-800 border-slate-700 hover:bg-slate-700 hover:text-white"
                                }`}
                        >
                            <Magnet size={16} />
                            <span>Магнит</span>
                        </button>

                        <button
                            onClick={handleToggleDrawMode}
                            className={`px-3 py-1 text-sm font-medium rounded-lg transition-colors border flex items-center gap-2 ${isDrawing
                                ? "bg-orange-600 text-white border-orange-500 hover:bg-orange-700"
                                : "text-slate-300 bg-slate-800 border-slate-700 hover:bg-slate-700 hover:text-white"
                                }`}
                        >
                            {isDrawing ? <Check size={16} /> : <Pencil size={16} />}
                            <span>{isDrawing ? "Готово" : "Рисовать"}</span>
                        </button>

                        <button
                            onClick={handleClear}
                            className="px-3 py-1 text-sm font-medium text-red-400 bg-slate-800 hover:bg-red-900/30 hover:text-red-300 rounded-lg transition-colors border border-slate-700 flex items-center gap-2"
                        >
                            <Trash2 size={16} />
                            <span>Очистить</span>
                        </button>
                    </div>
                )}
            </header>

            <main className="flex-1 flex flex-col md:flex-row gap-2 overflow-hidden relative">
                {mode === 'selection' ? (
                    <div className="w-full h-full flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900/50 p-6">
                        <ShapeSelector onSelect={handleShapeSelect} />
                    </div>
                ) : (
                    <>
                        {/* Canvas Area (Left) */}
                        <div
                            ref={canvasContainerRef}
                            className="flex-1 relative rounded-xl overflow-hidden border border-slate-700 bg-[#1a1a1a] min-h-[500px] md:min-h-0"
                        >
                            <RoomCanvas
                                vertices={vertices}
                                onVerticesChange={setVertices}
                                onWallSelect={handleWallSelect}
                                selectedWallIndex={selectedWallIndex}
                                pixelsPerCm={pixelsPerCm}
                                snapToGrid={snapToGrid}
                                onWallLengthSave={handleWallUpdate}
                                onWallInputCancel={() => setSelectedWallIndex(null)}
                                // Drawing Props
                                isDrawing={isDrawing}
                                drawStartPoint={drawStartPoint}
                                cursorPos={cursorPos}
                                onCanvasClick={handleCanvasClick}
                                onCanvasMouseMove={handleCanvasMouseMove}
                            />
                        </div>

                        {/* Sidebar (Right) */}
                        <div className="w-full md:w-[350px] shrink-0 h-auto md:h-full overflow-y-auto">
                            <MeasurementsSidebar
                                vertices={vertices}
                                selectedWallIndex={selectedWallIndex}
                                onWallSelect={handleWallSelect}
                                pixelsPerCm={pixelsPerCm}
                            />
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
