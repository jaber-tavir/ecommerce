import React from "react";

interface RadioOption {
  label: string;
  value: string | number;
  name: string;
}

interface RadioToggleGroupProps {
  options: RadioOption[];
  selectedValue: string | number;
  onChange: (name: string, value: string | number) => void;
  labelCol?: number;
  inputCol?: number;
}

const RadioToggleGroup: React.FC<RadioToggleGroupProps> = ({
  options,
  selectedValue,
  onChange,
  labelCol = 6,
  inputCol = 6,
}) => {
  return (
    <>
      {options.map((opt) => (
        <div className="form-group row mb-3 align-items-center" key={opt.value}>
          <label className={`col-md-${labelCol} col-form-label`}>
            {opt.label}
          </label>
          <div className={`col-md-${inputCol}`}>
            <label className="aiz-switch aiz-switch-success mb-0">
              <input
                type="radio"
                name={opt.name}
                value={opt.value}
                checked={selectedValue === opt.value}
                onChange={() => onChange(opt.name, opt.value)}
              />
              <span></span>
            </label>
          </div>
        </div>
      ))}
    </>
  );
};

export default RadioToggleGroup;
