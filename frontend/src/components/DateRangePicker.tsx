import React, { useState, useRef, useEffect } from "react";
import { DateRange, Calendar, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

interface DateRangePickerProps {
  label?: string;
  value: { startDate?: string; endDate?: string } | null;
  onChange: (range: { startDate?: string; endDate?: string }) => void;
  labelCol?: number;
  inputCol?: number;
  required?: boolean;
  isReset?: boolean;
  mode?: "single" | "range";
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  label,
  value,
  onChange,
  labelCol = 3,
  inputCol = 9,
  required = false,
  isReset = false,
  mode = "range",
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Function to format date as YYYY-MM-DD in local time
  const formatLocalDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Function to parse YYYY-MM-DD string to Date in local time
  // const parseLocalDate = (dateString: string): Date => {
  //   const [year, month, day] = dateString?.split('-').map(Number);
  //   return new Date(year, month - 1, day);
  // };
  const parseLocalDate = (dateString?: string | Date | null): Date | null => {
    if (!dateString) return null;

    // If already a Date, return it
    if (dateString instanceof Date) return dateString;

    // If not a string, stop
    if (typeof dateString !== "string") return null;

    const parts = dateString.split("-");
    if (parts.length !== 3) return null;

    const [year, month, day] = parts.map(Number);

    if (!year || !month || !day) return null;

    return new Date(year, month - 1, day);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (ranges: RangeKeyDict | Date) => {
    if (mode === "range") {
      const selection = (ranges as RangeKeyDict).selection;
      // Use local date formatting instead of ISO string
      onChange({
        startDate: selection.startDate ? formatLocalDate(selection.startDate) : undefined,
        endDate: selection.endDate ? formatLocalDate(selection.endDate) : undefined,
      });
    } else {
      const selectedDate = ranges as Date;
      onChange({
        startDate: formatLocalDate(selectedDate),
        endDate: formatLocalDate(selectedDate),
      });
    }
  };

  const handleReset = () => {
    onChange({
      startDate: undefined,
      endDate: undefined,
    });
    setOpen(false);
  };

  const displayValue = () => {
    if (!value || !value.startDate) return "";

    try {
      if (mode === "range" && value.endDate) {
        const startDate = parseLocalDate(value.startDate);
        const endDate = parseLocalDate(value.endDate);
        return `${startDate?.toLocaleDateString()} - ${endDate?.toLocaleDateString()}`;
      }

      const startDate = parseLocalDate(value.startDate);
      return startDate.toLocaleDateString();
    } catch (error) {
      console.error('Error formatting date:', error);
      return value.startDate;
    }
  };

  // Convert string date to Date object for react-date-range
  const getRangeValue = (): Range => {
    if (!value || !value.startDate) {
      return {
        startDate: new Date(),
        endDate: new Date(),
        key: 'selection'
      };
    }

    try {
      return {
        startDate: parseLocalDate(value.startDate),
        endDate: value.endDate ? parseLocalDate(value.endDate) : parseLocalDate(value.startDate),
        key: 'selection'
      };
    } catch (error) {
      console.error('Error parsing date:', error);
      return {
        startDate: new Date(),
        endDate: new Date(),
        key: 'selection'
      };
    }
  };

  // Get calendar date
  const getCalendarDate = (): Date => {
    if (!value || !value.startDate) {
      return new Date();
    }

    try {
      return parseLocalDate(value.startDate);
    } catch (error) {
      console.error('Error parsing calendar date:', error);
      return new Date();
    }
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
            value={displayValue()}
            onClick={() => setOpen(true)}
            placeholder={mode === "range" ? "Select date range" : "Select date"}
            readOnly
          />

          {open && (
            <div
              className="position-absolute bg-white shadow p-2"
              style={{ top: "100%", left: 0, zIndex: 1000, minWidth: '300px' }}
            >
              {mode === "range" ? (
                <DateRange
                  ranges={[getRangeValue()]}
                  onChange={handleSelect}
                  moveRangeOnFirstSelection={false}
                />
              ) : (
                <Calendar
                  date={getCalendarDate()}
                  onChange={handleSelect}
                />
              )}

              <div className="text-end mt-2 d-flex">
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