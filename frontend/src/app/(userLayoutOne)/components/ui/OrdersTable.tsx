"use client";
import React, { useState, useEffect, ReactNode } from "react";
import parse from "html-react-parser";
import { ChevronDown, ChevronUp, Loader2, AlertCircle, Info } from "lucide-react";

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
  onClick?: (id: string, title?: string) => void;
  component?: (code: string) => React.ReactNode;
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
  darkMode?: boolean;
};

const OrdersTable: React.FC<OrdersTableProps> = ({
  columns,
  data,
  actions = [],
  className = "",
  rowsPerPage = 10,
  loading = false,
  currentPage = 1,
  totalRows = 0,
  onPageChange,
  onRowsPerPageChange,
  darkMode = false,
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  // Theme variables
  const tableBg = darkMode ? "bg-gray-800/50" : "bg-white";
  const tableBorder = darkMode ? "border-gray-700" : "border-gray-200";
  const textPrimary = darkMode ? "text-gray-100" : "text-gray-900";
  const textSecondary = darkMode ? "text-gray-300" : "text-gray-600";
  const textTertiary = darkMode ? "text-gray-400" : "text-gray-500";

  const headerBg = darkMode ? "bg-gray-800" : "bg-gray-50";
  const headerText = darkMode ? "text-gray-300" : "text-gray-600";
  const headerBorder = darkMode ? "border-gray-700" : "border-gray-300";

  const rowBg = darkMode ? "bg-gray-800/30" : "bg-white";
  const rowHoverBg = darkMode ? "hover:bg-gray-700/50" : "hover:bg-gray-50";
  const rowBorder = darkMode ? "border-gray-700" : "border-gray-200";

  const buttonBg = darkMode ? "bg-gray-700" : "bg-gray-100";
  const buttonHoverBg = darkMode ? "hover:bg-gray-600" : "hover:bg-gray-200";
  const buttonBorder = darkMode ? "border-gray-600" : "border-gray-300";
  const buttonText = darkMode ? "text-gray-200" : "text-gray-700";

  const paginationButton = darkMode
    ? "bg-gray-700 hover:bg-gray-600 border-gray-600 text-gray-200"
    : "bg-white hover:bg-gray-50 border-gray-300 text-gray-700";

  const paginationButtonDisabled = darkMode
    ? "bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed"
    : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed";

  const emptyStateBg = darkMode ? "bg-gray-800/50" : "bg-gray-50";
  const emptyStateIconBg = darkMode ? "bg-gray-700" : "bg-gray-200";
  const emptyStateIcon = darkMode ? "text-gray-400" : "text-gray-500";
  function formatUnixTimestamp(unix) {
    const date = new Date(unix * 1000);



    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12; // convert to 12-hour format

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds} ${ampm}`;
  }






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

  // Render mobile card view
  const renderMobileCard = (row: any, rowIndex: number) => {
    const isExpanded = expandedRows.has(rowIndex);

    return (
      <div
        key={rowIndex}
        className={`mb-3 rounded-lg border ${rowBorder} ${rowBg} overflow-hidden transition-all duration-200 ${rowHoverBg}`}
      >
        {/* Card Header */}
        <div
          className="p-4 cursor-pointer"
          onClick={() => toggleRow(rowIndex)}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex-1">
              <h4 className={`font-semibold ${textPrimary} text-sm`}>
                {columns[0]?.render ? columns[0].render(row, rowIndex) : renderCell(row[columns[0]?.key])}
              </h4>
              <p className={`text-xs ${textSecondary} mt-1`}>
                {columns[1]?.render ? columns[1].render(row, rowIndex) : renderCell(row[columns[1]?.key])}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-1 rounded-full ${row.payment_status === 'paid'
                ? darkMode ? 'bg-green-900/30 text-green-300' : 'bg-green-100 text-green-800'
                : darkMode ? 'bg-red-900/30 text-red-300' : 'bg-red-100 text-red-800'
                }`}>
                {row.payment_status}
              </span>
              {isExpanded ? (
                <ChevronUp className={`w-4 h-4 ${textTertiary}`} />
              ) : (
                <ChevronDown className={`w-4 h-4 ${textTertiary}`} />
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-semibold ${textPrimary}`}>
                {columns.find(col => col.label === "Amount")?.render
                  ? columns.find(col => col.label === "Amount")!.render(row, rowIndex)
                  : renderCell(row["amount"])}
              </p>
              <p className={`text-xs ${textSecondary}`}>
                {columns.find(col => col.label === "Delivery Status")?.render
                  ? columns.find(col => col.label === "Delivery Status")!.render(row, rowIndex)
                  : renderCell(row["delivery_status"])}
              </p>
            </div>
            <div className="flex gap-2">
              {actions.slice(0, 2).map((action, i) => {
                const icon = getDynamicValue(action.icon, row);
                const className = getDynamicValue(action.className, row, "");
                const title = getDynamicValue(action.title, row, "");

                if (action.component) {
                      return (
                        <div key={i}>
                          {action.component(row["id"] as string)}
                        </div>
                      );
                    }

                return (
                  <button
                    key={i}
                    onClick={(e) => {
                      e.stopPropagation();
                      action.onClick(row["id"] as string, title);
                    }}
                    title={title}
                    className={`p-2 rounded-full ${className}`}
                  >
                    {icon}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Expanded Content */}
        {isExpanded && (
          <div className={`border-t ${rowBorder} p-4 ${darkMode ? 'bg-gray-800/30' : 'bg-gray-50'}`}>
            {/* All Details */}
            {columns.slice(2).map((col, idx) => (
              <div key={idx} className="mb-3 last:mb-0">
                <dt className={`text-xs font-medium text-center ${textTertiary} mb-1`}>
                  {col.label}
                </dt>
                <dd className={`text-sm ${textPrimary}`}>
                  {col.render ? col.render(row, rowIndex) : renderCell(row[col.key])}
                </dd>
              </div>
            ))}

            {/* Additional Actions */}
            {actions.length > 2 && (
              <div className="pt-3 border-t border-gray-700/30 dark:border-gray-300/30">
                <div className="flex flex-wrap gap-2 ">
                  {actions.slice(2).map((action, i) => {
                    const icon = getDynamicValue(action.icon, row);
                    const className = getDynamicValue(action.className, row, "");
                    const title = getDynamicValue(action.title, row, "");
                    if (action.component) {
                      return (
                        <div key={i}>
                          {action.component(row["id"] as string)}
                        </div>
                      );
                    }

                    return (
                      <button
                        key={i}
                        onClick={(e) => {
                          e.stopPropagation();
                          action.onClick(row["id"] as string, title);
                        }}
                        title={title}
                        className={`px-3 py-2 text-sm rounded-lg flex items-center gap-2 ${className}`}
                      >
                        {icon}
                        {action.label && <span>{action.label}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`w-full ${tableBg} rounded-xl shadow-sm border ${tableBorder} overflow-hidden transition-colors duration-200`}>
      {/* Loading State */}
      {loading ? (
        <div className="min-h-[300px] flex flex-col items-center justify-center p-8">
          <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${darkMode ? "border-cyan-500" : "border-cyan-600"}`}></div>
          <p className={`mt-4 ${textSecondary}`}>Loading orders...</p>
        </div>
      ) : data.length === 0 ? (
        /* Empty State */
        <div className={`min-h-[300px] flex flex-col items-center justify-center p-8 ${emptyStateBg}`}>
          <div className={`w-16 h-16 rounded-full ${emptyStateIconBg} flex items-center justify-center mb-4`}>
            <AlertCircle className={`w-8 h-8 ${emptyStateIcon}`} />
          </div>
          <h3 className={`text-lg font-semibold ${textPrimary} mb-2`}>No orders found</h3>
          <p className={`text-sm ${textSecondary} text-center max-w-md mb-4`}>
            Try adjusting your search or add a new data
          </p>
        </div>
      ) : isMobile ? (
        /* Mobile Card View */
        <div className="p-4">
          {data.map((row, rowIndex) => renderMobileCard(row, rowIndex))}
        </div>
      ) : (
        /* Desktop Table View */
        <>
          <div className="overflow-x-auto">
            <table className={`w-full text-sm ${className}`}>
              <thead className={`${headerBg} border-b ${headerBorder}`}>
                <tr>
                  {columns.map((col, idx) => (
                    <th
                      key={col.key}
                      className={`p-4 text-left font-semibold ${headerText} ${col.thClassName || ""}`}
                    >
                      {col.label}
                    </th>
                  ))}
                  {actions.length > 0 && (
                    <th className={`p-4 text-center font-semibold ${headerText}`}>
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {data.map((row, rowIndex) => {
                  const isExpanded = expandedRows.has(rowIndex);
                  // console.log(row['date']);

                  return (
                    <React.Fragment key={rowIndex}>
                      <tr className={`border-b ${rowBorder} ${rowBg} ${rowHoverBg} transition-colors duration-150`}>
                        {columns.map((col, idx) => (
                          <td
                            key={col.key}
                            className={`p-4 ${textPrimary} ${col.tdClassName || ""}`}
                          >
                            <div className={idx === 0 ? "font-medium" : ""}>
                              {col.key === 'date' ? (
                                col.render
                                  ? col.render(row, rowIndex)
                                  : renderCell(formatUnixTimestamp(row[col.key])) ?? ""
                              ) : (
                                col.render
                                  ? col.render(row, rowIndex)
                                  : renderCell(row[col.key]) ?? ""
                              )}

                            </div>
                          </td>
                        ))}
                        {actions.length > 0 && (
                          <td className="p-4">
                            <div className="flex gap-2 justify-center">
                              {actions.map((action, i) => {
                                const icon = getDynamicValue(action.icon, row);
                                const className = getDynamicValue(action.className, row, "");
                                const title = getDynamicValue(action.title, row, "");

                                if (action.component) {
                                  return (
                                    <div key={i}>
                                      {action.component(row["id"] as string)}
                                    </div>
                                  );
                                }

                                return (
                                  <button
                                    key={i}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      action.onClick(row["id"] as string, title);
                                    }}
                                    title={title}
                                    className={`p-2 rounded-lg transition-colors duration-200 ${className}`}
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
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination - Desktop */}
          {totalPages > 1 && (
            <div className={`flex flex-col sm:flex-row justify-between items-center gap-4 p-4 border-t ${headerBorder}`}>
              <div className="flex items-center gap-2">
                <span className={`text-sm ${textSecondary}`}>Rows per page:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => onRowsPerPageChange?.(Number(e.target.value))}
                  className={`text-sm px-3 py-1.5 rounded-lg border ${buttonBorder} ${buttonBg} ${buttonText} focus:outline-none focus:ring-2 ${darkMode ? 'focus:ring-cyan-500' : 'focus:ring-cyan-600'} transition-colors`}
                >
                  {[5, 10, 25, 50].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <span className={`text-sm ${textSecondary}`}>
                  Showing {(currentPage - 1) * rowsPerPage + 1} to {Math.min(currentPage * rowsPerPage, totalRows)} of {totalRows}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => onPageChange?.(currentPage - 1)}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors duration-200 flex items-center gap-2 ${currentPage === 1
                    ? paginationButtonDisabled
                    : `${paginationButton} hover:shadow-sm`
                    }`}
                >
                  Previous
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => onPageChange?.(pageNum)}
                        className={`w-10 h-10 rounded-lg border text-sm font-medium transition-colors duration-200 ${currentPage === pageNum
                          ? darkMode
                            ? 'bg-cyan-600 border-cyan-600 text-white'
                            : 'bg-cyan-600 border-cyan-600 text-white'
                          : `${paginationButton} hover:shadow-sm`
                          }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => onPageChange?.(currentPage + 1)}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors duration-200 flex items-center gap-2 ${currentPage === totalPages
                    ? paginationButtonDisabled
                    : `${paginationButton} hover:shadow-sm`
                    }`}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Mobile Pagination */}
      {!loading && data.length > 0 && isMobile && totalPages > 1 && (
        <div className={`p-4 border-t ${headerBorder}`}>
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className={`text-sm ${textSecondary}`}>
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => onPageChange?.(currentPage - 1)}
                  className={`px-3 py-1.5 rounded-lg border text-sm font-medium ${currentPage === 1
                    ? paginationButtonDisabled
                    : `${paginationButton}`
                    }`}
                >
                  Prev
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => onPageChange?.(currentPage + 1)}
                  className={`px-3 py-1.5 rounded-lg border text-sm font-medium ${currentPage === totalPages
                    ? paginationButtonDisabled
                    : `${paginationButton}`
                    }`}
                >
                  Next
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className={`text-xs ${textTertiary}`}>
                Showing {data.length} of {totalRows} orders
              </span>
              <select
                value={rowsPerPage}
                onChange={(e) => onRowsPerPageChange?.(Number(e.target.value))}
                className={`text-xs px-2 py-1 rounded border ${buttonBorder} ${buttonBg} ${buttonText}`}
              >
                {[5, 10, 25].map((n) => (
                  <option key={n} value={n}>
                    {n} rows
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Info Footer */}
      {/* {!loading && data.length > 0 && (
        <div className={`px-4 py-3 text-xs ${textTertiary} border-t ${headerBorder} ${darkMode ? 'bg-gray-800/30' : 'bg-gray-50'}`}>
          <div className="flex items-center justify-center gap-2">
            <Info className="w-3 h-3" />
            <span>Tip: Click on rows to expand details</span>
          </div>
        </div>
      )} */}
    </div>
  );
};

export default OrdersTable;