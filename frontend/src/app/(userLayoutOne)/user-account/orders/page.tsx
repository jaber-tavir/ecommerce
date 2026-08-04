"use client";
import { useState, useEffect } from "react";
import { Trash, Download, Menu, Loader2, X, Search, Filter } from "lucide-react";
import "./../../../tailwind.css";
import { toast } from "react-hot-toast";
import OrdersTable from "../../components/ui/OrdersTable";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import Select from "react-select";
import { useTheme } from "../../hooks/useTheme";
import { useIsDark } from "../../hooks/useIsDark";
import Invoice from "@/components/Invoice";

const PurchaseHistory: React.FC<any> = () => {
  // const { darkMode } = useTheme();
  const darkMode = useIsDark();

  // Theme variables
  const containerBg = darkMode
    ? "bg-gray-800/50 border-gray-700"
    : "bg-white border-gray-200";

  const textPrimary = darkMode
    ? "text-white"
    : "text-gray-900";

  const textSecondary = darkMode
    ? "text-gray-300"
    : "text-gray-600";

  const textTertiary = darkMode
    ? "text-gray-400"
    : "text-gray-500";

  const borderColor = darkMode
    ? "border-gray-700"
    : "border-gray-300";

  const inputBg = darkMode
    ? "bg-gray-700 border-gray-600"
    : "bg-gray-100 border-gray-300";

  const inputText = darkMode
    ? "text-white placeholder-gray-400"
    : "text-gray-900 placeholder-gray-500";

  const filterButtonBg = darkMode
    ? "bg-cyan-600 hover:bg-cyan-700"
    : "bg-cyan-600 hover:bg-cyan-700";

  const selectStyles = {
    control: (base: any, state: any) => ({
      ...base,
      backgroundColor: darkMode ? '#374151' : '#f9fafb',
      borderColor: darkMode ? '#4b5563' : '#d1d5db',
      borderRadius: '6px',
      minHeight: '42px',
      boxShadow: state.isFocused
        ? darkMode
          ? '0 0 0 2px rgba(6, 182, 212, 0.3)'
          : '0 0 0 2px rgba(6, 182, 212, 0.2)'
        : 'none',
      '&:hover': {
        borderColor: darkMode ? '#6b7280' : '#9ca3af'
      }
    }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isFocused
        ? darkMode
          ? '#1f2937'
          : '#f3f4f6'
        : 'transparent',
      color: darkMode ? '#f3f4f6' : '#111827',
      cursor: 'pointer',
      '&:active': {
        backgroundColor: darkMode ? '#374151' : '#e5e7eb'
      }
    }),
    menu: (base: any) => ({
      ...base,
      backgroundColor: darkMode ? '#374151' : '#ffffff',
      borderRadius: '8px',
      zIndex: 50
    }),
    singleValue: (base: any) => ({
      ...base,
      color: darkMode ? '#f3f4f6' : '#111827'
    }),
    placeholder: (base: any) => ({
      ...base,
      color: darkMode ? '#9ca3af' : '#6b7280'
    }),
    input: (base: any) => ({
      ...base,
      color: darkMode ? '#f3f4f6' : '#111827'
    }),
    indicatorSeparator: (base: any) => ({
      ...base,
      backgroundColor: darkMode ? '#4b5563' : '#d1d5db'
    }),
    dropdownIndicator: (base: any) => ({
      ...base,
      color: darkMode ? '#9ca3af' : '#6b7280',
      '&:hover': {
        color: darkMode ? '#d1d5db' : '#374151'
      }
    }),
    clearIndicator: (base: any) => ({
      ...base,
      color: darkMode ? '#9ca3af' : '#6b7280',
      '&:hover': {
        color: darkMode ? '#ef4444' : '#dc2626'
      }
    })
  };

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [filterTrigger, setFilterTrigger] = useState(0);
  const [orderData, setOrderData] = useState([]);
  const [paymentStatus, setPaymentStatus] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState("");
  const [downloadingInvoices, setDownloadingInvoices] = useState<{ [key: string]: boolean }>({});
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const timeoutId = setTimeout(async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/orders/customer?search=${encodeURIComponent(
            search
          )}&page=${currentPage}&per_page=${rowsPerPage}&delivery_status=${deliveryStatus}&payment_status=${paymentStatus}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getCookie("token")}`,
            },
            signal: controller.signal,
          }
        );

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();

        const transformed = json.data.map((d: any, i: number) => ({
          index: (currentPage - 1) * rowsPerPage + i + 1,
          id: d?.code,
          code: d?.code,
          date: d?.date,
          amount: `$` + d?.grand_total,
          delivery_status: formatPaymentType(d?.delivery_status),
          payment_status: formatPaymentType(d?.payment_status),
        }));

        setOrderData(transformed);
        setTotalRows(json.total);
      } catch (err: any) {
        if (err.name !== "AbortError") toast.error("Failed to fetch orders");
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [currentPage, rowsPerPage, filterTrigger]);

  const filterButton = () => {
    setCurrentPage(1);
    setFilterTrigger((prev) => prev + 1);
    setIsFilterOpen(false); // Close mobile filter on apply
  };

  const handleDelete = async (id: any) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
      background: darkMode ? '#1f2937' : '#ffffff',
      color: darkMode ? '#f3f4f6' : '#111827',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: darkMode ? '#4b5563' : '#9ca3af'
    });

    if (result.isConfirmed) {
      setLoading(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/${id}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
        });

        if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
        const data = await res.json();
        toast.success(data.message);
        setFilterTrigger((prev) => prev + 1);
      } catch {
        toast.error("Something went wrong");
      } finally {
        setLoading(false);
      }
    }
  };

  const filter_by_delivery_status_option = [
    { value: "pending", label: "Pending" },
    { value: "processing", label: "Processing" },
    { value: "in_courier", label: "In Courier" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const downloadInvoice = async (orderId: string) => {
    try {
      setDownloadingInvoices((prev) => ({ ...prev, [orderId]: true }));

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/orders/invoice/pdf/${orderId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );

      if (!res.ok) throw new Error(`Failed to download invoice: ${res.status}`);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `invoice-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Invoice downloaded successfully!");
    } catch {
      toast.error("Failed to download invoice.");
    } finally {
      setDownloadingInvoices((prev) => ({ ...prev, [orderId]: false }));
    }
  };

  const formatPaymentType = (paymentType: string) => {
    return paymentType
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const columns = [
    {
      label: "#",
      key: "index",
      tdClassName: "text-center",
      thClassName: `text-center ${textPrimary}`
    },
    {
      label: "Code",
      key: "code",
      tdClassName: darkMode ? "text-gray-300" : "text-gray-700"
    },
    {
      label: "Date",
      key: "date",
      tdClassName: darkMode ? "text-gray-300" : "text-gray-700"
    },
    {
      label: "Amount",
      key: "amount",
      tdClassName: darkMode ? "text-green-400 font-medium" : "text-green-600 font-medium"
    },
    {
      label: "Delivery Status",
      key: "delivery_status",
      tdClassName: (row: any) => {
        const status = row.delivery_status?.toLowerCase();
        if (status === 'delivered') return "text-green-600 font-semibold";
        if (status === 'pending' || status === 'processing') return "text-yellow-600 font-semibold";
        if (status === 'cancelled') return "text-red-600 font-semibold";
        return darkMode ? "text-gray-300" : "text-gray-700";
      }
    },
    {
      label: "Payment Status",
      key: "payment_status",
      tdClassName: (row: any) => {
        const status = row.payment_status?.toLowerCase();
        if (status === 'paid') return "text-green-600 font-semibold";
        if (status === 'unpaid') return "text-red-600 font-semibold";
        return darkMode ? "text-gray-300" : "text-gray-700";
      }
    },
  ];

  const actions = [
    {
      icon: <Trash size={16} />,
      className: darkMode
        ? "bg-red-900/30 text-red-400 p-2 rounded-full hover:bg-red-800/40 transition"
        : "bg-red-100 text-red-500 p-2 rounded-full hover:bg-red-200 transition",
      onClick: (id: string) => handleDelete(id),
      title: "Delete Order",
    },
    {
      icon: <Menu size={16} />,
      className: darkMode
        ? "bg-blue-900/30 text-blue-400 p-2 rounded-full hover:bg-blue-800/40 transition"
        : "bg-blue-100 text-blue-500 p-2 rounded-full hover:bg-blue-200 transition",
      onClick: (id: string) =>
        router.push(`/user-account/orders/details/${id}`),
      title: "View Details",
    },
    {
      icon: (row: any) =>
        downloadingInvoices[row.id as string] ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Download size={16} />
        ),
      className: (row: any) =>
        darkMode
          ? `bg-green-900/30 text-green-400 p-2 rounded-full hover:bg-green-800/40 transition ${downloadingInvoices[row.id as string] ? "opacity-50 cursor-not-allowed" : ""
          }`
          : `bg-green-100 text-green-500 p-2 rounded-full hover:bg-green-200 transition ${downloadingInvoices[row.id as string] ? "opacity-50 cursor-not-allowed" : ""
          }`,
      // onClick: (id: string) => downloadInvoice(id),
      component: (id: string) => <Invoice id={id} />,
      // title: (row: any) =>
      //   downloadingInvoices[row.id as string] ? "Downloading..." : "Download Invoice",
    },
  ];

  return (
    <div className={`rounded-xl shadow-lg p-4 md:p-6 ${containerBg} border ${borderColor}`}>
      {/* Header */}
      <div className="mb-6">
        <h2 className={`text-xl md:text-2xl font-bold ${textPrimary} mb-2`}>Order History</h2>
        {/* <p className={`text-sm ${textSecondary}`}>
          View and manage your purchase history
        </p> */}
      </div>

      {/* Mobile Filter Toggle */}
      <div className="md:hidden mb-4">
        <button
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className={`flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}
        >
          <Filter className="w-4 h-4" />
          <span className={`font-medium ${textPrimary}`}>
            {isFilterOpen ? 'Hide Filters' : 'Show Filters'}
          </span>
        </button>
      </div>

      {/* Filter Section */}
      <div className={`${isFilterOpen ? 'block' : 'hidden'} md:block mb-6`}>
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          {/* Delivery Status */}
          <div className="flex-1 w-full">
            <label className={`block text-sm font-medium ${textSecondary} mb-2`}>
              Delivery Status
            </label>
            <Select
              options={filter_by_delivery_status_option}
              isClearable
              placeholder="All Status"
              styles={selectStyles}
              value={
                deliveryStatus
                  ? { value: deliveryStatus, label: deliveryStatus.charAt(0).toUpperCase() + deliveryStatus.slice(1) }
                  : null
              }
              onChange={(selected) => setDeliveryStatus(selected ? selected.value : "")}
              className="text-sm rounded-b-sm"
            />
          </div>

          {/* Payment Status */}
          <div className="flex-1 w-full">
            <label className={`block text-sm font-medium ${textSecondary} mb-2`}>
              Payment Status
            </label>
            <Select
              options={[
                { value: "paid", label: "Paid" },
                { value: "unpaid", label: "Unpaid" },
              ]}
              isClearable
              placeholder="All Payments"
              styles={selectStyles}
              value={
                paymentStatus
                  ? { value: paymentStatus, label: paymentStatus.charAt(0).toUpperCase() + paymentStatus.slice(1) }
                  : null
              }
              onChange={(selected) => setPaymentStatus(selected ? selected.value : "")}
              className="text-sm"
            />
          </div>

          {/* Search Input */}
          <div className="flex-1 w-full">
            <label className={`block text-sm font-medium ${textSecondary} mb-2`}>
              Search Orders
            </label>
            <div className="relative">
              <Search className={`absolute top-1/2 left-3 -translate-y-1/2 w-4 h-4 ${textTertiary}`} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Type Order code"
                className={`w-full pl-10 pr-10 py-2.5 rounded-lg ${inputBg} border ${inputText} focus:outline-none focus:ring-2 ${darkMode ? 'focus:ring-cyan-500' : 'focus:ring-cyan-600'} transition-all duration-200 text-sm`}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className={`absolute top-1/2 right-3 -translate-y-1/2 p-1 rounded-full ${darkMode ? 'bg-gray-600 hover:bg-gray-500' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Filter Button */}
          <div className="flex-1 w-full md:w-auto md:pt-6">
            <button
              type="button"
              onClick={filterButton}
              className={`w-full md:w-auto px-6 py-2.5 ${filterButtonBg} text-white font-medium rounded-lg hover:shadow-lg transition-all duration-200 shadow-sm flex items-center justify-center gap-2`}
            >
              <Filter className="w-4 h-4" />
              Filter
            </button>
          </div>
        </div>

        {/* Reset Filters Button */}
        {(deliveryStatus || paymentStatus || search) && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setDeliveryStatus("");
                setPaymentStatus("");
                setSearch("");
                setCurrentPage(1);
                setFilterTrigger(prev => prev + 1);
              }}
              className={`text-sm font-medium ${darkMode ? 'text-cyan-400 hover:text-cyan-300' : 'text-cyan-600 hover:text-cyan-700'} transition-colors`}
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Loading Spinner */}
      {loading ? (
        <div className="min-h-[400px] flex flex-col items-center justify-center">
          <div
            className={`animate-spin rounded-full h-12 w-12 border-b-2 ${darkMode ? "border-cyan-500" : "border-cyan-600"}`}
          ></div>
          <p className={`mt-4 ${textSecondary}`}>Loading orders...</p>
        </div>
      ) : (
        <>
          {/* Orders Count */}
          {/* <div className={`mb-4 p-3 rounded-lg ${darkMode ? 'bg-gray-800/50' : 'bg-gray-50'} border ${borderColor}`}>
            <div className="flex items-center justify-between">
              <p className={`text-sm ${textSecondary}`}>
                Showing <span className="font-semibold">{orderData.length}</span> of{" "}
                <span className="font-semibold">{totalRows}</span> orders
              </p>
              <div className="flex items-center gap-2">
                <span className={`text-sm ${textSecondary}`}>Rows per page:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => setRowsPerPage(Number(e.target.value))}
                  className={`text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} border rounded px-2 py-1 focus:outline-none focus:ring-1 ${darkMode ? 'focus:ring-cyan-500' : 'focus:ring-cyan-600'}`}
                >
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                </select>
              </div>
            </div>
          </div> */}

          {/* Orders Table */}
          {orderData.length > 0 ? (
            <div className="overflow-x-auto -mx-4 md:mx-0">
              <OrdersTable
                loading={loading}
                columns={columns}
                data={orderData.map((row) => ({ ...row, isDownloading: downloadingInvoices[row.id as string] || false }))}
                actions={actions}
                currentPage={currentPage}
                rowsPerPage={rowsPerPage}
                totalRows={totalRows}
                onPageChange={setCurrentPage}
                onRowsPerPageChange={setRowsPerPage}
                darkMode={darkMode}
              />
            </div>
          ) : (
            <div className="min-h-[300px] flex flex-col items-center justify-center">
              <div className={`w-16 h-16 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} flex items-center justify-center mb-4`}>
                <Search className={`w-8 h-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              </div>
              <h3 className={`text-lg font-semibold ${textPrimary} mb-2`}>No orders found</h3>
              <p className={`text-sm ${textSecondary} text-center max-w-md mb-4`}>
                {search || deliveryStatus || paymentStatus
                  ? "Try changing your filters or search term"
                  : "You haven't placed any orders yet"}
              </p>
              {(search || deliveryStatus || paymentStatus) && (
                <button
                  onClick={() => {
                    setSearch("");
                    setDeliveryStatus("");
                    setPaymentStatus("");
                    setCurrentPage(1);
                    setFilterTrigger(prev => prev + 1);
                  }}
                  className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} ${textPrimary} transition-colors`}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* Info Section */}

    </div>
  );
};

export default PurchaseHistory;