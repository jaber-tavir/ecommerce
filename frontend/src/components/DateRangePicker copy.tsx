import React, { useState, useRef, useEffect } from "react";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css"; // main css
import "react-date-range/dist/theme/default.css"; // theme css

interface DateRangePickerProps {
  label?: string;
  value: Range;
  onChange: (range: Range) => void;
  labelCol?: number;
  inputCol?: number;
  required?: boolean;
  isReset?: boolean
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  label,
  value,
  onChange,
  labelCol = 3,
  inputCol = 9,
  required = false,
  isReset = false,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelect = (ranges: RangeKeyDict) => {
    onChange(ranges.selection);
  };
  const handleReset = () => {
    // Reset date range
    onChange({
      startDate: undefined,
      endDate: undefined,
      key: "selection",
    });
    setOpen(false);
  };

  return (
    <div className="form-group row mb-3" ref={ref}>
      {label && (
        <label className={`col-md-${labelCol} col-form-label`}>
          {label}
          {required && <span className="text-danger">*</span>}
        </label>
      )}
      <div className={`col-md-${inputCol}`}>
        <div className="position-relative">
          <input
            type="text"
            
            className="form-control"
            value={
              value.startDate && value.endDate
                ? `${value.startDate.toLocaleDateString()} - ${value.endDate.toLocaleDateString()}`
                : ""
            }
            onClick={() => setOpen(true)} // open on input click
            placeholder="Select date range"
          />

          {open && (
            <div
              className="position-absolute bg-white shadow p-2 zindex-dropdown"
              style={{ top: "100%", left: 0, zIndex: 1000 }}
            >
              <DateRange
                ranges={[value]}
                onChange={handleSelect}
                moveRangeOnFirstSelection={false}
              />
              <div className="text-end mt-2">
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => setOpen(false)}
                >
                  Done
                </button>
                {isReset && (
                  <button
                    type="button"
                    className="btn btn-sm btn-danger ms-1"
                    onClick={handleReset}
                  >
                    Reset
                  </button>
                )}

              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DateRangePicker;
