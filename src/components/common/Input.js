import React from 'react';

const Input = ({
  type = 'text',
  placeholder = '',
  value,
  onChange,
  error = '',
  label = '',
  disabled = false,
  required = false,
  className = '',
  ...props
}) => {
  const inputClasses = `
    form-input
    ${error ? 'border-danger-color' : ''}
    ${disabled ? 'bg-gray-100' : ''}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="text-danger-color ml-1">*</span>}
        </label>
      )}

      <input
        type={type}
        className={inputClasses}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        {...props}
      />

      {error && (
        <div className="form-error">{error}</div>
      )}
    </div>
  );
};

export default Input;