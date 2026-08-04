"use client";

import { useState, useEffect } from "react";
import Select from "react-select";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css"; // main style
import "react-date-range/dist/theme/default.css"; // theme
import OrdersTable from "@/components/OrdersTable";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
export default function Home() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [startDB, setStartDB] = useState("");
  const [endDB, setEndDB] = useState("");
  const [filterTrigger, setFilterTrigger] = useState(0);
  const [loadingButtons, setLoadingButtons] = useState<{ [key: string]: boolean }>({});

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);
  const columns = [
    { label: "#", key: "index", tdClassName: "footable-first-visible text-center", thClassName: "text-center" },
    { label: "Order Code", key: "code" },
    { label: "Customer", key: "customer" },
    { label: "Seller", key: "seller" },
    { label: "Amount", key: "amount" },
    { label: "Delivery Status", key: "delivery", tdClassName: "text-capitalize" },
    { label: "Payment Method", key: "paymentMethod" },
    { label: "Payment Status", key: "paymentStatus" },
  ];

  const downloadInvoice = async (orderId: string, title) => {
    try {
      setLoadingButtons((prev) => ({ ...prev, [orderId]: true }));

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/invoice/pdf/${orderId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getCookie("token")}`,
        },
      });

      if (!res.ok) throw new Error(`Failed to download invoice. Status: ${res.status}`);
      const now = new Date();

      // Format date and time safely for filenames
      const formattedDate = now
        .toISOString()
        .replace(/T/, '_')     // replace "T" with "_"
        .replace(/:/g, '-')     // replace ":" with "-"
        .replace(/\..+/, '');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `invoice-${formattedDate}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error("Error downloading invoice:", error);
      toast.error(`Unable to download invoice: ${error.message}`);
    } finally {
      setLoadingButtons((prev) => ({ ...prev, [orderId]: false }));
    }
  };

  const actions = [
    {
      icon: "las la-eye",
      className: "btn btn-soft-primary btn-icon btn-circle btn-sm",
      onClick: (id: string) => router.push(`/seller/orders-reviews/view/${id}`),
      title: "View",
    },
    {
      icon: "las la-download",
      className: "btn btn-soft-info btn-icon btn-circle btn-sm",
      onClick: (code: string, title: string) => downloadInvoice(code, "Download Invoice"),
      title: "Download Invoice",
    },
  ];

  const initialRange: Range[] = [
    { startDate: undefined, endDate: undefined, key: "selection" },
  ];

  const [range, setRange] = useState<Range[]>(initialRange);
  const [open, setOpen] = useState(false);

  const formatDate = (date: Date | null) =>
    date
      ? date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
      : "";

  const handleReset = () => {
    setRange([{ startDate: undefined, endDate: undefined, key: "selection" }]);
    setOpen(false)
  };


  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const timeoutId = setTimeout(async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/orders/seller/return?search=${encodeURIComponent(
            search
          )}&page=${currentPage}&per_page=${rowsPerPage}&start_date=${startDB}&end_date=${endDB}`,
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

        // Transform data to include index

        const transformed = json.data.map((d: any, i: number) => {
          const sellerNames = [
            ...new Set(
              (d.order_details || [])
                .map((od: any) => od?.seller?.shop?.name ?? "Inhouse Order")
            ),
          ];
          const totalPrice      = d?.order_details.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
          const totalTax        = d?.order_details.reduce((sum, item) => sum + (Number(item.tax)), 0);
          const totalShipping   = d?.order_details.reduce((sum, item) => sum + (Number(item.shipping_cost)), 0);
          const grandPrice      = totalPrice + totalTax + totalShipping;
          return {
            index: (currentPage - 1) * rowsPerPage + i + 1,
            id: d.id,
            code: d.code,
            customer: d?.customer?.name,
            seller: sellerNames.join(", "),
            amount: grandPrice,
            delivery: d?.delivery_status,
            paymentMethod: d?.payment_type
              ? (d?.payment_type)
                .split("_")
                .map((w: any) => w[0].toUpperCase() + w.slice(1))
                .join(" ")
              : "",
            paymentStatus:
              d?.payment_status == "unpaid"
                ? `<span class="badge badge-inline badge-danger">Un-Paid</span>`
                : `<span class="badge badge-inline badge-success">Paid</span>`,
          };
        });

        setOrders(transformed);
        setTotalRows(json.total); // total rows for pagination

      } catch (err: any) {
        if (err.name !== "AbortError") {
          toast.error("Failed to fetch seller requests");
        }
      } finally {
        setLoading(false);
      }
    }, 300);

    // debounce 300ms

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [currentPage, rowsPerPage, endDB, startDB, filterTrigger]);

  const filterButton = () => {
    if (range?.[0]?.startDate?.toDateString() && range?.[0]?.endDate?.toDateString()) {
      const s = range[0].startDate;
      const e = range[0].endDate;

      const mysqlStartDate = `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(2, "0")}-${String(s.getDate()).padStart(2, "0")} 00:00:00`;
      const mysqlEndDate = `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")} 23:59:59`;

      setStartDB(mysqlStartDate);
      setEndDB(mysqlEndDate);
    }
    else {
      setStartDB("");
      setEndDB("");
    }
    setCurrentPage(1);
    setFilterTrigger(prev => prev + 1);
  };
  return (
    <>
      <div className="card">
        <form className="" action="" id="sort_orders" method="GET">
          <div className="card-header row gutters-5">
            <div className="col">
              <h5 className="mb-md-0 h6">All Return</h5>
            </div>
            <div className="col-lg-2 mb-1">
              <div className="form-group mb-0">
                <input
                  type="text"
                  className="aiz-date-range form-control"
                  placeholder="Filter by date"
                  onClick={() => setOpen(!open)}
                  value={
                    range[0].startDate && range[0].endDate
                      ? `${formatDate(range[0].startDate)} - ${formatDate(range[0].endDate)}`
                      : ""
                  }
                  style={{ width: "100%", padding: "8px", cursor: "pointer" }}
                />
                {open && (
                  <div style={{ position: "absolute", zIndex: 10 }}>

                    <DateRange
                      editableDateInputs={true}
                      moveRangeOnFirstSelection={false}
                      ranges={range}
                      onChange={(ranges: RangeKeyDict) => {
                        setRange([ranges.selection]); // 'selection' matches your key
                      }}
                    />
                    <div className="d-flex justify-content-end bg-white pb-1">
                      <button
                        type="button"
                        className="btn-sm btn-info me-1"
                        onClick={() => setOpen(false)}
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        className="btn-sm btn-danger me-1"
                        onClick={handleReset}
                      >
                        Reset
                      </button>

                    </div>

                  </div>
                )}
              </div>
            </div>
            <div className="col-lg-2 mb-1">
              <div className="form-group mb-0">
                <input
                  type="text"
                  className="form-control"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Type Order code"
                />
              </div>
            </div>
            <div className="col-auto mb-1">
              <div className="form-group mb-0">
                <button type="button" onClick={filterButton} className="btn btn-primary">
                  Filter
                </button>
              </div>
            </div>
          </div>
          <OrdersTable
            loading={loading}
            columns={columns}
            loadingButtons={loadingButtons}
            data={orders}
            actions={actions}
            currentPage={currentPage}
            rowsPerPage={rowsPerPage}
            totalRows={totalRows}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        </form>
      </div>
    </>
  );
}
