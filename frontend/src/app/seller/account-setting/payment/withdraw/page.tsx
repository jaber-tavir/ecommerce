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
import { CreditCard, Save } from "lucide-react";
export default function Home() {
    const router = useRouter();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingButtons, setLoadingButtons] = useState<{ [key: string]: boolean }>({});

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);
    const [totalEarnings, setTotalEarnings] = useState(0);
    const [account, setAccount] = useState(null);
    const [note, setNote] = useState("");
    const columns = [
        { label: "#", key: "index", tdClassName: "footable-first-visible text-center", thClassName: "text-center" },
        { label: "Date", key: "date" },
        { label: "Amount", key: "amount" },
        { label: "Status", key: "status" },
    ];

    const actions = [];


    const [open, setOpen] = useState(false);
    useEffect(() => {

        if (open) {
            document.body.style.overflow = "hidden";   // disable scroll
        } else {
            document.body.style.overflow = "auto";     // enable scroll
        }

        return () => {
            document.body.style.overflow = "auto";     // cleanup
        };
    }, [open]);



    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);

        const timeoutId = setTimeout(async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/seller-withdraw?page=${currentPage}&per_page=${rowsPerPage}`,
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
                    const formatDate = (date) =>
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
                        date: formatDate(d.created_at),
                        amount: Number(d?.amount || 0),
                        status:
                            d?.status === 0
                                ? `<span class="badge badge-inline badge-danger">Pending</span>`
                                : `<span class="badge badge-inline badge-success">Paid</span>`,
                    };
                });

                setItems(transformed);
                setTotalEarnings(json.grandTotal);
                setTotalRows(json.total); // total rows for pagination
                setAccount(json.bank_details)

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
    }, [currentPage, rowsPerPage]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        //if (!(totalEarnings > 0)) return; // exit early if 0

        setLoading(true);
        const formData = new FormData();
        // Example: append fields if needed
        formData.append("amount", totalEarnings.toString());
        formData.append("note", note);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/seller-withdraw`, {
                method: "POST",
                body: formData,
                headers: {
                    Authorization: `Bearer ${getCookie("token")}`,
                },
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Something went wrong");

            toast.success(data.message || "Submitted successfully!");
        } catch (err: any) {
            toast.error(err.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="card">
                <div className="card-header row gutters-5">
                    <div className="col">
                        <h5 className="mb-md-0 h6">Money Withdraw</h5>
                    </div>
                </div>
            </div>

            <div className="">
                <div className="row gutters-10">
                    <div className="col-md-4 mb-3 ml-auto">
                        <div className="bg-grad-1 text-white rounded-lg overflow-hidden">
                            <span className="size-30px rounded-circle mx-auto bg-soft-primary d-flex align-items-center justify-content-center mt-3">
                                <i className="las la-dollar-sign la-2x text-white"></i>
                            </span>
                            <div className="px-3 pt-3 pb-3">
                                <div className="h4 fw-700 text-center">{totalEarnings}</div>
                                <div className="opacity-50 text-center">Pending Balance</div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4 mb-3 mr-auto">
                        <div onClick={() => setOpen(true)} className="p-3 rounded mb-3 c-pointer text-center bg-white shadow-sm hov-shadow-lg border border-gray-200 has-transition">
                            <span className="size-60px rounded-circle mx-auto bg-secondary d-flex align-items-center justify-content-center mb-3">
                                <i className="las la-plus la-3x text-white"></i>
                            </span>
                            <div className="fs-18 text-primary">Send payout request</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card">
                <form className="" action="" id="sort_orders" method="GET">
                    <div className="card-header row gutters-5">
                        <div className="col">
                            <h5 className="mb-md-0 h6">Withdraw Request</h5>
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

            {open && (
                <div className="overlay" style={{ zIndex: "999", width: "100vw", height: "100vh" }}>
                    <div className="modal d-block" id="request_modal" role="dialog">
                        <div className="modal-dialog modal-dialog-centered" role="document">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">Send A Withdraw Request</h5>
                                    <button type="button" className="close" onClick={() => setOpen(false)}>×</button>
                                </div>
                                {totalEarnings <= 0 ? (
                                    <div className="modal-body gry-bg text-center" >
                                        <p className="fw-bold">
                                            You do not have enough balance to send withdraw request.
                                        </p>
                                    </div>
                                ) : (

                                    <form onSubmit={handleSubmit}>
                                        <div className="modal-body gry-bg px-3 pt-3" style={{ maxHeight: "75vh" }}>
                                            <div className="row">
                                                <div className="col-md-3">
                                                    <label>Amount <span className="text-danger">*</span></label>
                                                </div>
                                                <div className="col-md-9">
                                                    <input type="text" readOnly value={totalEarnings} className="form-control mb-3" placeholder="Amount" required />
                                                </div>
                                            </div>

                                            <div className="row">
                                                <div className="col-md-3">
                                                    <label>Message</label>
                                                </div>
                                                <div className="col-md-9">
                                                    <textarea
                                                        name='note'
                                                        rows={3}
                                                        className='form-control'
                                                        value={note}
                                                        onChange={(e) => setNote(e.target.value)}
                                                    ></textarea>
                                                </div>
                                                {account ? (
                                                    <>
                                                        <div className="col-12">
                                                            <div className="text-center my-4 dashed-text">
                                                                <code>We have sent the amount to this account. Please make sure the account details are correct.</code>
                                                            </div>
                                                        </div>
                                                        <div className="col-12">
                                                            <div
                                                                className={`bg-light rounded-3 p-3 border-start border-info border-3`}>
                                                                <div className='d-flex justify-content-between align-items-start'>
                                                                    <div className='flex-grow-1'>
                                                                        <div className='d-flex align-items-center mb-1'>
                                                                            <h6 className='fw-bold mb-0 me-2'>
                                                                                {account.bank_name}
                                                                            </h6>
                                                                            <span
                                                                                className='badge bg-success text-white px-2 py-1'
                                                                                style={{ fontSize: "0.75rem" }}>
                                                                                Primary
                                                                            </span>
                                                                        </div>
                                                                        <p className='text-muted small mb-1'>
                                                                            Account: ****
                                                                            {account.account_no?.slice(-4) || "****"}
                                                                        </p>
                                                                        <p className='text-muted small mb-0'>
                                                                            {account.account_holder_name}
                                                                        </p>
                                                                    </div>
                                                                    <div className='text-info'>
                                                                        <CreditCard size={32} />
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="p-3 text-center">
                                                        <span className="text-danger fw-bold">⚠️ We couldn’t locate your bank account information.</span>
                                                    </div>
                                                )}

                                            </div>

                                            {account && (
                                                <div className="form-group text-right mt-3">
                                                    <button type="submit" className="btn btn-sm btn-primary">
                                                        {loading ? (
                                                            <>
                                                                <span className='spinner-border spinner-border-sm me-2'></span>
                                                                Sending...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Save size={16} className='me-2' />
                                                                Send
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            )}

                                        </div>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}



        </>
    );
}
