"use client";

import { useEffect, useRef, useState } from "react";
import { Point, getVertexLabel, getPolygonCentroid, calculatePolygonArea, distance, getDistanceToSegment } from "../utils/geometry";
import { WallInput } from "./WallInput";
import { PlacedItem } from "@/store/wizardStore";

interface RoomCanvasProps {
    vertices: Point[]; // Controlled prop
    onVerticesChange?: (vertices: Point[]) => void;
    onWallSelect?: (index: number | null) => void;
    selectedWallIndex?: number | null;
    pixelsPerCm?: number | null;
    // snapToGrid already defined below, removing duplicate


    // Callbacks for Wall Input
    onWallLengthSave?: (newLength: number) => void;
    onWallInputCancel?: () => void;

    // Drawing Mode Props
    isDrawing?: boolean;
    drawStartPoint?: Point | null;
    cursorPos?: Point | null;
    onCanvasClick?: (point: Point) => void;
    onCanvasMouseMove?: (point: Point) => void;
    snapToGrid?: boolean; // Default true

    // Step 3: Profiles
    wallProfiles?: Record<number, string>;
    activeProfileId?: string | null;

    // Interactions
    readOnly?: boolean;
    onWallClick?: (index: number) => void;

    // Step 4: Items
    items?: PlacedItem[];
    onItemsChange?: (items: PlacedItem[]) => void;
}
interface Transform {
    x: number;
    y: number;
    scale: number;
}

export function RoomCanvas({
    vertices,
    onVerticesChange,
    onWallSelect,
    selectedWallIndex,
    pixelsPerCm,
    onWallLengthSave,
    onWallInputCancel,
    isDrawing,
    drawStartPoint,
    cursorPos,
    onCanvasClick,
    onCanvasMouseMove,
    snapToGrid = true,
    wallProfiles,
    activeProfileId,
    readOnly,
    onWallClick,
    items = [],
    onItemsChange
}: RoomCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Store hitboxes for badges { wallIndex, x, y, w, h }
    const badgeHitboxes = useRef<{ index: number, x: number, y: number, w: number, h: number }[]>([]);

    const SNAP_SIZE = 1; // 1cm precision
    const VISUAL_GRID_SIZE = 50; // Draw grid lines every 50cm

    const getSnappedPos = (pos: { x: number, y: number }) => {
        if (!snapToGrid) return pos;
        let x = pos.x;
        let y = pos.y;

        // 0. Orthogonal Locking (Angle Snap)
        if (isDrawing && drawStartPoint) {
            const orthoThresholdWorld = 20 / transform.scale;
            const dx = Math.abs(x - drawStartPoint.x);
            const dy = Math.abs(y - drawStartPoint.y);

            if (dx < orthoThresholdWorld) {
                x = drawStartPoint.x;
            } else if (dy < orthoThresholdWorld) {
                y = drawStartPoint.y;
            }
        }

        let snappedX = false;
        let snappedY = false;

        // 1. Smart Alignment
        const thresholdWorld = 5 / transform.scale;
        for (const v of vertices) {
            if (drawStartPoint && v.x === drawStartPoint.x && v.y === drawStartPoint.y) continue;
            if (!snappedX && Math.abs(x - v.x) < thresholdWorld) {
                x = v.x;
                snappedX = true;
            }
            if (!snappedY && Math.abs(y - v.y) < thresholdWorld) {
                y = v.y;
                snappedY = true;
            }
        }

        // 2. Grid Snapping
        if (snapToGrid) {
            if (!snappedX) x = Math.round(x / SNAP_SIZE) * SNAP_SIZE;
            if (!snappedY) y = Math.round(y / SNAP_SIZE) * SNAP_SIZE;
        }

        return { x, y };
    };

    const [transform, setTransform] = useState<Transform>({ x: 0, y: 0, scale: 1 });
    const [isPanning, setIsPanning] = useState(false);
    const [lastMousePos, setLastMousePos] = useState<Point | null>(null);
    const [lastTouchDist, setLastTouchDist] = useState<number | null>(null);
    const [draggedPointIndex, setDraggedPointIndex] = useState<number | null>(null);
    const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);
    const [draggedWallIndex, setDraggedWallIndex] = useState<number | null>(null);
    const [hoveredWallIndex, setHoveredWallIndex] = useState<number | null>(null);
    const [dragStartMousePos, setDragStartMousePos] = useState<{ x: number, y: number } | null>(null);
    const [draggedItemUuid, setDraggedItemUuid] = useState<string | null>(null);
    const [hoveredItemUuid, setHoveredItemUuid] = useState<string | null>(null);

    const autoPanRef = useRef<number | null>(null);
    const panVelocity = useRef<{ x: number, y: number }>({ x: 0, y: 0 });
    const currentScreenPos = useRef<{ x: number, y: number } | null>(null);

    useEffect(() => {
        return () => {
            if (autoPanRef.current) cancelAnimationFrame(autoPanRef.current);
        };
    }, []);

    const startPanLoop = () => {
        if (autoPanRef.current) return;
        const loop = () => {
            if (panVelocity.current.x === 0 && panVelocity.current.y === 0) {
                autoPanRef.current = null;
                return;
            }

            setTransform(prev => {
                const newTransform = {
                    ...prev,
                    x: prev.x + panVelocity.current.x,
                    y: prev.y + panVelocity.current.y
                };

                if (isDrawing && currentScreenPos.current && onCanvasMouseMove) {
                    const worldX = (currentScreenPos.current.x - newTransform.x) / newTransform.scale;
                    const worldY = (currentScreenPos.current.y - newTransform.y) / newTransform.scale;
                    const raw = { x: worldX, y: worldY };
                    onCanvasMouseMove({ x: raw.x, y: raw.y });
                }

                return newTransform;
            });

            autoPanRef.current = requestAnimationFrame(loop);
        };
        loop();
    };

    const toWorld = (screenX: number, screenY: number) => {
        return {
            x: (screenX - transform.x) / transform.scale,
            y: (screenY - transform.y) / transform.scale
        };
    };

    // Helper: Convert World to Screen (for overlays)
    const toScreen = (worldX: number, worldY: number) => {
        return {
            x: worldX * transform.scale + transform.x,
            y: worldY * transform.scale + transform.y
        };
    };

    useEffect(() => {
        drawCanvas();
    }, [vertices, selectedWallIndex, pixelsPerCm, isDrawing, drawStartPoint, cursorPos, transform, snapToGrid, hoveredPointIndex, draggedPointIndex, hoveredWallIndex, draggedWallIndex]);

    useEffect(() => {
        const handleResize = () => {
            const canvas = canvasRef.current;
            if (canvas && canvas.parentElement) {
                const rect = canvas.parentElement.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                    canvas.width = rect.width;
                    canvas.height = rect.height;
                    drawCanvas();
                }
            }
        };
        window.addEventListener('resize', handleResize);
        setTimeout(handleResize, 0);
        return () => window.removeEventListener('resize', handleResize);
    }, [vertices]);

    // --- AUTO-FIT LOGIC ---
    const fitContent = () => {
        const canvas = canvasRef.current;
        if (!canvas || vertices.length === 0) return;

        const rect = canvas.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        if (width === 0 || height === 0) return;

        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        vertices.forEach(v => {
            if (v.x < minX) minX = v.x;
            if (v.x > maxX) maxX = v.x;
            if (v.y < minY) minY = v.y;
            if (v.y > maxY) maxY = v.y;
        });

        const contentW = maxX - minX;
        const contentH = maxY - minY;
        // Avoid division by zero for single points
        if (contentW < 1 || contentH < 1) return;

        const centerX = minX + contentW / 2;
        const centerY = minY + contentH / 2;

        const PADDING = 0.2; // 20% padding around
        const fitW = width * (1 - PADDING);
        const fitH = height * (1 - PADDING);

        let scale = Math.min(fitW / contentW, fitH / contentH);
        // Clamp scale
        scale = Math.min(Math.max(scale, 0.2), 2.0);

        const x = width / 2 - centerX * scale;
        const y = height / 2 - centerY * scale;

        setTransform({ x, y, scale });
    };

    // Trigger Auto-Fit on mount and when vertices change drastically (using length as heuristic)
    useEffect(() => {
        // We use a small timeout to ensure DOM is ready
        const timer = setTimeout(() => {
            fitContent();
        }, 50);
        return () => clearTimeout(timer);
    }, [vertices.length]); // Only re-fit if number of vertices changes (e.g. shape change)


    const getLengthLabel = (start: Point, end: Point) => {
        const d = distance(start, end);
        if (pixelsPerCm) {
            return `${Math.round(d / pixelsPerCm)} cm`;
        }
        return `${Math.round(d)} cm`;
    };

    const drawCanvas = (itemsOverride?: any[]) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Clear Hitboxes
        badgeHitboxes.current = [];

        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.translate(transform.x, transform.y);
        ctx.scale(transform.scale, transform.scale);

        // 1. Draw Grid
        ctx.beginPath();
        ctx.strokeStyle = "#E2E8F0";
        ctx.lineWidth = 1 / transform.scale;

        const topLeft = toWorld(0, 0);
        const bottomRight = toWorld(canvas.width, canvas.height);
        const startX = Math.floor(topLeft.x / VISUAL_GRID_SIZE) * VISUAL_GRID_SIZE;
        const endX = Math.ceil(bottomRight.x / VISUAL_GRID_SIZE) * VISUAL_GRID_SIZE;
        const startY = Math.floor(topLeft.y / VISUAL_GRID_SIZE) * VISUAL_GRID_SIZE;
        const endY = Math.ceil(bottomRight.y / VISUAL_GRID_SIZE) * VISUAL_GRID_SIZE;

        for (let x = startX; x <= endX; x += VISUAL_GRID_SIZE) {
            ctx.moveTo(x, startY);
            ctx.lineTo(x, endY);
        }
        for (let y = startY; y <= endY; y += VISUAL_GRID_SIZE) {
            ctx.moveTo(startX, y);
            ctx.lineTo(endX, y);
        }
        ctx.stroke();

        // 2. Draw Existing Walls
        if (vertices && vertices.length >= 2) {
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            const isClosed = vertices.length > 2 && distance(vertices[0], vertices[vertices.length - 1]) < 1;
            const effectiveCount = isClosed ? vertices.length - 1 : vertices.length;

            let cx = 0, cy = 0;
            if (effectiveCount > 0) {
                for (let i = 0; i < effectiveCount; i++) {
                    cx += vertices[i].x;
                    cy += vertices[i].y;
                }
                cx /= effectiveCount;
                cy /= effectiveCount;
            }

            // Fill Floor
            if (!isDrawing && vertices.length >= 3) {
                ctx.beginPath();
                ctx.moveTo(vertices[0].x, vertices[0].y);
                for (let i = 1; i < vertices.length; i++) {
                    ctx.lineTo(vertices[i].x, vertices[i].y);
                }
                ctx.closePath();
                ctx.fillStyle = "rgba(226, 232, 240, 0.5)";
                ctx.fill();
            }

            // Draw Walls
            for (let i = 0; i < vertices.length; i++) {
                const nextIndex = (i + 1) % vertices.length;
                if (isDrawing && nextIndex === 0) continue;

                const start = vertices[i];
                const end = vertices[nextIndex];
                if (!start || !end) continue;

                const isSelected = selectedWallIndex === i;
                const isHovered = hoveredWallIndex === i;
                const isDragged = draggedWallIndex === i;

                ctx.beginPath();
                ctx.moveTo(start.x, start.y);
                ctx.lineTo(end.x, end.y);

                let strokeColor = "#334155";
                let lineWidth = 3 / transform.scale;
                if (isDragged) {
                    strokeColor = "#f97316";
                    lineWidth = 5 / transform.scale;
                } else if (isHovered) {
                    strokeColor = "#ea580c";
                    lineWidth = 4 / transform.scale;
                } else if (isSelected) {
                    strokeColor = "#2563EB";
                } else if (wallProfiles && wallProfiles[i]) {
                    // Check if there is a profile assigned
                    const pid = wallProfiles[i];
                    // We need to resolve color. Since we can't easily import PROFILES here without circle dependency issues if config imports store, 
                    // we better assume we can. Config is likely pure.
                    // But actually, let's just use a hardcoded lookup or pass colors? 
                    // No, let's import the config at the top.
                    // For this replacement, I'll assume we imported PROFILES or look it up dynamically if possible.
                    // Wait, I haven't imported PROFILES yet. I should do that in a separate replacement or this one.
                    // Let's assume I'll add the import in a bit.
                    strokeColor = "#94a3b8"; // Default fallback
                    if (pid === 'shadow') strokeColor = "#1e293b";
                    if (pid === 'floating') strokeColor = "#f59e0b";
                    if (pid === 'standard') strokeColor = "#cbd5e1";

                    // Better:
                    // const profile = PROFILES.find(p => p.id === pid);
                    // if (profile) strokeColor = profile.color;
                }

                ctx.lineWidth = lineWidth;
                ctx.strokeStyle = strokeColor;
                ctx.stroke();
            }

            // Draw Corners
            const baseCornerRadius = 5 / transform.scale;
            const hoveredRadius = 8 / transform.scale;
            const borderW = 1.5 / transform.scale;

            for (let i = 0; i < effectiveCount; i++) {
                const p = vertices[i];
                const isHovered = hoveredPointIndex === i;
                const isDragged = draggedPointIndex === i;
                const r = (isHovered || isDragged) ? hoveredRadius : baseCornerRadius;

                ctx.beginPath();
                ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
                ctx.fillStyle = isDragged ? "#f97316" : "#FFFFFF";
                ctx.fill();
                ctx.lineWidth = borderW;
                ctx.strokeStyle = (isHovered || isDragged) ? "#ea580c" : "#2563EB";
                ctx.stroke();
            }

            // Draw Corner Labels
            ctx.font = `bold ${14 / transform.scale}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = "#0F172A";

            for (let i = 0; i < effectiveCount; i++) {
                const p = vertices[i];
                const dx = p.x - cx;
                const dy = p.y - cy;
                const len = Math.sqrt(dx * dx + dy * dy);
                const offset = 20 / transform.scale;
                const lx = p.x + (len > 0 ? (dx / len) * offset : 0);
                const ly = p.y + (len > 0 ? (dy / len) * offset : 0);
                ctx.fillText(getVertexLabel(i), lx, ly);
            }

            // Draw Measurement Badges
            const badgeFontSize = 14;
            ctx.font = `bold ${badgeFontSize}px sans-serif`;

            for (let i = 0; i < vertices.length; i++) {
                const nextIndex = (i + 1) % vertices.length;
                if (isDrawing && nextIndex === 0) continue;

                const start = vertices[i];
                const end = vertices[nextIndex];
                if (!start || !end) continue;

                const distWorld = distance(start, end);
                const distScreen = distWorld * transform.scale;
                if (distScreen < 20) continue;

                const midX = (start.x + end.x) / 2;
                const midY = (start.y + end.y) / 2;
                const dx = end.x - start.x;
                const dy = end.y - start.y;
                const len = Math.hypot(dx, dy);

                // Normal vector
                let nx = -dy / len;
                let ny = dx / len;

                // Smart Offset Direction: Always point AWAY from centroid
                const testX = midX + nx * 10;
                const testY = midY + ny * 10;
                const d1 = Math.hypot(testX - cx, testY - cy);
                const d2 = Math.hypot((midX - nx * 10) - cx, (midY - ny * 10) - cy);

                // If moving in direction of normal gets us closer to center, FLIP IT
                if (d1 < d2) {
                    nx = -nx;
                    ny = -ny;
                }

                const BADGE_OFFSET = 35 / transform.scale; // Scale invariant distance
                const badgeX = midX + nx * BADGE_OFFSET;
                const badgeY = midY + ny * BADGE_OFFSET;

                const text = getLengthLabel(start, end) + " ✎";
                const metrics = ctx.measureText(text);
                const textWidth = metrics.width;
                const textHeight = badgeFontSize + 4;

                const padX = 8;
                const padY = 4;
                const rectW = (textWidth + padX * 2) / transform.scale;
                const rectH = (textHeight + padY * 2) / transform.scale;

                // Center the badge rect
                const rx = badgeX - rectW / 2;
                const ry = badgeY - rectH / 2;

                // STORE HITBOX (Screen Coordinates for easier clicking)
                const screenBadge = {
                    index: i,
                    x: rx * transform.scale + transform.x,
                    y: ry * transform.scale + transform.y,
                    w: rectW * transform.scale,
                    h: rectH * transform.scale
                };
                badgeHitboxes.current.push(screenBadge);

                ctx.beginPath();
                if (ctx.roundRect) {
                    ctx.roundRect(rx, ry, rectW, rectH, 6 / transform.scale);
                } else {
                    ctx.rect(rx, ry, rectW, rectH);
                }
                ctx.fillStyle = "#FEF9C3";
                ctx.fill();
                ctx.lineWidth = 1 / transform.scale;
                ctx.strokeStyle = "#D97706";
                ctx.stroke();

                ctx.fillStyle = "#1F2937";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                // Scale font
                ctx.font = `bold ${12 / transform.scale}px sans-serif`;
                ctx.fillText(text, badgeX, badgeY);
            }
        }

        // 2.5 Draw Placed Items
        const itemsToDraw = itemsOverride || items;
        if (itemsToDraw && itemsToDraw.length > 0) {
            for (const item of itemsToDraw) {
                const isHovered = hoveredItemUuid === item.uuid;
                const isDragged = draggedItemUuid === item.uuid;

                ctx.save();
                ctx.translate(item.x, item.y);
                if (item.rotation) ctx.rotate((item.rotation * Math.PI) / 180);

                const radius = (isHovered || isDragged ? 18 : 15) / transform.scale;

                // Determine Color based on category (Simple fallback)
                let color = "#fbbf24"; // Default Amber (Lighting)
                if (item.category === 'engineering') color = "#3b82f6"; // Blue
                if (item.category === 'cornice') color = "#ef4444"; // Red (Should be line but point for now)

                // Shadow
                ctx.shadowColor = "rgba(0,0,0,0.3)";
                ctx.shadowBlur = 10;
                ctx.shadowOffsetY = 5;

                ctx.beginPath();
                if (item.type === 'point') {
                    ctx.arc(0, 0, radius, 0, Math.PI * 2);
                    ctx.fillStyle = color;
                    ctx.fill();

                    // Border
                    ctx.lineWidth = 2 / transform.scale;
                    ctx.strokeStyle = "#ffffff";
                    ctx.stroke();

                    // Label (First letter or Icon placeholder)
                    ctx.fillStyle = "#ffffff";
                    ctx.font = `bold ${14 / transform.scale}px sans-serif`;
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.shadowColor = "transparent";
                    ctx.fillText(item.name.charAt(0), 0, 0);
                } else if (item.type === 'line') {
                    // Simple representation for line items (just a box for now)
                    ctx.fillStyle = color;
                    ctx.fillRect(-20 / transform.scale, -5 / transform.scale, 40 / transform.scale, 10 / transform.scale);
                }

                ctx.restore();
            }
        }

        // 3. Draw "Rubber Band"
        if (isDrawing && drawStartPoint && cursorPos) {
            ctx.save();
            ctx.beginPath();
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = "#ef4444";
            ctx.lineWidth = 1 / transform.scale;
            for (const v of vertices) {
                if (Math.abs(cursorPos.x - v.x) < 0.01) {
                    ctx.moveTo(cursorPos.x, cursorPos.y);
                    ctx.lineTo(v.x, v.y);
                }
                if (Math.abs(cursorPos.y - v.y) < 0.01) {
                    ctx.moveTo(cursorPos.x, cursorPos.y);
                    ctx.lineTo(v.x, v.y);
                }
            }
            ctx.stroke();
            ctx.restore();

            ctx.beginPath();
            ctx.setLineDash([10 / transform.scale, 10 / transform.scale]);
            ctx.moveTo(drawStartPoint.x, drawStartPoint.y);
            ctx.lineTo(cursorPos.x, cursorPos.y);
            ctx.lineWidth = 2 / transform.scale;

            const isOrtho = Math.abs(cursorPos.x - drawStartPoint.x) < 0.01 || Math.abs(cursorPos.y - drawStartPoint.y) < 0.01;
            ctx.strokeStyle = isOrtho ? "#22c55e" : "#3b82f6";
            ctx.stroke();
            ctx.setLineDash([]);

            const r = 5 / transform.scale;
            ctx.beginPath();
            ctx.arc(drawStartPoint.x, drawStartPoint.y, r, 0, Math.PI * 2);
            ctx.fillStyle = "#3b82f6";
            ctx.fill();

            ctx.beginPath();
            ctx.arc(cursorPos.x, cursorPos.y, r, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(59, 130, 246, 0.5)";
            ctx.fill();

            const midX = (drawStartPoint.x + cursorPos.x) / 2;
            const midY = (drawStartPoint.y + cursorPos.y) / 2;
            const fontSize = Math.max(10, 12 / transform.scale);
            ctx.font = `italic ${fontSize}px sans-serif`;
            const text = getLengthLabel(drawStartPoint, cursorPos);
            ctx.fillStyle = "#64748b";
            ctx.textAlign = "center";
            ctx.fillText(text, midX, midY - (15 / transform.scale));
        }

        ctx.restore();
    };

    const getSelectedWallMidpoint = () => {
        if (selectedWallIndex === null || selectedWallIndex === undefined || vertices.length < 2) return null;
        const p1 = vertices[selectedWallIndex];
        const p2 = vertices[(selectedWallIndex + 1) % vertices.length];
        return {
            x: (p1.x + p2.x) / 2,
            y: (p1.y + p2.y) / 2
        };
    };

    const getSelectedWallLength = () => {
        if (selectedWallIndex === null || selectedWallIndex === undefined || vertices.length < 2) return 0;
        const p1 = vertices[selectedWallIndex];
        const p2 = vertices[(selectedWallIndex + 1) % vertices.length];
        const distPx = distance(p1, p2);
        if (pixelsPerCm) return Math.round(distPx / pixelsPerCm);
        return Math.round(distPx);
    };

    const getPointerPos = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        let clientX = 0;
        let clientY = 0;
        if ('touches' in e && e.touches.length > 0) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else if ('clientX' in e) {
            clientX = (e as React.MouseEvent).clientX;
            clientY = (e as React.MouseEvent).clientY;
        }
        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    };

    const handlePointerWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        const { x: mx, y: my } = getPointerPos(e);
        const SCALE_BY = 1.02;
        const direction = e.deltaY > 0 ? -1 : 1;
        let newScale = direction > 0 ? transform.scale * SCALE_BY : transform.scale / SCALE_BY;
        newScale = Math.min(Math.max(0.05, newScale), 50);
        const worldX = (mx - transform.x) / transform.scale;
        const worldY = (my - transform.y) / transform.scale;
        const newX = mx - worldX * newScale;
        const newY = my - worldY * newScale;
        setTransform({ x: newX, y: newY, scale: newScale });
    };

    const handlePointerDown = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
        const { x: mx, y: my } = getPointerPos(e);

        const worldPos = toWorld(mx, my);
        if (isDrawing) return;

        // -1. CHECK ITEM CLICKS (Highest Priority)
        if (onItemsChange && items && items.length > 0) {
            const hitRadius = 20 / transform.scale;
            for (let i = items.length - 1; i >= 0; i--) { // Reverse order (top first)
                const item = items[i];
                // Simple distance check for points (and lazy check for lines for now)
                const dist = Math.hypot(worldPos.x - item.x, worldPos.y - item.y);
                if (dist <= hitRadius) {
                    e.preventDefault();
                    e.stopPropagation();
                    setDraggedItemUuid(item.uuid);
                    setDragStartMousePos(worldPos);
                    return;
                }
            }
        }

        // 0. CHECK BADGE CLICKS (Hitbox) - High Priority
        // If readOnly, we might still allow badge clicks if intended, but usually not for input.
        if (!readOnly) {
            for (const box of badgeHitboxes.current) {
                if (mx >= box.x && mx <= box.x + box.w && my >= box.y && my <= box.y + box.h) {
                    e.preventDefault();
                    e.stopPropagation();
                    onWallSelect?.(box.index); // Select wall and TRIGGER INPUT
                    return;
                }
            }
        }

        // 1. VERTEX DRAG
        if (!readOnly && hoveredPointIndex !== null) {
            e.preventDefault();
            setDraggedPointIndex(hoveredPointIndex);
            return;
        }

        // 2. WALL DRAG
        if (!readOnly && hoveredWallIndex !== null) {
            e.preventDefault();
            setDraggedWallIndex(hoveredWallIndex);
            setDragStartMousePos(toWorld(mx, my));
            // IMPORTANT: If we drag a wall, we DO NOT select it for input
            // onWallSelect?.(null); // Optional: deselect
            return;
        }

        // 3. BACKGROUND / PAN
        // const worldPos = toWorld(mx, my); // Moved up
        let clickedWall = false;

        // 4. WALL CLICK (Specific for Step 3 painting)
        // If we are readOnly (or even if not), check if we clicked a wall segment
        if (vertices.length > 2) {
            // Re-check wall hit since hoveredWallIndex might be stale or we want precise check
            // Actually hoveredWallIndex is updated in pointerMove, so rely on it.
            if (hoveredWallIndex !== null) {
                e.preventDefault();
                onWallClick?.(hoveredWallIndex);
                clickedWall = true;
                // If not readOnly, we might also want to select it? But Step 3 assumes readOnly for geometry.
            }
        }

        if (!clickedWall && !isDrawing) {
            setIsPanning(true);
            setLastMousePos({ x: mx, y: my });
        }
    };

    const handlePointerMove = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const { x: mx, y: my } = getPointerPos(e);
        const rawWorldPos = toWorld(mx, my);

        if (isPanning && lastMousePos) {
            e.preventDefault();
            const dx = mx - lastMousePos.x;
            const dy = my - lastMousePos.y;
            setTransform(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
            setLastMousePos({ x: mx, y: my });
            setLastMousePos({ x: mx, y: my });
            return;
        }

        if (draggedItemUuid && onItemsChange) {
            e.preventDefault();
            // Custom snapping for items (10px grid)
            const rawX = rawWorldPos.x;
            const rawY = rawWorldPos.y;
            const snappedX = Math.round(rawX / 10) * 10;
            const snappedY = Math.round(rawY / 10) * 10;

            const newItems = items.map(it => {
                if (it.uuid === draggedItemUuid) {
                    return { ...it, x: snappedX, y: snappedY };
                }
                return it;
            });

            onItemsChange(newItems);
            // Optimistic draw for smooth 60fps dragging
            drawCanvas(newItems);
            document.body.style.cursor = 'grabbing';
            return;
        }

        if (isDrawing) {
            e.preventDefault();
            const HOT_ZONE = 50;
            const PAN_SPEED = 8;
            let vx = 0;
            let vy = 0;
            const clientX = ('touches' in e) ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
            const clientY = ('touches' in e) ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

            if (clientX < rect.left + HOT_ZONE) vx = PAN_SPEED;
            else if (clientX > rect.right - HOT_ZONE) vx = -PAN_SPEED;
            if (clientY < rect.top + HOT_ZONE) vy = PAN_SPEED;
            else if (clientY > rect.bottom - HOT_ZONE) vy = -PAN_SPEED;

            panVelocity.current = { x: vx, y: vy };
            currentScreenPos.current = { x: mx, y: my };
            if (vx !== 0 || vy !== 0) startPanLoop();

            const snappedPos = getSnappedPos(rawWorldPos);
            onCanvasMouseMove?.(snappedPos);
        }

        if (!isDrawing && !isPanning) {
            if (draggedPointIndex !== null && onVerticesChange) {
                e.preventDefault();
                const snappedPos = getSnappedPos(rawWorldPos);
                const newVertices = [...vertices];
                newVertices[draggedPointIndex] = snappedPos;
                onVerticesChange(newVertices);
                document.body.style.cursor = 'grabbing';
                return;
            }

            if (draggedWallIndex !== null && onVerticesChange && dragStartMousePos) {
                e.preventDefault();
                const dx = rawWorldPos.x - dragStartMousePos.x;
                const dy = rawWorldPos.y - dragStartMousePos.y;
                const p1Index = draggedWallIndex;
                const p1 = vertices[p1Index];
                const rawTargetP1 = { x: p1.x + dx, y: p1.y + dy };
                const snappedTargetP1 = getSnappedPos(rawTargetP1);
                const preciseDx = snappedTargetP1.x - p1.x;
                const preciseDy = snappedTargetP1.y - p1.y;

                if (preciseDx !== 0 || preciseDy !== 0) {
                    const p2Index = (draggedWallIndex + 1) % vertices.length;
                    const newVertices = [...vertices];
                    newVertices[p1Index] = { x: newVertices[p1Index].x + preciseDx, y: newVertices[p1Index].y + preciseDy };
                    newVertices[p2Index] = { x: newVertices[p2Index].x + preciseDx, y: newVertices[p2Index].y + preciseDy };
                    onVerticesChange(newVertices);
                    setDragStartMousePos(rawWorldPos);
                }
                document.body.style.cursor = 'move';
                return;
            }

            const hitToleranceWorld = 20 / transform.scale;
            let foundPointIndex = null;
            for (let i = 0; i < vertices.length; i++) {
                if (distance(rawWorldPos, vertices[i]) < hitToleranceWorld) {
                    foundPointIndex = i;
                    break;
                }
            }
            setHoveredPointIndex(foundPointIndex);

            let foundWallIndex = null;
            if (foundPointIndex === null && vertices.length >= 2) {
                let minDistance = Infinity;
                for (let i = 0; i < vertices.length; i++) {
                    const nextIndex = (i + 1) % vertices.length;
                    const start = vertices[i];
                    const end = vertices[nextIndex];
                    const buffer = 20 / transform.scale;
                    const minX = Math.min(start.x, end.x) - buffer;
                    const maxX = Math.max(start.x, end.x) + buffer;
                    const minY = Math.min(start.y, end.y) - buffer;
                    const maxY = Math.max(start.y, end.y) + buffer;
                    if (rawWorldPos.x >= minX && rawWorldPos.x <= maxX && rawWorldPos.y >= minY && rawWorldPos.y <= maxY) {
                        const d = getDistanceToSegment(rawWorldPos, start, end);
                        if (d < hitToleranceWorld && d < minDistance) {
                            minDistance = d;
                            foundWallIndex = i;
                        }
                    }
                }
            }
            setHoveredWallIndex(foundWallIndex);

            // Item Hover
            let foundItemUuid = null;
            if (items) {
                const hitRadius = 20 / transform.scale;
                for (let i = items.length - 1; i >= 0; i--) {
                    const item = items[i];
                    const dist = Math.hypot(rawWorldPos.x - item.x, rawWorldPos.y - item.y);
                    if (dist <= hitRadius) {
                        foundItemUuid = item.uuid;
                        break;
                    }
                }
            }
            setHoveredItemUuid(foundItemUuid);

            if (canvas) {
                if (foundItemUuid) canvas.style.cursor = 'pointer'; // Changed to pointer
                else if (foundPointIndex !== null) canvas.style.cursor = 'grab';
                else if (foundWallIndex !== null) canvas.style.cursor = 'move';
                else canvas.style.cursor = isPanning ? 'grabbing' : 'default';
            }
        }
    };

    const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (isDrawing) return;
        const { x: mx, y: my } = getPointerPos(e);
        const worldPos = toWorld(mx, my);

        if (onItemsChange && items && items.length > 0) {
            const hitRadius = 20 / transform.scale;
            for (let i = items.length - 1; i >= 0; i--) {
                const item = items[i];
                const dist = Math.hypot(worldPos.x - item.x, worldPos.y - item.y);
                if (dist <= hitRadius) {
                    e.preventDefault();
                    e.stopPropagation();
                    const newItems = items.filter(it => it.uuid !== item.uuid);
                    onItemsChange(newItems);
                    drawCanvas(newItems); // Immediate update
                    return;
                }
            }
        }
    };

    const handlePointerUp = () => {
        setIsPanning(false);
        setLastMousePos(null);
        setDraggedPointIndex(null);
        setDraggedWallIndex(null);
        setDraggedItemUuid(null);
        setDragStartMousePos(null);
        panVelocity.current = { x: 0, y: 0 };
    };

    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (isPanning) return;
        if (isDrawing) {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const rect = canvas.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;
            const raw = toWorld(mx, my);
            onCanvasClick?.(getSnappedPos(raw));
        }
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.button === 0) handlePointerDown(e);
    };
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => handlePointerMove(e);
    const handleMouseUp = () => handlePointerUp();

    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
        if (e.touches.length === 2) {
            const t1 = e.touches[0];
            const t2 = e.touches[1];
            const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
            setLastTouchDist(dist);
        } else if (e.touches.length === 1) {
            handlePointerDown(e);
        }
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
        if (e.touches.length === 2) {
            e.preventDefault();
            const t1 = e.touches[0];
            const t2 = e.touches[1];
            const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
            if (lastTouchDist) {
                const cx = (t1.clientX + t2.clientX) / 2;
                const cy = (t1.clientY + t2.clientY) / 2;
                const canvas = canvasRef.current;
                if (!canvas) return;
                const rect = canvas.getBoundingClientRect();
                const mx = cx - rect.left;
                const my = cy - rect.top;
                const scaleFactor = dist / lastTouchDist;
                const newScale = Math.min(Math.max(0.05, transform.scale * scaleFactor), 50);
                const worldX = (mx - transform.x) / transform.scale;
                const worldY = (my - transform.y) / transform.scale;
                const newX = mx - worldX * newScale;
                const newY = my - worldY * newScale;
                setTransform({ x: newX, y: newY, scale: newScale });
                setLastTouchDist(dist);
            }
        } else if (e.touches.length === 1) {
            handlePointerMove(e);
        }
    };

    const handleTouchEnd = () => {
        handlePointerUp();
        setLastTouchDist(null);
    };

    // --- RENDER ---
    const centroid = getPolygonCentroid(vertices);
    let areaSqM = "0.00";
    if (vertices.length > 2) {
        const rawAreaPx = calculatePolygonArea(vertices);
        if (pixelsPerCm) {
            const areaCm = rawAreaPx / (pixelsPerCm * pixelsPerCm);
            areaSqM = (areaCm / 10000).toFixed(2);
        } else {
            areaSqM = (rawAreaPx / 10000).toFixed(2);
        }
    }

    // Adaptive Font Logic
    let areaLabelFontSize = 60;
    let showAreaLabel = true;
    if (vertices.length > 2) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (const v of vertices) {
            if (v.x < minX) minX = v.x;
            if (v.x > maxX) maxX = v.x;
            if (v.y < minY) minY = v.y;
            if (v.y > maxY) maxY = v.y;
        }
        const width = maxX - minX;
        const height = maxY - minY;
        const minDim = Math.min(width, height);
        const targetSize = minDim * 0.15;
        areaLabelFontSize = Math.min(targetSize, 200);
        const visualSize = areaLabelFontSize * transform.scale;
        if (visualSize < 10) showAreaLabel = false;
    }

    return (
        <div
            ref={containerRef}
            className="relative h-full w-full overflow-hidden rounded-lg border border-slate-200 bg-white min-h-[400px] touch-none"
            onWheel={handlePointerWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onClick={handleClick}
            onDoubleClick={handleDoubleClick}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            <div
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                    backgroundImage: `linear-gradient(#94a3b8 1px, transparent 1px), linear-gradient(90deg, #94a3b8 1px, transparent 1px)`,
                    backgroundSize: '20px 20px'
                }}
            />

            <canvas
                ref={canvasRef}
                className={`absolute inset-0 h-full w-full block ${isDrawing ? 'cursor-crosshair' : (isPanning || draggedPointIndex !== null ? 'cursor-grabbing' : (hoveredPointIndex !== null ? 'cursor-grab' : (hoveredWallIndex !== null || draggedWallIndex !== null ? 'cursor-move' : 'cursor-grab')))}`}
            />

            {/* In-Canvas Input Overlay (Active on Badge Click) */}
            {selectedWallIndex !== null && onWallLengthSave && onWallInputCancel && (() => {
                const midpointWorld = getSelectedWallMidpoint();
                if (!midpointWorld) return null;
                const screenPos = toScreen(midpointWorld.x, midpointWorld.y);

                return (
                    <WallInput
                        length={getSelectedWallLength()}
                        position={screenPos}
                        onSave={onWallLengthSave}
                        onCancel={onWallInputCancel}
                    />
                );
            })()}

            <div
                className="absolute inset-0 pointer-events-none origin-top-left will-change-transform"
                style={{
                    transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`
                }}
            >
                {vertices && vertices.length > 2 && showAreaLabel && (
                    <div
                        className="absolute -translate-x-1/2 -translate-y-1/2 text-center select-none opacity-40 pointer-events-none"
                        style={{ left: centroid.x, top: centroid.y }}
                    >
                        <div className="font-bold text-slate-800 tracking-tighter" style={{ fontSize: `${areaLabelFontSize}px` }}>
                            {areaSqM}
                            <span className="ml-2 text-slate-600" style={{ fontSize: `${areaLabelFontSize * 0.4}px` }}>m²</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}