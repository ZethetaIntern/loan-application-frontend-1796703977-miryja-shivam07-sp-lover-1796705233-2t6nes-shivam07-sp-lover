import React from 'react';
import { RotateCcw, FilePlus2 } from 'lucide-react';

export default function ResumeModal({ draft, onResume, onStartFresh }) {
  if (!draft) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="resume-modal-title" className="text-lg font-bold text-gray-900">
          Saved Application Found
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          You have a saved application for{' '}
          <span className="font-semibold text-brand-primary">{draft.loanType} Loan</span> (Step{' '}
          {draft.step}). Would you like to resume where you left off or start fresh?
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onStartFresh}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            <FilePlus2 className="h-4 w-4" />
            Start Fresh
          </button>
          <button
            type="button"
            onClick={onResume}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary/90"
          >
            <RotateCcw className="h-4 w-4" />
            Resume Application
          </button>
        </div>
      </div>
    </div>
  );
}