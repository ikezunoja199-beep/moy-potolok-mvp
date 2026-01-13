import {
    Box,
    LayoutTemplate,
    PenTool,
    Maximize,
    Type,
    Component,
    Circle,
    Spline
} from 'lucide-react';

interface Shape {
    id: string;
    label: string;
    icon: any;
    defaultPath?: any[];
    disabled?: boolean;
}

const SHAPES: Shape[] = [
    {
        id: 'custom',
        label: 'Произвольный',
        icon: PenTool,
        defaultPath: [],
    },
    {
        id: 'rect',
        label: 'Прямоугольник',
        icon: Box,
        defaultPath: [
            { x: 0, y: 0 },
            { x: 300, y: 0 },
            { x: 300, y: 200 },
            { x: 0, y: 200 },
        ],
    },
    {
        id: 'l-shape',
        label: 'Г-образная',
        icon: LayoutTemplate,
    },
    {
        id: 'u-shape',
        label: 'П-образная',
        icon: Maximize,
    },
    {
        id: 't-shape',
        label: 'Т-образная',
        icon: Type,
    },
    {
        id: 'step',
        label: 'Ступень / Зигзаг',
        icon: Component,
    },
    {
        id: 'chamfer',
        label: 'Скошенный угол',
        icon: Box,
    },
    {
        id: 'trapezoid',
        label: 'Трапеция (Эркер)',
        icon: LayoutTemplate,
    },
    {
        id: 'complex-t',
        label: 'Сложная Т',
        icon: Type,
    },
    {
        id: 'circle',
        label: 'Круг',
        icon: Circle,
        disabled: true,
    },
    {
        id: 'curved',
        label: 'Криволинейная',
        icon: Spline,
        disabled: true,
    },
];

interface ShapeSelectorProps {
    onSelect: (shape: Shape) => void;
}

export function ShapeSelector({ onSelect }: ShapeSelectorProps) {
    return (
        <div className="w-full h-full overflow-y-auto p-4 custom-scrollbar">
            <div className="max-w-5xl mx-auto pb-24">
                <h2 className="text-xl font-bold text-slate-200 mb-6 text-center md:text-left">
                    Выберите форму комнаты
                </h2>

                {/* Grid: 2 cols mobile, 3 tablet, 4 desktop */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                    {SHAPES.map((shape) => {
                        const Icon = shape.icon;
                        return (
                            <button
                                key={shape.id}
                                type="button"
                                // HYBRID INTERACTION: Handle both Click and TouchEnd
                                onClick={(e) => {
                                    if (!shape.disabled) onSelect(shape);
                                }}
                                onTouchEnd={(e) => {
                                    // Prevent ghost clicks firing after touch
                                    e.preventDefault();
                                    if (!shape.disabled) onSelect(shape);
                                }}
                                disabled={shape.disabled}
                                className={`
                                    appearance-none select-none touch-manipulation
                                    relative flex flex-col items-center justify-center 
                                    p-4 md:p-8 gap-3 md:gap-4 
                                    rounded-xl border transition-all duration-150
                                    text-center shadow-lg w-full
                                    ${shape.disabled
                                        ? 'opacity-50 cursor-not-allowed border-slate-800 bg-slate-900 text-slate-500'
                                        : 'cursor-pointer border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 hover:border-orange-500 hover:text-white active:scale-95 active:bg-slate-700'
                                    }
                                `}
                            >
                                {/* Icons and Text with pointer-events-none to prevent event capture issues */}
                                <Icon className={`pointer-events-none w-8 h-8 md:w-12 md:h-12 ${shape.disabled ? 'text-slate-600' : 'text-orange-500'}`} />
                                <span className="pointer-events-none text-sm md:text-lg font-medium">
                                    {shape.label}
                                </span>

                                {shape.disabled && (
                                    <span className="pointer-events-none absolute inset-x-0 bottom-2 text-[10px] uppercase tracking-wider font-bold text-slate-500">
                                        Скоро
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
