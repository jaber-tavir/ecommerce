import React from "react";
import Select from "react-select";

export interface SelectOption {
  value: string | number;
  label: string;
}

interface BaseProps {
  label: string;
  name: string;
  options: SelectOption[];
  required?: boolean;
  placeholder?: string;
  isClearable?: boolean;
  labelCol?: number;
  inputCol?: number;
}

interface SingleSelectProps extends BaseProps {
  isMulti?: false;
  value: SelectOption | null;
  onChange: (value: SelectOption | null) => void;
}

interface MultiSelectProps extends BaseProps {
  isMulti: true;
  value: SelectOption[];
  onChange: (value: SelectOption[]) => void;
}

type SelectFieldProps = SingleSelectProps | MultiSelectProps;

const SelectField: React.FC<SelectFieldProps> = ({
  label,
  name,
  options,
  value,
  onChange,
  required = false,
  placeholder = "Select an option",
  isClearable = false,
  isMulti = false,
  labelCol = 4,
  inputCol = 8,
}) => {
  return (
    <div className="form-group row mb-3">
      {label && (
        <label
          htmlFor={name}
          className={`col-md-${labelCol} col-form-label`}
        >
          {label}
          {required && <span className="text-danger">*</span>}
        </label>
      )}

      <div className={`col-md-${inputCol}`}>
        <Select
          inputId={name}
          options={options}
          value={value}
          onChange={onChange as any}
          placeholder={placeholder}
          isClearable={isClearable}
          isMulti={isMulti}
          classNamePrefix="react-select"

       
          menuPortalTarget={
            typeof window !== "undefined" ? document.body : null
          }
          menuPosition="fixed"
          menuShouldScrollIntoView={false}
          styles={{
            menuPortal: (base) => ({
              ...base,
              zIndex: 9999,
            }),
          }}
          
        />
      </div>
    </div>
  );
};

export default SelectField;
