"use client";

import { WizardLayout } from "@/features/wizard/WizardLayout";
import { useWizardStore } from "@/store/wizardStore";
import { StepShape } from "@/features/wizard/steps/StepShape";
import { StepDrawing } from "@/features/wizard/steps/StepDrawing";
import { StepProfile } from "@/features/wizard/steps/StepProfile";
import { StepObjects } from "@/features/wizard/steps/StepObjects";
import { StepEstimate } from "@/features/wizard/steps/StepEstimate";

export default function WizardPage() {
    const { currentStep } = useWizardStore();

    // Логика переключения заголовков
    const getStepTitle = () => {
        switch (currentStep) {
            case 1: return "Выберите форму помещения";
            case 2: return "Нарисуйте ваш потолок";
            case 3: return "Выберите профиль и карнизы";
            case 4: return "Освещение и электрика";
            case 5: return "Итоговая смета";
            default: return "";
        }
    };

    return (
        <WizardLayout title={getStepTitle()}>

            {/* ВРЕМЕННЫЙ КОНТЕНТ ДЛЯ ТЕСТА */}
            <div className="flex items-center justify-center h-full text-slate-500">

                {currentStep === 1 && <StepShape />}

                {currentStep === 2 && <StepDrawing />}

                {currentStep === 3 && <StepProfile />}

                {currentStep === 4 && <StepObjects />}

                {currentStep === 5 && <StepEstimate />}

            </div>
        </WizardLayout>
    );
}