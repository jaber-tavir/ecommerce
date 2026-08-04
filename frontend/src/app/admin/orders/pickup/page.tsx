"use client";
import { useState, useEffect } from "react";
import Select from "react-select";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import OrdersTable from "@/components/OrdersTable";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { useRouter, useSearchParams } from "next/navigation";
import PermissionGuard from "@/components/partials/PermissionGuard";

// Add type for rider
interface Rider {
  id: string;
  full_name: string;
}

// Add type for order
interface OrderData {
  id: string; // order_details_id
  order: {
    id: string; // order_id
    code: string;
    grand_total: number;
    delivery_status: string;
    payment_type: string;
    payment_status: string;
    customer: {
      name: string;
    };
  };
  seller: {
    name: string;
  };
  rider: {
    id: string;
    full_name: string;
  } | null;
}

export default function Home() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [riders, setRiders] = useState<Rider[]>([]);
  const [riderId, setRiderId] = useState("");
  const [startDB, setStartDB] = useState("");
  const [endDB, setEndDB] = useState("");
  const [filterTrigger, setFilterTrigger] = useState(0);
  const [receciveStatus, setRececiveStatus] = useState<string | null>(null);
  const [assignStatus, setAssignStatus] = useState<string | null>(null);
  const [deliveryStatus, setDeliveryStatus] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);
  const [loadingButtons] = useState<{ [key: string]: boolean }>({});


  const columns = [
    {
      label: "#",
      key: "index",
      tdClassName: "footable-first-visible text-center",
      thClassName: "text-center",
    },
    { label: "Order Code", key: "code" },
    { label: "Customer", key: "customer" },
    { label: "Seller", key: "seller" },
    { label: "Amount", key: "amount" },
    {
      label: "Delivery Status",
      key: "delivery",
      tdClassName: "text-capitalize",
    },
    { label: "Payment Method", key: "paymentMethod" },
    { label: "Payment Status", key: "paymentStatus" },
    {
      label: "Rider Name",
      key: "riderName",
    },
  ];

  const router = useRouter();
  const searchParams = useSearchParams();



  const actions = [
    {
      icon: "las la-eye",
      className: "btn btn-sm btn-outline-primary rounded-circle me-2",
      onClick: (id: string) => router.push(`/admin/order/view/${id}`),
      title: "View",
    },

  ];

  const initialRange: Range[] = [
    { startDate: undefined, endDate: undefined, key: "selection" },
  ];

  const [range, setRange] = useState<Range[]>(initialRange);
  const [open, setOpen] = useState(false);

  const formatDate = (date: Date | null) =>
    date
      ? date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      : "";

  const handleReset = () => {
    setRange([{ startDate: undefined, endDate: undefined, key: "selection" }]);
    setOpen(false);
  };

  const filter_by_delivery_status_option = [
    { value: "pending", label: "Pending" },
    { value: "processing", label: "Processing" },
    { value: "in_courier", label: "In Courier" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const deliveryStatusParam = 'pickup';

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const timeoutId = setTimeout(async () => {
      try {
        let apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/orders`;

        if (deliveryStatusParam) {
          apiUrl += `/delivery-type/${deliveryStatusParam}`;
        }

        const res = await fetch(
          `${apiUrl}?search=${encodeURIComponent(
            search,
          )}&page=${currentPage}&per_page=${rowsPerPage}&delivery_status=${deliveryStatus ?? ""
          }&rececive_status=${receciveStatus ?? ""
          }&rider_id=${riderId ?? ""
          }&start_date=${startDB}&end_date=${endDB}&assign_status=${assignStatus ?? "not_assigned"}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getCookie("token")}`,
            },
            signal: controller.signal,
          },
        );

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const json = await res.json();
        // console.log("API Response:", json); // Debug log

        // Safely set riders from API response
        if (json?.riders && Array.isArray(json.riders)) {
          setRiders(json.riders);
        } else {
          setRiders([]);
        }

        const transformed = json.data.map((d: OrderData, i: number) => {
          // console.log("Processing order data:", d); // Debug log
          const formatType = (paymentType: string) => {
            return paymentType
              .split("_")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ");
          };

          return {
            index: (currentPage - 1) * rowsPerPage + i + 1,
            id: d?.order?.id, // order_id
            order_details_id: d?.id, // order_details_id from API
            code: d.order?.code,
            customer: d?.order?.customer?.name,
            seller: d?.seller?.name,
            amount: d?.order?.grand_total,
            delivery: formatType(d?.order?.delivery_status),
            paymentMethod: d?.order?.payment_type
              ? (d?.order?.payment_type)
                .split("_")
                .map((w: any) => w[0].toUpperCase() + w.slice(1))
                .join(" ")
              : "",
            paymentStatus:
              d?.order?.payment_status == "unpaid"
                ? `<span class="badge badge-inline badge-danger">Un-Paid</span>`
                : `<span class="badge badge-inline badge-success">Paid</span>`,
            riderName: d?.rider?.full_name || "Not Assigned",
            riderId: d?.rider?.id || "", // rider id
          };
        });

        setOrders(transformed);
        setTotalRows(json.total);
      } catch (err: any) {
        if (err.name !== "AbortError") {
          toast.error(err?.message);
        }
      } finally {
        setLoading(false);
      }
    }, 700);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [
    currentPage,
    rowsPerPage,
    endDB,
    startDB,
    filterTrigger,
    searchParams,
    deliveryStatusParam,
    search,
    deliveryStatus,
    receciveStatus,
    riderId,
    assignStatus,
  ]);

  const filterButton = () => {
    if (
      range?.[0]?.startDate?.toDateString() &&
      range?.[0]?.endDate?.toDateString()
    ) {
      const s = range[0].startDate;
      const e = range[0].endDate;

      const mysqlStartDate = `${s.getFullYear()}-${String(
        s.getMonth() + 1,
      ).padStart(2, "0")}-${String(s.getDate()).padStart(2, "0")} 00:00:00`;
      const mysqlEndDate = `${e.getFullYear()}-${String(
        e.getMonth() + 1,
      ).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")} 23:59:59`;

      setStartDB(mysqlStartDate);
      setEndDB(mysqlEndDate);
    } else {
      setStartDB("");
      setEndDB("");
    }
    setCurrentPage(1);
    setFilterTrigger((prev) => prev + 1);
  };

  // Create rider options safely
  const riderOptions = [
    { value: "", label: "All Riders" },
    ...(Array.isArray(riders) ? riders.map((rider: Rider) => ({
      value: rider.id,
      label: rider.full_name,
    })) : []),
  ];

  return (
    <PermissionGuard permission="view_pending_orders">
    <>
      {/* Modal for Editing Rider */}


      <div className='card border-0 shadow-sm rounded-3 mb-3'>
        <div
          className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
          style={{ borderBottom: "1px solid #e9ecef" }}>
          <div className='d-flex align-items-center'>
            <div className='bg-primary bg-opacity-10 p-2 rounded-circle me-2'></div>
            <div>
              <h5 className='mb-0 fw-semibold'>All Pickup Orders</h5>
              <small className='text-muted'>{totalRows} total orders</small>
            </div>
          </div>
        </div>

        <div className='card-body p-0'>
          <div className='p-3'>
            <div className='d-flex flex-column gap-3 mb-3'>
              {/* First Row - Status Filters */}
              <div className='d-flex flex-column flex-md-row gap-3'>
                {!deliveryStatusParam && (
                  <div className='flex-fill'>
                    <Select
                      options={filter_by_delivery_status_option}
                      isClearable
                      placeholder='Filter by Delivery Status'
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
                        setDeliveryStatus(selected ? selected.value : null)
                      }
                    />
                  </div>
                )}

                <div className='flex-fill'>
                  <Select
                    options={[
                      { value: "rider_rececived", label: "Rider Rececived" },
                      { value: "hub_rececived", label: "Hub Rececived" },
                    ]}
                    isClearable
                    placeholder='Filter by Status'
                    value={
                      receciveStatus
                        ? {
                          value: receciveStatus,
                          label: receciveStatus === "hub_rececived"
                            ? "Hub Rececived"
                            : "Rider Rececived",
                        }
                        : null
                    }
                    onChange={(selected) =>
                      setRececiveStatus(selected ? selected.value : null)
                    }
                  />
                </div>

                <div className='flex-fill'>
                  <Select
                    options={[
                      { value: "assigned", label: "Assigned" },
                      { value: "not_assigned", label: "Not Assigned" },
                    ]}
                    isClearable
                    placeholder='Filter by assigned or not assigned'
                    value={
                      assignStatus
                        ? {
                          value: assignStatus,
                          label: assignStatus === "not_assigned"
                            ? "Not Assigned"
                            : assignStatus.charAt(0).toUpperCase() + assignStatus.slice(1),
                        }
                        : null
                    }
                    onChange={(selected) =>
                      setAssignStatus(selected ? selected.value : null)
                    }
                  />
                </div>

                <div className="flex-fill">
                  <Select
                    options={riderOptions}
                    isClearable
                    placeholder="Filter by Rider"
                    value={riderOptions.find(option => option.value === riderId) || null}
                    onChange={(selected) =>
                      setRiderId(selected ? selected.value : "")
                    }
                    maxMenuHeight={200}
                  />
                </div>
              </div>

              {/* Second Row - Date Filter, Search and Filter Button */}
              <div className='d-flex flex-column flex-md-row gap-3'>
                <div className='flex-fill position-relative'>
                  <input
                    type='text'
                    className='aiz-date-range form-control'
                    placeholder='Filter by date'
                    onClick={() => setOpen(!open)}
                    value={
                      range[0].startDate && range[0].endDate
                        ? `${formatDate(range[0].startDate)} - ${formatDate(
                          range[0].endDate,
                        )}`
                        : ""
                    }
                    style={{ width: "100%", padding: "8px", cursor: "pointer" }}
                    readOnly
                  />
                  {open && (
                    <div style={{ position: "absolute", zIndex: 10 }}>
                      <DateRange
                        editableDateInputs={true}
                        moveRangeOnFirstSelection={false}
                        ranges={range}
                        onChange={(ranges: RangeKeyDict) => {
                          setRange([ranges.selection]);
                        }}
                      />
                      <div className='d-flex justify-content-end bg-white pb-1'>
                        <button
                          type='button'
                          className='btn-sm btn-info me-1'
                          onClick={() => setOpen(false)}>
                          Close
                        </button>
                        <button
                          type='button'
                          className='btn-sm btn-danger me-1'
                          onClick={handleReset}>
                          Reset
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Search Input */}
                <div className='flex-fill'>
                  <input
                    type='text'
                    className='form-control'
                    placeholder='Search orders...'
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div className='flex-shrink-0'>
                  <button
                    type='button'
                    onClick={filterButton}
                    className='btn btn-primary w-100 w-md-auto px-4'>
                    Filter
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className='text-center py-4'>
                <div
                  className='spinner-border text-primary mb-2'
                  role='status'
                  style={{ width: "2rem", height: "2rem" }}>
                  <span className='visually-hidden'>Loading...</span>
                </div>
                <div className='text-muted small'>Loading your orders...</div>
              </div>
            ) : (
              <OrdersTable
                loading={loading}
                loadingButtons={loadingButtons}
                columns={columns}
                data={orders}
                actions={actions}
                currentPage={currentPage}
                rowsPerPage={rowsPerPage}
                totalRows={totalRows}
                onPageChange={setCurrentPage}
                onRowsPerPageChange={setRowsPerPage}
                className='table table-hover'
              />
            )}
          </div>
        </div>
      </div>
    </>
    </PermissionGuard>
  );
}