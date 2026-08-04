"use client";

import { useState } from "react";
import OrdersTable from "@/components/OrdersTable";
import { useRouter } from "next/navigation";

export default function MessagesPage() {
	const [messages, setMessages] = useState([
		{
			index: 1,
			id: 1,
			sender: "John Doe",
			subject: "Issue with order #12345",
			date: "2023-10-01",
			status: "Unread",
			lastReply: "2023-10-01 11:00 AM",
		},
		{
			index: 2,
			id: 2,
			sender: "Jane Smith",
			subject: "Refund request",
			date: "2023-10-02",
			status: "Read",
			lastReply: "2023-10-02 09:00 AM",
		},
	]);
	const [loading, setLoading] = useState(false);
	const [search, setSearch] = useState("");
	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [totalRows, setTotalRows] = useState(messages.length);

	const router = useRouter();

	const columns = [
		{
			label: "#",
			key: "index",
			tdClassName: "text-center",
			thClassName: "text-center",
		},
		{ label: "Sender", key: "sender" },
		{ label: "Subject", key: "subject" },
		{ label: "Date", key: "date" },
		{ label: "Status", key: "status" },
		{ label: "Last Reply", key: "lastReply" },
	];

	const actions = [
		{
			icon: "las la-reply",
			className: "btn btn-sm btn-outline-success rounded-circle me-2",
			onClick: (id: string) =>
				router.push(`/admin/help-support/messages/${id}`),
			title: "Quick Reply",
		},
		{
			icon: "las la-eye",
			className: "btn btn-sm btn-outline-primary rounded-circle me-2",
			onClick: (id: string) =>
				router.push(`/admin/help-support/messages/${id}`),
			title: "View Conversation",
		},
		{
			icon: "las la-trash",
			className: "btn btn-sm btn-outline-danger rounded-circle",
			onClick: (id: string) => alert(`Delete message ${id}`),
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
							<h5 className='mb-0 fw-semibold'>Messages</h5>
							<small className='text-muted'>{totalRows} total messages</small>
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
									placeholder='Search messages...'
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
								<div className='text-muted small'>Loading messages...</div>
							</div>
						) : (
							<OrdersTable
								loading={false}
								columns={columns}
								data={messages}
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
