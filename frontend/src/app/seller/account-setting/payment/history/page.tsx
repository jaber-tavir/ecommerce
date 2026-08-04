"use client";

import { useState, useEffect } from "react";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css"; // main style
import "react-date-range/dist/theme/default.css"; // theme
import OrdersTable from "@/components/OrdersTable";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
export default function Home() {
    const [items, setItems] = useState([]);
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
        { label: "Date", key: "date" },
        { label: "Amount", key: "amount" },
        { label: "Status", key: "status" },
    ];

    const actions = [];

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
                    `${process.env.NEXT_PUBLIC_API_URL}/seller-withdraw/paid?search=${encodeURIComponent(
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
                    const formatedDate = (date) =>
                        date
                            ? new Date(date).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                            })
                            : "";
                    return {
                        index: (currentPage - 1) * rowsPerPage + i + 1,
                        id: d.id,
                        date: formatedDate(d.created_at),
                        amount: Number(d?.amount || 0),
                        status:
                            d?.status === 0
                                ? `<span class="badge badge-inline badge-danger">Pending</span>`
                                : `<span class="badge badge-inline badge-success">Paid</span>`,
                    };
                });

                setItems(transformed);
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
                            <h5 className="mb-md-0 h6">Payment History</h5>
                        </div>
                        <div className="col-lg-5 mb-1">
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
                                            maxDate={new Date()}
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
                        data={items}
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
