import React from 'react';
import { Check } from 'lucide-react';

export default function ProgressBar({ steps, currentStep }) {
  const activeIndex = steps.findIndex((s) => s.id === currentStep);
  const percentage = Math.round(((activeIndex + 1) / steps.length) * 100);

  return (
    <div
      aria-label={`Application progress: Step ${activeIndex + 1} of ${steps.length}`}
      className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
    >
      <div className="mb-2 flex items-center justify-between text-xs font-semibold text-gray-600">
        <span>
          Step {activeIndex + 1} of {steps.length}:{' '}
          <span className="text-brand-primary">{steps[activeIndex]?.title}</span>
        </span>
        <span className="text-brand-accent">{percentage}% Completed</span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className="h-full bg-brand-primary transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-4 hidden grid-cols-4 gap-2 sm:grid md:grid-cols-8">
        {steps.map((step, idx) => {
          const isCompleted = idx < activeIndex;
          const isCurrent = step.id === currentStep;
          return (
            <div
              key={step.id}
              className={`flex flex-col items-center rounded-lg border p-2 text-center text-[11px] ${
                isCurrent
                  ? 'border-brand-primary bg-blue-50 font-bold text-brand-primary'
                  : isCompleted
                    ? 'border-green-200 bg-green-50 text-brand-accent'
                    : 'border-gray-100 bg-gray-50 text-gray-400'
              }`}
            >
              <span className="mb-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] shadow-sm">
                {isCompleted ? <Check className="h-3 w-3 text-brand-accent" /> : idx + 1}
              </span>
              <span className="line-clamp-1">{step.shortTitle}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}