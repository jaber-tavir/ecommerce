"use client";

import { useState } from "react";
import OrdersTable from "@/components/OrdersTable";
import { useRouter } from "next/navigation";

export default function InboxPage() {
	const [inboxItems, setInboxItems] = useState([
		{
			index: 1,
			id: 1,
			sender: "Support Team",
			preview: "Your ticket has been updated...",
			date: "2023-10-01",
			category: "Update",
			urgency: "Low",
		},
		{
			index: 2,
			id: 2,
			sender: "Customer Service",
			preview: "New message regarding your order...",
			date: "2023-10-02",
			category: "Alert",
			urgency: "High",
		},
	]);
	const [loading, setLoading] = useState(false);
	const [search, setSearch] = useState("");
	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [totalRows, setTotalRows] = useState(inboxItems.length);

	const router = useRouter();

	const columns = [
		{
			label: "#",
			key: "index",
			tdClassName: "text-center",
			thClassName: "text-center",
		},
		{ label: "Sender", key: "sender" },
		{ label: "Preview", key: "preview" },
		{ label: "Date", key: "date" },
		{ label: "Category", key: "category" },
		{ label: "Urgency", key: "urgency" },
	];

	const actions = [
		{
			icon: "las la-check",
			className: "btn btn-sm btn-outline-success rounded-circle me-2",
			onClick: (id: string) => alert(`Mark as read ${id}`),
			title: "Mark Read",
		},
		{
			icon: "las la-eye",
			className: "btn btn-sm btn-outline-primary rounded-circle me-2",
			onClick: (id: string) => router.push(`/admin/help-support/inbox/${id}`),
			title: "View",
		},
		{
			icon: "las la-archive",
			className: "btn btn-sm btn-outline-secondary rounded-circle me-2",
			onClick: (id: string) => alert(`Archive item ${id}`),
			title: "Archive",
		},
		{
			icon: "las la-trash",
			className: "btn btn-sm btn-outline-danger rounded-circle",
			onClick: (id: string) => alert(`Delete item ${id}`),
			title: "Delete",
		},
	];

	return (
		<div>
			<div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
				<div
					className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
					style={{ borderBottom: "1px solid #e9ecef" }}>
					<div className='d-flex align-items-center'>
						<div className='bg-primary bg-opacity-10 p-2 rounded-circle me-2'></div>
						<div>
							<h5 className='mb-0 fw-semibold'>Inbox</h5>
							<small className='text-muted'>{totalRows} total items</small>
						</div>
					</div>
				</div>

				<div className='card-body p-0'>
					<div className='p-3'>
						<div className='mb-3'>
							<div className='position-relative'>
								<i className='las la-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted fs-5'></i>
								<input
									type='text'
									className='form-control ps-5 border rounded-pill bg-light'
									placeholder='Search inbox...'
									value={search}
									onChange={(e) => setSearch(e.target.value)}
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
						</div>

						{loading ? (
							<div className='text-center py-4'>
								<div
									className='spinner-border text-primary mb-2'
									role='status'
									style={{ width: "2rem", height: "2rem" }}>
									<span className='visually-hidden'>Loading...</span>
								</div>
								<div className='text-muted small'>Loading inbox...</div>
							</div>
						) : (
							<OrdersTable
								loading={false}
								columns={columns}
								data={inboxItems}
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
