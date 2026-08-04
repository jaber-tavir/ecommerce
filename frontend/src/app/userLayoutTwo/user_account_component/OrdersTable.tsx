"use client";
import React, { useState, useEffect, ReactNode } from "react";
import parse from "html-react-parser";

function renderCell(value: unknown): ReactNode {
  if (typeof value === "string") return parse(value);
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (value === null || value === undefined) return "";
  if (React.isValidElement(value)) return value;
  return "";
}

type Column = {
  label: string;
  key: string;
  thClassName?: string;
  tdClassName?: string;
  render?: (row: any, index: number) => ReactNode;
};

type ActionButton = {
  label?: string;
  icon?: ReactNode | ((row: any) => ReactNode);
  onClick: (id: string, title?: string) => void;
  className?: string | ((row: any) => string);
  title?: string | ((row: any) => string);
};

type OrdersTableProps = {
  columns: Column[];
  data: Record<string, unknown>[];
  actions?: ActionButton[];
  className?: string;
  rowsPerPage?: number;
  loading?: boolean;
  currentPage?: number;
  totalRows?: number;
  onPageChange?: (page: number) => void;
  onRowsPerPageChange?: (rowsPerPage: number) => void;
};

const OrdersTable: React.FC<OrdersTableProps> = ({
  columns,
  data,
  actions = [],
  className = "",
  rowsPerPage = 5,
  loading = false,
  currentPage = 1,
  totalRows = 0,
  onPageChange,
  onRowsPerPageChange,
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  useEffect(() => {
    const checkMobile = () =>
      setIsMobile(typeof window !== "undefined" && window.innerWidth <= 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const toggleRow = (index: number) => {
    setExpandedRows((prev) => {
      const newSet = new Set(prev);
      newSet.has(index) ? newSet.delete(index) : newSet.add(index);
      return newSet;
    });
  };

  const totalPages = Math.ceil(totalRows / rowsPerPage);

  // Helper function to get dynamic values
  const getDynamicValue = (value: any, row: any, defaultValue: any = "") => {
    if (typeof value === 'function') {
      return value(row);
    }
    return value !== undefined ? value : defaultValue;
  };

  return (
    <div className="w-full overflow-x-auto bg-white rounded-lg shadow-sm">
      <table className={`w-full text-sm text-left ${className}`}>
        <thead className="text-gray-600 bg-gray-50">
          <tr>
            {columns.map((col, idx) => (
              <th
                key={col.key}
                className={`p-3 text-left ${col.thClassName || ""}`}
              >
                {col.label}
              </th>
            ))}
            {actions.length > 0 && (
              <th className="p-3 text-left">Actions</th>
            )}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td
                colSpan={columns.length + (actions.length > 0 ? 1 : 0)}
                className="text-center p-4 text-gray-500"
              >
                Loading...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (actions.length > 0 ? 1 : 0)}
                className="text-center p-4"
              >
                <div className="d-flex flex-column align-items-center">
                  <div className="rounded-circle bg-light p-2 mb-2">
                    <i className="las la-box-open fs-1 text-muted"></i>
                  </div>
                  <h6 className="text-muted mb-1">No Data Found</h6>
                  <p className="text-muted small">
                    Try adjusting your search or add a new data
                  </p>
                </div>
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => {
              const isExpanded = expandedRows.has(rowIndex);
              return (
                <React.Fragment key={rowIndex}>
                  <tr className="border-t text-gray-700">
                    {columns.map((col, idx) => (
                      <td
                        key={col.key}
                        className={`p-3 ${col.tdClassName || ""}`}
                      >
                        <div className={idx === 0 ? "font-medium" : ""}>
                          {col.render
                            ? col.render(row, rowIndex)
                            : renderCell(row[col.key]) ?? ""}
                        </div>
                      </td>
                    ))}
                    {actions.length > 0 && (
                      <td className="p-3">
                        <div className="flex gap-2">
                          {actions.map((action, i) => {
                            const icon = getDynamicValue(action.icon, row);
                            const className = getDynamicValue(action.className, row, "");
                            const title = getDynamicValue(action.title, row, "");

                            return (
                              <button
                                key={i}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  action.onClick(row["id"] as string, title);
                                }}
                                title={title}
                                className={className}
                              >
                                {icon || action.label}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    )}
                  </tr>
                </React.Fragment>
              );
            })
          )}
        </tbody>
      </table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-4 p-4">
          <div className="flex items-center gap-2">
            <select
              value={rowsPerPage}
              onChange={(e) => onRowsPerPageChange?.(Number(e.target.value))}
              className="border border-gray-300 rounded-md text-sm px-2 py-1"
            >
              {[5, 10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <span className="text-gray-600 text-sm">per page</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => onPageChange?.(currentPage - 1)}
              className="px-3 py-1 border rounded-md text-sm disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-gray-600 text-sm">
              Page {currentPage} of {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => onPageChange?.(currentPage + 1)}
              className="px-3 py-1 border rounded-md text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersTable;