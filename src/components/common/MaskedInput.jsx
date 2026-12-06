import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import ErrorMessage from './ErrorMessage';

export default function MaskedInput({
  label,
  name,
  id,
  value = '',
  onChange,
  onBlur,
  required,
  error,
  placeholder,
  maxLength = 12,
  uppercase = false,
  rightBadge = null,
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [reveal, setReveal] = useState(false);
  const inputId = id || name;

  const getMaskedValue = (val) => {
    const str = String(val || '');
    if (str.length <= 4) return str;
    return `${'•'.repeat(str.length - 4)}${str.slice(-4)}`;
  };

  const displayValue = isFocused || reveal ? value : getMaskedValue(value);

  const handleChange = (e) => {
    const nextVal = uppercase ? e.target.value.toUpperCase() : e.target.value;
    onChange(nextVal);
  };

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1 block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="ml-1 text-xs font-semibold text-brand-error">(Required)</span>}
        </label>
      )}
      <div className="relative flex items-center">
        <input
          id={inputId}
          name={name}
          type="text"
          maxLength={maxLength}
          value={displayValue}
          placeholder={placeholder}
          onFocus={() => setIsFocused(true)}
          onBlur={(e) => {
            setIsFocused(false);
            if (onBlur) onBlur(e);
          }}
          onChange={handleChange}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-lg border px-3 py-2.5 pr-24 text-sm tracking-wider text-gray-900 focus:outline-none focus:ring-2 ${
            error
              ? 'border-brand-error focus:border-brand-error focus:ring-brand-error/20'
              : 'border-gray-300 focus:border-brand-primary focus:ring-brand-primary/20'
          }`}
        />
        <div className="absolute right-2 flex items-center gap-1.5">
          {rightBadge}
          <button
            type="button"
            onClick={() => setReveal((prev) => !prev)}
            aria-label={reveal ? 'Hide value' : 'Show value'}
            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          >
            {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <ErrorMessage id={`${inputId}-error`} message={error} />
    </div>
  );
}