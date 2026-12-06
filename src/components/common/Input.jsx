import React from 'react';
import ErrorMessage from './ErrorMessage';

const InputField = React.forwardRef(function InputField(
  { id, name, type = 'text', error, className = '', ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      id={id || name}
      name={name}
      type={type}
      aria-invalid={Boolean(error)}
      className={`w-full rounded-lg border px-3 py-2.5 text-sm text-gray-900 transition-colors focus:outline-none focus:ring-2 ${
        error
          ? 'border-brand-error focus:border-brand-error focus:ring-brand-error/20'
          : 'border-gray-300 focus:border-brand-primary focus:ring-brand-primary/20'
      } ${className}`}
      {...props}
    />
  );
});

function InputLabel({ htmlFor, required, children }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-gray-700">
      {children}
      {required && <span className="ml-1 text-xs font-semibold text-brand-error">(Required)</span>}
    </label>
  );
}

function InputHelpText({ children }) {
  if (!children) return null;
  return <p className="mt-1 text-xs text-gray-500">{children}</p>;
}

const Input = React.forwardRef(function Input(
  { label, name, id, required, error, helpText, className = '', ...props },
  ref,
) {
  const inputId = id || name;
  return (
    <div className="w-full">
      {label && (
        <InputLabel htmlFor={inputId} required={required}>
          {label}
        </InputLabel>
      )}
      <InputField ref={ref} id={inputId} name={name} error={error} className={className} {...props} />
      <InputHelpText>{helpText}</InputHelpText>
      <ErrorMessage id={`${inputId}-error`} message={error} />
    </div>
  );
});

Input.Label = InputLabel;
Input.Field = InputField;
Input.Error = ErrorMessage;
Input.HelpText = InputHelpText;

export default Input;