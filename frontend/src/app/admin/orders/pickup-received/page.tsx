"use client";
import { useState, useEffect } from "react";
import Select from "react-select";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import OrdersTable from "@/components/OrdersTable";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { useSearchParams } from "next/navigation";
import PermissionGuard from "@/components/partials/PermissionGuard";

// Add type for rider
interface Rider {
  id: string;
  full_name: string;
}

export default function Home() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search] = useState("");
  const [riders, setRiders] = useState<Rider[]>([]);
  const [riderId, setRiderId] = useState("");
  const [startDB, setStartDB] = useState("");
  const [endDB, setEndDB] = useState("");
  const [filterTrigger, setFilterTrigger] = useState(0);
  const [receciveStatus, setRececiveStatus] = useState<string | null>(null);
  const [assignStatus] = useState<string | null>(null);
  const [deliveryStatus] = useState<string | null>(null);
  const [orderDetails, setOrderDetails] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);
  const [modalStatus, setModalStatus] = useState<string>("");
  const [loadingButtons] = useState<{ [key: string]: boolean }>({});

  // State for editing rider
  const [editingOrderDetailsId, setEditingOrderDetailsId] = useState<string | null>(null);

  const [isSavingRider, setIsSavingRider] = useState(false);
  const [selectData, setSelectData] = useState<any[]>([]);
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
    {
      label: "Rider Received Qty",
      key: "receivedQty",
    },
    {
      label: "Admin Status",
      key: "adminStatus",
    },
  ];

  const searchParams = useSearchParams();



  // Handle edit rider click
  const handleEditRider = (id: string, _currentRiderId: string, _orderCode: string) => {
    const result = orderDetails.map((item: any) => item.id === id ? item : null).filter(Boolean);

    if (result) {
      setSelectData(result);
    }

    setEditingOrderDetailsId(id);
  };

  // Handle save rider
  const handleAdminStatus = async () => {
    if (!modalStatus) {
      toast.error("Please select a status");
      return;
    }

    if (!editingOrderDetailsId) {
      toast.error("Order details ID not found");
      return;
    }

    setIsSavingRider(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/orders/${editingOrderDetailsId}/update-admin-status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
          body: JSON.stringify({
            admin_pickup_status: modalStatus
          }),
        }
      );

      if (!res.ok) throw new Error(`Failed to update rider: ${res.status}`);

      const data = await res.json();
      toast.success(data.message || "Updated successfully");

      // Refresh orders data
      setFilterTrigger((prev) => prev + 1);
      setEditingOrderDetailsId(null);

    } catch (error: any) {
      toast.error(error.message || "Failed to update rider");
    } finally {
      setIsSavingRider(false);
    }
  };



  const actions = [
    {
      icon: "las la-edit",
      className: "btn btn-sm btn-outline-warning rounded-circle me-2",
      onClick: (id: string, row: any) => {

        handleEditRider(id, row.riderId, row.code);
      },
      title: "Edit Rider",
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



  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const timeoutId = setTimeout(async () => {
      try {
        let apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/orders/pickup-received`;


        const res = await fetch(
          `${apiUrl}?search=${encodeURIComponent(
            search,
          )}&page=${currentPage}&per_page=${rowsPerPage}&delivery_status=${deliveryStatus ?? ""
          }&rececive_status=${receciveStatus ?? ""
          }&rider_id=${riderId ?? ""
          }&start_date=${startDB}&end_date=${endDB}`,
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
        setOrderDetails(json?.data);

        // Safely set riders from API response
        if (json?.riders && Array.isArray(json.riders)) {
          setRiders(json.riders);
        } else {
          setRiders([]);
        }

        const transformed = json.data.map((d: any, i: number) => {
          const formatType = (paymentType: string) => {
            return paymentType
              .split("_")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ");
          };

          let adminStatusHtml = "";
          if (d?.admin_pickup_status === "completed") {
            adminStatusHtml = `<span class="badge badge-inline badge-success">Received</span>`;
          } else if (d?.admin_pickup_status === "cancel") {
            adminStatusHtml = `<span class="badge badge-inline badge-danger">Cancel</span>`;
          } else if (d?.admin_pickup_status === null || d?.admin_pickup_status === undefined) {
            adminStatusHtml = `<span class="badge badge-inline badge-warning">Pending</span>`;
          } else {
            adminStatusHtml = `<span class="badge badge-inline badge-secondary">${d.admin_pickup_status}</span>`;
          }
          return {
            index: (currentPage - 1) * rowsPerPage + i + 1,
            id: d?.id, // order_id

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
            receivedQty: d?.pickup_qty,
            adminStatus: adminStatusHtml,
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
    <PermissionGuard permission="view_processing_orders">
    <>
      {/* Modal for Editing Rider */}
      {editingOrderDetailsId && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Update Admin Status</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setEditingOrderDetailsId(null);
                  }}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <p className="form-label">Seller Name: {selectData[0]?.seller?.name} </p>
                  <p className="form-label">Warehouse Name: {selectData[0]?.user_warehouse?.title}  </p>
                  <p className="form-label">Rider Name: {selectData[0]?.rider?.full_name}  </p>
                  <p className="form-label">Order Qty: {selectData[0]?.quantity} </p>
                  <p className="form-label">Rider Receive Qty: {selectData[0]?.pickup_qty}</p>

                </div>
                <div className="mb-3">
                  <label className="form-label">Select Status</label>
                  <select
                    className="form-select"
                    value={modalStatus}
                    onChange={(e) => setModalStatus(e.target.value)}
                  >
                    <option value="">Please Select Status</option>
                    <option value="completed">Received</option>
                    <option value="cancel">Cancel</option>
                  </select>
                </div>

              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingOrderDetailsId(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleAdminStatus}
                  disabled={isSavingRider}
                >
                  {isSavingRider ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className='card border-0 shadow-sm rounded-3 mb-3'>
        <div
          className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
          style={{ borderBottom: "1px solid #e9ecef" }}>
          <div className='d-flex align-items-center'>
            <div className='bg-primary bg-opacity-10 p-2 rounded-circle me-2'></div>
            <div>
              <h5 className='mb-0 fw-semibold'>Pickup Received Order</h5>
              <small className='text-muted'>{totalRows} total orders</small>
            </div>
          </div>
        </div>

        <div className='card-body p-0'>
          <div className='p-3'>
            <div className='d-flex flex-column gap-3 mb-3'>
              {/* First Row - Status Filters */}
              <div className='d-flex flex-column flex-md-row gap-3'>

                <div className='flex-fill'>
                  <Select
                    options={[

                      { value: "completed", label: "Received" },
                      { value: "cancel", label: "Cancel" },

                    ]}
                    isClearable
                    placeholder='Filter by Status'
                    value={
                      receciveStatus
                        ? {
                          value: receciveStatus,
                          label: receciveStatus === "completed" ? "Received" : receciveStatus.charAt(0).toUpperCase() + receciveStatus.slice(1),
                        }
                        : null
                    }
                    onChange={(selected) =>
                      setRececiveStatus(selected ? selected.value : null)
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

                <div className='flex-fill'>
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
                <div className='flex-fill'>
                  <button
                    type='button'
                    onClick={filterButton}
                    className='btn btn-primary w-100 w-md-auto px-4'>
                    Filter
                  </button>
                </div>
              </div>

              {/* Second Row - Date Filter, Search and Filter Button */}
              <div className='d-flex flex-column flex-md-row gap-3'>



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