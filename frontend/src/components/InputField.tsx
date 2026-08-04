import React, { ReactNode } from "react";

interface InputFieldProps {
    label: string;
    name: string;
    type?: string;
    value: string | number;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    required?: boolean;
    placeholder?: string;
    labelCol?: number; // bootstrap grid column for label
    inputCol?: number; // bootstrap grid column for input
    min?: number;
    max?: number;
    step?: number;
    lang?: string;
    children?: ReactNode; // <-- add children prop
}

const InputField: React.FC<InputFieldProps> = ({
    label,
    name,
    type = "text",
    value,
    onChange,
    required = false,
    placeholder,
    labelCol = 3,
    inputCol = 9,
    min,
    max,
    step,
    lang,
    children, // <-- destructure children
}) => {
    return (
        <div className="form-group row mb-3">
          {label && (
            <label htmlFor={name} className={`col-md-${labelCol} col-form-label`}>
                {label}
                {required && <span className="text-danger">*</span>}
            </label>
          )}  
            <div className={`col-md-${inputCol}`}>
                <input
                    id={name}
                    name={name}
                    type={type}
                    className="form-control"
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder || label}
                    required={required}
                    min={min}
                    max={max}
                    step={step}
                    lang={lang}
                />
            </div>
            {children && (
                children
            )}
        </div>
    );
};

export default InputField;
