import React from 'react';

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string | null;
  helperText?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  required,
  error,
  helperText,
  children,
  className = '',
}) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label
        htmlFor={htmlFor}
        className="block font-label-md text-xs font-semibold text-on-surface-variant flex justify-between"
      >
        <span>
          {label} {required && <span className="text-error">*</span>}
        </span>
      </label>
      <div className="relative">{children}</div>
      {error ? (
        <p className="font-label-sm text-xs text-error flex items-center gap-1 mt-1">
          <span className="material-symbols-outlined text-[14px]">error</span>
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p className="font-label-sm text-xs text-secondary mt-1">{helperText}</p>
      ) : null}
    </div>
  );
};
