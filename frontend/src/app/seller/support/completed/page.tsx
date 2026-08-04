"use client";

import { useState, useEffect } from "react";
import OrdersTable from "@/components/OrdersTable";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import {
    ArrowLeft,
} from "lucide-react";
export default function SupportTicketPage() {
    const [tickets, setTickets] = useState();
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);
    const [search, setSearch] = useState("");
    const router = useRouter();

    const columns = [
        {
            label: "#",
            key: "index",
            tdClassName: "text-center",
            thClassName: "text-center",
        },
        { label: "Subject", key: "subject" },
        { label: "Status", key: "status", tdClassName: "text-capitalize" },
        { label: "Priority", key: "priority" },
    ];

    const actions = [
        {
            icon: "las la-eye",
            className: "btn btn-sm btn-outline-primary rounded-circle me-2",
            onClick: (id: string) => router.push(`/seller/support/${id}`),
            title: "View",
        },
    ];

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        const timeoutId = setTimeout(async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL
                    }/tickets/status/completed?search=${encodeURIComponent(
                        search,
                    )}&page=${currentPage}&per_page=${rowsPerPage}`,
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
                    return {
                        index: (currentPage - 1) * rowsPerPage + i + 1,
                        id: d.id,
                        subject: d.subject,
                        priority: d.priority,
                        status: d.status,
                    };
                });

                setTickets(transformed);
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
    }, [currentPage, rowsPerPage]);

    return (
        <div>
            <div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
                <div
                    className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
                    style={{ borderBottom: "1px solid #e9ecef" }}>
                    <div className='d-flex align-items-center'>
                        <div className='bg-primary bg-opacity-10 p-2 rounded-circle me-2'></div>
                        <div>
                            <h5 className='mb-0 fw-semibold'>Support Tickets</h5>
                            <small className='text-muted'>{totalRows} total tickets</small>
                        </div>
                    </div>
                    <Link
                        href='/seller/support/create'
                        className='btn btn-outline-primary rounded-pill px-4'>
                        <ArrowLeft size={16} className='me-1' />
                        Create New Support Ticket
                    </Link>
                </div>

                <div className='card-body p-0'>
                    <div className='p-3'>
                        {loading ? (
                            <div className='text-center py-4'>
                                <div
                                    className='spinner-border text-primary mb-2'
                                    role='status'
                                    style={{ width: "2rem", height: "2rem" }}>
                                    <span className='visually-hidden'>Loading...</span>
                                </div>
                                <div className='text-muted small'>Loading tickets...</div>
                            </div>
                        ) : (
                            <OrdersTable
                                loading={false}
                                columns={columns}
                                data={tickets}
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
        </div>
    );
}
