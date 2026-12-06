import React from 'react';
import { CheckCircle2, Printer } from 'lucide-react';
import { formatINR } from '../../utils/emiCalculator';

export default function SuccessModal({ referenceId, formData, summary, onReset }) {
  if (!referenceId) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="success-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-brand-accent">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h2 id="success-modal-title" className="mt-3 text-xl font-bold text-gray-900">
            Loan Application Submitted!
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Your {formData.loanType} Loan request has been queued for instant credit underwriting.
          </p>

          <div className="mt-4 w-full rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-left text-xs">
            <p className="text-gray-500">Application Reference ID</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-brand-primary">{referenceId}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-blue-100 pt-2">
              <div>
                <span className="text-gray-500">Sanction Requested:</span>
                <p className="font-semibold text-gray-900">{formatINR(formData.loanAmount)}</p>
              </div>
              <div>
                <span className="text-gray-500">Estimated EMI:</span>
                <p className="font-semibold text-brand-accent">{formatINR(summary.emi)}/mo</p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              <Printer className="h-4 w-4" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onReset}
              className="rounded-lg bg-brand-primary px-5 py-2 text-sm font-semibold text-white hover:bg-brand-primary/90"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}