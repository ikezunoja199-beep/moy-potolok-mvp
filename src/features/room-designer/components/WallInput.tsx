import { useState, useEffect, useRef } from "react";

interface WallInputProps {
    length: number;
    position: { x: number; y: number };
    onSave: (newLength: number) => void;
    onCancel: () => void;
}

export function WallInput({ length, position, onSave, onCancel }: WallInputProps) {
    const [val, setVal] = useState(length);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setVal(length);
    }, [length]);

    // Focus and select all on mount
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, []);

    const handleSubmit = () => {
        if (!isNaN(val) && val > 0) {
            onSave(val);
        } else {
            onCancel();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSubmit();
        } else if (e.key === 'Escape') {
            onCancel();
        }
    };

    return (
        <div
            className="absolute z-50 transform -translate-x-1/2 -translate-y-1/2"
            style={{ left: position.x, top: position.y }}
        >
            <div className="relative">
                <input
                    ref={inputRef}
                    type="number"
                    value={val}
                    onChange={(e) => setVal(Number(e.target.value))}
                    onBlur={handleSubmit}
                    onKeyDown={handleKeyDown}
                    className="w-24 rounded-md border-2 border-orange-500 bg-slate-950/90 px-2 py-1 text-center text-sm font-bold text-white shadow-xl backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                    placeholder="Length"
                />
                <div className="absolute top-1/2 -translate-y-1/2 left-[105%] text-xs font-bold text-orange-500 pointer-events-none">
                    cm
                </div>
            </div>
        </div>
    );
}
