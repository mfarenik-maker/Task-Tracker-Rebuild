import React from 'react';
import { Phone as PhoneIcon } from 'lucide-react';
import { formatPhoneNumber } from '../../utils/dateAndPhoneUtils';

export interface PhoneInputProps {
  value?: string;
  onChange?: (val: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  id?: string;
  className?: string;
  autoComplete?: string;
  defaultValue?: string;
}

export const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChange,
  placeholder = '(555) 000-0000',
  required = false,
  disabled = false,
  name,
  id,
  className = '',
  autoComplete = 'tel',
  defaultValue,
}) => {
  const [internalValue, setInternalValue] = React.useState(
    formatPhoneNumber(value || defaultValue || '')
  );

  React.useEffect(() => {
    if (value !== undefined) {
      setInternalValue(formatPhoneNumber(value));
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setInternalValue(formatted);
    if (onChange) {
      onChange(formatted);
    }
  };

  return (
    <div className="relative w-full flex items-center">
      <PhoneIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
      <input
        id={id}
        name={name}
        type="tel"
        value={value !== undefined ? value : internalValue}
        onChange={handleChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        autoComplete={autoComplete}
        className={`w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-lg pl-8 pr-3 py-2 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:bg-surface dark:focus:bg-slate-800 font-mono text-xs sm:text-sm tracking-wide ${className}`}
      />
    </div>
  );
};
