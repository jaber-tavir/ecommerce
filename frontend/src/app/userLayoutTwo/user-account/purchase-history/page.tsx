"use client";
import { useState, useEffect } from "react";
import { Trash, Download, Menu, Loader2, X } from "lucide-react";
import "./../../../tailwind.css";
import { toast } from "react-hot-toast";
import OrdersTable from "../../user_account_component/OrdersTable";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import Select from "react-select";
const PurchaseHistory: React.FC<any> = () => {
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
          amount: `৳` + d?.grand_total,
          delivery_status: d?.delivery_status,
          payment_status: d?.payment_status,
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
  };

  const handleDelete = async (id: any) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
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

  const columns = [
    { label: "#", key: "index", tdClassName: "text-center", thClassName: "text-center" },
    { label: "Code", key: "code" },
    { label: "Date", key: "date" },
    { label: "Amount", key: "amount" },
    { label: "Delivery Status", key: "delivery_status" },
    { label: "Payment Status", key: "payment_status", tdClassName: "text-capitalize" },
  ];

  const actions = [
    {
      icon: <Trash size={16} />,
      className: "bg-red-100 text-red-500 p-2 rounded-full hover:bg-red-200 transition",
      onClick: (id: string) => handleDelete(id),
      title: "Delete Order",
    },
    {
      icon: <Menu size={16} />,
      className: "bg-blue-100 text-blue-500 p-2 rounded-full hover:bg-blue-200 transition",
      onClick: (id: string) =>
        router.push(`/user-account/purchase-history/details/${id}`),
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
        `bg-green-100 text-green-500 p-2 rounded-full hover:bg-green-200 transition ${downloadingInvoices[row.id as string] ? "opacity-50 cursor-not-allowed" : ""
        }`,
      onClick: (id: string) => downloadInvoice(id),
      title: (row: any) =>
        downloadingInvoices[row.id as string] ? "Downloading..." : "Download Invoice",
    },
  ];

  return (
    <div className="bg-white shadow rounded p-6">
      <h2 className="text-xl font-semibold mb-4">Purchase History</h2>

      <div className="flex flex-col md:flex-row items-center gap-3 w-full mb-2">

        {/* Delivery Status */}
        <div className="flex-1 w-full">
          <Select
            options={filter_by_delivery_status_option}
            isClearable
            placeholder="Delivery Status"
            value={
              deliveryStatus
                ? {
                  value: deliveryStatus,
                  label:
                    deliveryStatus.charAt(0).toUpperCase() +
                    deliveryStatus.slice(1),
                }
                : null
            }
            onChange={(selected) =>
              setDeliveryStatus(selected ? selected.value : "")
            }
          />
        </div>

        {/* Payment Status */}
        <div className="flex-1 w-full">
          <Select
            options={[
              { value: "paid", label: "Paid" },
              { value: "unpaid", label: "Unpaid" },
            ]}
            isClearable
            placeholder="Payment Status"
            value={
              paymentStatus
                ? {
                  value: paymentStatus,
                  label:
                    paymentStatus.charAt(0).toUpperCase() +
                    paymentStatus.slice(1),
                }
                : null
            }
            onChange={(selected) =>
              setPaymentStatus(selected ? selected.value : "")
            }
          />
        </div>

        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <i className="las la-search absolute top-1/2 left-3 -translate-y-1/2 text-gray-400 text-lg"></i>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Type Order code"
            className="w-full pl-10 pr-10 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm py-2.5 transition-all duration-200"
          />

          {search && (
             <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute top-1/2 right-3 -translate-y-1/2 p-1 rounded-full bg-white text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          )}
        </div>

        {/* Filter Button */}
        <button
          type="button"
          onClick={filterButton}
          className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-full hover:bg-blue-700 transition-all duration-200 shadow-sm w-full md:w-auto"
        >
          Filter
        </button>
      </div>


      {/* ✅ Skeleton Loader */}
      {loading ? (
        <SkeletonTheme baseColor="#e4e4e4" highlightColor="#f7f7f7">
          <div className="space-y-3">
            <Skeleton height={40} width="100%" />
            <Skeleton height={40} width="100%" />
            <Skeleton height={40} width="100%" />
            <Skeleton height={40} width="100%" />
            <Skeleton height={40} width="100%" />
          </div>
        </SkeletonTheme>
      ) : (
        <OrdersTable
          loading={loading}
          columns={columns}
          data={orderData.map((row) => ({
            ...row,
            isDownloading: downloadingInvoices[row.id as string] || false,
          }))}
          actions={actions}
          currentPage={currentPage}
          rowsPerPage={rowsPerPage}
          totalRows={totalRows}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={setRowsPerPage}
        />
      )}
    </div>
  );
};

export default PurchaseHistory;
