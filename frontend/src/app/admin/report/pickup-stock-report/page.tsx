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
import Swal from "sweetalert2";
import PermissionGuard from "@/components/partials/PermissionGuard";

// Add type for rider
interface Rider {
  id: string;
  full_name: string;
}

// Add type for order
interface OrderData {
  id: string; // id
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
   const [sellers, setSellers] = useState<Rider[]>([]);
  const [riderId, setRiderId] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [startDB, setStartDB] = useState("");
  const [endDB, setEndDB] = useState("");
  const [filterTrigger, setFilterTrigger] = useState(0);
  const [receciveStatus, setRececiveStatus] = useState<string | null>(null);
  const [assignStatus, setAssignStatus] = useState<string | null>(null);
  const [deliveryStatus, setDeliveryStatus] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRows, setTotalRows] = useState(0);
  const [loadingButtons, setLoadingButtons] = useState<{ [key: string]: boolean }>({});
  
  // State for editing rider
  const [editingOrderDetailsId, setEditingOrderDetailsId] = useState<string | null>(null);
  const [selectedRiderForEdit, setSelectedRiderForEdit] = useState<string>("");
  const [isSavingRider, setIsSavingRider] = useState(false);
  const [currentOrderCode, setCurrentOrderCode] = useState("");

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
      label: "Pickup By", 
      key: "riderName",
    },
    { label: "Order Qty", key: "orderQty" },
	{ label: "Rider Receive Qty", key: "receiveQty" },
   { label: "Admin Confirm Date", key: "confirm_date" },
  ];

  const router = useRouter();
  const searchParams = useSearchParams();
  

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
        let apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/reports/pickup-stock`;

        const res = await fetch(
          `${apiUrl}?search=${encodeURIComponent(
            search,
          )}&page=${currentPage}&per_page=${rowsPerPage}&delivery_status=${deliveryStatus ?? ""
          }&rececive_status=${receciveStatus ?? ""
          }&rider_id=${riderId ?? ""
          }&seller_id=${sellerId ?? ""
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
     
        
        // Safely set riders from API response
        if (json?.riders && Array.isArray(json.riders)) {
          setRiders(json.riders);
        } else {
          setRiders([]);
        }

		   if (json?.sellers && Array.isArray(json.sellers)) {
          setSellers(json.sellers);
        } else {
          setSellers([]);
        }

        const transformed = json.data.map((d: OrderData, i: number) => {
       
          return {
            index: (currentPage - 1) * rowsPerPage + i + 1,
            id: d?.order?.id, // order_id
            code: d.order?.code,
            customer: d?.order?.customer?.name,
            seller: d?.seller?.name,
			orderQty: d?.quantity,
			receiveQty: `${d?.pickup_qty || 0} (${d?.received_date ? new Date(d.received_date).toLocaleDateString('en-GB') : 'N/A'})`,
            riderName: d?.rider?.full_name || "Not Assigned",
            riderId: d?.rider?.id || "",
			confirm_date: d?.completed_date ? new Date(d.completed_date).toLocaleDateString('en-GB') : '',
          };
        });

        console.log("Transformed orders:", transformed); // Debug log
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

   const sellerOptions = [
  { value: "", label: "All Sellers" },
  ...(Array.isArray(sellers) ? sellers.map((seller: Seller) => ({
    value: seller.id,
    label: `${seller.name}${seller.shop?.name ? ` (${seller.shop.name})` : ''}`,
  })) : []),
];

  console.log('sellerOptions',sellerOptions)

     const actions = [];
  return (
    <PermissionGuard permission="stock_report">
    <>
      {/* Modal for Editing Rider */}
      {editingOrderDetailsId && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Rider</h5>
                <button 
                  type="button" 
                  className="btn-close"
                  onClick={() => {
                    setEditingOrderDetailsId(null);
                    setSelectedRiderForEdit("");
                    setCurrentOrderCode("");
                  }}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Select Rider</label>
                  <Select
                    options={[
                      { value: "", label: "Select Rider" },
                      ...riders.map(rider => ({
                        value: rider.id,
                        label: rider.full_name
                      }))
                    ]}
                    value={riders.find(r => r.id === selectedRiderForEdit) ? 
                      { value: selectedRiderForEdit, label: riders.find(r => r.id === selectedRiderForEdit)?.full_name } 
                      : { value: "", label: "Select Rider" }}
                    onChange={(selected) => setSelectedRiderForEdit(selected?.value || "")}
                    className="rider-select-edit"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Current Order</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={currentOrderCode}
                    readOnly 
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Order Details ID</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={editingOrderDetailsId}
                    readOnly 
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingOrderDetailsId(null);
                    setSelectedRiderForEdit("");
                    setCurrentOrderCode("");
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSaveRider}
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
              <h5 className='mb-0 fw-semibold'>Pickup Stock Report</h5>
              <small className='text-muted'>{totalRows} total orders</small>
            </div>
          </div>
        </div>

        <div className='card-body p-0'>
          <div className='p-3'>
            <div className='d-flex flex-column gap-3 mb-3'>
              {/* First Row - Status Filters */}
              <div className='d-flex flex-column flex-md-row gap-3'>
               

                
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

				 <div className="flex-fill">
                  <Select
                    options={sellerOptions}
                    isClearable
                    placeholder="Filter by Seller"
                    value={sellerOptions.find(option => option.value === sellerId) || null}
                    onChange={(selected) =>
                      setSellerId(selected ? selected.value : "")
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