"use client";
import { useState, useEffect } from "react";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import OrdersTable from "@/components/OrdersTable";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { useParams } from "next/navigation";
import Link from "next/link";
import PermissionGuard from "@/components/partials/PermissionGuard";
export default function Home() {
    const params = useParams();
    const { id } = params;
    const [withdraws, setWithdraws] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [startDB, setStartDB] = useState("");
    const [endDB, setEndDB] = useState("");
    const [filterTrigger, setFilterTrigger] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);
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
        setCurrentPage(1);
        setFilterTrigger((prev) => prev + 1);
    };

    const columns = [
        {
            label: "#",
            key: "index",
            tdClassName: "footable-first-visible text-center",
            thClassName: "text-center",
        },
        { label: "Seller", key: "seller" },
        { label: "Request Date", key: "request_date" },
        { label: "Amount", key: "amount" },
        { label: "Details", key: "payment_details" },
        { label: "Method", key: "payment_method" },
        { label: "Txn Code", key: "code" },
    ];

    const actions = [];


    useEffect(() => {
        if(!id) return;
        const controller = new AbortController();
        setLoading(true);

        const timeoutId = setTimeout(async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL
                    }/seller-withdraw/payment/information/${id}?search=${encodeURIComponent(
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

                const transformed = json.data.map((d: any, i: number) => {
                    const date = new Date(d.created_at);
                    const formattedDate = date.toLocaleDateString("en-GB");
                    const payment_details = d?.payment_details ? JSON.parse(d?.payment_details) : "";
                    return {
                        index: (currentPage - 1) * rowsPerPage + i + 1,
                        id: d.id,
                        seller: d?.user?.name || "Unknown Seller",
                        request_date: formattedDate,
                        payment_details:(
                            <>
                                <strong>Bank Name:</strong> {payment_details?.bank_name || ""}
                                <br />
                                <strong>ACC Holder Name:</strong> {payment_details?.account_holder_name || ""}
                                <br />
                                <strong>ACC No:</strong> {payment_details?.account_no || ""}
                            </>
                        ),
                        amount: `${d.amount}`,
                        payment_method: d?.payment_method
							? (d?.payment_method)
								.split("_")
								.map((w: any) => w[0].toUpperCase() + w.slice(1))
								.join(" ")
							: "",
                        code: d?.txn_code,
                    };
                });

                setWithdraws(transformed);
                setTotalRows(json.total);
            } catch (err: any) {
                if (err.name !== "AbortError") {
                    toast.error("Failed to fetch withdraw requests");
                }
            } finally {
                setLoading(false);
            }
        }, 300);

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [currentPage, rowsPerPage, endDB, startDB, filterTrigger, id]);

    return (
        <PermissionGuard permission="withdraw_pending_list">
            <div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
                <div
                    className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
                    style={{ borderBottom: "1px solid #e9ecef" }}>
                    <div className='d-flex align-items-center'>
                        <div className='bg-warning bg-opacity-10 p-2 rounded-circle me-2'></div>
                        <div>
                            <h5 className='mb-0 fw-semibold'>All Seller Withdraws</h5>
                            <small className='text-muted'>{totalRows} total withdraws</small>
                        </div>
                    </div>
                     <Link
                        href='/admin/seller/withdraw'
                        className='btn btn-outline-secondary rounded-pill px-4'>
                        {/* <ArrowLeft size={16} className='me-1' /> */}
                        Back
                    </Link>
                </div>

                <div className='card-body p-0'>
                    <div className='p-3'>
                        <div className='d-flex flex-column gap-3 mb-3'>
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
                                                maxDate={new Date()}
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
                                <div className='flex-fill position-relative'>
                                    <i className='las la-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted fs-5'></i>
                                    <input
                                        type='text'
                                        className='form-control ps-5 border-lg'
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder='Search withdraws'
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
                                <div className='text-muted small'>Loading withdraws...</div>
                            </div>
                        ) : (
                            <OrdersTable
                                loading={loading}
                                columns={columns}
                                data={withdraws}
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
        </PermissionGuard>
    );
}
