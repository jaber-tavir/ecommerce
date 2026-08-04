// src/app/admin/dashboard/page.tsx
"use client";
import { useState, useEffect } from "react";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import OrdersTable from "@/components/OrdersTable";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
export default function Home() {
    const [showModal, setShowModal] = useState(false);
    const [modalData, setModalData] = useState<any>(null);
    const [seller, setSeller] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reload, setReload] = useState(false);
    const [search, setSearch] = useState("");
    const [startDB, setStartDB] = useState("");
    const [endDB, setEndDB] = useState("");
    const [filterTrigger, setFilterTrigger] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);

    const columns = [
        {
            label: "#",
            key: "index",
            tdClassName: "footable-first-visible text-center",
            thClassName: "text-center",
        },
        { label: "Customer", key: "customer" },
        { label: "Email", key: "email" },
        { label: "Phone", key: "phone" },
    ];
    const handleView = async (id: any) => {
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/seller/active/${id}`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                },
            );
            const data = await res.json();
            const transformed = [
                {
                    full_name: `${data.name}`,
                    email: data.email,
                    phone: data.phone,
                    shop_name: data?.shop?.name,
                    division: data?.division?.name,
                    district: data?.district?.name,
                    upazilla: data?.upazilla?.name,
                    union: data?.union?.name,
                    address: data.address,
                },
            ];
            setModalData(transformed);
            setShowModal(true);
        } catch (err) {
            setModalData([]);
            setShowModal(false);
        }
    };
    const handleBan = async (id: any, title?: string) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: `Do you really want to ${title} this Seller?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Proceed",
            cancelButtonText: "Cancel",
        });

        if (result.isConfirmed) {
            setLoading(true);
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/seller/active/ban-unban`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${getCookie("token")}`,
                        },
                        body: JSON.stringify({ id }),
                    },
                );
                const data = await res.json();
                if (!res.ok) throw new Error(`Failed to approve: ${res.status}`);
                toast.success(data.message);
                // setReload(true);
                setFilterTrigger((prev) => prev + 1); // ✅ force refetch
            } catch (error) {
                setLoading(false);
                toast.error("Something went wrong");
            } finally {
                setLoading(false);
            }
        }
    };

    const actions = [
        // {
        //     icon: "las la-user-slash",
        //     className: "btn btn-sm btn-outline-danger rounded-circle",
        //     onClick: (id: string, title?: string) => handleBan(id, title),
        //     title: "Ban or Unban",
        // },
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
        setFilterTrigger((prev) => prev + 1); // ✅ force refetch
    };

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);

        const timeoutId = setTimeout(async () => {
            try {
                const res = await fetch(
                    `${
                        process.env.NEXT_PUBLIC_API_URL
                    }/users/customer/list?search=${encodeURIComponent(
                        search,
                    )}&page=${currentPage}&per_page=${rowsPerPage}&start_date=${startDB}&end_date=${endDB}`,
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

                // Transform data to include index

                const transformed = json.data.map((d: any, i: number) => {
                    const date = new Date(d.created_at);
                    const formattedDate = date.toLocaleDateString("en-GB"); // dd/mm/yyyy

                    return {
                        index: (currentPage - 1) * rowsPerPage + i + 1,
                        id: d.id,
                        banned: d.banned,
                        customer: d.banned
                            ? `<p class=" text-danger "><i class="las la-ban las" aria-hidden="true"></i>${d.name}</p>`
                            : `${d.name}`,
                        email: d.email,
                        phone: d.phone,
                    };
                });

                setSeller(transformed);
                setTotalRows(json.total); // total rows for pagination
            } catch (err: any) {
                if (err.name !== "AbortError") {
                    toast.error("Failed to fetch seller requests");
                }
            } finally {
                setLoading(false);
            }
        }, 300); // debounce 300ms

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [currentPage, rowsPerPage, reload, endDB, startDB, filterTrigger]);

    return (
        <>
            <div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
                <div
                    className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
                    style={{ borderBottom: "1px solid #e9ecef" }}>
                    <div className='d-flex align-items-center'>
                        <div className='bg-success bg-opacity-10 p-2 rounded-circle me-2'></div>
                        <div>
                            <h5 className='mb-0 fw-semibold'>Customers</h5>
                            <small className='text-muted'>{totalRows} total customers</small>
                        </div>
                    </div>
                </div>

                <div className='card-body p-0'>
                    <div className='p-3'>
                        <div className='d-flex flex-column gap-3 mb-3'>
                            {/* Date Filter, Search and Filter Button */}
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
                                                maxDate={new Date()}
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
                                <div className='flex-fill position-relative'>
                                    <i className='las la-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted fs-5'></i>
                                    <input
                                        type='text'
                                        className='form-control ps-5 border-lg'
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder='Search customers'
                                    />
                                    {search && (
                                        <button
                                            className='btn btn-sm position-absolute top-50 end-0 translate-middle-y me-3 p-1 rounded-circle bg-white text-muted'
                                            type='button'
                                            onClick={() => setSearch("")}>
                                            <i className='las la-times'></i>
                                        </button>
                                    )}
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
                                <div className='text-muted small'>
                                    Loading customers...
                                </div>
                            </div>
                        ) : (
                            <OrdersTable
                                loading={loading}
                                columns={columns}
                                data={seller}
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

            {/* Modal */}
            {showModal && (
                <>
                    {/* backdrop */}
                    <div
                        className='modal-backdrop fade show'
                        style={{ zIndex: 1040 }}
                        onClick={() => setShowModal(false)}></div>
                    
                    <div className='modal fade show d-block' style={{ zIndex: 1050 }}>
                        <div className='modal-dialog modal-dialog-centered'>
                            <div className='modal-content border-0 shadow-lg'>
                                <div className='modal-header bg-light border-0'>
                                    <h5 className='modal-title fw-semibold'>Seller Preview</h5>
                                    <button
                                        type='button'
                                        className='btn-close'
                                        onClick={() => setShowModal(false)}></button>
                                </div>

                                <div className='modal-body p-4'>
                                    {modalData?.map((item: any, index: number) => (
                                        <div className='form-group' key={index}>
                                            {Object.entries(item).map(([key, value]: any, i) => (
                                                <div className='row mb-3' key={i}>
                                                    <label className='col-sm-4 col-form-label fw-medium text-capitalize'>
                                                        {key.replace("_", " ")}:
                                                    </label>
                                                    <div className='col-sm-8'>
                                                        <input
                                                            type='text'
                                                            className='form-control bg-light border-0'
                                                            value={value || ""}
                                                            readOnly
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                                <div className='modal-footer border-0 bg-light'>
                                    <button
                                        className='btn btn-secondary px-4'
                                        onClick={() => setShowModal(false)}>
                                        Close
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </>
    );
}
