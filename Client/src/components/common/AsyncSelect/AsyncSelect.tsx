import ReactAsyncSelect from 'react-select/async';
import type { Props as AsyncSelectProps, StylesConfig } from 'react-select';

export interface SelectOption {
  value: string | number;
  label: string;
  [key: string]: any;
}

interface AsyncSelectComponentProps extends Omit<AsyncSelectProps<SelectOption, false, any>, 'onChange'> {
  value?: SelectOption | null;
  onChange?: (option: SelectOption | null) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  isDisabled?: boolean;
  isClearable?: boolean;
  className?: string;
  loadOptions: (inputValue: string) => Promise<SelectOption[]>;
}

const AsyncSelect = ({
  value,
  onChange,
  placeholder = 'Select...',
  label,
  error,
  isDisabled = false,
  isClearable = true,
  className = '',
  loadOptions,
  ...rest
}: AsyncSelectComponentProps) => {
  // Custom styles for react-select to match Tailwind design
  const customStyles: StylesConfig<SelectOption, false> = {
    control: (provided, state) => ({
      ...provided,
      minHeight: '42px',
      borderColor: error
        ? '#ef4444'
        : state.isFocused
        ? '#3b82f6'
        : '#d1d5db',
      borderRadius: '0.5rem',
      boxShadow: state.isFocused
        ? '0 0 0 3px rgba(59, 130, 246, 0.1)'
        : 'none',
      '&:hover': {
        borderColor: error ? '#ef4444' : '#9ca3af',
      },
      backgroundColor: isDisabled ? '#f9fafb' : '#ffffff',
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected
        ? '#3b82f6'
        : state.isFocused
        ? '#eff6ff'
        : '#ffffff',
      color: state.isSelected ? '#ffffff' : '#1f2937',
      padding: '10px 12px',
      cursor: 'pointer',
      '&:active': {
        backgroundColor: '#3b82f6',
      },
    }),
    placeholder: (provided) => ({
      ...provided,
      color: '#9ca3af',
    }),
    singleValue: (provided) => ({
      ...provided,
      color: '#1f2937',
    }),
    menu: (provided) => ({
      ...provided,
      borderRadius: '0.5rem',
      marginTop: '4px',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    }),
    menuList: (provided) => ({
      ...provided,
      borderRadius: '0.5rem',
      padding: '4px',
    }),
    indicatorSeparator: () => ({
      display: 'none',
    }),
    dropdownIndicator: (provided, state) => ({
      ...provided,
      color: state.isFocused ? '#3b82f6' : '#9ca3af',
      '&:hover': {
        color: '#3b82f6',
      },
    }),
    clearIndicator: (provided) => ({
      ...provided,
      color: '#9ca3af',
      '&:hover': {
        color: '#ef4444',
      },
    }),
    loadingIndicator: (provided) => ({
      ...provided,
      color: '#3b82f6',
    }),
  };

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      <ReactAsyncSelect
        cacheOptions
        defaultOptions
        loadOptions={loadOptions}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        isDisabled={isDisabled}
        isClearable={isClearable}
        styles={customStyles}
        classNamePrefix="react-select"
        {...rest}
      />
      {error && (
        <p className="mt-1.5 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default AsyncSelect;
