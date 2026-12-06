import React from 'react';
import { formatINR } from '../../utils/emiCalculator';
import ErrorMessage from './ErrorMessage';

const CurrencyInput = React.forwardRef(function CurrencyInput(
  { label, name, id, value, onChange, onBlur, required, error, placeholder = 'e.g. 250000' },
  ref,
) {
  const inputId = id || name;

  const handleChange = (e) => {
    const digitsOnly = e.target.value.replace(/[^\d]/g, '');
    onChange(digitsOnly ? Number(digitsOnly) : '');
  };

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1 block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="ml-1 text-xs font-semibold text-brand-error">(Required)</span>}
        </label>
      )}
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-semibold text-gray-500">
          ₹
        </span>
        <input
          ref={ref}
          id={inputId}
          name={name}
          type="text"
          inputMode="numeric"
          value={value ?? ''}
          onChange={handleChange}
          onBlur={onBlur}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-lg border py-2.5 pl-8 pr-3 text-sm text-gray-900 focus:outline-none focus:ring-2 ${
            error
              ? 'border-brand-error focus:border-brand-error focus:ring-brand-error/20'
              : 'border-gray-300 focus:border-brand-primary focus:ring-brand-primary/20'
          }`}
        />
      </div>
      {Number(value) > 0 && (
        <p className="mt-1 text-xs font-medium text-brand-primary">
          Formatted: {formatINR(Number(value))}
        </p>
      )}
      <ErrorMessage id={`${inputId}-error`} message={error} />
    </div>
  );
});

export default CurrencyInput;