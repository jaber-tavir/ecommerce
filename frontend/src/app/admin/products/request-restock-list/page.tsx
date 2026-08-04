// src/app/admin/dashboard/page.tsx
"use client";
import { useState, useEffect } from "react";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css"; // main style
import "react-date-range/dist/theme/default.css"; // theme
import OrdersTable from "@/components/OrdersTable";
export default function Home() {
	const columns = [
		{
			label: "#",
			key: "index",
			tdClassName: "footable-first-visible text-center",
			thClassName: "text-center",
		},
		{ label: "Customer", key: "customer" },
		{ label: "Product", key: "product" },
		{ label: "Date", key: "date" },
	];

	const data = [{}];

	const actions = [
		{
			icon: "las la-eye",
			className: "btn btn-soft-primary btn-icon btn-circle btn-sm",
			onClick: (code: string) => alert("View " + code),
			title: "View",
		},
		{
			icon: "las la-download",
			className: "btn btn-soft-info btn-icon btn-circle btn-sm",
			onClick: (code: string) => alert("View " + code),
			title: "Download Invoice",
		},
		{
			icon: "las la-trash",
			className: "btn btn-soft-danger btn-icon btn-circle btn-sm",
			onClick: (code: string) => alert("View " + code),
			title: "Delete",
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

	return (

		<div className='card'>
			<form className='' action='' id='sort_orders' method='GET'>
				<div className='card-header row gutters-5'>
					<div className='col'>
						<h5 className='mb-md-0 h6'>All Restock List</h5>
					</div>
					<div className='col-lg-3 mb-1'>
						<div className='form-group mb-0'>
							<input
								type='text'
								className='aiz-date-range form-control'
								placeholder='Filter by date'
								readOnly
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
										// style={{ border: "1px solid #f0eeee" }}
										editableDateInputs={true}
										onChange={(ranges: RangeKeyDict) => {
											setRange([ranges.selection]); // 'selection' matches your key
										}}
										moveRangeOnFirstSelection={false}
										ranges={range}
									/>
									<div className='d-flex justify-content-end'>
										<button
											type='button'
											className='btn-sm btn-info me-1'
											onClick={() => setOpen(false)}>
											Close
										</button>
										<button
											type='button'
											className='btn-sm btn-danger'
											onClick={handleReset}>
											Reset
										</button>
									</div>
								</div>
							)}
						</div>
					</div>

					<div className='col-auto mb-1'>
						<div className='form-group mb-0'>
							<button type='submit' className='btn btn-primary'>
								Filter
							</button>
						</div>
					</div>
				</div>
				<OrdersTable
					loading={false}
					columns={columns}
					data={[]}
					actions={[]}
					currentPage={0}
					rowsPerPage={0}
					totalRows={0}
				// onPageChange={false}
				// onRowsPerPageChange={setRowsPerPage}
				/>
			</form>
		</div>

	);
}
