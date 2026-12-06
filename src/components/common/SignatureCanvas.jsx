import React, { useRef, useState } from 'react';
import SignaturePad from 'react-signature-canvas';
import { Eraser, Check } from 'lucide-react';
import ErrorMessage from './ErrorMessage';

export default function SignatureCanvas({ value, onChange, error }) {
  const sigRef = useRef(null);
  const [isBlurred, setIsBlurred] = useState(false);

  const handleClear = () => {
    if (sigRef.current) sigRef.current.clear();
    onChange('');
  };

  const handleEnd = () => {
    if (sigRef.current && !sigRef.current.isEmpty()) {
      onChange(sigRef.current.toDataURL('image/png'));
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-gray-800">
          Applicant E-Signature
          <span className="ml-1.5 text-xs font-semibold text-brand-error">(Required)</span>
        </span>
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100"
        >
          <Eraser className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      <div
        onMouseLeave={() => setIsBlurred(true)}
        onMouseEnter={() => setIsBlurred(false)}
        className="relative overflow-hidden rounded-lg border-2 border-dashed border-gray-300 bg-gray-50"
      >
        <SignaturePad
          ref={sigRef}
          onEnd={handleEnd}
          canvasProps={{
            className: 'h-40 w-full cursor-crosshair',
            'aria-label': 'Draw your electronic signature here',
          }}
        />
        {isBlurred && value && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-gray-900/10 backdrop-blur-[2px]">
            <span className="rounded bg-white/90 px-2 py-1 text-xs font-medium text-gray-700 shadow">
              Signature Protected (Hover to view)
            </span>
          </div>
        )}
      </div>

      {value && (
        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-brand-accent">
          <Check className="h-3.5 w-3.5" />
          Electronic signature captured
        </p>
      )}
      <ErrorMessage message={error} />
    </div>
  );
}