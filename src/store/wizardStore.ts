import { create } from 'zustand';

export type UserMode = 'economy' | 'advanced' | 'designer';
export type Point = { x: number; y: number };

import { CatalogItem } from '@/config/catalog';
import { ESTIMATE_OPTIONS } from '@/features/calculator/config/options';

export interface PlacedItem extends CatalogItem {
    uuid: string;
    x: number;
    y: number;
    rotation?: number;
    length?: number; // for lines
}


interface WizardState {
    // Navigation
    currentStep: number;
    totalSteps: number;
    mode: UserMode;

    // Room Data (The Drawing)
    vertices: Point[];
    wallProfiles: Record<number, string>; // index -> profileId
    items: PlacedItem[];

    // Step 5: Options
    selectedOptions: string[];
    toggleOption: (optionId: string) => void;

    // Actions


    // Actions
    setMode: (mode: UserMode) => void;
    nextStep: () => void;
    prevStep: () => void;
    setStep: (step: number) => void;
    setVertices: (vertices: Point[]) => void;
    setWallProfile: (wallIndex: number, profileId: string) => void;
    setAllWallsProfile: (profileId: string) => void;

    addItem: (item: PlacedItem) => void;
    removeItem: (uuid: string) => void;
    updateItem: (uuid: string, changes: Partial<PlacedItem>) => void;
    setItems: (items: PlacedItem[]) => void;
}


export const useWizardStore = create<WizardState>((set) => ({
    currentStep: 1,
    totalSteps: 6, // Increased to account for all your screens
    mode: 'economy',

    // Default: Empty or a simple square start
    vertices: [
        { x: 0, y: 0 },
        { x: 400, y: 0 },
        { x: 400, y: 300 },
        { x: 0, y: 300 },
    ],
    wallProfiles: {},
    items: [],

    setMode: (mode) => set({ mode }),

    nextStep: () => set((state) => ({
        currentStep: Math.min(state.currentStep + 1, state.totalSteps)
    })),

    prevStep: () => set((state) => ({
        currentStep: Math.max(state.currentStep - 1, 1)
    })),

    setStep: (step) => set({ currentStep: step }),

    setVertices: (vertices) => set({ vertices }),
    setWallProfile: (wallIndex, profileId) => set((state) => ({
        wallProfiles: { ...state.wallProfiles, [wallIndex]: profileId }
    })),
    setAllWallsProfile: (profileId) => set((state) => {
        const newProfiles: Record<number, string> = {};
        for (let i = 0; i < state.vertices.length; i++) {
            newProfiles[i] = profileId;
        }
        return { wallProfiles: newProfiles };
    }),

    addItem: (item) => set((state) => ({ items: [...state.items, item] })),
    removeItem: (uuid) => set((state) => ({ items: state.items.filter(i => i.uuid !== uuid) })),
    updateItem: (uuid, changes) => set((state) => ({
        items: state.items.map(i => i.uuid === uuid ? { ...i, ...changes } : i)
    })),
    setItems: (items) => set({ items }),

    // Step 5
    selectedOptions: [],
    toggleOption: (optionId) => set((state) => {
        const optionConfig = ESTIMATE_OPTIONS.find(o => o.id === optionId);
        const group = optionConfig?.exclusiveGroup;

        let newOptions = [...state.selectedOptions];
        const exists = newOptions.includes(optionId);

        if (exists) {
            // Remove if exists
            newOptions = newOptions.filter(id => id !== optionId);
        } else {
            // Add, but first remove conflicting group members
            if (group) {
                const groupMembers = ESTIMATE_OPTIONS.filter(o => o.exclusiveGroup === group).map(o => o.id);
                newOptions = newOptions.filter(id => !groupMembers.includes(id));
            }
            newOptions.push(optionId);
        }

        return { selectedOptions: newOptions };
    }),
}));
