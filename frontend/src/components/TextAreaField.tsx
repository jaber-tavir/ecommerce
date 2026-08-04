import React from "react";

interface TextAreaFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  required?: boolean;
  rows?: number;
  placeholder?: string;
}

const TextAreaField: React.FC<TextAreaFieldProps> = ({
  label,
  name,
  value,
  onChange,
  required = false,
  rows = 4,
  placeholder,
}) => {
  return (
    <div className="form-group mb-3">
      {label && (
        <label htmlFor={name}>{label}</label>
        )} 
      <textarea
        id={name}
        name={name}
        className="form-control"
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder={placeholder || label}
        required={required}
      ></textarea>
    </div>
  );
};

export default TextAreaField;
