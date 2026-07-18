import { FiSearch, FiX } from 'react-icons/fi';
import type { InputHTMLAttributes } from 'react';

interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  onClear?: () => void;
  showClearButton?: boolean;
  className?: string;
  disabled?: boolean;
}

const SearchInput = ({
  value,
  onChange,
  placeholder = 'Search...',
  label,
  onClear,
  showClearButton = true,
  className = '',
  disabled = false,
  ...rest
}: SearchInputProps) => {
  const handleClear = () => {
    onChange('');
    onClear?.();
  };

  const showClear = showClearButton && value.length > 0;

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      <div className="relative">
        {/* Search Icon */}
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
        
        {/* Input Field */}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={`w-full pl-10 ${showClear ? 'pr-10' : 'pr-4'} py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:bg-gray-100 disabled:cursor-not-allowed`}
          {...rest}
        />
        
        {/* Clear Button */}
        {showClear && (
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition disabled:cursor-not-allowed"
            aria-label="Clear search"
          >
            <FiX className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchInput;
