export interface Point {
    x: number;
    y: number;
}

export function distance(p1: Point, p2: Point): number {
    return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

function perpendicularDistance(point: Point, lineStart: Point, lineEnd: Point): number {
    if (lineStart.x === lineEnd.x && lineStart.y === lineEnd.y) {
        return distance(point, lineStart);
    }

    const dx = lineEnd.x - lineStart.x;
    const dy = lineEnd.y - lineStart.y;
    const normalization = Math.sqrt(dx * dx + dy * dy);

    return Math.abs(dy * point.x - dx * point.y + lineEnd.x * lineStart.y - lineEnd.y * lineStart.x) / normalization;
}

/**
 * Reduces the number of points in a path using the Ramer-Douglas-Peucker algorithm.
 * @param points Array of points representing the path
 * @param epsilon Threshold for simplification (higher = simpler)
 */
export function simplifyPath(points: Point[], epsilon: number = 3): Point[] {
    if (points.length < 3) return points;

    let dmax = 0;
    let index = 0;
    const end = points.length - 1;

    for (let i = 1; i < end; i++) {
        const d = perpendicularDistance(points[i], points[0], points[end]);
        if (d > dmax) {
            index = i;
            dmax = d;
        }
    }

    if (dmax > epsilon) {
        const recResults1 = simplifyPath(points.slice(0, index + 1), epsilon);
        const recResults2 = simplifyPath(points.slice(index, end + 1), epsilon);

        return [...recResults1.slice(0, recResults1.length - 1), ...recResults2];
    } else {
        return [points[0], points[end]];
    }
}

/**
 * Enforces orthogonal (90-degree) alignment for segments that are close to horizontal or vertical.
 * @param points Array of points
 * @param toleranceAngle Degrees of tolerance (e.g. 15)
 */
export function orthogonalizePath(points: Point[], toleranceAngle: number = 15): Point[] {
    if (points.length < 2) return points;

    // Clone to avoid mutation
    const result = points.map(p => ({ ...p }));

    for (let i = 0; i < result.length - 1; i++) {
        const p1 = result[i];
        const p2 = result[i + 1];

        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;

        // Calculate angle in degrees
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        const absAngle = Math.abs(angle);

        // Check Horizontal (0 or 180)
        if (absAngle < toleranceAngle || Math.abs(absAngle - 180) < toleranceAngle) {
            p2.y = p1.y; // Snap Y to match previous point (horizontal line)
        }
        // Check Vertical (90 or 270)
        else if (Math.abs(absAngle - 90) < toleranceAngle) {
            p2.x = p1.x; // Snap X to match previous point (vertical line)
        }
    }

    return result;
}

/**
 * Removes points that are collinear (lie on the same straight line) with their neighbors.
 * @param points Array of points
 * @param toleranceAngle Tolerance in degrees (e.g., 5 degrees)
 */
export function removeCollinearPoints(points: Point[], toleranceAngle: number = 5): Point[] {
    if (points.length < 3) return points;

    // We'll iterate and keep points that form a "significant turn"
    const result: Point[] = [points[0]]; // Always keep first

    for (let i = 1; i < points.length - 1; i++) {
        const prev = result[result.length - 1]; // Compare with the last *kept* point
        const curr = points[i];
        const next = points[i + 1];

        const anglePrev = Math.atan2(curr.y - prev.y, curr.x - prev.x);
        const angleNext = Math.atan2(next.y - curr.y, next.x - curr.x);

        // Difference in angles
        let diffWith = Math.abs(anglePrev - angleNext);
        // Normalize to [0, PI]
        if (diffWith > Math.PI) diffWith = 2 * Math.PI - diffWith;

        // Convert to degrees
        const degrees = diffWith * (180 / Math.PI);

        // If the turn is substantial (greater than tolerance), keep the point.
        if (degrees > toleranceAngle) {
            result.push(curr);
        }
    }

    // Always keep last
    result.push(points[points.length - 1]);
    return result;
}

/**
 * Processes the raw drawing path: simplifies it and auto-closes if applicable.
 */
export function processRawPath(points: Point[]): Point[] {
    if (points.length < 2) return points;

    // Configuration
    const SNAP_DISTANCE = 50; // Increased to 50px for better sensitivity

    // 0. Pre-Snap (Magnetic Closure) & Exact Docking (Tail Truncation)
    let workingPoints = [...points];
    const rawStart = workingPoints[0];
    let wasClosed = false;

    // Find the first point that leaves the SNAP_DISTANCE zone
    let exitedStartZoneIndex = -1;
    for (let i = 1; i < workingPoints.length; i++) {
        if (distance(workingPoints[i], rawStart) > SNAP_DISTANCE) {
            exitedStartZoneIndex = i;
            break;
        }
    }

    if (exitedStartZoneIndex !== -1) {
        // Find the first point AFTER leaving that re-enters the zone
        for (let i = exitedStartZoneIndex + 1; i < workingPoints.length; i++) {
            if (distance(workingPoints[i], rawStart) < SNAP_DISTANCE) {
                // Dock detected! 
                workingPoints = workingPoints.slice(0, i + 1);
                workingPoints[workingPoints.length - 1] = { x: rawStart.x, y: rawStart.y };
                wasClosed = true;
                break;
            }
        }
    }

    // Fallback: If no re-entry detected, check simple proximity of last point
    if (!wasClosed) {
        const rawEnd = workingPoints[workingPoints.length - 1];
        if (distance(rawStart, rawEnd) < SNAP_DISTANCE) {
            workingPoints[workingPoints.length - 1] = { x: rawStart.x, y: rawStart.y };
            wasClosed = true;
        }
    }

    // 1. Simplify the path to remove jitter
    let simplified = simplifyPath(workingPoints, 20);

    // 2. Orthogonalize (Snap to 90 degrees)
    simplified = orthogonalizePath(simplified, 20);

    // 3. Remove Collinear lines (Merge straight segments)
    simplified = removeCollinearPoints(simplified, 2);

    // 4. "Iron Lock" Closure
    // If the shape was closed initially, FORCE it to stay closed.
    // Orthogonalization might have drifted the last point. We revert that drift for the closure vertex.
    if (wasClosed && simplified.length > 2) {
        simplified[simplified.length - 1] = { x: simplified[0].x, y: simplified[0].y };
    }

    // 5. Final Safety: If start and end are close but not identical, snap them
    // This catches cases where wasClosed might have been missed but geometry brought them together
    if (simplified.length > 2) {
        const start = simplified[0];
        const end = simplified[simplified.length - 1];
        if (distance(start, end) < 10) {
            simplified[simplified.length - 1] = { x: start.x, y: start.y };
        }
    }

    return simplified;
}

// --- Measurement Utilities ---

/**
 * Centers a polygon within a given bounding box (container).
 */
export function centerPolygon(points: Point[], containerWidth: number, containerHeight: number): Point[] {
    if (points.length === 0) return points;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    points.forEach(p => {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
    });

    const shapeW = maxX - minX;
    const shapeH = maxY - minY;

    // Safety check for invalid numbers
    if (!Number.isFinite(shapeW) || !Number.isFinite(shapeH)) return points;

    const shapeCenterX = minX + shapeW / 2;
    const shapeCenterY = minY + shapeH / 2;

    const offsetX = (containerWidth / 2) - shapeCenterX;
    const offsetY = (containerHeight / 2) - shapeCenterY;

    return points.map(p => ({
        x: p.x + offsetX,
        y: p.y + offsetY
    }));
}

/**
 * Calculates the area of a polygon using the Shoelace Formula.
 * Returns absolute value in square units. Returns 0 if invalid.
 */
export function calculatePolygonArea(points: Point[]): number {
    if (!points || points.length < 3) return 0;

    let area = 0;
    try {
        for (let i = 0; i < points.length; i++) {
            const j = (i + 1) % points.length;
            const p1 = points[i];
            const p2 = points[j];

            // Safety check
            if (!p1 || !p2 || isNaN(p1.x) || isNaN(p1.y) || isNaN(p2.x) || isNaN(p2.y)) {
                console.warn("Invalid point in area calc", p1, p2);
                return 0;
            }

            area += p1.x * p2.y;
            area -= p2.x * p1.y;
        }
    } catch (e) {
        console.error("Error calculating area", e);
        return 0;
    }
    return Math.abs(area) / 2;
}

/**
 * Calculates the total perimeter of the polygon.
 */
export function calculatePolygonPerimeter(points: Point[]): number {
    let perimeter = 0;
    for (let i = 0; i < points.length; i++) {
        const nextIndex = (i + 1) % points.length;
        perimeter += distance(points[i], points[nextIndex]);
    }
    return perimeter;
}

/**
 * Calculates the visual center (centroid) of the polygon.
 */
export function getPolygonCentroid(points: Point[]): Point {
    if (points.length === 0) return { x: 0, y: 0 };
    let x = 0, y = 0;
    let signedArea = 0;

    for (let i = 0; i < points.length; i++) {
        const x0 = points[i].x;
        const y0 = points[i].y;
        const x1 = points[(i + 1) % points.length].x;
        const y1 = points[(i + 1) % points.length].y;
        const a = x0 * y1 - x1 * y0;
        signedArea += a;
        x += (x0 + x1) * a;
        y += (y0 + y1) * a;
    }

    signedArea *= 0.5;
    x /= (6 * signedArea);
    y /= (6 * signedArea);

    // Fallback for zero area or glitch
    if (isNaN(x) || isNaN(y)) {
        return {
            x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
            y: points.reduce((sum, p) => sum + p.y, 0) / points.length
        };
    }

    return { x, y };
}

/**
 * Generates a vertex label (A, B, C... AA, AB...) based on index.
 */
export function getVertexLabel(index: number): string {
    return String.fromCharCode(65 + (index % 26)); // A-Z only for now, assume simple shapes
}

/**
 * Generates a wall name (e.g. "AB", "BC") based on start index.
 */
export function getWallLabel(startIndex: number, totalPoints: number): string {
    const start = getVertexLabel(startIndex);
    const end = getVertexLabel((startIndex + 1) % totalPoints);
    return `${start}${end}`;
}
// ... existing exports

export function getDistanceToSegment(p: Point, v: Point, w: Point) {
    const l2 = Math.pow(v.x - w.x, 2) + Math.pow(v.y - w.y, 2);
    if (l2 === 0) return Math.sqrt(Math.pow(p.x - v.x, 2) + Math.pow(p.y - v.y, 2));
    let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.sqrt(Math.pow(p.x - (v.x + t * (w.x - v.x)), 2) + Math.pow(p.y - (v.y + t * (w.y - v.y)), 2));
}

/**
 * Removes collinear points from a closed polygon.
 * Iterates through points and removes middle point if 3 consecutive points form a line.
 */
export function simplifyPoints(points: Point[]): Point[] {
    if (points.length < 3) return points;

    let simplified = [...points];
    let changed = true;

    while (changed) {
        changed = false;
        // Check triplets (Prev, Curr, Next)
        // Since it's closed, we wrap around. 
        // We filter out 'Curr' if it's redundant.

        // We can't mutate list easily while iterating circular, so we build new list
        const nextPass: Point[] = [];
        const n = simplified.length;

        for (let i = 0; i < n; i++) {
            const prev = simplified[(i - 1 + n) % n];
            const curr = simplified[i];
            const next = simplified[(i + 1) % n];

            // Collinear Check: (y2 - y1) * (x3 - x2) === (y3 - y2) * (x2 - x1)
            // Use epsilon for float safety, though snaps are integers usually.
            const s1 = (curr.y - prev.y) * (next.x - curr.x);
            const s2 = (next.y - curr.y) * (curr.x - prev.x);

            const isCollinear = Math.abs(s1 - s2) < 1.0; // Epsilon

            if (isCollinear) {
                // Skip 'curr', it's redundant
                changed = true;
                // BUT we need to be careful not to skip everything if all collinear. 
                // Just remove one at a time? Or build list of kept points.
                // If we skip here, effectively removing 'curr'.
                // If we remove 'curr', 'prev' connects to 'next'. 
                // In this loop structure, 'nextPass' is accumulating KEPT points.
                // If 'curr' is redundant, we don't push it.
                // However, this simple approach might remove 2 neighbors incorrectly in one pass.
                // Safer: just find ONE removal and restart, or careful iteration.
                // Let's remove only one per pass to be safe, or use index manipulation.
                // Actually user request says "Repeat this pass until no points can be removed".

                // Let's look at it as: Is 'curr' necessary?
                // If collinear, NO.
                // BUT if we remove 'curr', 'next' might also be collinear with 'prev' and 'next+1'.
                // So concurrent removal is tricky.
                // Better strategy: Filter usage.
            } else {
                nextPass.push(curr);
            }
        }

        // Use result of this pass, but wait...
        // If we remove multiple, e.g. A-B-C-D collinear. 
        // B is collinear (A-B-C). C is collinear (B-C-D).
        // If we simply loop:
        // Check B: Remove? Yes.
        // Check C: Remove? Yes.
        // Result: A, D. Correct. 
        // BUT if we use "simplified" array as source, 'prev' for C is B? 
        // For C, prev=B, next=D. B,C,D collinear -> C removed.
        // So yes, concurrent removal works for straight line.

        if (nextPass.length < 3) return nextPass; // Triangle is min

        // Check if actually reduced
        if (nextPass.length < simplified.length) {
            simplified = nextPass;
            changed = true;
        } else {
            changed = false;
        }
    }

    return simplified;
}
